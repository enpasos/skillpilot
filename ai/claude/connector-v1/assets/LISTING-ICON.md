# Listing icon: origin and licences

This file describes the icon that both Claude listings of SkillPilot show since
8 December 2026, the outlined amber paper plane. `PROVENANCE.md` beside it
describes the earlier filled icon (`icon-512.png`) and is the state of
5 December 2026.

## The asset

- File: `listing-icon-512.png`
- Media type: PNG, 512 x 512 pixels, 8-bit RGBA, transparent background
- Size: 13,680 bytes
- SHA-256:
  `726583b7be97b9d9793cf2e35b4fbd6054dba8fcc20dd22597cd45e726b1d478`
- Source drawing: `listing-icon.svg`, SHA-256
  `d0d11bbb7d408ce8c263db9c138300e06f843313850cc15474ac026f0e6cc2cc`
- Rendering: `rsvg-convert listing-icon.svg` (librsvg 2.52.5) writes these
  exact bytes.

The source drawing holds the two elements of `app/public/favicon/favicon.svg`
at their own geometry: a line from (22, 2) to (11, 13) and the polygon
22 2, 15 22, 11 13, 2 9 in a view box of 24 units, stroke `#f59e0b`, width 2,
round caps and joins.

## Where it is used

- The connector listing got no icon in the form of 8 December 2026 and shows
  the icon the server serves, which is this drawing.
- The plugin listing imported the filled `icon-512.png` from the plugin folder
  of version 1.2.2. The Product Owner replaced it in the portal the same
  morning with `listing-icon-512.png`. That icon waits for Anthropic's review.
- `icon-512.png` stays the file the listing sheet names and the plugin folder
  of 1.2.2 carries, because both are bound by their digests. Plugin version
  1.2.3 replaces it in the plugin folder with this asset and carries the
  notices below.

## Origin

The drawing is not the own work of enpasos. It is the icon "send" of Feather:
`https://raw.githubusercontent.com/feathericons/feather/main/icons/send.svg`,
read on 8 December 2026, holds the same line and the same polygon with the
same coordinates. When Feather was named as the origin, the Product Owner
answered that it was rather lucide-react, the icon library of the application.
Lucide continues Feather and took this drawing over; the version the
application uses today (0.469.0) draws "Send" anew with two path elements.
Which version of lucide-react the drawing was taken from is not established.
SkillPilot's change is the amber stroke colour.

The Product Owner's statement of rights of 5 December 2026 ("own work, rights
with enpasos") covers the filled `icon-512.png` only.

## Licences

Both licences permit use, change and redistribution, also commercially, as
long as their notice is kept. This is a reading of the licence texts, not
legal advice. An icon of a free collection is not exclusive: others may use
the same sign.

### Feather (MIT)

Text of `https://raw.githubusercontent.com/feathericons/feather/main/LICENSE`,
read on 8 December 2026:

```text
The MIT License (MIT)

Copyright (c) 2013-2023 Cole Bemis

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

### Lucide (ISC)

Text of the licence file of lucide-react 0.469.0:

```text
ISC License

Copyright (c) for portions of Lucide are held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are held by Lucide Contributors 2022.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted, provided that the above
copyright notice and this permission notice appear in all copies.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES
WITH REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF
MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR
ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES
WHATSOEVER RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN
ACTION OF CONTRACT, NEGLIGENCE OR OTHER TORTIOUS ACTION, ARISING OUT OF
OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS SOFTWARE.
```

## Record

The evidence entry `portal-listing-icon-2026-12-08` of the connector dossier
holds the observation and the Product Owner's approval of 8 December 2026 and
names this asset by its digest. A changed icon is a new asset with its own
digest and record.
