# SPDX-License-Identifier: Apache-2.0
"""Rebuild the complex point from its coordinates and compare the archived SVG before rasterization."""
from __future__ import annotations

import argparse
from pathlib import Path
import runpy
import tempfile

HERE = Path(__file__).resolve().parent
GOAL = "b2fab23f-4b80-5f94-97a8-4e821a1bb642"


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--goal", choices=[GOAL], required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    drawings = runpy.run_path(str(HERE / "drawings.py"))
    svg = drawings["BUILDERS"][args.goal]().encode("utf-8")
    if svg != (HERE / "svg" / "b2fab23f.svg").read_bytes():
        raise ValueError("Computed SVG differs from the archived drawing of the complex coordinate pair")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="complex-") as directory:
        generated = Path(directory) / "drawing.png"
        drawings["render"](svg, generated)
        with args.output.open("xb") as target:
            target.write(generated.read_bytes())


if __name__ == "__main__":
    main()
