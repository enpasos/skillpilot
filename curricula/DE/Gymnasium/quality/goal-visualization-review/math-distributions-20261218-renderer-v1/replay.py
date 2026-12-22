"""Recalculate one probability diagram with the reviewed Canvas 2D program."""
import argparse
from pathlib import Path
import subprocess

GOALS = (
    "5927ca6a-91d5-4541-84e9-833bbb2cd7df",
    "837b015a-c2a2-5f31-831c-ae16ee2ee6ce",
    "d8305a49-6d45-52aa-ab88-9163c3b9f198",
)


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--goal", choices=GOALS, required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    source = Path(__file__).resolve().with_name("plots.mjs")
    png = subprocess.check_output(["node", str(source), args.goal[:8]])
    if not png.startswith(b"\x89PNG\r\n\x1a\n"):
        raise ValueError("Canvas did not return a PNG")
    args.output.parent.mkdir(exist_ok=True, parents=True)
    with args.output.open("xb") as target:
        target.write(png)


if __name__ == "__main__":
    main()
