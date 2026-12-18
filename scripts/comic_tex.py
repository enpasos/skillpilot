#!/usr/bin/env python3
"""Formulas in the texts of the idea comics, typeset with the application's KaTeX.

A text of a comic manifest writes every formula in TeX between `$…$` (`$$…$$` for a displayed
formula, `\\$` for a dollar sign), read the way the application's `splitMath` reads it. Pages and
printable sheets show each formula set by KaTeX; fields only machines read (page title, meta
description, structured data, sitemap, catalog, PDF metadata, image descriptions) carry the
authored text unchanged.

`html()` escapes the prose of a text and replaces each formula by KaTeX's markup. KaTeX runs in
node (`render_katex.mjs`, with the KaTeX of `app/node_modules`): `prepare()` typesets every formula
of a build in one call, and a formula KaTeX refuses stops the build with the text it came from.
"""

from __future__ import annotations

import html as html_lib
import json
import re
import shutil
import subprocess
from pathlib import Path
from typing import Iterable, Iterator

from comic_sets import PROJECT_ROOT, ComicSet

RENDERER = Path(__file__).resolve().parent / "render_katex.mjs"
KATEX_DIST = PROJECT_ROOT / "app" / "node_modules" / "katex" / "dist"

# An escaped dollar, a displayed formula, an inline formula: app/src/utils/mathSegments.ts.
TOKEN = re.compile(r"\\\$|\$\$([\s\S]+?)\$\$|\$([^$\n]+?)\$")

# Every text of a comic edition a person reads on its page or its sheet. The image description
# (`altText`) stays plain, because a screen reader reads it aloud; the keywords are metadata.
VISIBLE_FIELDS = ("title", "goalTitle", "summary", "coreIdea", "stumblingBlock", "openQuestion",
                  "openQuestionAnswer", "prerequisites", "curriculumAnchor")
LEARNING_PATH_FIELDS = ("before", "current", "next")
# Texts of a manifest that headings and kickers show.
VISIBLE_MANIFEST_FIELDS = ("courseTitle", "unitTitle")


class KatexError(ValueError):
    """KaTeX refused a formula of a comic text."""


def split(text: str) -> list[tuple[str, str, bool]]:
    """The text as ("text", prose, False) and ("math", tex, display) pieces, in order."""
    pieces: list[tuple[str, str, bool]] = []
    prose = ""
    last = 0
    for match in TOKEN.finditer(text):
        prose += text[last:match.start()]
        last = match.end()
        if match.group(0) == "\\$":
            prose += "$"
            continue
        if prose:
            pieces.append(("text", prose, False))
        prose = ""
        if match.group(1) is not None:
            pieces.append(("math", match.group(1).strip(), True))
        else:
            pieces.append(("math", match.group(2), False))
    prose += text[last:]
    if prose:
        pieces.append(("text", prose, False))
    return pieces


def formulas(text: str) -> list[tuple[str, bool]]:
    return [(value, display) for kind, value, display in split(text) if kind == "math"]


def visible_texts(comic_set: ComicSet) -> Iterator[tuple[str, str]]:
    """Every text of a set that pages and sheets show, as (where, text)."""
    manifest = comic_set.manifest
    for field in VISIBLE_MANIFEST_FIELDS:
        for lang, text in (manifest.get(field) or {}).items():
            if isinstance(text, str):
                yield f"{comic_set.unit_slug}/{lang}/{field}", text
    for comic in comic_set.comics:
        for lang in comic_set.languages:
            edition = comic.get(lang)
            if not isinstance(edition, dict):
                continue
            where = f"{comic_set.unit_slug}/{comic['routeSlug']}/{lang}"
            for field in VISIBLE_FIELDS:
                if isinstance(edition.get(field), str):
                    yield f"{where}/{field}", edition[field]
            path = edition.get("learningPath") or {}
            for field in LEARNING_PATH_FIELDS:
                if isinstance(path.get(field), str):
                    yield f"{where}/learningPath.{field}", path[field]
            for index, panel in enumerate(edition.get("panels") or []):
                if isinstance(panel, str):
                    yield f"{where}/panels[{index}]", panel


_typeset: dict[tuple[str, bool], str] = {}


def _run_katex(items: list[tuple[str, bool]]) -> list[dict]:
    node = shutil.which("node")
    if node is None:
        raise KatexError("node is needed to typeset the formulas of the idea comics")
    payload = json.dumps([{"tex": tex, "display": display} for tex, display in items], ensure_ascii=False)
    done = subprocess.run([node, str(RENDERER)], input=payload, capture_output=True, text=True, encoding="utf-8")
    if done.returncode != 0:
        raise KatexError(f"{RENDERER.name} failed: {done.stderr.strip() or done.returncode}")
    results = json.loads(done.stdout)
    if len(results) != len(items):
        raise KatexError(f"{RENDERER.name} answered {len(results)} of {len(items)} formulas")
    return results


def check(texts: Iterable[tuple[str, str]]) -> list[str]:
    """Typeset every formula of the labelled texts in one node call; name each place KaTeX refuses."""
    texts = list(texts)
    pending = dict.fromkeys(key for _, text in texts for key in formulas(text) if key not in _typeset)
    refused: dict[tuple[str, bool], str] = {}
    if pending:
        for key, result in zip(pending, _run_katex(list(pending))):
            if "html" in result:
                _typeset[key] = result["html"]
            else:
                refused[key] = str(result.get("error"))
    return [
        f"{where}: KaTeX cannot typeset ${key[0]}$: {refused[key]}"
        for where, text in texts for key in formulas(text) if key in refused
    ]


def prepare(texts: Iterable[tuple[str, str]]) -> None:
    """Typeset every formula of the labelled texts at once; a refused formula stops the build."""
    problems = check(texts)
    if problems:
        raise KatexError("Formulas of the idea comics that KaTeX refuses:\n" + "\n".join(problems))


def html(text: str, where: str = "comic text") -> str:
    """The text as HTML: escaped prose, each formula as KaTeX markup."""
    if any(key not in _typeset for key in formulas(text)):
        prepare([(where, text)])
    return "".join(
        _typeset[(value, display)] if kind == "math" else html_lib.escape(value, quote=True)
        for kind, value, display in split(text)
    )


def has_math(text: str) -> bool:
    return bool(formulas(text))


def copy_assets(target: Path) -> None:
    """Put KaTeX's stylesheet and fonts below `target` (`katex.min.css`, `fonts/`), as they ship."""
    target.mkdir(parents=True, exist_ok=True)
    shutil.copy2(KATEX_DIST / "katex.min.css", target / "katex.min.css")
    fonts = target / "fonts"
    if fonts.exists():
        shutil.rmtree(fonts)
    shutil.copytree(KATEX_DIST / "fonts", fonts)
