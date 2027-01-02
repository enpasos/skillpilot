#!/usr/bin/env python3
"""Tests of the idea comics as they are published: pages, printable sheets, images, addresses.

Everything is generated into a temporary folder from the manifests and checked there, so the test
needs no build. Python standard library, node and the Chromium of the goal-book build: the sheets are
printed, and every formula is set by the application's KaTeX.
"""

from __future__ import annotations

import copy
import hashlib
import json
import re
import struct
import tempfile
import unittest
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from pathlib import Path

import comic_sets
import comic_tex
import generate_comic_oer_pdfs as sheets
import generate_comic_pages as pages
from comic_sets import PROJECT_ROOT, ComicSet, load_comic_sets
from generate_comic_oer_pdfs import encode_qr_matrix, generate_all_oer_pdfs

CONTENT_PACKAGES = [
    PROJECT_ROOT / "content" / "skillpilot-comics-linalg" / "1.0.0" / "package.json",
    PROJECT_ROOT / "content" / "skillpilot-comics-mathematik" / "1.0.0" / "package.json",
    PROJECT_ROOT / "content" / "skillpilot-comics-physik" / "1.0.0" / "package.json",
    PROJECT_ROOT / "content" / "skillpilot-comics-chemie" / "1.0.0" / "package.json",
    PROJECT_ROOT / "content" / "skillpilot-comics-biologie" / "1.0.0" / "package.json",
    PROJECT_ROOT / "content" / "skillpilot-comics-planck" / "1.0.0" / "package.json",
    PROJECT_ROOT / "content" / "skillpilot-comics-wirtschaft" / "1.0.0" / "package.json",
]
CC_BY = "https://creativecommons.org/licenses/by/4.0/"
IPTC_AI = b"http://cv.iptc.org/newscodes/digitalsourcetype/"
MEDIA_BOX = rb"/MediaBox\s*\[\s*0\s+0\s+([\d.]+)\s+([\d.]+)\s*\]"
# What the test reads where KaTeX set a formula.
MATH = "\u27e6math\u27e7"


def sha256(path: Path) -> str:
    return "sha256:" + hashlib.sha256(path.read_bytes()).hexdigest()


def png_size(data: bytes) -> tuple[int, int]:
    if data[:8] != b"\x89PNG\r\n\x1a\n" or data[12:16] != b"IHDR":
        raise ValueError("no PNG with a leading IHDR chunk")
    return struct.unpack(">II", data[16:24])


def squeeze(text: str) -> str:
    """Spaces collapsed, and none beside a formula's mark (the parser reads text nodes apart)."""
    return re.sub(rf"\s*{MATH}\s*", MATH, " ".join(text.split()))


def shown(text: str) -> str:
    """A text as a reader sees it in a page the parser read: each formula one mark."""
    return squeeze("".join(MATH if kind == "math" else value for kind, value, _ in comic_tex.split(text)))


def pdf_trailer(pdf: bytes) -> dict[bytes, bytes]:
    """The last trailer of a PDF, after checking that its last cross-reference section points at its objects."""
    xref = int(re.findall(rb"startxref\s+(\d+)\s+%%EOF\s*$", pdf)[-1])
    if not pdf.startswith(b"xref", xref):
        raise AssertionError("startxref names no cross-reference section")
    section = pdf[xref:pdf.index(b"trailer", xref)]
    for first, count, rows in re.findall(rb"(\d+) (\d+)\r?\n((?:\d{10} \d{5} [nf][ \r]?\n)+)", section):
        for number, row in enumerate(re.findall(rb"(\d{10}) \d{5} n", rows), start=int(first)):
            if not re.match(rb"%d\s+0\s+obj" % number, pdf[int(row):int(row) + 24]):
                raise AssertionError(f"cross-reference entry {number} points at no object")
    return dict(sheets._pdf_dictionary(pdf, sheets._skip_pdf_space(pdf, pdf.index(b"trailer", xref) + 7)))


def pdf_object(pdf: bytes, reference: bytes) -> bytes:
    start = sheets._object_start(pdf, int(reference.split()[0]))
    return pdf[start:sheets._pdf_value_end(pdf, start)]


def with_formulas(comic_set: ComicSet, **fields: str) -> ComicSet:
    """The set with the first comic's texts in every language replaced, for trying a formula."""
    manifest = copy.deepcopy(comic_set.manifest)
    first = sorted(manifest["handouts"], key=lambda item: int(item["order"]))[0]
    for lang in manifest["languages"]:
        if lang in first:
            first[lang].update(fields)
    return ComicSet(comic_set.manifest_path, manifest)


class Page(HTMLParser):
    """What a reader without scripts gets from one generated page; a formula KaTeX set reads as MATH."""

    def __init__(self, text: str) -> None:
        super().__init__(convert_charrefs=True)
        self.lang = ""
        self.title = ""
        self.meta: dict[str, str] = {}
        self.links: list[dict[str, str]] = []
        self.references: list[str] = []
        self.images: list[dict[str, str]] = []
        self.structured: list[dict] = []
        self.visible: list[str] = []
        self.heading = ""
        self.ids: set[str] = set()
        # Every link, and every entry of the trail, as the text a reader sees and the address behind it.
        self.anchors: list[tuple[str, str]] = []
        self.trail: list[tuple[str, str]] = []
        self.formulas = 0
        self._stack: list[str] = []
        self._starts: dict[str, int] = {}
        self._address = ""
        self._in_trail = False
        self._ld = False
        self._math_depth: int | None = None
        self.feed(text)
        self.close()
        self.text = squeeze(" ".join(self.visible))

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = {name: value or "" for name, value in attrs}
        self.ids.update(value for name, value in values.items() if name == "id")
        if tag == "html":
            self.lang = values.get("lang", "")
        elif tag == "meta":
            key = values.get("name") or values.get("property")
            if key:
                self.meta[key] = values.get("content", "")
        elif tag == "link":
            self.links.append(values)
        elif tag == "a":
            self.references.append(values.get("href", ""))
        elif tag == "img":
            self.images.append(values)
            self.references.append(values.get("src", ""))
        elif tag == "script":
            self._ld = values.get("type") == "application/ld+json"
        elif tag == "nav":
            self._in_trail = values.get("class") == "trail"
        if tag in ("h1", "li", "a"):
            self._starts[tag] = len(self.visible)
            self._address = values.get("href", "")
        if tag not in ("meta", "link", "img", "br"):
            self._stack.append(tag)
            if self._math_depth is None and tag == "span" and "katex" in values.get("class", "").split():
                self._math_depth = len(self._stack)
                self.formulas += 1
                if "body" in self._stack:
                    self.visible.append(MATH)

    def handle_endtag(self, tag: str) -> None:
        if tag == "script":
            self._ld = False
        if tag in self._starts:
            text = squeeze(" ".join(self.visible[self._starts.pop(tag):]))
            if tag == "h1":
                self.heading = text
            elif tag == "a":
                self.anchors.append((text, self._address))
            elif self._in_trail:
                self.trail.append((text, self._address))
        if tag == "nav":
            self._in_trail = False
        if tag in self._stack:
            while self._stack.pop() != tag:
                pass
        if self._math_depth is not None and len(self._stack) < self._math_depth:
            self._math_depth = None

    def handle_data(self, data: str) -> None:
        if self._math_depth is not None:
            return
        if self._ld:
            self.structured.append(json.loads(data))
        elif "title" in self._stack and "svg" not in self._stack:
            self.title += data
        elif "body" in self._stack and not {"script", "style"} & set(self._stack):
            self.visible.append(data)


class ComicSiteTest(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        cls.sets = load_comic_sets()
        cls.site = pages.build_site(cls.sets)
        cls.parsed: dict[str, Page] = {}
        cls.origin = cls.sets[0].origin
        cls._tmp = tempfile.TemporaryDirectory()
        cls.out = Path(cls._tmp.name)
        cls.sheet_count = generate_all_oer_pdfs(cls.out)

    @classmethod
    def tearDownClass(cls) -> None:
        cls._tmp.cleanup()

    def editions(self):
        for comic_set in self.sets:
            for comic in comic_set.comics:
                for lang in comic_set.languages:
                    if comic_set.has_edition(comic, lang):
                        yield comic_set, comic, lang

    def page(self, path: str) -> Page:
        if path not in self.parsed:
            relative = path.removeprefix("/comics").strip("/")
            self.parsed[path] = Page(self.site[f"{relative}/index.html" if relative else "index.html"])
        return self.parsed[path]

    def test_every_original_is_the_reviewed_image_and_has_its_runtime_copy(self) -> None:
        for comic_set in self.sets:
            ledger = json.loads((comic_set.source_dir / "comic-qa.json").read_text(encoding="utf-8"))
            reviewed = {(record["slug"], record["language"]): record for record in ledger["records"]}
            editions = [(comic["assetSlug"], lang) for s, comic, lang in self.editions() if s is comic_set]
            self.assertEqual(sorted(reviewed), sorted(editions), "every edition has exactly one review record")
            for key, record in reviewed.items():
                source = PROJECT_ROOT / record["sourceAssetPath"]
                data = source.read_bytes()
                self.assertEqual(png_size(data), tuple(record["dimensions"]), source.name)
                self.assertEqual(record["assetSha256"], sha256(source), f"{source.name} changed after its review")
                self.assertEqual(record["gateSApproved"], "yes")
                self.assertEqual(record["gateVApproved"], "yes")
                self.assertEqual(record["gateVApprovedAssetSha256"], record["assetSha256"])
                runtime = comic_set.public_dir / source.name
                self.assertEqual(data, runtime.read_bytes(), f"{runtime} is no copy of its original")

    def test_every_web_image_is_derived_from_the_current_original_and_describes_itself(self) -> None:
        for comic_set in self.sets:
            web = comic_set.source_dir / "web"
            sidecar = json.loads((web / "web-images.json").read_text(encoding="utf-8"))
            self.assertEqual(sidecar["signature"], comic_set.signature)
            box = comic_set.signature_box
            self.assertEqual(sidecar["signatureBoxPx"], list(box) if box else None)
            records = {(record["assetSlug"], record["language"]): record for record in sidecar["records"]}
            expected = {(comic["assetSlug"], lang) for s, comic, lang in self.editions() if s is comic_set}
            self.assertEqual(set(records), expected)
            named: set[str] = set()
            for (asset, lang), record in records.items():
                source = comic_set.source_dir / f"{asset}.{lang}.png"
                self.assertEqual(
                    record["sourceSha256"], sha256(source),
                    f"{asset}.{lang}: run python3 scripts/derive_comic_web_images.py after replacing an original",
                )
                self.assertEqual(set(record["files"]), {"page", "thumb", "og"})
                for kind, entry in record["files"].items():
                    file = web / entry["name"]
                    self.assertEqual(entry["sha256"], sha256(file), f"{file.name} is not the derived file")
                    data = file.read_bytes()
                    # The description travels with the file: made with a trained model, and where it belongs.
                    self.assertIn(IPTC_AI, data, f"{file.name} lacks its digital source type")
                    self.assertIn(f"{self.origin}/comics/".encode(), data, f"{file.name} lacks its page address")
                    self.assertLess(len(data), 400_000, f"{file.name} is too heavy for a page")
                    named.add(file.name)
            on_disk = {p.name for p in web.iterdir() if p.suffix in (".webp", ".jpg")}
            self.assertEqual(on_disk, named, "the web folder holds exactly the derived images")

    def test_every_sheet_has_two_a4_pages_metadata_and_links_that_lead_to_its_comic(self) -> None:
        self.assertEqual(self.sheet_count, len(list(self.editions())))
        for comic_set, comic, lang in self.editions():
            name = f"{comic['assetSlug']}.{lang}.oer.pdf"
            pdf = (self.out / comic_set.course_slug / comic_set.unit_slug / name).read_bytes()
            self.assertTrue(pdf.startswith(b"%PDF-1."), name)
            trailer = pdf_trailer(pdf)
            self.assertEqual(len(re.findall(rb"/Type\s*/Page\b", pdf)), 2, f"{name}: comic page and teacher page")
            boxes = [(float(width), float(height)) for width, height in re.findall(MEDIA_BOX, pdf)]
            self.assertEqual(len(boxes), 2, name)
            for width, height in boxes:
                # Chromium rounds A4 (595.28 × 841.89 pt) to its device pixels.
                self.assertLess(abs(width - sheets.A4_W), 1.0, f"{name}: both pages are A4")
                self.assertLess(abs(height - sheets.A4_H), 1.0, f"{name}: both pages are A4")
            self.assertRegex(pdf, rb"/Subtype\s*/Image\s*/Width\s+1512\s*/Height\s+2688", name)

            # Machine-readable: the licence of the sheet, who to credit, where it lives, how the image was made.
            self.assertRegex(pdf, rb"/Type\s+/Metadata\s+/Subtype\s+/XML", name)
            page_url = comic_set.origin + comic_set.comic_page_path(comic, lang)
            for needle in (CC_BY, page_url, "xmpRights:Marked", "cc:license", "DigitalSourceType", "SkillPilot"):
                self.assertIn(needle.encode(), pdf, f"{name}: metadata lacks {needle}")
            catalog = dict(sheets._pdf_dictionary(pdf, sheets._object_start(pdf, int(trailer[b"/Root"].split()[0]))))
            self.assertEqual(catalog[b"/Lang"], sheets._pdf_utf16be_hex(lang).encode(), name)
            self.assertIn(b"/DisplayDocTitle true", catalog[b"/ViewerPreferences"], name)
            self.assertEqual(pdf_object(pdf, catalog[b"/Metadata"])[:2], b"<<", name)
            info = dict(sheets._pdf_dictionary(pdf, sheets._object_start(pdf, int(trailer[b"/Info"].split()[0]))))
            self.assertEqual(info[b"/Title"], sheets._pdf_utf16be_hex(sheets.sheet_title(comic[lang])).encode(), name)

            links = [m.group(1).decode("ascii") for m in re.finditer(rb"/URI\s+\(([^)]+)\)", pdf)]
            self.assertTrue(all(link.startswith(f"{comic_set.origin}/") for link in links), f"{name}: {links}")
            self.assertIn(f"{page_url}?via=pdf", links, f"{name}: the sheet leads to its comic page")
            for link in links:
                path = link.removeprefix(comic_set.origin).split("?")[0]
                if path.startswith("/comics"):
                    relative = path.removeprefix("/comics").strip("/")
                    self.assertIn(f"{relative}/index.html" if relative else "index.html", self.site,
                                  f"{name}: {link} names no generated page")

    def test_every_sheet_shows_its_texts_with_their_formulas_set(self) -> None:
        for comic_set, comic, lang in self.editions():
            name = f"{comic['assetSlug']}.{lang}"
            sheet = Page(sheets.sheet_html(comic_set=comic_set, comic=comic, lang=lang))
            self.assertEqual(sheet.lang, lang, name)
            self.assertEqual(sheet.title, sheets.sheet_title(comic[lang]), name)
            for needle in ("CC BY 4.0", "skillpilot.com", comic.get("learner", "Mia")):
                self.assertIn(needle, sheet.text, name)
            self.assertNotIn("**", sheet.text, f"{name}: raw markup in the sheet")
            edition = comic[lang]
            for field_name in ("title", "goalTitle", "summary", "stumblingBlock", "openQuestion",
                               "openQuestionAnswer", "prerequisites", "curriculumAnchor", *range(len(edition["panels"]))):
                text = edition["panels"][field_name] if isinstance(field_name, int) else edition[field_name]
                self.assertIn(shown(sheets._plain(text)), sheet.text, f"{name}: {field_name}")
            self.assertNotIn("$", sheet.text, f"{name}: a formula left as TeX source")

    def test_the_qr_code_carries_the_address_that_opens_the_answer(self) -> None:
        for comic_set, comic, lang in self.editions():
            url = f"{comic_set.origin}{comic_set.comic_page_path(comic, lang)}?via=qr"
            grid = encode_qr_matrix(url)
            size = len(grid)
            self.assertIn(size, (25, 29, 33, 37), url)
            for row, column in ((0, 0), (0, size - 7), (size - 7, 0)):
                self.assertTrue(grid[row][column])
                self.assertTrue(grid[row + 3][column + 3])
                self.assertFalse(grid[row + 1][column + 1])
        self.assertIn("via=qr", pages.QR_SCRIPT)
        self.assertIn("'answer'", pages.QR_SCRIPT)

    def test_a_comic_page_is_complete_without_scripts(self) -> None:
        for comic_set, comic, lang in self.editions():
            edition = comic[lang]
            path = comic_set.comic_page_path(comic, lang)
            url = comic_set.origin + path
            page = self.page(path)
            self.assertEqual(page.lang, lang, path)
            self.assertTrue(page.title.startswith(edition["title"]), page.title)
            self.assertTrue(page.meta["description"].startswith(edition["summary"]), path)
            self.assertIn("index", page.meta["robots"])

            canonical = [link["href"] for link in page.links if link.get("rel") == "canonical"]
            self.assertEqual(canonical, [url])
            alternates = {link["hreflang"]: link["href"] for link in page.links if link.get("hreflang")}
            for other in comic_set.languages:
                if comic_set.has_edition(comic, other):
                    self.assertEqual(alternates[other], comic_set.origin + comic_set.comic_page_path(comic, other))
            default = pages.DEFAULT_LANGUAGE if pages.DEFAULT_LANGUAGE in alternates else comic_set.first_language
            self.assertEqual(alternates["x-default"], alternates[default], f"{path}: address for an unknown language")
            self.assertIn(CC_BY, [link["href"] for link in page.links if link.get("rel") == "license"])
            self.assertTrue(page.meta["og:image"].endswith(".og.jpg"))
            self.assertEqual(page.meta["og:url"], url)

            # What a visitor reads: the idea, the sheet, the comic, the question with its answer, the way on.
            # Each formula is set by KaTeX and reads as one mark here; no TeX source is left to read.
            for needle in (edition["title"], edition["summary"], edition["openQuestion"],
                           edition["openQuestionAnswer"], comic.get("learner", "Mia"), *edition["panels"]):
                self.assertIn(shown(needle), page.text, f"{path}: missing text")
            self.assertNotIn("$", page.text, f"{path}: a formula left as TeX source")
            stylesheets = [link["href"] for link in page.links if link.get("rel") == "stylesheet"]
            if page.formulas:
                self.assertEqual([href.split("?")[0] for href in stylesheets], [pages.KATEX_STYLESHEET], path)
            else:
                self.assertEqual(stylesheets, [], f"{path}: KaTeX's stylesheet only where a formula is set")
            pdf_path = comic_set.asset_path(comic, lang, "oer.pdf")
            self.assertIn(pdf_path, page.references, f"{path}: no printable sheet")
            self.assertIn(f"/learner/{comic['goalId']}?l={comic_set.manifest['landscapeId']}", page.references)
            comic_image = page.images[0]
            self.assertEqual(comic_image["alt"], edition["altText"])
            self.assertTrue(comic_image["src"].endswith(f".{lang}.page.webp"))
            # The page shows the derived image, never the 3.9 MB original.
            self.assertFalse([ref for ref in page.references if ref.endswith(".png")], path)

            graph = page.structured[0]["@graph"]
            resource = next(node for node in graph if node["@type"] == "LearningResource")
            self.assertEqual(resource["url"], url)
            self.assertEqual(resource["name"], edition["title"])
            self.assertEqual(resource["inLanguage"], lang)
            self.assertEqual(resource["license"], CC_BY)
            self.assertIs(resource["isAccessibleForFree"], True)
            self.assertEqual(resource["teaches"], edition["goalTitle"])
            self.assertEqual(resource["encoding"]["contentUrl"], comic_set.origin + pdf_path)
            self.assertEqual(resource["encoding"]["encodingFormat"], "application/pdf")
            self.assertIn("TrainedAlgorithmicMedia", resource["image"]["digitalSourceType"])

    def test_the_trail_leads_up_level_by_level(self) -> None:
        home = (pages.PUBLISHER, "/")
        for comic_set in self.sets:
            for lang in comic_set.languages:
                root = pages.root_page_path(lang)
                course = pages.course_page_path(comic_set, lang)
                unit = comic_set.unit_page_path(lang)
                # A name in the trail is the heading of the page it leads to.
                names = {address: self.page(address).heading for address in (root, course, unit)}
                self.assertEqual({self.page(address).lang for address in names}, {lang}, unit)
                # A step up leads to the place the visitor came from: the unit in the overview of its course.
                in_course = (names[course], f"{course}#{comic_set.unit_slug}")
                # Each page with the steps above it and what the trail calls the page itself.
                expected = [(root, [(pages.PUBLISHER, pages.COLLECTION_OFFER)], names[root]),
                            (course, [home, (names[root], root)], names[course]),
                            (unit, [home, (names[root], root), in_course], names[unit])]
                comics = [c for c in comic_set.comics if comic_set.has_edition(c, lang)]
                for index, comic in enumerate(comics, start=1):
                    here = pages.TEXTS[lang]["comicOf"].format(index=index, total=len(comics))
                    expected.append((comic_set.comic_page_path(comic, lang),
                                     [home, (names[root], root), in_course, (names[unit], unit)], here))
                for path, above, here in expected:
                    page = self.page(path)
                    self.assertEqual(page.trail, [*above, (here, "")], f"{path}: the page itself is no link")
                    data = page.structured[0]
                    crumbs = data.get("breadcrumb") or next(
                        node for node in data["@graph"] if node["@type"] == "BreadcrumbList")
                    self.assertEqual(
                        [(item["position"], shown(item["name"]), item["item"]) for item in crumbs["itemListElement"]],
                        [(index, name, self.origin + address.split("#")[0])
                         for index, (name, address) in enumerate([*above, (page.heading, path)], start=1)],
                        f"{path}: machines read the same way up")

    def test_the_way_back_to_the_start_page_ends_at_the_box_that_offers_the_comics(self) -> None:
        box = pages.COLLECTION_OFFER.removeprefix("/#")
        start_page = (PROJECT_ROOT / "app/src/components/PublicLandingPanels.tsx").read_text(encoding="utf-8")
        self.assertIn(f'id="{box}"', start_page, "the start page has the address of its box")

    def test_a_design_chosen_in_the_app_holds_on_every_page(self) -> None:
        read = "localStorage.getItem('skillpilot_theme')"
        self.assertIn(read, (PROJECT_ROOT / "app/index.html").read_text(encoding="utf-8"))
        self.assertIn(read, pages.THEME_SCRIPT)
        for name, text in self.site.items():
            if name.endswith(".html"):
                self.assertIn(f"<script>{pages.THEME_SCRIPT}</script>\n<style>", text, f"{name}: before anything is drawn")

    def test_formulas_are_set_on_pages_and_sheets_and_kept_as_tex_for_machines(self) -> None:
        comic_set = with_formulas(
            self.sets[0],
            title="Matrix exponential $e^{At} = S e^{\\Lambda t} S^{-1}$",
            summary="Every start at once: $u(t) = e^{At} u(0)$, costs \\$0.",
            openQuestion="What is $\\begin{bmatrix} 1 & 2 \\\\ 3 & 4 \\end{bmatrix}^{-1}$?",
        )
        comic = comic_set.comics[0]
        site = pages.build_site([comic_set])
        for lang in comic_set.languages:
            if not comic_set.has_edition(comic, lang):
                continue
            relative = comic_set.comic_page_path(comic, lang).removeprefix("/comics").strip("/")
            text = site[f"{relative}/index.html"]
            page = Page(text)
            self.assertIn(shown(f"Matrix exponential {MATH}"), page.text)
            self.assertIn(shown(f"Every start at once: {MATH}, costs $0."), page.text)
            self.assertIn(shown(f"What is {MATH}?"), page.text)
            self.assertEqual(page.text.count("$"), 1, "only the escaped dollar sign is left")
            self.assertIn('<h1>Matrix exponential <span class="katex">', text, "the title is set by KaTeX")
            self.assertIn("<annotation encoding=\"application/x-tex\">e^{At} = S e^{\\Lambda t} S^{-1}</annotation>", text)
            self.assertIn(pages.KATEX_STYLESHEET, text)
            # Fields only machines read carry the authored TeX, never an imitation of typesetting.
            self.assertTrue(page.title.startswith("Matrix exponential $e^{At} = S e^{\\Lambda t} S^{-1}$"))
            self.assertTrue(page.meta["og:title"].startswith("Matrix exponential $e^{At}"))
            resource = next(node for node in page.structured[0]["@graph"] if node["@type"] == "LearningResource")
            self.assertEqual(resource["name"], comic[lang]["title"])
            sheet = Page(sheets.sheet_html(comic_set=comic_set, comic=comic, lang=lang))
            self.assertIn(shown(f"Matrix exponential {MATH}"), sheet.text)
            self.assertEqual(sheet.title, sheets.sheet_title(comic[lang]))
            self.assertNotIn("$e^", sheet.text)
        unit = Page(site[comic_set.unit_page_path(comic_set.first_language).removeprefix("/comics/") + "/index.html"])
        self.assertIn(shown(f"Matrix exponential {MATH}"), unit.text, "overviews set the titles of their comics")

    def test_a_formula_katex_refuses_stops_the_build_and_names_its_text(self) -> None:
        broken = with_formulas(self.sets[0], summary="An unknown command $\\undefinedcommand{x}$.")
        with self.assertRaises(comic_tex.KatexError) as refused:
            pages.build_site([broken])
        slug = broken.comics[0]["routeSlug"]
        self.assertIn(f"{broken.unit_slug}/{slug}/{broken.first_language}/summary", str(refused.exception))
        self.assertIn("\\undefinedcommand", str(refused.exception))

    def test_the_pages_get_katex_stylesheet_and_fonts(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            pages.generate_all_pages(root)
            css = (root / pages.KATEX_FOLDER / "katex.min.css").read_text(encoding="utf-8")
            fonts = set(re.findall(r"url\(fonts/([A-Za-z0-9_-]+\.woff2)\)", css))
            self.assertTrue(fonts)
            self.assertEqual(fonts - {p.name for p in (root / pages.KATEX_FOLDER / "fonts").iterdir()}, set())

    def test_every_reference_on_every_page_leads_somewhere(self) -> None:
        assets = set()
        for comic_set, comic, lang in self.editions():
            assets.add(comic_set.asset_path(comic, lang, "oer.pdf"))
            for image in (comic_set.source_dir / "web").iterdir():
                assets.add(f"{comic_set.unit_path}/{image.name}")
        html_pages = [name for name in self.site if name.endswith(".html")]
        self.assertGreater(len(html_pages), 4)
        for name in html_pages:
            page = Page(self.site[name])
            self.assertTrue(page.references, name)
            for reference in page.references:
                path, _, place = reference.split("?")[0].partition("#")
                if not path.startswith("/comics"):
                    self.assertTrue(reference in ("/", pages.COLLECTION_OFFER)
                                    or path.startswith(("/learner/", "/imprint", "/privacy")),
                                    f"{name}: unexpected reference {reference}")
                    continue
                if "." in path.rsplit("/", 1)[-1]:
                    self.assertIn(path, assets, f"{name}: {reference} names no file")
                else:
                    relative = path.removeprefix("/comics").strip("/")
                    target = f"{relative}/index.html" if relative else "index.html"
                    self.assertIn(target, self.site, f"{name}: {reference} names no page")
                    self.assertNotEqual(target, name, f"{name}: a link leads to the page it stands on")
                    if place:
                        self.assertIn(place, self.page(path).ids, f"{name}: {reference} names no place of that page")

    def test_overviews_list_every_comic_of_their_scope(self) -> None:
        for comic_set in self.sets:
            for lang in comic_set.languages:
                expected = [comic_set.comic_page_path(c, lang) for c in comic_set.comics if comic_set.has_edition(c, lang)]
                levels = (comic_set.unit_page_path(lang), pages.course_page_path(comic_set, lang),
                          pages.root_page_path(lang))
                for path in levels[:2]:
                    page = self.page(path)
                    # The levels above and below are linked by the headings of their pages.
                    links = {(name, address.split("#")[0]) for name, address in page.anchors}
                    self.assertEqual({(name, address) for name, address in links if address in levels},
                                     {(self.page(address).heading, address) for address in levels if address != path})
                    self.assertEqual(page.lang, lang, path)
                    listed = [ref for ref in page.references if ref in expected]
                    self.assertEqual(listed, expected, f"{path}: comics in their order")
                    items = page.structured[0]["mainEntity"]["itemListElement"]
                    self.assertTrue({comic_set.origin + p for p in expected} <= {item["url"] for item in items})

    def test_the_collection_is_the_choice_of_a_course(self) -> None:
        courses: dict[str, list[ComicSet]] = {}
        for comic_set in self.sets:
            courses.setdefault(comic_set.course_slug, []).append(comic_set)
        roots = {pages.root_page_path(lang) for lang in pages.TEXTS}
        for lang, own_system in (("de", "curricula/DE/"), ("en", "curricula/US/")):
            page = self.page(pages.root_page_path(lang))
            cards = [(name, address) for name, address in page.anchors
                     if address.startswith("/comics/") and address not in roots]
            addresses = [address for _, address in cards]
            self.assertEqual(sorted(addresses), sorted(pages.course_page_path(units[0], lang) for units in courses.values()),
                             f"{lang}: every course has one card, and no card leads anywhere else")
            self.assertEqual(cards, [(self.page(address).heading, address) for address in addresses],
                             f"{lang}: a card has the name of the page it leads to")
            listed = [next(units for units in courses.values() if pages.course_page_path(units[0], lang) == address)
                      for address in addresses]
            system = [units[0].manifest_path.relative_to(PROJECT_ROOT).as_posix().startswith(own_system) for units in listed]
            self.assertEqual(system, sorted(system, reverse=True), f"{lang}: the courses of the own school system stand first")
            fans = [page.images[index:index + pages.FAN_SIZE] for index in range(0, len(page.images), pages.FAN_SIZE)]
            self.assertEqual(len(fans), len(listed))
            for units, fan in zip(listed, fans):
                count = sum(unit.has_edition(comic, lang) for unit in units for comic in unit.comics)
                self.assertIn(pages.TEXTS[lang]["comicCount"].format(count=count), page.text, units[0].course_slug)
                self.assertEqual({image["src"].split("/")[2] for image in fan}, {units[0].course_slug}, "its own comics")
                self.assertEqual(len({image["src"].split("/")[3] for image in fan}), min(len(units), pages.FAN_SIZE),
                                 f"{units[0].course_slug}: the pictures come from as many units as there are")
            items = page.structured[0]["mainEntity"]["itemListElement"]
            self.assertEqual([(item["position"], item["url"]) for item in items],
                             [(index, self.origin + address) for index, address in enumerate(addresses, start=1)])

    def test_the_sitemap_names_every_page_once_with_its_languages(self) -> None:
        namespaces = {
            "s": "http://www.sitemaps.org/schemas/sitemap/0.9",
            "x": "http://www.w3.org/1999/xhtml",
            "i": "http://www.google.com/schemas/sitemap-image/1.1",
        }
        root = ET.fromstring(self.site["sitemap.xml"].encode("utf-8"))
        locations = [url.find("s:loc", namespaces).text for url in root.findall("s:url", namespaces)]
        expected = []
        for name in self.site:
            if name.endswith("index.html"):
                relative = name.removesuffix("index.html").strip("/")
                expected.append(f"{self.origin}/comics" + (f"/{relative}" if relative else ""))
        self.assertEqual(sorted(locations), sorted(expected))
        for url in root.findall("s:url", namespaces):
            alternates = [link.get("href") for link in url.findall("x:link", namespaces)]
            self.assertIn(url.find("s:loc", namespaces).text, alternates)
        self.assertEqual(len(root.findall("s:url/i:image", namespaces)), len(list(self.editions())))
        robots = (PROJECT_ROOT / "app" / "public" / "robots.txt").read_text(encoding="utf-8")
        self.assertIn(f"Sitemap: {self.origin}/comics/sitemap.xml", robots)

    def test_the_catalog_lists_every_edition_with_sheet_and_licence(self) -> None:
        catalog = json.loads(self.site["catalog.json"])
        items = [entry["item"] for entry in catalog["itemListElement"]]
        self.assertEqual(len(items), len(list(self.editions())))
        for item in items:
            self.assertEqual(item["license"], CC_BY)
            self.assertTrue(item["encoding"]["contentUrl"].endswith(".oer.pdf"))

    def test_the_not_found_page_is_never_indexed(self) -> None:
        page = Page(self.site["404.html"])
        self.assertEqual(page.meta["robots"], "noindex")
        self.assertFalse([link for link in page.links if link.get("rel") == "canonical"])

    def test_a_two_letter_last_segment_is_always_a_language(self) -> None:
        original = self.sets[0]

        def variant(**changes) -> ComicSet:
            manifest = json.loads(json.dumps(original.manifest))
            for key, value in changes.items():
                if key == "comicSlug":
                    manifest["handouts"][0]["routeSlug"] = value
                else:
                    manifest[key] = value
            return ComicSet(original.manifest_path, manifest)

        comic_sets._check(variant())
        for broken in (
            variant(comicSlug="en"), variant(comicSlug="Row"), variant(comicSlug="row_picture"),
            variant(comicSlug=original.comics[1]["routeSlug"]), variant(unitSlug="de"), variant(courseSlug="fr"),
            variant(firstLanguage="fr"), variant(languages=["de", "english"]), variant(schemaVersion=1),
        ):
            with self.assertRaises(ValueError):
                comic_sets._check(broken)

    def test_a_comic_belongs_to_exactly_one_learning_goal(self) -> None:
        comic_sets.check_one_goal_per_comic(self.sets)
        goals = [comic["goalId"] for comic_set in self.sets for comic in comic_set.comics]
        self.assertEqual(len(goals), len(set(goals)), "no learning goal has two comics")
        original = self.sets[0]

        def variant(goal_id) -> ComicSet:
            manifest = json.loads(json.dumps(original.manifest))
            if goal_id is None:
                del manifest["handouts"][0]["goalId"]
            else:
                manifest["handouts"][0]["goalId"] = goal_id
            return ComicSet(original.manifest_path, manifest)

        for broken in (variant(None), variant(""), variant([original.comics[1]["goalId"]]),
                       variant(original.comics[1]["goalId"]), variant(self.sets[1].comics[0]["goalId"])):
            with self.assertRaises(ValueError):
                comic_sets.check_one_goal_per_comic([broken, *self.sets[1:]])

    def test_published_material_links_still_lead_to_a_comic_page(self) -> None:
        addresses = {
            self.origin + comic_set.comic_page_path(comic, lang) for comic_set, comic, lang in self.editions()
        }
        for package in CONTENT_PACKAGES:
            for material in json.loads(package.read_text(encoding="utf-8"))["materials"]:
                for url in [material["url"], *[t["url"] for t in material.get("translations", [])]]:
                    self.assertIn(url, addresses, f"{package.parent.parent.name}: {url} leads to no comic page")

    def test_the_app_links_through_an_index_that_equals_the_manifests(self) -> None:
        self.assertEqual(
            pages.APP_INDEX.read_text(encoding="utf-8"), pages.build_app_index(self.sets),
            "app/src/generated/comicIndex.ts is outdated: run python3 scripts/deploy_comics.py",
        )

    def test_a_package_build_gets_an_empty_index_in_its_place(self) -> None:
        # The index names goals of the repository's curricula, which a package-consumer build must not carry.
        constants = re.compile(r"^export const (\w+)", re.MULTILINE)
        stand_in = (PROJECT_ROOT / "app/src/packageConsumer/comicIndex.ts").read_text(encoding="utf-8")
        self.assertEqual(
            sorted(constants.findall(stand_in)),
            sorted(constants.findall(pages.APP_INDEX.read_text(encoding="utf-8"))),
            "app/src/packageConsumer/comicIndex.ts must export the constants of the generated index",
        )
        self.assertNotRegex(stand_in, r"[0-9a-f]{8}-[0-9a-f]{4}-|/comics")
        self.assertRegex(
            (PROJECT_ROOT / "app/vite.config.ts").read_text(encoding="utf-8"),
            r"'src', 'generated', 'comicIndex'\),\s*path\.resolve\(APP_ROOT, 'src', 'packageConsumer', 'comicIndex\.ts'\)",
            "app/vite.config.ts must replace the generated comic index in a package-consumer build",
        )


if __name__ == "__main__":
    unittest.main()
