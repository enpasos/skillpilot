# SPDX-License-Identifier: Apache-2.0
"""Draws the English edition of a program drawing from the German drawing: its labels covered and set in English.

  replay.py --goal <goal-id> --edition en --output <file.png>
  replay.py --manifest <name.json>   records every plan that no other manifest of this folder holds, with its entered
                                     image; scripts/enter_goal_image_editions.sh calls it and registers its digest

The plan <goal-id>.json names the German drawing by its digest, `cover`, areas in pixels, and `labels`, whose font size and
baseline start count in quarters of a pixel. A colour fills an area, or another area of the German drawing, repeated from
the upper left corner: the dots of a dotted paper, a line of the grid, a formula at a new place. Every other pixel stays as
it is. The bytes hold for the Pillow version of scripts/curriculum_package_validation_requirements.txt. The fonts are the
DejaVu fonts of Ubuntu and those of app/public/fonts.
"""
import argparse
import hashlib
import io
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[5]
FONTS = (Path("/usr/share/fonts/truetype/dejavu"), ROOT / "app/public/fonts")
FINE = 4  # a label is drawn this much finer and then averaged


def sha256(payload: bytes) -> str:
    return "sha256:" + hashlib.sha256(payload).hexdigest()


def draw(plan: dict) -> bytes:
    original = (ROOT / "app/public" / plan["original"]["path"]).read_bytes()
    if sha256(original) != plan["original"]["sha256"]:
        raise SystemExit(f"{plan['goalId']}: the German drawing is another one than in the plan")
    german = Image.open(io.BytesIO(original)).convert("RGB")
    image = german.copy()
    for x0, y0, x1, y1, fill in plan["cover"]:
        if isinstance(fill, list):
            piece, area = german.crop(fill), Image.new("RGB", (x1 - x0, y1 - y0))
            for x in range(0, area.width, piece.width):
                for y in range(0, area.height, piece.height):
                    area.paste(piece, (x, y))
            fill = area
        image.paste(fill, (x0, y0, x1, y1))
    for label in plan["labels"]:
        [file] = [path for folder in FONTS if (path := folder / f"{label['font']}.ttf").is_file()]
        font = ImageFont.truetype(str(file), label["size"], layout_engine=ImageFont.Layout.RAQM)
        x, y = label["at"]
        left, top, right, bottom = font.getbbox(label["text"], anchor="ls")
        window = ((x + left) // FINE - 1, (y + top) // FINE - 1, (x + right) // FINE + 2, (y + bottom) // FINE + 2)
        mask = Image.new("L", ((window[2] - window[0]) * FINE, (window[3] - window[1]) * FINE))
        ImageDraw.Draw(mask).text((x - window[0] * FINE, y - window[1] * FINE), label["text"], 255, font, "ls")
        image.paste(label["color"], window, mask.reduce(FINE))
    target = io.BytesIO()
    image.save(target, "PNG", optimize=True)
    return target.getvalue()


def bound(path: str) -> dict:
    payload = (ROOT / path).read_bytes()
    return {"path": path, "sha256": sha256(payload), "bytes": len(payload)}


def manifest(name: str) -> str:
    folder = HERE.relative_to(ROOT).as_posix()
    held = {row["path"] for file in HERE.glob("manifest*.json") if file.name != name for row in json.loads(file.read_bytes())["files"]}
    plans = [file for file in sorted(HERE.glob("*-*-*-*-*.json")) if f"{folder}/{file.name}" not in held]
    if not plans or not name.startswith("manifest"):
        raise SystemExit("Name a manifest*.json and lay the plans of its drawings beside this program")
    catalog = json.loads((ROOT / "curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json").read_bytes())
    links = {goal["id"]: goal.get("resourceLinks", []) for goal in catalog["goals"]}
    program, records = bound(f"{folder}/replay.py"), []
    for file in plans:
        plan = json.loads(file.read_bytes())
        goal, provider = plan["goalId"], plan["provider"]
        artifact = f"assets/goal-visualizations/mathematik/{goal}/{goal}.en.png"
        source = f"curricula/DE/Gymnasium/visualizations/mathematik/{goal}/{goal}.en.png"
        output, picture = bound(source), draw(plan)
        if not (ROOT / source).read_bytes() == (ROOT / "app/public" / artifact).read_bytes() == picture or plan["assetSha256"] != sha256(picture):
            raise SystemExit(f"{goal}: the entered image is not the drawn one")
        # Both editions share one link and its licence note, and the package compares the record with it.
        [(place, link)] = [(place, link) for place, link in enumerate(links[goal]) if link.get("urlEn") == f"/{artifact}"]
        records.append({
            "ownerGoalId": goal, "resourceId": f"goal-resource:{goal}:{place}:en", "artifactPath": artifact,
            "declaredProvider": provider, "originProvider": provider, "declaredLicense": link["license"], "techniqueKind": "own-program",
            "output": {**output, "publicPath": f"app/public/{artifact}"}, "prompt": bound(source.replace(".png", ".prompt.md")),
            "programPath": program["path"], "programSha256": program["sha256"],
            "command": ["python3", "-B", program["path"], "--goal", goal, "--edition", "en", "--output", f"tmp/renderer-replay/{goal}.en.png"],
            "reproduction": "byte-identical", "measuredReplaySha256": output["sha256"], "measuredReplayBytes": output["bytes"],
            "sourceMetadataPath": f"{folder}/{file.name}", "rightsDecision": "pending-human-review",
        })
    files = [program, *(bound(f"{folder}/{file.name}") for file in plans)]
    (HERE / name).write_text(json.dumps({"schemaVersion": 1, "files": files, "records": records}, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    return f'"{folder}/{name}": "{bound(f"{folder}/{name}")["sha256"]}",'


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--goal")
    parser.add_argument("--edition", choices=["en"])
    parser.add_argument("--output", type=Path)
    parser.add_argument("--manifest")
    args = parser.parse_args()
    if args.manifest:
        print(manifest(args.manifest))
    elif args.goal and args.edition and args.output:
        args.output.parent.mkdir(parents=True, exist_ok=True)
        args.output.write_bytes(draw(json.loads((HERE / f"{args.goal}.json").read_bytes())))
    else:
        parser.error("name --goal, --edition and --output, or --manifest")


if __name__ == "__main__":
    main()
