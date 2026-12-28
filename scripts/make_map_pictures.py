#!/usr/bin/env python3
"""The small pictures in the boxes of the learning map.

Every goal picture gets a small version: its most vivid part, without the headline. The map loads it from
/assets/map-pictures/ under the path and the name of the goal picture (app/src/utils/goalMapPicture.ts).

  python3 scripts/make_map_pictures.py            make the versions of new and replaced goal pictures (needs Pillow)
  python3 scripts/make_map_pictures.py --check    compare only, without Pillow

The register beside this script binds every small picture to the bytes of its goal picture, because a goal picture may
be replaced under the same name.
"""
from __future__ import annotations

import argparse
import hashlib
import json
from concurrent.futures import ProcessPoolExecutor
from itertools import accumulate
from pathlib import Path

REPO = Path(__file__).resolve().parents[1]
SOURCE_URL = "/assets/goal-visualizations/"
SOURCES = REPO / "app/public/assets/goal-visualizations"
PICTURES = REPO / "app/public/assets/map-pictures"
REGISTER = REPO / "scripts/config/map-pictures.json"
# The map shows them 58 pixels wide; this is enough for a screen with three pixels per point.
WIDTH, HEIGHT = 192, 200
SEARCH_HEIGHT = 120


def linked_pictures() -> tuple[dict[str, Path], list[str]]:
    """Every goal picture that a landscape names, with its file. A line drawing (SVG) says too little at this size."""
    roots = [path for path in (REPO / "curricula").glob("*/*/*/static/assets/goal-visualizations") if path.is_dir()]
    landscapes = sorted((REPO / "curricula/DE/Gymnasium/canonical").glob("*.json"))
    landscapes += sorted(path for root in roots for path in root.parents[2].glob("json/*.json"))
    found: dict[str, Path] = {}
    missing = []
    for landscape in landscapes:
        data = json.loads(landscape.read_text(encoding="utf-8"))
        for goal in data.get("goals") or [] if isinstance(data, dict) else []:
            for link in goal.get("resourceLinks") or [] if isinstance(goal, dict) else []:
                if "goal-visualization" not in (link.get("type"), link.get("resourceType")):
                    continue
                for url in (link.get("url"), link.get("urlEn")):
                    if not url or not url.startswith(SOURCE_URL) or url.endswith(".svg"):
                        continue
                    name = url.removeprefix(SOURCE_URL)
                    file = next((root / name for root in (SOURCES, *roots) if (root / name).is_file()), None)
                    if file:
                        found[name] = file
                    else:
                        missing.append(name)
    return found, missing


def small_name(name: str) -> str:
    return name.rsplit(".", 1)[0] + ".webp"


def digest(file: Path) -> str:
    return hashlib.sha256(file.read_bytes()).hexdigest()[:16]


def vivid_part(image):
    """The window with much colour in large areas. Print is fine detail in black on white, a drawing is not."""
    from PIL import Image

    small = image.resize((max(1, round(image.width * SEARCH_HEIGHT / image.height)), SEARCH_HEIGHT), Image.BILINEAR)
    width, pixels = small.width, small.tobytes()
    grey = [sum(pixels[at:at + 3]) / 765 for at in range(0, len(pixels), 3)]
    sums = [[0.0] * (width + 1)]
    for y in range(SEARCH_HEIGHT):
        row = []
        for x in range(width):
            at = y * width + x
            red, green, blue = pixels[3 * at:3 * at + 3]
            colour, light = (max(red, green, blue) - min(red, green, blue)) / 255, grey[at]
            detail = (abs(light - grey[at - 1]) if x else 0) + (abs(light - grey[at - width]) if y else 0)
            row.append(min(colour, 0.6) - 1.1 * detail * (1 - colour) - (0.25 if light > 0.96 else 0))
        sums.append([above + total for above, total in zip(sums[-1], accumulate(row, initial=0.0))])
    best = None
    for window_height in (66, 82):
        window_width = round(window_height * WIDTH / HEIGHT)
        for top in range(18, SEARCH_HEIGHT - window_height - 4, 4):
            for left in range(3, width - window_width - 2, 4):
                low, right = sums[top + window_height], left + window_width
                value = (low[right] - sums[top][right] - low[left] + sums[top][left]) / (window_width * window_height)
                value += 0.02 if window_height == 82 else 0
                if best is None or value > best[0]:
                    best = value, left, top, window_width, window_height
    if best is None:
        return image
    scale = image.height / SEARCH_HEIGHT
    _, left, top, window_width, window_height = best
    return image.crop(tuple(round(edge * scale) for edge in (left, top, left + window_width, top + window_height)))


def on_white(image):
    """A transparent ground becomes white, as the goal card shows it. Its stored colour is mostly a dark smear."""
    from PIL import Image

    if not image.has_transparency_data:
        return image.convert("RGB")
    white = Image.new("RGBA", image.size, "white")
    white.alpha_composite(image.convert("RGBA"))
    return white.convert("RGB")


def make(name: str, source: Path) -> None:
    from PIL import Image

    with Image.open(source) as image:
        image.draft("RGB", (1000, 560))
        small = vivid_part(on_white(image)).resize((WIDTH, HEIGHT), Image.LANCZOS)
    target = PICTURES / small_name(name)
    target.parent.mkdir(parents=True, exist_ok=True)
    small.save(target, "WEBP", quality=66, method=5)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--check", action="store_true", help="report missing, outdated and superfluous small pictures")
    check = parser.parse_args().check

    sources, missing = linked_pictures()
    if missing:
        print(f"{len(missing)} goal pictures are not in this working copy, for example {missing[0]}.")
        return 1
    register = json.loads(REGISTER.read_text(encoding="utf-8")) if REGISTER.is_file() else {}
    current = {name: digest(file) for name, file in sorted(sources.items())}
    names = {small_name(name) for name in current}
    if len(names) != len(current):
        print("Two goal pictures differ only in their file type, so they would share one small picture.")
        return 1
    outdated = [name for name in current if register.get(name) != current[name] or not (PICTURES / small_name(name)).is_file()]
    superfluous = sorted(path for path in PICTURES.rglob("*") if path.is_file() and path.relative_to(PICTURES).as_posix() not in names)

    if check:
        for label, found in (("missing or outdated", outdated), ("superfluous", [str(path.relative_to(PICTURES)) for path in superfluous])):
            if found:
                print(f"{len(found)} small pictures of the learning map are {label}, for example {found[0]}.")
        if outdated or superfluous or register != current:
            print("Run: python3 scripts/make_map_pictures.py (needs Pillow), then commit the pictures and scripts/config/map-pictures.json.")
            return 1
        print(f"The learning map has a current small picture for all {len(current)} goal pictures.")
        return 0

    with ProcessPoolExecutor() as pool:
        list(pool.map(make, outdated, (sources[name] for name in outdated), chunksize=8))
    for path in superfluous:
        path.unlink()
    REGISTER.write_text(json.dumps(current, ensure_ascii=False, indent=0) + "\n", encoding="utf-8")
    print(f"{len(outdated)} small pictures made, {len(superfluous)} removed, {len(current)} in total.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
