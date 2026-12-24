"""Recalculate one drawing of points and boxes in space with the reviewed Canvas 2D program."""
import argparse
from pathlib import Path
import subprocess

GOALS = (
    "19f170e4-b88f-4c06-b72a-ce6923748bb4",
    "f242a3e8-55a3-492e-8354-b81b24cdbb78",
    "57f6d5e4-7c24-4e70-9cf6-737f01d79914",
    "075f1ef2-6860-4b20-9df2-878157eb395e",
    "aae119f2-925f-5fc1-b795-b52c9e980863",
    "7680701b-35e3-519e-beaa-09753e733756",
    "d81d888c-6ffa-5751-8a4b-ce2ff3085071",
    "eb6bfdd9-3cbe-51b5-9798-a741bdc2782e",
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
