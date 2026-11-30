---
name: tall-tale-3d-v2
description: Create 9:16 Tall Tale 3D animated Shorts with Three.js 3D worlds, 2D chibi cartoon characters, studio-clean Kokoro voiceover, Whisper-synced verbatim subtitles, and headless Chrome capture.
---

# Tall Tale 3D v2 Shorts Generator

Build vibrant 9:16 (1080x1920, 30 FPS) animated storytelling Shorts with flat 2D cartoon characters inside rich 3D environments.

## Prerequisites
- **Node.js 22+** and **Google Chrome / Chromium / Edge** (for headless WebGL capture)
- **ffmpeg** on PATH
- **Python 3.11+** with packages from `requirements.txt`
- **Kokoro ONNX model files** (`kokoro-v1.0.onnx` and `voices-v1.0.bin`) placed in `./kokoro/`, `~/.faceless-shorts/kokoro/`, or pointed to via `KOKORO_DIR`

## Workflow
1. **Scaffold a project:**
   ```bash
   python new_short.py my-story "Your Story Title"
   ```
   Copy `example_short/src/shots.js` as a starting template and customize sets, camera framing, props, and character expressions.
2. **Write `projects/my-story/script.json`:**
   - Write natural spoken sentences in `lines` (subtitles sync verbatim to spoken words via Whisper alignment).
   - Default narrator voice: `blend:am_puck=0.55,bm_fable=0.25,af_bella=0.20` at `speed: 1.00`.
3. **Generate voiceover & exact word timings:**
   ```bash
   python tools/voice_v2.py projects/my-story
   ```
4. **Verify shots & extract Foley cues:**
   ```bash
   PROJ=projects/my-story node tools/capture.mjs check
   PROJ=projects/my-story node tools/capture.mjs cues
   ```
5. **Mix clean voiceover + soft Foley:**
   ```bash
   python tools/mix_v2.py projects/my-story
   ```
6. **Review contact sheet before full render:**
   ```bash
   PROJ=projects/my-story node tools/capture.mjs sheet review/all.jpg 2.0 6
   ```
7. **Render final 1080x1920 30 FPS MP4:**
   ```bash
   PROJ=projects/my-story node tools/capture.mjs video renders/my-story.mp4
   ```
