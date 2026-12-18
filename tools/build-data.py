#!/usr/bin/env python3
"""Rebuild data.json and thumbs/ from manifest.json and avatars/.

Run from anywhere: python3 tools/build-data.py
"""

import json
import os
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
THUMB_SIZE = 256
THUMB_QUALITY = 70


def make_thumb(job):
    src, dest = job
    dest.parent.mkdir(parents=True, exist_ok=True)
    with Image.open(src) as im:
        im = ImageOps.fit(im.convert("RGB"), (THUMB_SIZE, THUMB_SIZE), method=Image.Resampling.LANCZOS)
        im.save(dest, "WEBP", quality=THUMB_QUALITY, method=6)
    return dest.stat().st_size


def main():
    manifest = json.loads((ROOT / "manifest.json").read_text(encoding="utf-8"))

    # The site only needs name + file, grouped by category, so keep data.json tiny.
    categories = {}
    jobs = []
    for a in manifest:
        slug = a["category_slug"]
        cat = categories.setdefault(slug, {"slug": slug, "name": a["category"] or "Uncategorized", "avatars": []})
        rel = Path(a["local_path"]).relative_to("avatars")
        cat["avatars"].append([a["name"] or a["slug"], rel.name])
        jobs.append((ROOT / a["local_path"], ROOT / "thumbs" / rel))

    data = {"categories": list(categories.values())}
    (ROOT / "data.json").write_text(
        json.dumps(data, ensure_ascii=False, separators=(",", ":")),
        encoding="utf-8",
    )

    workers = min(8, os.cpu_count() or 4)
    with ProcessPoolExecutor(max_workers=workers) as pool:
        sizes = list(pool.map(make_thumb, jobs, chunksize=8))

    print(f"{len(manifest)} avatars, {len(categories)} categories")
    print(f"data.json: {(ROOT / 'data.json').stat().st_size / 1024:.0f} KB")
    print(f"thumbs: {len(sizes)} files, {sum(sizes) / 1048576:.1f} MB")


if __name__ == "__main__":
    main()
