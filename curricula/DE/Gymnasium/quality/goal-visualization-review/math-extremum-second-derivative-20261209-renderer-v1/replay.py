"""Reproduce the two extremum drawings of 9 December 2026 from their program and archived SVG bytes."""
from __future__ import annotations

import argparse
import hashlib
from pathlib import Path
import runpy
import tempfile

HERE = Path(__file__).resolve().parent
GOALS = {
    "d2b8f4e7-2418-412b-881f-917f04d26fca": "svg/d2b8f4e7.svg",
    "d5feba00-4336-4f26-8dba-0537a797eddb": "svg/d5feba00.svg",
}


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--goal", choices=sorted(GOALS), required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    drawings = runpy.run_path(str(HERE / "drawings.py"))
    svg = drawings["BUILDERS"][args.goal]().encode("utf-8")
    archived = (HERE / GOALS[args.goal]).read_bytes()
    if hashlib.sha256(svg).digest() != hashlib.sha256(archived).digest():
        raise ValueError("Computed SVG differs from the archived SVG")
    if args.output.exists():
        raise ValueError("Refusing to replace an existing replay output")
    args.output.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(prefix="extremum-render-") as tmp:
        generated = Path(tmp) / "drawing.png"
        drawings["render"](svg, generated)
        with args.output.open("xb") as target:
            target.write(generated.read_bytes())
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
