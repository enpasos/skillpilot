# SPDX-License-Identifier: Apache-2.0
"""From the repository root, verify anchors and recalculate the proposed transfer."""

import json
import math
import subprocess
from pathlib import Path
from fractions import Fraction as F

root = Path("curricula/DE/Gymnasium")
catalogs = [
    json.loads(
        (root / "canonical" / f"DE_DEU_S_GYM_CANONICAL_{x}.de.json").read_bytes()
    )
    for x in ("MATHEMATIK", "PHYSIK")
]
g = {row["id"][:8]: row for cat in catalogs for row in cat["goals"]}
assert len(g) == sum(len(cat["goals"]) for cat in catalogs)


def require(k):
    return {i.split(":")[-1][:8] for i in g[k]["requires"]}


assert require("ac25ffe3") == {"30ddb2d7", "f08d06dc"}
assert require("761a0879") == {"ac25ffe3", "12260012"}
assert require("3791c574") == {"ac25ffe3"}
assert "ac25ffe3" in require("a9562b05") and "ac25ffe3" in require("0432a422")
assert "761a0879" in require("dd99528a")
assert g["ac25ffe3"]["id"] in g["a9562b05"]["examData"]["coveredGoalIds"]
assert g["0432a422"]["examData"]["reviewStatus"] == "needs_review"
e = g["3791c574"]["examData"]
assert e["scoring"]["passingPoints"] == 51
assert e["coveredGoalIds"] == [g["ac25ffe3"]["id"]]


def page(file, number):
    text = subprocess.check_output(
        [
            "pdftotext",
            "-f",
            str(number),
            "-l",
            str(number),
            "-layout",
            str(root / "input" / file),
            "-",
        ],
        stderr=subprocess.DEVNULL,
    ).decode()
    return " ".join(text.split())


he = "HE/upper-secondary/kernkurriculum_gymnasiale_oberstufe-physik.pdf"
assert "verbindlich: Themenfelder 1 bis 3" in page(he, 30)
assert all(
    x in page(he, 31)
    for x in (
        "E.4",
        "numerische Simulation",
        "Differenzenquotienten",
        "Tabellenkalkulationsprogramm",
    )
)
assert "Benutzen von Formeln in den Zellen" in page(
    "HE/lower-secondary/g8-mathematik.pdf", 21
)
bw = page("BW/BP2016BW_ALLG_GYM_M.pdf", 26)
assert "iterativ Zinseszinsen" in bw and "Tilgung/Sparrate" in bw
by = (root / "input/BY/gymnasium/Physik.json").read_text().splitlines()
assert "Profilbereich am NTG" in by[1536] and "Methode der kleinen Schritte" in by[1577]


def series(h, k=F(1, 4), end=4):
    assert end % h == 0
    values = [F(80)]
    for _ in range(end // h):
        previous = values[-1]
        values.append(previous + h * k * (20 - previous))
    return list(map(float, values))


assert series(2) == [80, 50, 35]
assert series(1) == [80, 65, 53.75, 45.3125, 38.984375]
assert series(1, F(1, 2))[-1] == 23.75
assert series(6, end=6)[-1] == -10
print("Quellen und Verweise geprüft. Zeitschritte rechnerisch kontrolliert.")
print(series(2), series(1), series(1, F(1, 2)), series(6, end=6), 20 + 60 / math.e)
