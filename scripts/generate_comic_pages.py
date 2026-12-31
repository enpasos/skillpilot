#!/usr/bin/env python3
"""Generate the public pages of the idea comics as static files.

Every comic edition gets one page the server delivers complete (no script is needed to read it),
every unit and every course gets an overview, and the collection is the choice of a course. It also
gets its sitemap and a machine-readable catalog. All of it is read from the comic manifests
(`comic_sets.py`), so a further unit, course or language is a manifest and nothing here.

The visible page stays small on purpose: title, one sentence, the printable sheet, the comic,
Pilot's question with its answer, and the way on. What search engines, directories of open
educational resources and AI assistants need stands in the head as machine-readable tags.

Every formula a visitor reads is set by KaTeX (`comic_tex.py`); the fields only machines read carry
the authored text with its TeX between `$…$` unchanged.

Python standard library, and node with the KaTeX of `app/node_modules` for the formulas.
"""

from __future__ import annotations

import argparse
import html
import json
from itertools import zip_longest
from pathlib import Path

import comic_tex
from comic_sets import PROJECT_ROOT, PUBLIC_COMICS_DIR, ComicSet, load_comic_sets

APP_INDEX = PROJECT_ROOT / "app" / "src" / "generated" / "comicIndex.ts"

GENERATED_NOTICE = "<!-- Generated artifact: scripts/generate_comic_pages.py. Do not edit by hand. -->"
PUBLISHER = "SkillPilot"
LOCALES = {"de": "de_DE", "en": "en_US"}
# The address without a language of its own, used where a visitor's language is unknown.
DEFAULT_LANGUAGE = "en"
DIGITAL_SOURCE = "https://schema.org/CompositeWithTrainedAlgorithmicMediaDigitalSource"
# The box of the start page that offers the comics (`app/src/components/PublicLandingPanels.tsx`).
COLLECTION_OFFER = "/#teaching"
# The folder of a visitor's own school system below `curricula/`: its courses stand first in the choice.
HOME_FOLDERS = {"de": "DE", "en": "US"}
# How many comics a course shows of itself in the choice.
FAN_SIZE = 3
# KaTeX's stylesheet and fonts, copied below the comics as they ship (`comic_tex.copy_assets`).
KATEX_FOLDER = "katex"
KATEX_STYLESHEET = f"/comics/{KATEX_FOLDER}/katex.min.css"

TEXTS = {
    "de": {
        "collection": "Ideen-Comics",
        "collectionLead": "Eine Idee, ein Comic, ein Blatt zum Ausdrucken. Frei nutzbar im Unterricht.",
        "comicCount": "{count} Comics",
        "comicOf": "Comic {index} von {total}",
        "pdf": "PDF zum Ausdrucken",
        "pdfNote": "2 Seiten: Comic und Hinweise für Lehrkräfte · A4 und US Letter · frei nutzbar (CC BY 4.0)",
        "question": "Pilots Frage",
        "showAnswer": "Antwort zeigen",
        "pilot": "Pilot erklärt es {learner}. Auf SkillPilot erklärt er es dir.",
        "learn": "Mit Pilot weiterlernen",
        "nextComic": "Nächster Comic",
        "allComics": "Alle Comics",
        "unitComics": "Alle Comics dieser Einheit",
        "youAreHere": "Du bist hier",
        "asText": "Der Comic als Text",
        "license": "Blatt und Texte: CC BY 4.0 SkillPilot.",
        "imprint": "Impressum",
        "privacy": "Datenschutz",
        "titleTail": "Comic mit Blatt zum Ausdrucken",
        "descriptionTail": "Comic mit druckbarem PDF und Hinweisen für Lehrkräfte, frei nutzbar (CC BY 4.0).",
        "resourceTypes": ["Comic", "Arbeitsblatt"],
        "educationalUse": ["Unterrichtseinstieg", "Selbststudium"],
        "pdfName": "{title} (Blatt zum Ausdrucken, PDF)",
        "languageName": "Deutsch",
        "notFoundTitle": "Diesen Comic gibt es nicht",
        "notFoundLead": "Die Adresse führt zu keinem Comic.",
    },
    "en": {
        "collection": "Idea comics",
        "collectionLead": "One idea, one comic, one printable sheet. Free to use in class.",
        "comicCount": "{count} comics",
        "comicOf": "Comic {index} of {total}",
        "pdf": "Printable PDF",
        "pdfNote": "2 pages: comic and notes for teachers · A4 and US Letter · free to use (CC BY 4.0)",
        "question": "Pilot's question",
        "showAnswer": "Show the answer",
        "pilot": "Pilot explains it to {learner}. On SkillPilot he explains it to you.",
        "learn": "Keep learning with Pilot",
        "nextComic": "Next comic",
        "allComics": "All comics",
        "unitComics": "All comics of this unit",
        "youAreHere": "You are here",
        "asText": "The comic as text",
        "license": "Sheet and texts: CC BY 4.0 SkillPilot.",
        "imprint": "Legal notice",
        "privacy": "Privacy",
        "titleTail": "Comic with printable sheet",
        "descriptionTail": "Comic with a printable PDF and notes for teachers, free to use (CC BY 4.0).",
        "resourceTypes": ["Comic", "Worksheet"],
        "educationalUse": ["Lesson starter", "Self study"],
        "pdfName": "{title} (printable sheet, PDF)",
        "languageName": "English",
        "notFoundTitle": "There is no such comic",
        "notFoundLead": "This address leads to no comic.",
    },
}

DARK = "color-scheme:dark;--bg:#0b1220;--ink:#e2e8f0;--soft:#94a3b8;--line:#1e293b;--card:#111a2c;--link:#7dd3fc"
CSS = """
:root{color-scheme:light;--bg:#fff;--ink:#0f172a;--soft:#475569;--line:#e2e8f0;--card:#f8fafc;--link:#0369a1;--go:#f59e0b;--go-ink:#1c1917}
@media screen and (prefers-color-scheme:dark){:root:not([data-theme=light]){DARK}}
@media screen{:root[data-theme=dark]{DARK}}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:17px/1.55 Inter,"Segoe UI",system-ui,-apple-system,sans-serif}
a{color:var(--link)}
header,main,footer{max-width:44rem;margin:0 auto;padding:0 1.1rem}
header{display:flex;justify-content:space-between;align-items:baseline;gap:1rem;padding-top:.8rem;padding-bottom:.8rem;color:var(--soft);font-size:.92rem;line-height:1.75}
header.stay{position:sticky;top:0;z-index:1;background:var(--bg)}
.brand{white-space:nowrap;font-weight:650;color:var(--ink)}
.brand svg{margin-right:.4rem;vertical-align:-.25em}
.trail ol{margin:0;padding:0;list-style:none}
.trail li{display:inline}
.trail a{padding:.25rem 0}
.trail li:not(:last-child)::after{content:"\\00a0\\203a";content:"\\00a0\\203a" / ""}
h1{margin:0 0 .6rem;font-size:clamp(1.55rem,4.6vw,2.1rem);line-height:1.2}
h2{margin:2.2rem 0 .2rem;font-size:1.2rem;line-height:1.3}
.lead{margin:0 0 1.1rem}
.note{margin:.45rem 0 0;color:var(--soft);font-size:.85rem}
.button{display:inline-block;padding:.7rem 1.15rem;border-radius:.6rem;background:var(--go);color:var(--go-ink);font-weight:650;text-decoration:none}
.button.quiet{background:none;border:1px solid var(--line);color:var(--ink)}
figure{margin:1.4rem 0}
figure img{display:block;width:100%;height:auto;border:1px solid var(--line);border-radius:.5rem;background:#fff}
.box{margin:1.4rem 0;padding:1rem 1.1rem;border:1px solid var(--line);border-radius:.7rem;background:var(--card)}
.box h2{margin:0 0 .3rem;font-size:1rem;color:var(--soft)}
.box p{margin:.3rem 0}
summary{cursor:pointer;color:var(--link);font-weight:600}
details{margin:.7rem 0}
details ul{padding-left:1.1rem}
.go{margin:1.6rem 0;display:flex;flex-wrap:wrap;gap:.7rem;align-items:center}
.go p{flex-basis:100%;margin:0;font-weight:600}
nav.pager{display:flex;justify-content:space-between;gap:1rem;margin:1.6rem 0;padding-top:1rem;border-top:1px solid var(--line);font-size:.95rem}
nav.pager a:last-child{text-align:right}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(9.5rem,1fr));gap:1rem;margin:1rem 0 0;padding:0;list-style:none}
.grid a{display:block;color:var(--ink);text-decoration:none;font-size:.92rem;line-height:1.35}
.grid img{display:block;width:100%;height:auto;margin-bottom:.4rem;border:1px solid var(--line);border-radius:.4rem;background:#fff}
section[id]{scroll-margin-top:5.4rem}
.courses{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,19rem),1fr));gap:1rem;margin:1.5rem 0 0;padding:0;list-style:none}
.courses li{position:relative;display:flex;align-items:center;gap:1rem;padding:1rem;border:1px solid var(--line);border-radius:.9rem;background:var(--card)}
.courses li:hover,.courses li:focus-within{border-color:var(--go)}
.courses h2{margin:0;font-size:1.1rem}
.courses a{color:var(--ink);text-decoration:none}
.courses a::after{content:"";position:absolute;inset:0;border-radius:.9rem}
.fan{--w:clamp(2.6rem,13.5vw,3.4rem);display:flex;flex:none;align-items:center;padding:0 .3rem}
.fan img{width:var(--w);height:auto;border-radius:.25rem;background:#fff;box-shadow:0 2px 8px rgb(0 0 0/.22);transition:transform .25s}
.fan img+img{margin-left:calc(var(--w)/-2)}
.fan :first-child{transform:rotate(-7deg)}
.fan :nth-child(2){z-index:1;width:calc(var(--w)*1.18)}
.fan :nth-child(3){transform:rotate(7deg)}
li:hover .fan :first-child{transform:rotate(-12deg) translateX(-.3rem)}
li:hover .fan :nth-child(3){transform:rotate(12deg) translateX(.3rem)}
@media (prefers-reduced-motion:reduce){.fan img{transition:none}}
footer{margin-top:2.5rem;padding-top:1rem;padding-bottom:2rem;border-top:1px solid var(--line);color:var(--soft);font-size:.82rem}
footer a{color:var(--soft)}
""".strip().replace("DARK", DARK)

# Whoever chose a light or a dark page in the application finds the same here.
THEME_SCRIPT = (
    "try{var t=localStorage.getItem('skillpilot_theme');"
    "if(t==='light'||t==='dark')document.documentElement.dataset.theme=t}catch(e){}"
)

# The printed sheet asks "Your answer to Pilot's question?" beside its QR code, so a visitor who
# scans it lands on the answer. Without this line the page is complete all the same.
QR_SCRIPT = (
    "if(/[?&]via=qr\\b/.test(location.search)){var a=document.getElementById('answer');"
    "if(a){a.open=true;a.parentNode.scrollIntoView()}}"
)

LOGO = (
    '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#f59e0b" stroke-width="2" '
    'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="22" y1="2" x2="11" y2="13"/>'
    '<polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>'
)


def esc(text: object) -> str:
    return html.escape(str(text), quote=True)


def tex(text: str) -> str:
    """A text a visitor reads: escaped prose with every formula set by KaTeX."""
    return comic_tex.html(text)


def katex_stylesheet() -> str:
    version = json.loads((comic_tex.KATEX_DIST.parent / "package.json").read_text(encoding="utf-8"))["version"]
    return f'<link rel="stylesheet" href="{KATEX_STYLESHEET}?v={esc(version)}">'


def page_head(body: list[str], **head_arguments) -> str:
    """The head of a page; it loads KaTeX's stylesheet only where the body sets a formula."""
    if any('class="katex"' in part for part in body):
        head_arguments["extra"] = [*head_arguments["extra"], katex_stylesheet()]
    return head(**head_arguments)


def json_ld(data: dict) -> str:
    body = json.dumps(data, ensure_ascii=False, separators=(",", ":"))
    # "</" would end the script element early.
    return '<script type="application/ld+json">' + body.replace("</", "<\\/") + "</script>"


def organization(origin: str) -> dict:
    return {"@type": "Organization", "name": PUBLISHER, "url": f"{origin}/"}


def load_web_images(comic_set: ComicSet) -> dict[tuple[str, str], dict]:
    path = comic_set.source_dir / "web" / "web-images.json"
    sidecar = json.loads(path.read_text(encoding="utf-8"))
    return {(record["assetSlug"], record["language"]): record["files"] for record in sidecar["records"]}


def editions(comic_set: ComicSet, comic: dict) -> list[str]:
    return [lang for lang in comic_set.languages if comic_set.has_edition(comic, lang)]


def default_language(languages: list[str], first: str) -> str:
    return DEFAULT_LANGUAGE if DEFAULT_LANGUAGE in languages else first


def head(*, lang: str, title: str, description: str, canonical: str, alternates: dict[str, str],
         x_default: str, extra: list[str], robots: str = "index, follow, max-image-preview:large") -> str:
    lines = [
        "<!doctype html>",
        f'<html lang="{lang}">',
        "<head>",
        GENERATED_NOTICE,
        '<meta charset="utf-8">',
        '<meta name="viewport" content="width=device-width, initial-scale=1">',
        f"<title>{esc(title)}</title>",
        f'<meta name="description" content="{esc(description)}">',
        f'<meta name="robots" content="{robots}">',
    ]
    if canonical:
        lines.append(f'<link rel="canonical" href="{esc(canonical)}">')
    for alternate_lang, url in alternates.items():
        lines.append(f'<link rel="alternate" hreflang="{alternate_lang}" href="{esc(url)}">')
    if x_default:
        lines.append(f'<link rel="alternate" hreflang="x-default" href="{esc(x_default)}">')
    lines += extra
    lines += [
        '<link rel="icon" type="image/svg+xml" href="/favicon/favicon.svg">',
        '<link rel="icon" type="image/png" sizes="96x96" href="/favicon/favicon-96x96.png">',
        f"<script>{THEME_SCRIPT}</script>",
        f"<style>{CSS}</style>",
        "</head>",
    ]
    return "\n".join(lines)


def social(*, lang: str, kind: str, title: str, description: str, url: str, image: str, image_alt: str,
           image_size: tuple[int, int], other_languages: list[str]) -> list[str]:
    lines = [
        f'<meta property="og:site_name" content="{PUBLISHER}">',
        f'<meta property="og:type" content="{kind}">',
        f'<meta property="og:title" content="{esc(title)}">',
        f'<meta property="og:description" content="{esc(description)}">',
        f'<meta property="og:url" content="{esc(url)}">',
        f'<meta property="og:locale" content="{LOCALES.get(lang, lang)}">',
    ]
    lines += [f'<meta property="og:locale:alternate" content="{LOCALES.get(o, o)}">' for o in other_languages]
    lines += [
        f'<meta property="og:image" content="{esc(image)}">',
        f'<meta property="og:image:width" content="{image_size[0]}">',
        f'<meta property="og:image:height" content="{image_size[1]}">',
        f'<meta property="og:image:alt" content="{esc(image_alt)}">',
        '<meta name="twitter:card" content="summary_large_image">',
    ]
    return lines


def collection_steps(lang: str) -> list[tuple[str, str]]:
    """The way to the collection: SkillPilot's start page and the collection, each as its name and its address."""
    return [(PUBLISHER, "/"), (TEXTS[lang]["collection"], root_page_path(lang))]


def overviews(comic_set: ComicSet, lang: str) -> list[tuple[str, str]]:
    """The pages above a comic, from the start page down, each as its heading and its address."""
    manifest = comic_set.manifest
    return [
        *collection_steps(lang),
        (manifest["courseTitle"][lang], course_page_path(comic_set, lang)),
        (manifest["unitTitle"][lang], comic_set.unit_page_path(lang)),
    ]


def page_top(lang: str, switches: dict[str, str], above: list[tuple[str, str]], here: str = "", *,
             unit: ComicSet | None = None, stay: bool = False) -> str:
    """The line above every page: the way up to the start page, this page last as plain text, and the languages.

    A step up leads to the place a visitor came from: from the collection to the box of the start page that offers
    it, from a `unit` and its comics to that unit in the overview of the course. On a long page the line stays in
    sight (`stay`).
    """
    start = COLLECTION_OFFER if len(above) == 1 else "/"
    course = course_page_path(unit, lang) if unit else ""
    items = [f'<li><a class="brand" href="{start}">{LOGO}{PUBLISHER}</a></li>']
    for name, address in above[1:]:
        place = f"#{unit.unit_slug}" if unit and address == course else ""
        items.append(f'<li><a href="{esc(address + place)}">{tex(name)}</a></li>')
    if here:
        items.append(f'<li aria-current="page">{tex(here)}</li>')
    links = " · ".join(
        f'<a href="{esc(path)}" hreflang="{other}" lang="{other}">{esc(TEXTS[other]["languageName"])}</a>'
        for other, path in switches.items() if other != lang
    )
    return (
        ('<header class="stay">' if stay else "<header>")
        + f'<nav class="trail" aria-label="{esc(TEXTS[lang]["youAreHere"])}"><ol>{" ".join(items)}</ol></nav>'
        f"<span>{links}</span></header>"
    )


def breadcrumb_list(origin: str, steps: list[tuple[str, str]]) -> dict:
    """The same way up for machines, this page last."""
    return {
        "@type": "BreadcrumbList",
        "itemListElement": [
            {"@type": "ListItem", "position": index + 1, "name": name, "item": origin + address}
            for index, (name, address) in enumerate(steps)
        ],
    }


def footer(lang: str, lines: list[str]) -> str:
    texts = TEXTS[lang]
    legal = f'<a href="/imprint">{esc(texts["imprint"])}</a> · <a href="/privacy">{esc(texts["privacy"])}</a>'
    return "<footer>" + "".join(f"<p>{line}</p>" for line in lines) + f"<p>{legal}</p></footer>"


def unit_heading(comic_set: ComicSet, lang: str) -> str:
    return f"{comic_set.manifest['courseTitle'][lang]} · {comic_set.manifest['unitTitle'][lang]}"


def set_language(comic_set: ComicSet, lang: str) -> str:
    """The language a set is shown in on a page of language `lang`."""
    return lang if lang in comic_set.languages else comic_set.first_language


def render_comic_page(comic_set: ComicSet, comic: dict, lang: str, images: dict) -> str:
    texts = TEXTS[lang]
    manifest = comic_set.manifest
    edition = comic[lang]
    origin = comic_set.origin
    langs = editions(comic_set, comic)
    series = [item for item in comic_set.comics if comic_set.has_edition(item, lang)]
    position = series.index(comic)
    previous_comic = series[position - 1] if position > 0 else None
    next_comic = series[position + 1] if position + 1 < len(series) else None

    path = comic_set.comic_page_path(comic, lang)
    url = origin + path
    files = images[(comic["assetSlug"], lang)]
    pdf_path = comic_set.asset_path(comic, lang, "oer.pdf")
    page_image = f"{comic_set.unit_path}/{files['page']['name']}"
    og_image = f"{comic_set.unit_path}/{files['og']['name']}"
    unit_path = comic_set.unit_page_path(lang)
    above = overviews(comic_set, lang)
    course_line = f"{manifest['courseTitle'][lang]} · {manifest['courseNote'][lang]}"
    title = f"{edition['title']} – {texts['titleTail']} | {PUBLISHER}"
    description = f"{edition['summary']} {texts['descriptionTail']}"
    alternates = {other: origin + comic_set.comic_page_path(comic, other) for other in langs}
    learn_path = f"/learner/{comic['goalId']}?l={manifest['landscapeId']}"

    resource = {
        "@type": "LearningResource",
        "@id": f"{url}#comic",
        "url": url,
        "mainEntityOfPage": url,
        "name": edition["title"],
        "description": edition["summary"],
        "inLanguage": lang,
        "isAccessibleForFree": True,
        "license": manifest["licenseUrl"],
        "learningResourceType": texts["resourceTypes"],
        "educationalUse": texts["educationalUse"],
        "educationalLevel": manifest["educationalLevel"][lang],
        "audience": [
            {"@type": "EducationalAudience", "educationalRole": "teacher"},
            {"@type": "EducationalAudience", "educationalRole": "student"},
        ],
        "teaches": edition["goalTitle"],
        "about": [{"@type": "Thing", "name": name} for name in manifest["about"][lang]],
        "keywords": ", ".join(edition["keywords"]),
        "timeRequired": "PT10M",
        "position": position + 1,
        "isPartOf": {
            "@type": "CreativeWorkSeries",
            "@id": f"{origin}{unit_path}#series",
            "name": unit_heading(comic_set, lang),
            "url": origin + unit_path,
        },
        "creator": organization(origin),
        "publisher": organization(origin),
        "dateModified": manifest["modified"],
        "accessMode": ["visual", "textual"],
        "accessibilityFeature": ["alternativeText", "longDescription"],
        "image": {
            "@type": "ImageObject",
            "contentUrl": origin + page_image,
            "url": origin + page_image,
            "width": files["page"]["width"],
            "height": files["page"]["height"],
            "caption": edition["altText"],
            "creditText": PUBLISHER,
            "creator": organization(origin),
            "digitalSourceType": DIGITAL_SOURCE,
        },
        "thumbnailUrl": f"{origin}{comic_set.unit_path}/{files['thumb']['name']}",
        "encoding": {
            "@type": "MediaObject",
            "contentUrl": origin + pdf_path,
            "encodingFormat": "application/pdf",
            "name": texts["pdfName"].format(title=edition["title"]),
            "inLanguage": lang,
            "license": manifest["licenseUrl"],
        },
    }
    graph = {
        "@context": "https://schema.org",
        "@graph": [resource, breadcrumb_list(origin, [*above, (edition["title"], path)])],
    }

    extra = [
        f'<link rel="license" href="{esc(manifest["licenseUrl"])}">',
        f'<link rel="alternate" type="application/pdf" href="{esc(pdf_path)}" '
        f'title="{esc(texts["pdfName"].format(title=edition["title"]))}">',
    ]
    if previous_comic:
        extra.append(f'<link rel="prev" href="{esc(comic_set.comic_page_path(previous_comic, lang))}">')
    if next_comic:
        extra.append(f'<link rel="next" href="{esc(comic_set.comic_page_path(next_comic, lang))}">')
    extra += social(
        lang=lang, kind="article", title=edition["title"], description=description, url=url,
        image=origin + og_image, image_alt=edition["altText"],
        image_size=(files["og"]["width"], files["og"]["height"]), other_languages=[o for o in langs if o != lang],
    )
    extra.append(json_ld(graph))

    body = [
        "<body>",
        # The title is long and stands right below, so the way up ends with the place in the unit.
        page_top(lang, {other: comic_set.comic_page_path(comic, other) for other in langs}, above,
                 texts["comicOf"].format(index=position + 1, total=len(series)).replace(" ", "\u00a0"), unit=comic_set),
        "<main>",
        f"<h1>{tex(edition['title'])}</h1>",
        f'<p class="lead">{tex(edition["summary"])}</p>',
        f'<a class="button" href="{esc(pdf_path)}" type="application/pdf">{esc(texts["pdf"])}</a>',
        f'<p class="note">{esc(texts["pdfNote"])}</p>',
        f'<figure><img src="{esc(page_image)}" width="{files["page"]["width"]}" height="{files["page"]["height"]}" '
        f'alt="{esc(edition["altText"])}" fetchpriority="high"></figure>',
        f'<section class="box"><h2>{esc(texts["question"])}</h2><p>{tex(edition["openQuestion"])}</p>'
        f'<details id="answer"><summary>{esc(texts["showAnswer"])}</summary>'
        f'<p>{tex(edition["openQuestionAnswer"])}</p></details></section>',
        f'<div class="go"><p>{esc(texts["pilot"].format(learner=comic.get("learner", "Mia")))}</p>'
        f'<a class="button" href="{esc(learn_path)}">{esc(texts["learn"])}</a>'
        + (
            f'<a class="button quiet" href="{esc(comic_set.comic_page_path(next_comic, lang))}">'
            f'{esc(texts["nextComic"])}: {tex(next_comic[lang]["title"])}</a>'
            if next_comic else ""
        )
        + "</div>",
        f'<details><summary>{esc(texts["asText"])}</summary><ul>'
        + "".join(f"<li>{tex(panel)}</li>" for panel in edition["panels"])
        + "</ul></details>",
        '<nav class="pager">'
        + (
            f'<a rel="prev" href="{esc(comic_set.comic_page_path(previous_comic, lang))}">← '
            f'{tex(previous_comic[lang]["title"])}</a>' if previous_comic else "<span></span>"
        )
        + f'<a href="{esc(unit_path)}">{esc(texts["unitComics"])}</a></nav>',
        "</main>",
        footer(lang, [
            f'{esc(texts["license"])} {esc(manifest["imageDisclosure"][lang])}',
            tex(course_line),
        ]),
        f"<script>{QR_SCRIPT}</script>",
        "</body>",
        "</html>",
    ]
    return "\n".join([
        page_head(body, lang=lang, title=title, description=description, canonical=url, alternates=alternates,
                  x_default=alternates[default_language(langs, comic_set.first_language)], extra=extra),
        *body,
    ]) + "\n"


def root_page_path(lang: str) -> str:
    return "/comics" if lang == DEFAULT_LANGUAGE else f"/comics/{lang}"


def course_page_path(comic_set: ComicSet, lang: str) -> str:
    return f"/comics/{comic_set.course_slug}{comic_set.language_suffix(set_language(comic_set, lang))}"


def hub_page(*, lang: str, steps: list[tuple[str, str]], title: str, note: str, content: list[str], items: list[dict],
             picture: tuple[str, str, dict] | None, license_url: str, switches: dict[str, str], x_default: str, origin: str,
             unit: ComicSet | None = None, stay: bool = False) -> str:
    """A page that leads to others. `steps` is the way to it from the start page, the page itself last.

    The heading is the page's own name, because the line above it names the levels it belongs to.
    """
    texts = TEXTS[lang]
    *above, (heading, path) = steps
    url = origin + path
    data = {
        "@context": "https://schema.org",
        "@type": "CollectionPage",
        "@id": f"{url}#series",
        "url": url,
        "name": title,
        "description": texts["collectionLead"],
        "inLanguage": lang,
        "isAccessibleForFree": True,
        "license": license_url,
        "publisher": organization(origin),
        "mainEntity": {"@type": "ItemList", "numberOfItems": len(items), "itemListElement": [
            {"@type": "ListItem", "position": index + 1, **item} for index, item in enumerate(items)
        ]},
        "breadcrumb": breadcrumb_list(origin, steps),
    }
    extra = [f'<link rel="license" href="{esc(license_url)}">']
    if picture:
        image, image_alt, size = picture
        extra += social(lang=lang, kind="website", title=title, description=texts["collectionLead"], url=url,
                        image=origin + image, image_alt=image_alt, image_size=(size["width"], size["height"]),
                        other_languages=[other for other in switches if other != lang])
    extra.append(json_ld(data))
    body = [
        "<body>",
        page_top(lang, switches, above, heading, unit=unit, stay=stay),
        "<main>",
        f"<h1>{tex(heading)}</h1>",
        f'<p class="lead">{esc(texts["collectionLead"])}</p>',
        *([f'<p class="note">{esc(note)}</p>'] if note else []),
        *content,
        "</main>",
        footer(lang, [esc(texts["license"])]),
        "</body>",
        "</html>",
    ]
    return "\n".join([
        page_head(body, lang=lang, title=f"{title} | {PUBLISHER}", description=texts["collectionLead"], canonical=url,
                  alternates={other: origin + other_path for other, other_path in switches.items()},
                  x_default=origin + x_default, extra=extra),
        *body,
    ]) + "\n"


def render_collection_page(*, lang: str, courses: list[list[ComicSet]], switches: dict[str, str], x_default: str,
                           origin: str, images: dict[int, dict]) -> str:
    """The way into the collection: a visitor chooses the subject, the courses of the own school system first."""
    home = PROJECT_ROOT / "curricula" / HOME_FOLDERS.get(lang, "")
    cards: list[str] = []
    items: list[dict] = []
    pictures: list[tuple[str, str, dict]] = []
    for units in sorted(courses, key=lambda units: home not in units[0].manifest_path.parents):
        course = units[0]
        shown = set_language(course, lang)
        name = course.manifest["courseTitle"][shown]
        address = course_page_path(course, lang)
        # The fan shows how far a course reaches: the first comic of every unit comes before any second one.
        by_unit = [[(unit, comic) for comic in unit.comics if unit.has_edition(comic, shown)] for unit in units]
        comics = [entry for row in zip_longest(*by_unit) for entry in row if entry]
        if not comics:
            continue
        fan: list[str] = []
        for unit, comic in comics[:FAN_SIZE]:
            files = images[id(unit)][(comic["assetSlug"], shown)]
            thumb = f"{unit.unit_path}/{files['thumb']['name']}"
            if not fan:
                items.append({"url": origin + address, "name": name, "image": origin + thumb})
                pictures.append((f"{unit.unit_path}/{files['og']['name']}", comic[shown]["altText"], files["og"]))
            fan.append(f'<img src="{esc(thumb)}" width="{files["thumb"]["width"]}" '
                       f'height="{files["thumb"]["height"]}" alt="" decoding="async">')
        count = TEXTS[shown]["comicCount"].format(count=len(comics))
        cards.append(
            f'<li lang="{shown}"><span class="fan">{"".join(fan)}</span><div>'
            f'<h2><a href="{esc(address)}">{tex(name)}</a></h2>'
            f'<p class="note">{esc(course.manifest["courseNote"][shown])}</p><p class="note">{esc(count)}</p></div></li>'
        )
    return hub_page(
        lang=lang, steps=collection_steps(lang), title=TEXTS[lang]["collection"], note="",
        content=[f'<ul class="courses">{"".join(cards)}</ul>'], items=items, picture=next(iter(pictures), None),
        license_url=courses[0][0].manifest["licenseUrl"], switches=switches, x_default=x_default, origin=origin,
    )


def render_overview_page(*, lang: str, steps: list[tuple[str, str]], title: str, switches: dict[str, str],
                         x_default: str, sets: list[ComicSet], origin: str, images: dict[int, dict]) -> str:
    """Every comic of a course or a unit. Each unit is a section, and it names only what the page itself does not."""
    of_unit = len(steps) == len(overviews(sets[0], lang))
    sections: list[str] = []
    items: list[dict] = []
    pictures: list[tuple[str, str, dict]] = []
    for comic_set in sets:
        cards: list[str] = []
        for comic in comic_set.comics:
            if not comic_set.has_edition(comic, lang):
                continue
            files = images[id(comic_set)][(comic["assetSlug"], lang)]
            comic_path = comic_set.comic_page_path(comic, lang)
            thumb = f"{comic_set.unit_path}/{files['thumb']['name']}"
            pictures.append((f"{comic_set.unit_path}/{files['og']['name']}", comic[lang]["altText"], files["og"]))
            cards.append(
                f'<li><a href="{esc(comic_path)}"><img src="{esc(thumb)}" width="{files["thumb"]["width"]}" '
                f'height="{files["thumb"]["height"]}" alt="" loading="lazy" decoding="async">'
                f'{tex(comic[lang]["title"])}</a></li>'
            )
            items.append({"url": origin + comic_path, "name": comic[lang]["title"], "image": origin + thumb})
        below = overviews(comic_set, lang)[len(steps):]
        names = " · ".join(f'<a href="{esc(address)}">{tex(name)}</a>' for name, address in below)
        sections.append(
            f'<section id="{comic_set.unit_slug}">'
            + (f"<h2>{names}</h2>" if below else "")
            + f'<ul class="grid">{"".join(cards)}</ul></section>'
        )
    return hub_page(
        lang=lang, steps=steps, title=title, note=sets[0].manifest["courseNote"][lang], content=sections, items=items,
        picture=next(iter(pictures), None), license_url=sets[0].manifest["licenseUrl"], switches=switches, x_default=x_default,
        origin=origin, unit=sets[0] if of_unit else None, stay=not of_unit,
    )


def render_not_found(origin: str) -> str:
    """One page for every comic address that names nothing. The server sends it with status 404."""
    blocks = "".join(
        f'<section lang="{lang}"><h1>{esc(TEXTS[lang]["notFoundTitle"])}</h1>'
        f'<p class="lead">{esc(TEXTS[lang]["notFoundLead"])}</p>'
        f'<p><a class="button" href="{esc(root_page_path(lang))}">{esc(TEXTS[lang]["allComics"])}</a></p></section>'
        for lang in (DEFAULT_LANGUAGE, *[lang for lang in TEXTS if lang != DEFAULT_LANGUAGE])
    )
    return "\n".join([
        head(lang=DEFAULT_LANGUAGE, title=f"{TEXTS[DEFAULT_LANGUAGE]['notFoundTitle']} | {PUBLISHER}",
             description=TEXTS[DEFAULT_LANGUAGE]["notFoundLead"], canonical="", alternates={}, x_default="",
             extra=[], robots="noindex"),
        "<body>",
        page_top(DEFAULT_LANGUAGE, {}, []),
        f"<main>{blocks}</main>",
        footer(DEFAULT_LANGUAGE, []),
        "</body>",
        "</html>",
    ]) + "\n"


def build_site(sets: list[ComicSet]) -> dict[str, str]:
    """Every generated file as a path below the comics folder and its text."""
    # One KaTeX run sets every formula of every page; a formula KaTeX refuses names its text.
    comic_tex.prepare(text for comic_set in sets for text in comic_tex.visible_texts(comic_set))
    images = {id(comic_set): load_web_images(comic_set) for comic_set in sets}
    origins = {comic_set.origin for comic_set in sets}
    if len(origins) != 1:
        raise ValueError("all comic sets must name one web origin")
    origin = origins.pop()
    files: dict[str, str] = {}
    sitemap: list[tuple[str, dict[str, str], str, list[str]]] = []
    catalog: list[dict] = []

    def put(path: str, text: str) -> None:
        relative = path.removeprefix("/comics").strip("/")
        name = f"{relative}/index.html" if relative else "index.html"
        if name in files:
            raise ValueError(f"two pages claim the address {path}")
        files[name] = text

    courses: dict[str, list[ComicSet]] = {}
    for comic_set in sets:
        courses.setdefault(comic_set.course_slug, []).append(comic_set)

    # The whole collection.
    all_languages = sorted({lang for comic_set in sets for lang in comic_set.languages},
                           key=lambda lang: (lang != DEFAULT_LANGUAGE, lang))
    root_switches = {lang: root_page_path(lang) for lang in all_languages}
    newest = max(comic_set.manifest["modified"] for comic_set in sets)
    for lang in all_languages:
        put(root_switches[lang], render_collection_page(
            lang=lang, courses=list(courses.values()), switches=root_switches,
            x_default=root_page_path(default_language(all_languages, all_languages[0])), origin=origin, images=images,
        ))
        sitemap.append((origin + root_switches[lang], {o: origin + p for o, p in root_switches.items()}, newest, []))

    # Each course.
    for course_slug, course_sets in courses.items():
        first = course_sets[0]
        if any(s.first_language != first.first_language or s.languages != first.languages for s in course_sets):
            raise ValueError(f"the units of course '{course_slug}' must share their languages")
        switches = {lang: f"/comics/{course_slug}{first.language_suffix(lang)}" for lang in first.languages}
        for lang in first.languages:
            put(switches[lang], render_overview_page(
                lang=lang, steps=overviews(first, lang)[:-1],
                title=f"{first.manifest['courseTitle'][lang]} – {TEXTS[lang]['collection']}", switches=switches,
                x_default=switches[default_language(first.languages, first.first_language)],
                sets=course_sets, origin=origin, images=images,
            ))
            sitemap.append((origin + switches[lang], {o: origin + p for o, p in switches.items()},
                            max(s.manifest["modified"] for s in course_sets), []))

    # Each unit and its comics.
    for comic_set in sets:
        manifest = comic_set.manifest
        switches = {lang: comic_set.unit_page_path(lang) for lang in comic_set.languages}
        for lang in comic_set.languages:
            put(switches[lang], render_overview_page(
                lang=lang, steps=overviews(comic_set, lang),
                title=f"{unit_heading(comic_set, lang)} – {TEXTS[lang]['collection']}", switches=switches,
                x_default=switches[default_language(comic_set.languages, comic_set.first_language)],
                sets=[comic_set], origin=origin, images=images,
            ))
            sitemap.append((origin + switches[lang], {o: origin + p for o, p in switches.items()},
                            manifest["modified"], []))
        for comic in comic_set.comics:
            langs = editions(comic_set, comic)
            alternates = {lang: origin + comic_set.comic_page_path(comic, lang) for lang in langs}
            for lang in langs:
                files_of = images[id(comic_set)][(comic["assetSlug"], lang)]
                put(comic_set.comic_page_path(comic, lang), render_comic_page(comic_set, comic, lang, images[id(comic_set)]))
                image_url = f"{origin}{comic_set.unit_path}/{files_of['page']['name']}"
                sitemap.append((alternates[lang], alternates, manifest["modified"], [image_url]))
                catalog.append({
                    "@type": "LearningResource",
                    "@id": f"{alternates[lang]}#comic",
                    "url": alternates[lang],
                    "name": comic[lang]["title"],
                    "description": comic[lang]["summary"],
                    "inLanguage": lang,
                    "teaches": comic[lang]["goalTitle"],
                    "isPartOf": unit_heading(comic_set, lang),
                    "position": comic["order"],
                    "license": manifest["licenseUrl"],
                    "image": image_url,
                    "encoding": {
                        "@type": "MediaObject",
                        "encodingFormat": "application/pdf",
                        "contentUrl": origin + comic_set.asset_path(comic, lang, "oer.pdf"),
                    },
                })

    files["404.html"] = render_not_found(origin)
    files["catalog.json"] = json.dumps({
        "@context": "https://schema.org",
        "@type": "ItemList",
        "name": "SkillPilot idea comics",
        "description": "Every idea comic with its page, its printable sheet and its licence. "
                       "Generated by scripts/generate_comic_pages.py.",
        "url": f"{origin}/comics/catalog.json",
        "publisher": organization(origin),
        "numberOfItems": len(catalog),
        "itemListElement": [
            {"@type": "ListItem", "position": index + 1, "item": item} for index, item in enumerate(catalog)
        ],
    }, ensure_ascii=False, indent=1) + "\n"

    lines = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        "<!-- Generated artifact: scripts/generate_comic_pages.py. Do not edit by hand. -->",
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" '
        'xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">',
    ]
    for location, alternates, modified, image_urls in sitemap:
        lines.append(f"<url><loc>{esc(location)}</loc><lastmod>{esc(modified)}</lastmod>")
        lines += [
            f'<xhtml:link rel="alternate" hreflang="{lang}" href="{esc(url)}"/>' for lang, url in alternates.items()
        ]
        lines += [f"<image:image><image:loc>{esc(url)}</image:loc></image:image>" for url in image_urls]
        lines.append("</url>")
    lines.append("</urlset>")
    files["sitemap.xml"] = "\n".join(lines) + "\n"
    return files


def build_app_index(sets: list[ComicSet]) -> str:
    """What the web application needs to link a learning goal or a unit to its comics, as TypeScript."""
    languages = sorted({lang for comic_set in sets for lang in comic_set.languages},
                       key=lambda lang: (lang != DEFAULT_LANGUAGE, lang))
    comics = []
    units = []
    for comic_set in sets:
        shown = [comic for comic in comic_set.comics if editions(comic_set, comic)]
        units.append({
            "unitId": comic_set.manifest["unitId"],
            "landscapeId": comic_set.manifest["landscapeId"],
            "firstLanguage": comic_set.first_language,
            "comicCount": len(shown),
            "paths": {lang: comic_set.unit_page_path(lang) for lang in comic_set.languages},
            "coursePaths": {lang: course_page_path(comic_set, lang) for lang in comic_set.languages},
        })
        for comic in shown:
            comics.append({
                "goalId": comic["goalId"],
                "firstLanguage": comic_set.first_language,
                "pages": {
                    lang: {
                        "title": comic[lang]["title"],
                        "path": comic_set.comic_page_path(comic, lang),
                        "pdfPath": comic_set.asset_path(comic, lang, "oer.pdf"),
                        "thumbPath": comic_set.asset_path(comic, lang, "thumb.webp"),
                    }
                    for lang in editions(comic_set, comic)
                },
            })

    def literal(value: object) -> str:
        return json.dumps(value, ensure_ascii=False, indent=2)

    return "\n".join([
        "// Generated artifact: scripts/generate_comic_pages.py. Do not edit by hand.",
        "// Source of truth: the comic manifests listed in scripts/config/comic-sets.json.",
        "",
        "export interface ComicPageLink {",
        "  readonly title: string",
        "  readonly path: string",
        "  readonly pdfPath: string",
        "  readonly thumbPath: string",
        "}",
        "",
        "export interface ComicIndexEntry {",
        "  readonly goalId: string",
        "  readonly firstLanguage: string",
        "  readonly pages: Readonly<Record<string, ComicPageLink>>",
        "}",
        "",
        "export interface ComicUnitIndexEntry {",
        "  readonly unitId: string",
        "  readonly landscapeId: string",
        "  readonly firstLanguage: string",
        "  readonly comicCount: number",
        "  readonly paths: Readonly<Record<string, string>>",
        "  readonly coursePaths: Readonly<Record<string, string>>",
        "}",
        "",
        f"export const COMIC_COLLECTION_DEFAULT_LANGUAGE = {json.dumps(default_language(languages, languages[0]))}",
        "",
        "export const COMIC_COLLECTION_PATHS: Readonly<Record<string, string>> = "
        + literal({lang: root_page_path(lang) for lang in languages}),
        "",
        f"export const COMICS: readonly ComicIndexEntry[] = {literal(comics)}",
        "",
        f"export const COMIC_UNITS: readonly ComicUnitIndexEntry[] = {literal(units)}",
        "",
    ])


def generate_all_pages(out_root: Path | None = None) -> int:
    """Write the pages, the sitemap, the catalog and KaTeX's stylesheet. `out_root` replaces `app/public/comics`."""
    root = PUBLIC_COMICS_DIR if out_root is None else out_root
    sets = load_comic_sets()
    files = build_site(sets)
    comic_tex.copy_assets(root / KATEX_FOLDER)
    if out_root is None:
        APP_INDEX.write_text(build_app_index(sets), encoding="utf-8")
    for name, text in files.items():
        target = root / name
        target.parent.mkdir(parents=True, exist_ok=True)
        target.write_text(text, encoding="utf-8")
    # A page whose comic left the manifests must not stay behind.
    for existing in root.rglob("index.html"):
        if existing.relative_to(root).as_posix() not in files:
            existing.unlink()
    print(f"Generated {sum(name.endswith('.html') for name in files)} comic page(s), sitemap and catalog.")
    return len(files)


def main() -> None:
    parser = argparse.ArgumentParser(description="Generate the static pages of the idea comics.")
    parser.add_argument("--out-root", type=Path, default=None, help="Write below this folder instead of app/public/comics")
    parser.add_argument("--check-app-index", action="store_true",
                        help="Only check that app/src/generated/comicIndex.ts equals the manifests")
    args = parser.parse_args()
    if args.check_app_index:
        if APP_INDEX.read_text(encoding="utf-8") != build_app_index(load_comic_sets()):
            raise SystemExit(f"{APP_INDEX.relative_to(PROJECT_ROOT)} is outdated. Run python3 scripts/deploy_comics.py.")
        print("The app's comic index equals the manifests.")
        return
    generate_all_pages(args.out_root)


if __name__ == "__main__":
    main()
