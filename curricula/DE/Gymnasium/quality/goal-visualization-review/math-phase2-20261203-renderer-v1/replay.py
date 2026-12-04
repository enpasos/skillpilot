"""Draw one registered Mathematics illustration with its original Pillow program."""
import argparse
from pathlib import Path
import runpy

PROGRAMS = {
    "0c8b59cb-62c0-5cc7-afd0-7e6e89cbee43": "functions.py",
    "1b664036-3c29-5d94-9f42-97069aaa2c53": "functions.py",
    "30c013ac-5164-4c3c-8bc1-9a10b2f49533": "revisions.py",
    "34200b88-c616-58f6-aa03-efb9fd766f88": "geometry.py",
    "47d8d47c-7c59-5394-9098-11d9ad3723f1": "geometry.py",
    "491e0858-e977-516e-a339-1cc2f9e9690f": "geometry.py",
    "57fbbf31-9b8c-5408-9af5-fbc73acd12bb": "geometry.py",
    "5dbf149c-d335-552c-a918-768a12e09201": "revisions.py",
    "74d29d0c-80b3-4d46-a5f5-3c2f609e8483": "geometry.py",
    "772b11c9-1348-5ab9-bc3f-458c46b312b6": "functions.py",
    "7bd8f022-5002-5610-994c-a9cec1890558": "revisions.py",
    "a4246bef-647c-582f-aaa5-8ccd3120e7ef": "geometry.py",
    "ae3483e3-4712-56a1-a881-2e1f8a1a8df9": "functions.py",
    "b88cbf71-5e3e-55e3-ba94-6789408d38d6": "functions.py",
    "c9eb293a-9be7-4a3d-8cd0-a1d885a3fdc1": "geometry.py",
    "cdf49335-cebf-54b4-9f52-50d5badabe2f": "geometry.py",
    "f14e1643-ad8d-5235-a832-97987fa18489": "functions.py"
}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--goal", choices=sorted(PROGRAMS), required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    program = Path(__file__).parent / "programs" / PROGRAMS[args.goal]
    draw = runpy.run_path(str(program))["FUNCS"][args.goal[:8]]
    picture = draw().im
    args.output.parent.mkdir(exist_ok=True, parents=True)
    with args.output.open("xb") as output:
        picture.save(output, format="PNG")


if __name__ == "__main__":
    main()
