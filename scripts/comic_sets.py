#!/usr/bin/env python3
"""The idea-comic sets of the repository, read from their manifests.

One manifest (`oer-handouts.json`) describes the comics of one unit of one course. The list of
manifests is `scripts/config/comic-sets.json`; a new unit or course is a new line there. Everything
the public pages, the printable PDFs, the sitemap and the app's index show is read from these
manifests and from nothing else. Python standard library only.
"""

from __future__ import annotations

import json
import re
from dataclasses import dataclass
from pathlib import Path

SCRIPT_DIR = Path(__file__).resolve().parent
PROJECT_ROOT = SCRIPT_DIR.parent
REGISTRY = SCRIPT_DIR / "config" / "comic-sets.json"
PUBLIC_COMICS_DIR = PROJECT_ROOT / "app" / "public" / "comics"

SLUG = re.compile(r"^[a-z0-9]+(?:-[a-z0-9]+)*$")
LANGUAGE = re.compile(r"^[a-z]{2}$")
GOAL_ID = re.compile(r"^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$")
# `/comics/katex` holds KaTeX's stylesheet and fonts for the formulas of the pages.
RESERVED_COURSE_SLUGS = {"katex"}


@dataclass(frozen=True)
class ComicSet:
    manifest_path: Path
    manifest: dict

    @property
    def source_dir(self) -> Path:
        return self.manifest_path.parent

    @property
    def course_slug(self) -> str:
        return self.manifest["courseSlug"]

    @property
    def unit_slug(self) -> str:
        return self.manifest["unitSlug"]

    @property
    def languages(self) -> list[str]:
        return list(self.manifest["languages"])

    @property
    def first_language(self) -> str:
        return self.manifest["firstLanguage"]

    @property
    def origin(self) -> str:
        return self.manifest["baseWebOrigin"].rstrip("/")

    @property
    def comics(self) -> list[dict]:
        return sorted(self.manifest["handouts"], key=lambda item: int(item["order"]))

    @property
    def signature(self) -> str | None:
        """What published images show in the strip under the last panel.

        The reviewed original carries the mark of the image service there. A manifest without
        `frame` publishes the images as they are.
        """
        frame = self.manifest.get("frame")
        return frame["signature"] if frame else None

    @property
    def signature_box(self) -> tuple[int, int, int, int] | None:
        frame = self.manifest.get("frame")
        if not frame:
            return None
        x0, y0, x1, y1 = frame["signatureBoxPx"]
        return int(x0), int(y0), int(x1), int(y1)

    @property
    def unit_path(self) -> str:
        return f"/comics/{self.course_slug}/{self.unit_slug}"

    @property
    def public_dir(self) -> Path:
        return PUBLIC_COMICS_DIR / self.course_slug / self.unit_slug

    def language_suffix(self, lang: str) -> str:
        """The first language of a course has the bare address; every other one adds its code."""
        return "" if lang == self.first_language else f"/{lang}"

    def unit_page_path(self, lang: str) -> str:
        return f"{self.unit_path}{self.language_suffix(lang)}"

    def comic_page_path(self, comic: dict, lang: str) -> str:
        return f"{self.unit_path}/{comic['routeSlug']}{self.language_suffix(lang)}"

    def asset_path(self, comic: dict, lang: str, suffix: str) -> str:
        return f"{self.unit_path}/{comic['assetSlug']}.{lang}.{suffix}"

    def has_edition(self, comic: dict, lang: str) -> bool:
        return lang in comic and (self.source_dir / f"{comic['assetSlug']}.{lang}.png").is_file()


def _check(comic_set: ComicSet) -> None:
    manifest = comic_set.manifest
    where = str(comic_set.manifest_path.relative_to(PROJECT_ROOT))
    if manifest.get("schemaVersion") != 2:
        raise ValueError(f"{where}: schemaVersion 2 expected")
    for slug in (comic_set.course_slug, comic_set.unit_slug):
        if not SLUG.match(slug) or LANGUAGE.match(slug):
            raise ValueError(f"{where}: '{slug}' is no valid course or unit slug")
    if comic_set.course_slug in RESERVED_COURSE_SLUGS:
        raise ValueError(f"{where}: '{comic_set.course_slug}' is reserved below /comics")
    languages = comic_set.languages
    if not languages or any(not LANGUAGE.match(lang) for lang in languages):
        raise ValueError(f"{where}: languages must be two-letter codes")
    if comic_set.first_language not in languages:
        raise ValueError(f"{where}: firstLanguage must be one of languages")
    seen: set[str] = set()
    for comic in manifest["handouts"]:
        slug = comic["routeSlug"]
        # A two-letter last segment of an address is always a language, never a comic.
        if not SLUG.match(slug) or LANGUAGE.match(slug) or slug in seen:
            raise ValueError(f"{where}: '{slug}' is no valid or no unique comic slug")
        seen.add(slug)
        learner = comic.get("learner", "Mia")
        if not isinstance(learner, str) or not learner.strip():
            raise ValueError(f"{where}: '{slug}' learner must be a non-empty name")


def load_comic_sets() -> list[ComicSet]:
    registry = json.loads(REGISTRY.read_text(encoding="utf-8"))
    sets: list[ComicSet] = []
    for entry in registry["manifests"]:
        path = PROJECT_ROOT / entry
        comic_set = ComicSet(path, json.loads(path.read_text(encoding="utf-8")))
        _check(comic_set)
        sets.append(comic_set)
    keys = [(s.course_slug, s.unit_slug) for s in sets]
    if len(keys) != len(set(keys)):
        raise ValueError("comic-sets.json names one course unit twice")
    check_one_goal_per_comic(sets)
    return sets


def check_one_goal_per_comic(sets: list[ComicSet]) -> None:
    """A comic shows the idea of exactly one learning goal, and a goal has at most one comic.

    The goal stays when a course is cut anew into building blocks, so its comic goes with it
    into every view that holds the goal (Product Owner, 18 December 2026).
    """
    owners: dict[str, str] = {}
    for comic_set in sets:
        where = str(comic_set.manifest_path.relative_to(PROJECT_ROOT))
        for comic in comic_set.comics:
            goal_id = comic.get("goalId")
            if not isinstance(goal_id, str) or not GOAL_ID.match(goal_id):
                raise ValueError(f"{where}: '{comic['routeSlug']}' must name exactly one learning goal (goalId)")
            if goal_id in owners:
                raise ValueError(f"{where}: '{comic['routeSlug']}' names goal {goal_id}, which already has the comic {owners[goal_id]}")
            owners[goal_id] = f"{comic_set.unit_path}/{comic['routeSlug']}"
