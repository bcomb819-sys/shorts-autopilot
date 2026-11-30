"""Tall Tale 3D v2 Audio Mixer: Studio-clean voiceover DSP + soft rounded Foley cues."""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

import numpy as np
from scipy import signal
from scipy.io import wavfile

P = Path(sys.argv[1] if len(sys.argv) > 1 else ".").resolve()
SR = 48000
rng = np.random.default_rng(27)

cj = json.loads((P / "data" / "cues.json").read_text(encoding="utf-8"))
DUR = float(cj["duration"])
N = int(DUR * SR) + SR // 10


def lp(x, f, o=2):
    b, a = signal.butter(o, min(f, SR / 2 - 150) / (SR / 2), "low")
    return signal.lfilter(b, a, x)


def bp(x, f0, f1, o=2):
    b, a = signal.butter(o, [max(25, f0) / (SR / 2), min(f1, SR / 2 - 150) / (SR / 2)], "band")
    return signal.lfilter(b, a, x)


def db(x):
    return 10 ** (x / 20)


def tt(d):
    return np.arange(max(1, int(d * SR))) / SR


def env(n, a=0.005, r=None):
    e = np.ones(n)
    na = min(n, max(1, int(a * SR)))
    e[:na] = np.linspace(0, 1, na)
    rest = n - na
    if rest > 0:
        e[na:] = np.exp(-np.linspace(0, r or 5, rest))
    return e


def sweep(f0, f1, d):
    t = tt(d)
    f = f0 * (f1 / f0) ** (t / max(1e-6, d))
    return np.sin(2 * np.pi * np.cumsum(f) / SR)


def noise(d):
    return rng.standard_normal(max(1, int(d * SR)))


# ---------- Soft, Clean Foley Effects ----------
def whoosh(d=0.35, **_):
    n = noise(d)
    lo, hi = lp(n, 480), lp(n, 2400)
    k = np.sin(np.pi * np.linspace(0, 1, len(n)))
    x = (lo * (1 - k) + hi * k) * (k ** 1.4)
    return x / (np.abs(x).max() + 1e-9) * 0.55


def pop(**_):
    return lp(sweep(560, 240, 0.10) * env(int(0.10 * SR), 0.002, 6), 3000) * 0.65


def ding(**_):
    t = tt(0.95)
    return (np.sin(2 * np.pi * 1318 * t) + 0.35 * np.sin(2 * np.pi * 2637 * t)) * env(len(t), 0.002, 4.5) * 0.52


def cash_register(**_):
    t1 = tt(0.08)
    mech = bp(noise(0.08), 800, 3400) * env(len(t1), 0.001, 14) * 0.45
    t2 = tt(0.9)
    bell = (np.sin(2 * np.pi * 2093 * t2) + 0.42 * np.sin(2 * np.pi * 4186 * t2)) * env(len(t2), 0.001, 4.5) * 0.62
    return lp(np.concatenate([mech, np.zeros(int(0.05 * SR)), bell]), 5200)


def coin_drop(d=0.85, **_):
    x = np.zeros(int(d * SR) + SR // 3)
    freqs = [2340, 2720, 3160, 3580]
    for k in range(int(d * 8)):
        st = int(k / 8 * d * SR * 0.8 + rng.uniform(0, 0.03) * SR)
        f = freqs[k % len(freqs)] * rng.uniform(0.96, 1.04)
        n = int(0.28 * SR)
        t = tt(0.28)
        cl = (np.sin(2 * np.pi * f * t) + 0.35 * np.sin(2 * np.pi * f * 1.48 * t)) * env(n, 0.001, 10)
        if st + n < len(x):
            x[st:st + n] += cl * rng.uniform(0.3, 0.6)
    return lp(x[:int(d * SR)], 5000) * 0.6


def slam(**_):
    d = 0.45
    t = tt(d)
    x = np.sin(2 * np.pi * (58 + 70 * np.exp(-t * 24)) * t) * env(len(t), 0.002, 5.5)
    return np.tanh(1.5 * (x + lp(noise(d), 1000) * env(len(t), 0.001, 10) * 0.55)) * 0.85


def thud(**_):
    d = 0.3
    t = tt(d)
    return np.sin(2 * np.pi * (68 + 45 * np.exp(-t * 28)) * t) * env(len(t), 0.002, 7) * 0.8


def bell_clang(**_):
    t = tt(0.75)
    return (np.sin(2 * np.pi * 880 * t) + 0.5 * np.sin(2 * np.pi * 1760 * t)) * env(len(t), 0.002, 5) * 0.55


FX = dict(whoosh=whoosh, pop=pop, ding=ding, cash_register=cash_register, coin_drop=coin_drop, slam=slam, thud=thud, bell=bell_clang)
LEVEL = dict(whoosh=-18, pop=-15, ding=-16, cash_register=-14, coin_drop=-14, slam=-11, thud=-12, bell=-16)


def clean_voice_via_ffmpeg(vf: Path) -> np.ndarray:
    """Clean narration WAV via ffmpeg studio clarity chain (-16 LUFS active speech)."""
    cmd = [
        "ffmpeg", "-v", "error", "-i", str(vf),
        "-af",
        "aresample=48000,aformat=channel_layouts=stereo,"
        "highpass=f=85,"
        "equalizer=f=260:width_type=q:width=1.1:g=-2.6,"
        "equalizer=f=3500:width_type=q:width=1.0:g=2.2,"
        "equalizer=f=6800:width_type=q:width=1.4:g=-1.5,"
        "lowpass=f=13500,"
        "acompressor=threshold=-18dB:ratio=2.8:attack=12:release=110:makeup=2,"
        "loudnorm=I=-16:TP=-1.5:LRA=7",
        "-f", "f32le", "-ac", "2", "-ar", str(SR), "-",
    ]
    out = subprocess.run(cmd, capture_output=True, check=True).stdout
    return np.frombuffer(out, dtype=np.float32).reshape(-1, 2).astype(np.float64)




mix = np.zeros((N, 2), dtype=np.float64)
vf = P / "data" / "narration.wav"
voice = None
if vf.exists():
    v = clean_voice_via_ffmpeg(vf)
    voice = np.zeros((N, 2), dtype=np.float64)
    m = min(len(v), N)
    voice[:m] = v[:m]
    mix += voice


# Soft rounded SFX cues
for c in cj.get("cues", []):
    fn = FX.get(c["type"])
    if not fn:
        continue
    x = fn(**({"d": c["dur"]} if c.get("dur") else {}))
    x = lp(x, 4800) * db(LEVEL.get(c["type"], -15)) * float(c.get("gain", 1.0)) / (np.abs(x).max() + 1e-9) * 0.88
    i = int(c["t"] * SR)
    n = min(len(x), N - i)
    if n > 0 and i >= 0:
        pan = float(c.get("pan", 0.0))
        mix[i:i + n, 0] += x[:n] * (1 - max(0, pan))
        mix[i:i + n, 1] += x[:n] * (1 + min(0, pan))

# Transparent soft clip + -1.0 dBFS peak ceiling
mix = np.tanh(mix * 1.08) / 1.08
peak = float(np.abs(mix).max() + 1e-9)
if peak > db(-1.0):
    mix *= db(-1.0) / peak

wavfile.write(P / "data" / "mix.wav", SR, np.clip(mix * 32767.0, -32768, 32767).astype(np.int16))
print(f"data/mix.wav: {DUR:.2f}s | clean voice={'yes' if voice is not None else 'no'} | {len(cj.get('cues', []))} cues")
