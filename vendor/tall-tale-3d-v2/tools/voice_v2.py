"""Tall Tale 3D v2 Voice Synthesizer + Acoustic Word Alignment (polyphase 48kHz, blended unique voice, Difflib Whisper align)."""

from __future__ import annotations

import difflib
import json
import re
import sys
import wave
from pathlib import Path

import numpy as np
from faster_whisper import WhisperModel
from kokoro_onnx import Kokoro
from scipy import signal

import os
KOKORO_DIR = next(
    (
        p
        for p in [
            Path(os.environ["KOKORO_DIR"]) if os.environ.get("KOKORO_DIR") else None,
            Path(__file__).resolve().parents[1] / "kokoro",
            Path.home() / ".faceless-shorts" / "kokoro",
        ]
        if p and p.exists()
    ),
    Path.home() / ".faceless-shorts" / "kokoro",
)
MODEL_PATH = KOKORO_DIR / "kokoro-v1.0.onnx"
VOICES_PATH = KOKORO_DIR / "voices-v1.0.bin"
TARGET_SR = 48000


def _norm(w: str) -> str:
    return re.sub(r"[^a-z0-9']+", "", w.lower())


def _resolve_voice(voice_spec: str) -> str | np.ndarray:
    """Resolve either a named Kokoro voice or a weighted embedding blend like blend:am_puck=0.55,bm_fable=0.25,af_bella=0.20."""
    if not voice_spec.startswith("blend:"):
        return voice_spec
    weights: list[tuple[str, float]] = []
    for part in voice_spec[6:].split(","):
        if "=" in part:
            name, w = part.split("=", 1)
            weights.append((name.strip(), float(w.strip())))
    pack = np.load(str(VOICES_PATH))
    total = sum(w for _, w in weights) or 1.0
    blended = None
    for name, w in weights:
        arr = np.asarray(pack[name], dtype=np.float32) * (w / total)
        blended = arr if blended is None else (blended + arr)
    return blended


def _resample_poly_48k(samples: np.ndarray, orig_sr: int) -> np.ndarray:
    """Zero-FFT-ringing polyphase FIR resampling from Kokoro 24 kHz to 48 kHz."""
    arr = np.asarray(samples, dtype=np.float32).reshape(-1)
    if orig_sr == TARGET_SR:
        return arr
    from math import gcd
    g = gcd(TARGET_SR, orig_sr)
    return signal.resample_poly(arr, TARGET_SR // g, orig_sr // g).astype(np.float32)


def _trim_and_fade(arr: np.ndarray, thresh: float = 0.005, pad_ms: int = 75, fade_ms: int = 12) -> np.ndarray:
    idx = np.where(np.abs(arr) > thresh)[0]
    if len(idx) == 0:
        return arr
    pad = int(TARGET_SR * pad_ms / 1000)
    a = max(0, int(idx[0]) - pad)
    b = min(len(arr), int(idx[-1]) + pad)
    out = arr[a:b].copy()
    nf = min(len(out) // 4, int(TARGET_SR * fade_ms / 1000))
    if nf > 0:
        out[:nf] *= np.linspace(0.0, 1.0, nf, dtype=np.float32)
        out[-nf:] *= np.linspace(1.0, 0.0, nf, dtype=np.float32)
    return out


def _align_spoken_words(spoken_words: list[str], w_tokens: list[tuple[str, float, float]], dur: float) -> list[tuple[float, float]]:
    """Map Whisper word timestamps accurately onto exact script words even across hyphenated or numeric expansions."""
    n_words = len(spoken_words)
    if n_words == 0:
        return []
    if not w_tokens:
        step = dur / n_words
        return [(k * step, (k + 0.85) * step) for k in range(n_words)]

    # Flatten hyphenated/slashed script words into atomic normalized comparison pieces mapped back to word idx
    ref_pieces: list[str] = []
    piece_to_word: list[int] = []
    for wi, tok in enumerate(spoken_words):
        parts = [p for p in re.split(r"[-/]+", tok) if _norm(p)]
        if not parts:
            parts = [tok]
        for p in parts:
            ref_pieces.append(_norm(p))
            piece_to_word.append(wi)

    hyp_pieces = [_norm(t[0]) for t in w_tokens]
    matcher = difflib.SequenceMatcher(None, ref_pieces, hyp_pieces, autojunk=False)

    word_spans: list[list[tuple[float, float]]] = [[] for _ in range(n_words)]
    for tag, i1, i2, j1, j2 in matcher.get_opcodes():
        if tag == "equal":
            for k in range(i2 - i1):
                wi = piece_to_word[i1 + k]
                _, ws, we = w_tokens[j1 + k]
                word_spans[wi].append((ws, we))
        elif tag == "replace" and (i2 - i1) > 0 and (j2 - j1) > 0:
            # Spread matched block span proportionally across replaced ref pieces
            bs = w_tokens[j1][1]
            be = max(bs + 0.06, w_tokens[j2 - 1][2])
            count = i2 - i1
            for k in range(count):
                wi = piece_to_word[i1 + k]
                s = bs + (be - bs) * (k / count)
                e = bs + (be - bs) * ((k + 1) / count)
                word_spans[wi].append((s, e))

    # Resolve raw anchors + smoothly fill any missed words between adjacent acoustic anchors
    anchors: list[tuple[float, float] | None] = [
        (min(p[0] for p in sp), max(p[1] for p in sp)) if sp else None
        for sp in word_spans
    ]

    result: list[tuple[float, float]] = [(0.0, 0.1)] * n_words
    first_t = max(0.0, w_tokens[0][1])
    last_t = min(dur, max(first_t + 0.1, w_tokens[-1][2]))

    idx = 0
    while idx < n_words:
        if anchors[idx] is not None:
            result[idx] = anchors[idx]  # type: ignore[assignment]
            idx += 1
        else:
            nxt = idx
            while nxt < n_words and anchors[nxt] is None:
                nxt += 1
            prev_end = result[idx - 1][1] if idx > 0 else first_t
            next_start = anchors[nxt][0] if nxt < n_words and anchors[nxt] is not None else last_t
            gap_n = nxt - idx
            step = max(0.05, (next_start - prev_end) / max(1, gap_n))
            for k in range(gap_n):
                s = min(dur - 0.05, prev_end + k * step)
                e = min(dur, s + step * 0.9)
                result[idx + k] = (s, max(s + 0.05, e))
            idx = nxt

    return [(max(0.0, min(s, dur - 0.04)), min(dur, max(e, s + 0.05))) for s, e in result]


def synthesize_project(project_dir: Path) -> None:
    script = json.loads((project_dir / "script.json").read_text(encoding="utf-8"))
    data_dir = project_dir / "data"
    data_dir.mkdir(parents=True, exist_ok=True)

    voice_spec = str(script.get("voice", "blend:am_puck=0.55,bm_fable=0.25,af_bella=0.20"))
    voice_obj = _resolve_voice(voice_spec)
    speed = float(script.get("speed", 1.00))
    lead = float(script.get("lead", 0.22))
    outro = float(script.get("outro", 0.72))
    default_gap = float(script.get("gap", 0.18))

    kokoro = Kokoro(str(MODEL_PATH), str(VOICES_PATH))
    whisper = WhisperModel("base.en", device="cpu", compute_type="int8")

    pieces: list[np.ndarray] = [np.zeros(int(lead * TARGET_SR), dtype=np.float32)]
    cur_t = lead
    lines_out: list[dict] = []
    words_out: list[dict] = []

    for i, ln in enumerate(script["lines"]):
        text = ln["text"].strip()
        line_speed = float(ln.get("speed", speed))
        audio_raw, sr = kokoro.create(text, voice=voice_obj, speed=line_speed, lang="en-us", trim=True)
        audio_48 = _trim_and_fade(_resample_poly_48k(audio_raw, sr))

        audio_16 = signal.resample_poly(audio_48, 1, 3).astype(np.float32)  # 48k -> 16k exact integer ratio
        segs, _ = whisper.transcribe(audio_16, word_timestamps=True, language="en")
        w_tokens = []
        for seg in segs:
            for w in (seg.words or []):
                w_tokens.append((w.word.strip(), float(w.start), float(w.end)))

        dur = len(audio_48) / TARGET_SR
        start_t = cur_t
        end_t = cur_t + dur
        lines_out.append({"i": i, "text": text, "start": round(start_t, 3), "end": round(end_t, 3)})

        spoken_words = text.split()
        aligned = _align_spoken_words(spoken_words, w_tokens, dur)
        for tok, (ws, we) in zip(spoken_words, aligned):
            words_out.append({
                "w": tok,
                "line": i,
                "s": round(start_t + ws, 3),
                "e": round(start_t + we, 3),
            })

        pieces.append(audio_48)
        cur_t = end_t
        gap = float(ln.get("gap", default_gap)) if i < len(script["lines"]) - 1 else outro
        if gap > 0:
            pieces.append(np.zeros(int(gap * TARGET_SR), dtype=np.float32))
            cur_t += gap

    full = np.concatenate(pieces)
    peak = float(np.max(np.abs(full)) + 1e-9)
    if peak > 0.92:
        full = full * (0.92 / peak)
    pcm16 = np.clip(full * 32767.0, -32768, 32767).astype(np.int16)

    wav_path = data_dir / "narration.wav"
    with wave.open(str(wav_path), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(TARGET_SR)
        wf.writeframes(pcm16.tobytes())

    total_dur = len(pcm16) / TARGET_SR
    (data_dir / "lines.json").write_text(
        json.dumps({"duration": round(total_dur, 3), "voice": voice_spec, "speed": speed, "lines": lines_out}, indent=1),
        encoding="utf-8",
    )
    (data_dir / "words.json").write_text(json.dumps(words_out, indent=1), encoding="utf-8")
    print(f"Generated voice_v2: {wav_path} ({total_dur:.2f}s, {len(lines_out)} lines, {len(words_out)} words)")


if __name__ == "__main__":
    proj = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
    synthesize_project(proj)
