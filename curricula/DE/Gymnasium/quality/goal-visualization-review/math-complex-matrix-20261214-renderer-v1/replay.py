"""Render the two basis images directly from the archived vector drawing."""
from __future__ import annotations

import argparse
from pathlib import Path
import subprocess

GOAL = "eda8580e-1f10-5dbd-9aaf-92367f40a6bd"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--goal", choices=[GOAL], required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    source = Path(__file__).resolve().parent / "svg" / "eda8580e.svg"
    png = subprocess.check_output(["rsvg-convert", "-w", "1600", str(source)])
    args.output.parent.mkdir(exist_ok=True, parents=True)
    with args.output.open("xb") as target:
        target.write(png)


if __name__ == "__main__":
    main()
