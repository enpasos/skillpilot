"""Rasterize the reviewed repository-authored SVG in its measured Chrome version."""
from pathlib import Path
import argparse, os, shutil, subprocess

HERE = Path(__file__).resolve().parent
GOAL = "879f9c84-d6fb-58c3-b219-696e0070d67f"
VERSION = "Google Chrome for Testing 151.0.7922.34"

def reproduce(goal: str, output: Path) -> None:
    if goal != GOAL or output.exists():
        raise ValueError("Unknown owner or existing output")
    # The reviewed version is required, not a substitute installed browser.
    browser = os.environ.get("SKILLPILOT_CHROMIUM") or str(
        Path.home() / ".cache/ms-playwright/chromium-1234/chrome-linux64/chrome")
    if not Path(browser).is_file() or subprocess.check_output(
        [browser, "--version"], text=True).strip() != VERSION:
        raise ValueError("Exact reviewed Chrome version required (SKILLPILOT_CHROMIUM)")
    output = output.resolve()
    output.parent.mkdir(parents=True, exist_ok=True)
    subprocess.run([browser, "--headless", "--no-sandbox", "--disable-gpu",
        "--hide-scrollbars", "--force-device-scale-factor=1",
        "--window-size=1600,900", "--screenshot="+str(output),
        (HERE / "repo-native-geometry-v1.svg").as_uri()], check=True)

if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--goal", required=True)
    parser.add_argument("--output", type=Path, required=True)
    args = parser.parse_args()
    reproduce(args.goal, args.output)
