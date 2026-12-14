#!/usr/bin/env python3
"""Derive the web images of the idea comics from their reviewed originals.

Developer tool, run by hand after a comic image was added or replaced:

    python3 scripts/derive_comic_web_images.py

It needs Pillow with WebP support, so it is no part of the build. The build (`deploy_comics.py`)
only copies what this tool wrote, and `test_comic_site.py` checks that every derived file belongs
to the current original (SHA-256 in `web/web-images.json`).

Per comic and language it writes into the `web/` folder beside the originals:

- `<asset>.<lang>.page.webp`   1080 x 1920, the image a comic page shows
- `<asset>.<lang>.thumb.webp`   360 x 640, the preview on an overview page
- `<asset>.<lang>.og.jpg`      1200 x 630, the link preview (title and first panels)

The page image and the preview carry the frame signature of the manifest ("skillpilot.com") in
the white strip under the last panel, where the original carries the mark of the image service.
The reviewed original is never changed.

Every derived file carries its description as XMP: title, the text alternative, the credit, the
address of its comic page and the IPTC digital source type, which says that the picture was made
with a trained model.
"""

from __future__ import annotations

import hashlib
import json
import sys
from xml.sax.saxutils import escape
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

from comic_sets import PROJECT_ROOT, load_comic_sets

FONT_PATH = PROJECT_ROOT / "app" / "public" / "fonts" / "Inter-SemiBold.ttf"
TOOL_VERSION = 2
IPTC_SOURCE = "http://cv.iptc.org/newscodes/digitalsourcetype/"
SIGNATURE_COLOR = (15, 23, 42)
PAGE_SIZE = (1080, 1920)
THUMB_SIZE = (360, 640)
OG_SIZE = (1200, 630)


def _sha256(path: Path) -> str:
    return "sha256:" + hashlib.sha256(path.read_bytes()).hexdigest()


def xmp_packet(*, title: str, alt_text: str, lang: str, page_url: str, credit: str, source_type: str) -> bytes:
    """The description a derived image carries with it, wherever it is copied to."""
    packet = f'''<?xpacket begin="\ufeff" id="W5M0MpCehiHzreSzNTczkc9d"?>
<x:xmpmeta xmlns:x="adobe:ns:meta/">
<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">
<rdf:Description rdf:about=""
  xmlns:dc="http://purl.org/dc/elements/1.1/"
  xmlns:photoshop="http://ns.adobe.com/photoshop/1.0/"
  xmlns:Iptc4xmpCore="http://iptc.org/std/Iptc4xmpCore/1.0/xmlns/"
  xmlns:Iptc4xmpExt="http://iptc.org/std/Iptc4xmpExt/2008-02-29/">
<dc:title><rdf:Alt><rdf:li xml:lang="{lang}">{escape(title)}</rdf:li></rdf:Alt></dc:title>
<dc:creator><rdf:Seq><rdf:li>{escape(credit)}</rdf:li></rdf:Seq></dc:creator>
<dc:identifier>{escape(page_url)}</dc:identifier>
<dc:language><rdf:Bag><rdf:li>{lang}</rdf:li></rdf:Bag></dc:language>
<photoshop:Credit>{escape(credit)}</photoshop:Credit>
<photoshop:Source>{escape(page_url)}</photoshop:Source>
<Iptc4xmpCore:AltTextAccessibility><rdf:Alt><rdf:li xml:lang="{lang}">{escape(alt_text)}</rdf:li></rdf:Alt></Iptc4xmpCore:AltTextAccessibility>
<Iptc4xmpExt:DigitalSourceType>{IPTC_SOURCE}{source_type}</Iptc4xmpExt:DigitalSourceType>
</rdf:Description>
</rdf:RDF>
</x:xmpmeta>
<?xpacket end="w"?>'''
    return packet.encode("utf-8")


def _is_white(pixel: tuple[int, int, int]) -> bool:
    return min(pixel) >= 235


def sign_frame(image: Image.Image, signature: str, box: tuple[int, int, int, int]) -> Image.Image:
    """Return a copy whose signature box is white and carries the signature, right-aligned."""
    x0, y0, x1, y1 = box
    pixels = image.load()
    # The strip must be free: its top row and its left edge are white in the reviewed original.
    for x in range(x0, x1, 4):
        if not _is_white(pixels[x, y0]):
            raise ValueError(f"signature box top row is not white at x={x}")
    for y in range(y0, y1):
        if not _is_white(pixels[x0, y]):
            raise ValueError(f"signature box left edge is not white at y={y}")
    signed = image.copy()
    draw = ImageDraw.Draw(signed)
    draw.rectangle((x0, y0, x1 - 1, y1 - 1), fill=(255, 255, 255))
    font = ImageFont.truetype(str(FONT_PATH), 27)
    left, top, right, bottom = draw.textbbox((0, 0), signature, font=font)
    text_x = x1 - 12 - (right - left) - left
    text_y = y0 + ((y1 - y0) - (bottom - top)) // 2 - top
    draw.text((text_x, text_y), signature, font=font, fill=SIGNATURE_COLOR)
    return signed


def derive_all() -> int:
    count = 0
    for comic_set in load_comic_sets():
        web_dir = comic_set.source_dir / "web"
        web_dir.mkdir(exist_ok=True)
        records = []
        expected: set[str] = set()
        for comic in comic_set.comics:
            for lang in comic_set.languages:
                source = comic_set.source_dir / f"{comic['assetSlug']}.{lang}.png"
                if not source.is_file():
                    continue
                original = Image.open(source).convert("RGB")
                signature, box = comic_set.signature, comic_set.signature_box
                signed = sign_frame(original, signature, box) if signature and box else original
                stem = f"{comic['assetSlug']}.{lang}"
                files = {}
                described = {
                    "title": comic[lang]["title"],
                    "alt_text": comic[lang]["altText"],
                    "lang": lang,
                    "page_url": comic_set.origin + comic_set.comic_page_path(comic, lang),
                    "credit": signature or "SkillPilot",
                }
                # The signed images join the generated picture with the signature; the link preview
                # is a plain section of the original.
                signed_xmp = xmp_packet(
                    **described,
                    source_type="compositeWithTrainedAlgorithmicMedia" if signature else "trainedAlgorithmicMedia",
                )
                plain_xmp = xmp_packet(**described, source_type="trainedAlgorithmicMedia")

                page = signed.resize(PAGE_SIZE, Image.LANCZOS)
                page_path = web_dir / f"{stem}.page.webp"
                page.save(page_path, "WEBP", quality=84, method=6, xmp=signed_xmp)
                files["page"] = page_path

                thumb = signed.resize(THUMB_SIZE, Image.LANCZOS)
                thumb_path = web_dir / f"{stem}.thumb.webp"
                thumb.save(thumb_path, "WEBP", quality=80, method=6, xmp=signed_xmp)
                files["thumb"] = thumb_path

                crop_height = round(original.width * OG_SIZE[1] / OG_SIZE[0])
                og = original.crop((0, 0, original.width, crop_height)).resize(OG_SIZE, Image.LANCZOS)
                og_path = web_dir / f"{stem}.og.jpg"
                og.save(og_path, "JPEG", quality=86, optimize=True, progressive=True, xmp=plain_xmp)
                files["og"] = og_path

                record = {
                    "assetSlug": comic["assetSlug"],
                    "language": lang,
                    "sourceSha256": _sha256(source),
                    "files": {},
                }
                for kind, path in files.items():
                    with Image.open(path) as written:
                        width, height = written.size
                    record["files"][kind] = {
                        "name": path.name,
                        "width": width,
                        "height": height,
                        "sha256": _sha256(path),
                    }
                    expected.add(path.name)
                records.append(record)
                count += 1
        sidecar = {
            "schemaVersion": 1,
            "tool": "scripts/derive_comic_web_images.py",
            "toolVersion": TOOL_VERSION,
            "signature": comic_set.signature,
            "signatureBoxPx": list(comic_set.signature_box) if comic_set.signature_box else None,
            "records": records,
        }
        (web_dir / "web-images.json").write_text(
            json.dumps(sidecar, ensure_ascii=False, indent=2) + "\n", encoding="utf-8"
        )
        for stale in web_dir.iterdir():
            if stale.suffix in {".webp", ".jpg"} and stale.name not in expected:
                stale.unlink()
    print(f"Derived web images for {count} comic edition(s).")
    return count


if __name__ == "__main__":
    sys.exit(0 if derive_all() else 1)
