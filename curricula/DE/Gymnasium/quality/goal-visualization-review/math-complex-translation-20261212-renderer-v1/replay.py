# SPDX-License-Identifier: Apache-2.0
"""Rebuild the two displacements from one point and compare the archived SVG before rasterization."""
from __future__ import annotations

import argparse
from pathlib import Path
import runpy
import tempfile

HERE = Path(__file__).resolve().parent
GOAL = "f198e1c7-2c58-4c41-a444-7b3b4040b07e"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--goal", choices=[GOAL], required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    drawings = runpy.run_path(str(HERE / "drawings.py"))
    svg = drawings["BUILDERS"][args.goal]().encode("utf-8")
    if svg != (HERE / "svg" / "f198e1c7.svg").read_bytes():
        raise ValueError("Computed SVG differs from the archived drawing of the opposite displacements")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="complex-") as directory:
        generated = Path(directory) / "drawing.png"
        drawings["render"](svg, generated)
        with args.output.open("xb") as target:
            target.write(generated.read_bytes())


if __name__ == "__main__":
    main()
