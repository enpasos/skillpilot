"""Reproduce the archived M01/M02 drawings from retained original source bytes."""
from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import shutil
import sys
import tempfile

HERE = Path(__file__).resolve().parent
SVG = {"adcac2a7", "350fc8b1", "8e1b0d9c", "58fda9b4"}
PILLOW = {
    "eda3a298": ("mc2", "sinus"),
    "3bf1ce9e": ("mc2", "logarithm"),
    "72dfc164": ("mc3", "combination"),
    "a9fde754": ("mc3", "piercing"),
}
COMPOSITE = "4ae9e316"


def reproduce(goal_id: str, output: Path) -> None:
    if output.exists():
        raise ValueError("Refusing to replace an existing replay output")
    manifest = json.loads((HERE / "manifest.json").read_text())
    if goal_id not in {row["ownerGoalId"] for row in manifest["records"]}:
        raise ValueError("Unknown retained goal ID")
    prefix = goal_id.split("-")[0]
    sys.path.insert(0, str(HERE / "programs"))
    with tempfile.TemporaryDirectory(prefix="math-p3-renderer-") as tmp:
        work = Path(tmp)
        (work / "new").mkdir()
        (work / "previews").mkdir()
        os.environ["SKILLPILOT_RENDER_WORK"] = str(work)
        for batch in (2, 3):
            folder = work / f"mathematik-sekii-{batch}"
            folder.mkdir()
            shutil.copyfile(HERE / f"math-sekii-{batch}.json", folder / "input.json")
        generated = work / "new" / (goal_id + ".png")
        if prefix in SVG:
            from rasterize_svg import rasterize
            rasterize((HERE / "svg" / (prefix + ".svg")).read_text(), generated)
        elif prefix in PILLOW:
            import mc2
            import mc3
            functions = {
                ("mc2", "sinus"): mc2.sinus,
                ("mc2", "logarithm"): mc2.logarithm,
                ("mc3", "combination"): mc3.combination,
                ("mc3", "piercing"): mc3.piercing,
            }
            functions[PILLOW[prefix]]()
        elif prefix == COMPOSITE:
            batch = work / "composite-2"
            (batch / "art").mkdir(parents=True)
            shutil.copyfile(HERE / "composite/4ae9e316.raw.png", batch / "art/7.png")
            shutil.copyfile(HERE / "composite/prompt.json", batch / "prompts.json")
            os.environ.setdefault("MPLCONFIGDIR", str(work / "matplotlib"))
            # Import executes only the retained, fixed composition row.
            import composite_4ae9e316  # noqa: F401
        else:
            raise ValueError("Unknown retained drawing kind")
        output.parent.mkdir(parents=True, exist_ok=True)
        with output.open("xb") as target, generated.open("rb") as source:
            shutil.copyfileobj(source, target)


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--goal", required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    reproduce(args.goal, args.output)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
