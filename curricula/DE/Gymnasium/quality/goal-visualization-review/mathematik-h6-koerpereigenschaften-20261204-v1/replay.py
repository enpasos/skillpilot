"""Reproduce the cube figure using the registered December 3 drawing."""
import argparse
import hashlib
from pathlib import Path
import runpy

GOAL = "636b3e2d-c687-5469-8850-e085df06878d"
PROGRAM = Path(__file__).resolve().parents[1] / "math-phase2-20261203-renderer-v1/programs/geometry.py"
PROGRAM_DIGEST = "a8f95bab4977781d55a90c7b7dba296b49b77087c1aa63d674af4e5535598207"


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--goal", choices=[GOAL], required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    if hashlib.sha256(PROGRAM.read_bytes()).hexdigest() != PROGRAM_DIGEST:
        raise ValueError("Registered geometry drawing differs")
    image = runpy.run_path(str(PROGRAM))["faces"]().im
    args.output.parent.mkdir(exist_ok=True, parents=True)
    with args.output.open("xb") as output:
        image.save(output, format="PNG")


if __name__ == "__main__":
    main()
