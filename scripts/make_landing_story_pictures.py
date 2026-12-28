#!/usr/bin/env python3
"""The pictures of the story on the start page (app/src/components/landingStory).

  python3 scripts/make_landing_story_pictures.py [repository with the goal pictures]    needs Pillow

scripts/config/landing-story-pictures.json names the goal behind every card and the part of its picture without words, as
shares of its width and height: left, top, width. The cards lie on sheets, so that a slow line needs few requests: first
one small sheet with all cards, then the sharp ones.
"""
import json
import sys
from pathlib import Path

from PIL import Image

REPO = Path(__file__).resolve().parents[1]
SOURCE = Path(sys.argv[1]) if len(sys.argv) > 1 else REPO
TARGET = REPO / "app/public/images/story"
CONFIG = json.loads((REPO / "scripts/config/landing-story-pictures.json").read_text(encoding="utf-8"))


def goal_pictures() -> dict[str, Path]:
    found = {}
    for landscape in (SOURCE / "curricula/DE/Gymnasium/canonical").glob("*.json"):
        for goal in json.loads(landscape.read_text(encoding="utf-8")).get("goals", []):
            for link in goal.get("resourceLinks") or []:
                if "goal-visualization" in (link.get("type"), link.get("resourceType")):
                    found[goal["id"][:8]] = SOURCE / f"app/public{link['url']}"
    return found


def sheet(name: str, cards: list, columns: int, size: tuple[int, int], quality: int) -> None:
    rows = -(-len(cards) // columns)
    image = Image.new("RGB", (columns * size[0], rows * size[1]), "white")
    for index, card in enumerate(cards):
        with Image.open(PICTURES[card["goal"]]) as picture:
            left, top, width = card["part"]
            left, top, width = left * picture.width, top * picture.height, width * picture.width
            part = picture.convert("RGB").crop(tuple(map(round, (left, top, left + width, top + width / 1.5))))
        image.paste(part.resize(size, Image.LANCZOS), (index % columns * size[0], index // columns * size[1]))
    save(image, name, quality)


def save(image, name: str, quality: int) -> None:
    file = TARGET / f"{name}.webp"
    image.save(file, "WEBP", quality=quality, method=6)
    print(f"{file.name}: {image.width} x {image.height}, {file.stat().st_size // 1024} KB")


PICTURES = goal_pictures()
TARGET.mkdir(parents=True, exist_ok=True)
sheet("cards-small", CONFIG["path"] + CONFIG["surroundings"], 8, (84, 56), 46)
sheet("cards-path", CONFIG["path"], 4, (450, 300), 74)
sheet("cards-surroundings", CONFIG["surroundings"], 6, (300, 200), 60)
