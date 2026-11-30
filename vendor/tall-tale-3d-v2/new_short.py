"""Scaffold a new Tall Tale 3D v2 Short project.

Usage:
    python new_short.py <slug> "<Title>"
"""

from __future__ import annotations

import json
import sys
from pathlib import Path

V2_ROOT = Path(__file__).resolve().parent


def create_project(slug: str, title: str, projects_dir: Path | None = None) -> Path:
    base = projects_dir or (V2_ROOT / "projects")
    proj = base / slug
    (proj / "src").mkdir(parents=True, exist_ok=True)
    (proj / "data").mkdir(parents=True, exist_ok=True)
    (proj / "renders").mkdir(parents=True, exist_ok=True)

    script = {
        "title": title,
        "voice": "blend:am_puck=0.55,bm_fable=0.25,af_bella=0.20",
        "speed": 1.00,
        "lead": 0.22,
        "outro": 0.78,
        "gap": 0.18,
        "music": "none",
        "sources": [],
        "lines": [
            {"text": "Replace with a gripping 1-line hook."},
            {"text": "Replace with the turning point in the story."},
            {"text": "Replace with the clear takeaway conclusion."},
        ],
    }
    (proj / "script.json").write_text(json.dumps(script, indent=2), encoding="utf-8")
    return proj


if __name__ == "__main__":
    if len(sys.argv) < 3:
        raise SystemExit('Usage: python new_short.py <slug> "<Title>"')
    out = create_project(sys.argv[1], sys.argv[2])
    print(f"Created Tall Tale 3D v2 project at: {out}")
