"""Render the number line at its original 1200 by 800 pixels."""
import argparse
from pathlib import Path
import subprocess


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--goal", required=True, choices=["d21d3651-bec2-5511-a63b-379438f8d648"])
    parser.add_argument("--output", required=True, type=Path)
    output = parser.parse_args().output
    svg = Path(__file__).with_name("start.svg")
    output.parent.mkdir(parents=True, exist_ok=True)
    data = subprocess.run(["rsvg-convert", str(svg)], check=True, stdout=subprocess.PIPE).stdout
    with output.open("xb") as file:
        file.write(data)


if __name__ == "__main__":
    main()
