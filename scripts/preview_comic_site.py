#!/usr/bin/env python3
"""Look at the idea comics as they will be published, on this computer.

    python3 scripts/preview_comic_site.py            # http://127.0.0.1:8791/comics

Generates the pages, the printable sheets and the web images into `tmp/comic-site-preview/` and
serves them the way the backend does: an address without a file extension answers with its
generated page, an address that names nothing answers 404 with the comics' own page. Every other
address of the site is sent on to the web origin of the comics, so the links out of a page work.

Python standard library only. Nothing outside `tmp/` is written.
"""

from __future__ import annotations

import argparse
import mimetypes
import shutil
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

from comic_sets import PROJECT_ROOT, load_comic_sets
from generate_comic_oer_pdfs import generate_all_oer_pdfs
from generate_comic_pages import generate_all_pages

PREVIEW_ROOT = PROJECT_ROOT / "tmp" / "comic-site-preview"


def build(root: Path) -> str:
    comics = root / "comics"
    comics.mkdir(parents=True, exist_ok=True)
    sets = load_comic_sets()
    for comic_set in sets:
        target = comics / comic_set.course_slug / comic_set.unit_slug
        target.mkdir(parents=True, exist_ok=True)
        for image in (comic_set.source_dir / "web").iterdir():
            if image.suffix in (".webp", ".jpg"):
                shutil.copy2(image, target / image.name)
    generate_all_oer_pdfs(comics)
    generate_all_pages(comics)
    return sets[0].origin


def handler(root: Path, origin: str) -> type[BaseHTTPRequestHandler]:
    class Handler(BaseHTTPRequestHandler):
        def do_GET(self) -> None:  # noqa: N802
            path = urlsplit(self.path).path.rstrip("/") or "/"
            if path == "/":
                return self.redirect("/comics")
            if not (path == "/comics" or path.startswith("/comics/")):
                return self.redirect(origin + self.path)
            target = (root / path.lstrip("/")).resolve()
            if root not in target.parents:
                return self.send_file(root / "comics" / "404.html", 404)
            if target.is_dir():
                target = target / "index.html"
            if not target.is_file():
                return self.send_file(root / "comics" / "404.html", 404)
            self.send_file(target, 200)

        do_HEAD = do_GET  # noqa: N815

        def redirect(self, location: str) -> None:
            self.send_response(302)
            self.send_header("Location", location)
            self.end_headers()

        def send_file(self, target: Path, status: int) -> None:
            body = target.read_bytes()
            kind = mimetypes.guess_type(target.name)[0] or "application/octet-stream"
            if kind.startswith("text/") or kind in ("application/json", "application/xml"):
                kind += "; charset=utf-8"
            self.send_response(status)
            self.send_header("Content-Type", kind)
            self.send_header("Content-Length", str(len(body)))
            self.send_header("Cache-Control", "no-store")
            self.end_headers()
            if self.command != "HEAD":
                self.wfile.write(body)

        def log_message(self, *args) -> None:
            pass

    return Handler


def main() -> None:
    parser = argparse.ArgumentParser(description="Preview the idea comics as they will be published.")
    parser.add_argument("--port", type=int, default=8791)
    parser.add_argument("--build-only", action="store_true", help="Generate the preview and do not serve it")
    args = parser.parse_args()
    mimetypes.add_type("image/webp", ".webp")
    root = PREVIEW_ROOT.resolve()
    origin = build(root)
    if args.build_only:
        print(f"Preview written to {root}")
        return
    print(f"Idea comics preview: http://127.0.0.1:{args.port}/comics  (Ctrl+C ends it)")
    ThreadingHTTPServer(("127.0.0.1", args.port), handler(root, origin)).serve_forever()


if __name__ == "__main__":
    main()
