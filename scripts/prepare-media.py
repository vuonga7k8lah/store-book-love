#!/usr/bin/env python3
"""Convert 97 unique photos + 4 Live Photo / video clips from assets/images/ into public/media/ and emit mediaManifest.ts."""

from __future__ import annotations

import concurrent.futures
import json
import os
import subprocess
import tempfile
from pathlib import Path
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC_DIR = ROOT / "assets" / "images"
PHOTO_OUT = ROOT / "public" / "media" / "photos"
VIDEO_OUT = ROOT / "public" / "media" / "videos"
MANIFEST_OUT = ROOT / "src" / "template" / "scrapbook" / "mediaManifest.ts"

DUPLICATES = {
    "z6301445253154_36a1f6e89e1312bfe19e9281aa2c8c66.jpg",  # dup of IMG_7040.JPG
    "z6301445251850_328733c687ec91eec7d0bbf49402eaeb.jpg",  # dup of IMG_7041.JPG
    "z6301445253352_722fd5d67f76be56a31370ed6e46f090.jpg",  # dup of IMG_7044.JPG
    "z6301445255915_7782f09b2bdb390e2b8eabcbaccf2b27.jpg",  # dup of IMG_4609.HEIC
}

LIVE_PAIRS = {
    "FullSizeRender.jpg": "FullSizeRender.MP4",
    "IMG_0546.HEIC": "IMG_0546.MP4",
    "IMG_2039.HEIC": "IMG_2039.MP4",
}

STANDALONE_VIDEOS = ["e2b75a5784384f87b5eab4ce46ff9a39.MOV"]
MAX_DIM = 1600
WEBP_QUALITY = 80


def convert_still(item_id: str, filename: str, tmp_dir: Path) -> dict:
    src = SRC_DIR / filename
    dst = PHOTO_OUT / f"{item_id}.webp"
    ext = src.suffix.lower()

    if ext == ".heic":
        tmp_jpg = tmp_dir / f"{item_id}.jpg"
        subprocess.run(
            ["sips", "-s", "format", "jpeg", "-Z", str(MAX_DIM), str(src), "--out", str(tmp_jpg)],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        im = Image.open(tmp_jpg)
    else:
        try:
            im = Image.open(src)
            im.load()
        except Exception:
            tmp_jpg = tmp_dir / f"{item_id}.jpg"
            subprocess.run(
                ["sips", "-s", "format", "jpeg", "-Z", str(MAX_DIM), str(src), "--out", str(tmp_jpg)],
                check=True,
                stdout=subprocess.DEVNULL,
                stderr=subprocess.DEVNULL,
            )
            im = Image.open(tmp_jpg)

    im = ImageOps.exif_transpose(im)
    if max(im.size) > MAX_DIM:
        im.thumbnail((MAX_DIM, MAX_DIM), Image.Resampling.LANCZOS)
    im = im.convert("RGB")
    im.save(dst, "WEBP", quality=WEBP_QUALITY, method=4)
    w, h = im.size

    video_src = None
    if filename in LIVE_PAIRS:
        vid_in = SRC_DIR / LIVE_PAIRS[filename]
        vid_out = VIDEO_OUT / f"{item_id}.mp4"
        subprocess.run(
            [
                "ffmpeg", "-y", "-i", str(vid_in),
                "-vf", "scale='min(720,iw)':-2",
                "-c:v", "libx264", "-preset", "fast", "-crf", "26",
                "-pix_fmt", "yuv420p", "-an", "-movflags", "+faststart",
                str(vid_out),
            ],
            check=True,
            stdout=subprocess.DEVNULL,
            stderr=subprocess.DEVNULL,
        )
        video_src = f"/media/videos/{item_id}.mp4"

    record = {
        "id": item_id,
        "sourceFile": filename,
        "src": f"/media/photos/{item_id}.webp",
        "width": w,
        "height": h,
        "orientation": "landscape" if w > h else "portrait",
    }
    if video_src:
        record["videoSrc"] = video_src
    return record


def convert_standalone_video(item_id: str, filename: str, tmp_dir: Path) -> dict:
    vid_in = SRC_DIR / filename
    vid_out = VIDEO_OUT / f"{item_id}.mp4"
    tmp_poster = tmp_dir / f"{item_id}_poster.jpg"
    poster_out = PHOTO_OUT / f"{item_id}.webp"

    subprocess.run(
        [
            "ffmpeg", "-y", "-i", str(vid_in),
            "-vf", "scale='min(720,iw)':-2",
            "-c:v", "libx264", "-preset", "fast", "-crf", "25",
            "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "64k",
            "-movflags", "+faststart",
            str(vid_out),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    subprocess.run(
        [
            "ffmpeg", "-y", "-ss", "0.2", "-i", str(vid_out),
            "-frames:v", "1", str(tmp_poster),
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    im = ImageOps.exif_transpose(Image.open(tmp_poster)).convert("RGB")
    im.save(poster_out, "WEBP", quality=WEBP_QUALITY, method=4)
    w, h = im.size
    return {
        "id": item_id,
        "sourceFile": filename,
        "src": f"/media/photos/{item_id}.webp",
        "videoSrc": f"/media/videos/{item_id}.mp4",
        "width": w,
        "height": h,
        "orientation": "landscape" if w > h else "portrait",
    }


def main() -> None:
    PHOTO_OUT.mkdir(parents=True, exist_ok=True)
    VIDEO_OUT.mkdir(parents=True, exist_ok=True)

    still_files = [
        f for f in sorted(os.listdir(SRC_DIR))
        if not f.startswith(".")
        and Path(f).suffix.lower() not in {".mp4", ".mov"}
        and f not in DUPLICATES
    ]

    jobs: list[tuple[str, str, bool]] = []
    for idx, fname in enumerate(still_files, start=1):
        jobs.append((f"m{idx:03d}", fname, False))
    for offset, fname in enumerate(STANDALONE_VIDEOS, start=len(still_files) + 1):
        jobs.append((f"m{offset:03d}", fname, True))

    results: list[dict] = []
    with tempfile.TemporaryDirectory() as tmp:
        tmp_path = Path(tmp)
        with concurrent.futures.ThreadPoolExecutor(max_workers=8) as pool:
            futs = [
                pool.submit(
                    convert_standalone_video if is_vid else convert_still,
                    item_id,
                    fname,
                    tmp_path,
                )
                for item_id, fname, is_vid in jobs
            ]
            for fut in futs:
                results.append(fut.result())

    results.sort(key=lambda r: r["id"])

    ts_lines = [
        "// Generated by scripts/prepare-media.py — do not edit by hand.",
        "export type MediaItem = {",
        "  id: string",
        "  sourceFile: string",
        "  src: string",
        "  videoSrc?: string",
        "  width: number",
        "  height: number",
        "  orientation: 'portrait' | 'landscape'",
        "}",
        "",
        f"export const MEDIA_ITEMS: readonly MediaItem[] = {json.dumps(results, indent=2, ensure_ascii=False)}",
        "",
        "export const MEDIA_BY_ID: Readonly<Record<string, MediaItem>> = Object.fromEntries(",
        "  MEDIA_ITEMS.map(m => [m.id, m]),",
        ")",
        "",
        "export const PRESET_PHOTOS: Readonly<Record<string, string>> = Object.fromEntries(",
        "  MEDIA_ITEMS.map(m => [m.id, m.src]),",
        ")",
        "",
        "export const PRESET_VIDEOS: Readonly<Record<string, string>> = Object.fromEntries(",
        "  MEDIA_ITEMS.filter(m => m.videoSrc).map(m => [m.id, m.videoSrc!]),",
        ")",
        "",
    ]
    MANIFEST_OUT.write_text("\n".join(ts_lines), encoding="utf-8")

    photo_bytes = sum(p.stat().st_size for p in PHOTO_OUT.glob("*.webp"))
    video_bytes = sum(p.stat().st_size for p in VIDEO_OUT.glob("*.mp4"))
    print(
        f"Prepared {len(results)} media items: "
        f"photos={photo_bytes / 1024 / 1024:.1f}MB, videos={video_bytes / 1024 / 1024:.1f}MB"
    )


if __name__ == "__main__":
    main()
