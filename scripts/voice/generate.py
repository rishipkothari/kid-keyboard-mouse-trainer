#!/usr/bin/env python3
"""Generate the app's voice clips with a free, local, open-source voice.

    python3 scripts/voice/generate.py            # new or changed clips only
    python3 scripts/voice/generate.py --force    # regenerate every clip

Voice: Kokoro-82M through kokoro-onnx, on the CPU, no account or API key. The model (~350 MB)
is downloaded once from the kokoro-onnx GitHub release into ~/.cache/kid-trainer-tts.
ffmpeg encodes the MP3s. Same voice, speed and loudness as the tablet app (kids-tablet-learning-app).

Keys and words come from src/voice/prompts.ts through scripts/voice/keys.ts. Clips whose key no
longer exists are deleted.

Setup (once):  python3 -m venv .venv-voice && .venv-voice/bin/pip install -r scripts/voice/requirements.txt
Then run:      .venv-voice/bin/python scripts/voice/generate.py
"""

from __future__ import annotations

import argparse
import hashlib
import json
import shutil
import subprocess
import sys
import urllib.request
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parents[2]
CLIPS = ROOT / "src" / "voice" / "clips"
INDEX = CLIPS / "index.json"

MODEL_URL = "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/"
MODEL_FILES = ("kokoro-v1.0.onnx", "voices-v1.0.bin")
CACHE = Path.home() / ".cache" / "kid-trainer-tts"

# A calm American English voice, a little slower than normal for small children.
VOICE = "af_heart"
SPEED = 0.9
SAMPLE_RATE = 24000

# Loudness: every clip shares one level.
VOICE_RMS_DB = -20.0
PEAK_DB = -1.0
BITRATE = "48k"

# Bump when the processing below changes, so every clip is regenerated once.
PIPELINE = "1"


def load_prompts() -> list[dict]:
    node = shutil.which("node")
    if not node:
        sys.exit("Node 22+ is needed to read src/voice/prompts.ts.")
    out = subprocess.run(
        [node, "--no-warnings", str(ROOT / "scripts" / "voice" / "keys.ts")],
        check=True, capture_output=True, text=True, cwd=ROOT,
    ).stdout
    return json.loads(out)


def ensure_model() -> tuple[Path, Path]:
    CACHE.mkdir(parents=True, exist_ok=True)
    for name in MODEL_FILES:
        path = CACHE / name
        if not path.exists():
            print(f"Downloading {name} …", flush=True)
            tmp = path.with_suffix(".part")
            urllib.request.urlretrieve(MODEL_URL + name, tmp)
            tmp.rename(path)
    return CACHE / MODEL_FILES[0], CACHE / MODEL_FILES[1]


# ---- Signal helpers ------------------------------------------------------


def db(x: float) -> float:
    return 10 ** (x / 20)


def trim(samples: np.ndarray, pad_ms: int = 30) -> np.ndarray:
    """Cut leading and trailing silence, keep a short pad, fade the edges."""
    level = np.abs(samples)
    if level.max() == 0:
        return samples
    voiced = np.where(level > 0.03 * level.max())[0]
    pad = SAMPLE_RATE * pad_ms // 1000
    out = samples[max(0, voiced[0] - pad): voiced[-1] + pad].copy()
    fade = min(len(out) // 4, SAMPLE_RATE // 100)
    if fade:
        ramp = np.linspace(0, 1, fade)
        out[:fade] *= ramp
        out[-fade:] *= ramp[::-1]
    return out


def normalize(samples: np.ndarray, rms_db: float) -> np.ndarray:
    """Set the loudness of the audible part, never letting a peak pass PEAK_DB."""
    level = np.abs(samples)
    audible = samples[level > 0.05 * level.max()] if level.max() else samples
    rms = float(np.sqrt(np.mean(audible ** 2))) or 1.0
    gain = min(db(rms_db) / rms, db(PEAK_DB) / (level.max() or 1.0))
    return (samples * gain).astype(np.float32)


def write_mp3(samples: np.ndarray, path: Path) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    pcm = (np.clip(samples, -1, 1) * 32767).astype("<i2").tobytes()
    subprocess.run(
        [
            "ffmpeg", "-hide_banner", "-loglevel", "error", "-y",
            "-f", "s16le", "-ar", str(SAMPLE_RATE), "-ac", "1", "-i", "pipe:0",
            "-c:a", "libmp3lame", "-b:a", BITRATE,
            "-map_metadata", "-1", "-fflags", "+bitexact", "-flags:a", "+bitexact",
            str(path),
        ],
        input=pcm, check=True,
    )


# ---- Voice ---------------------------------------------------------------


def recipe(entry: dict) -> str:
    """Everything that decides how a clip sounds; a change regenerates the clip."""
    raw = json.dumps([entry["text"], VOICE, SPEED, VOICE_RMS_DB, BITRATE, PIPELINE])
    return hashlib.sha1(raw.encode()).hexdigest()[:12]


def generate_voice(prompts: list[dict], force: bool) -> None:
    index = json.loads(INDEX.read_text()) if INDEX.exists() and not force else {}
    todo = [p for p in prompts if index.get(p["key"]) != recipe(p) or not (CLIPS / f"{p['key']}.mp3").exists()]

    # Remove clips for keys that no longer exist.
    wanted = {p["key"] for p in prompts}
    for old in CLIPS.glob("*.mp3"):
        if old.stem not in wanted:
            print(f"removing {old.name}")
            old.unlink()

    if todo:
        from kokoro_onnx import Kokoro  # imported late: a run with nothing new doesn't need it

        model, voices = ensure_model()
        kokoro = Kokoro(str(model), str(voices))
        for i, entry in enumerate(todo, 1):
            samples, rate = kokoro.create(entry["text"], voice=VOICE, speed=SPEED, lang="en-us")
            assert rate == SAMPLE_RATE, rate
            write_mp3(normalize(trim(np.asarray(samples, dtype=np.float32)), VOICE_RMS_DB), CLIPS / f"{entry['key']}.mp3")
            print(f"[{i}/{len(todo)}] {entry['key']}: {entry['text']}", flush=True)

    INDEX.write_text(json.dumps(dict(sorted((p["key"], recipe(p)) for p in prompts)), indent=2) + "\n")
    print(f"voice: {len(todo)} generated, {len(prompts) - len(todo)} unchanged")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--force", action="store_true", help="regenerate every clip")
    args = parser.parse_args()
    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg is needed to encode MP3 (brew install ffmpeg, or apt install ffmpeg).")
    CLIPS.mkdir(parents=True, exist_ok=True)
    generate_voice(load_prompts(), args.force)


if __name__ == "__main__":
    main()
