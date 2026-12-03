"""Replay a registered didactic Physics illustration into a fresh output file."""
import argparse
from pathlib import Path
import subprocess
import sys

ROOT = Path(__file__).resolve().parent
APPROVED_PROGRAMS = {
    "24b4686a-e8a6-4583-8952-33e6f653c2a3": "fachgrafik/replay.py",
    "327302e3-5b36-46f8-9c16-73f24583b0eb": "kraefte.py",
    "41d35667-0296-5f84-bc12-202ffc440be0": "fachgrafik/replay.py",
    "455c65ca-814a-56ad-918a-013155883c52": "fachgrafik/replay.py",
    "45bbdf6b-6372-5b6a-b7e4-be15a0eb4b83": "fachgrafik/replay.py",
    "5308de76-79f0-44f4-8cb7-fc9de4772217": "kraefte.py",
    "581c0766-b84b-54cb-b8b6-375310329a41": "kraefte.py",
    "5ea765ac-c279-551a-8a94-a07da2381e5b": "kraefte.py",
    "67ffd0f0-a5ab-518f-8c45-4c0e7eb18390": "kraefte.py",
    "9ac4973a-21d5-48a5-90b4-eb90e10391ae": "fachgrafik/replay.py",
    "d61ea362-f6c3-5eab-ac30-2d0e265ac0f6": "fachgrafik/replay.py",
    "e11b2ee9-e528-4857-9ecd-59bd460fba81": "fachgrafik/replay.py"
}

def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--goal", required=True, choices=sorted(APPROVED_PROGRAMS))
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    if args.output.exists():
        raise FileExistsError(args.output)
    args.output.parent.mkdir(exist_ok=True, parents=True)
    subprocess.run([sys.executable, "-B", str(ROOT / APPROVED_PROGRAMS[args.goal]), "--goal", args.goal, "--output", str(args.output.resolve())], check=True)

if __name__ == "__main__":
    main()
