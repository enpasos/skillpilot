#!/usr/bin/env python3
"""Authoring source of the marking check for task 28c24066. Do not supply this file to blind markers.

Reads the exact catalog entry, writes the candidate, the task-and-marking document, the rubric,
the blind marking files, the sealed author expectations and the manifest. Standard library only.
"""
import hashlib
import json
from datetime import datetime, timezone
from pathlib import Path

BASE = Path(__file__).resolve().parents[1]
ROOT = BASE.parents[7]
REL = "curricula/DE/Gymnasium/quality/learning-units/physics-course-boundary-kk3a-2026-12-09/task-marking/v1"
CATALOG = ROOT / "curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json"
TASK_ID = "28c24066-77e9-5e41-8aee-5b6d4b67cb05"
GOAL = "c71315c1-f329-4289-a145-d99819da7bad"
# SHA-256 of tmp/kk3-handover/aufgabe/aufgabe.md (hand-over of 9 December 2026, third version).
HANDOVER_MD_SHA256 = "988d99d2280ce8fedab621f5520c1844106d35b9f993c04c65e2fc33d00fcc1b"
STEP_IDS = ["A", "B-E1", "B-D1", "B-G", "C-abc", "C-d", "D-a", "D-bc", "E"]
MAX_POINTS = 22
PASSING_POINTS = 18.5

assert BASE.as_posix().endswith(REL), BASE
catalog = json.loads(CATALOG.read_text(encoding="utf-8"))
matches = [g for g in catalog["goals"] if g.get("id") == TASK_ID]
assert len(matches) == 1, len(matches)
candidate = matches[0]
ed = candidate["examData"]
steps = ed["scoring"]["steps"]
assert [s["id"] for s in steps] == STEP_IDS
assert ed["scoring"]["maxPoints"] == MAX_POINTS and ed["scoring"]["passingPoints"] == PASSING_POINTS
assert sum(s["points"] for s in steps) == MAX_POINTS
assert ed["coveredGoalIds"] == [GOAL] and candidate["requires"] == [GOAL]


def save_json(path, obj):
    (BASE / path).write_text(json.dumps(obj, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


save_json("candidate.goal.json", candidate)
save_json("rubric.json", ed["scoring"])

# task-and-marking.md: generated from the entry in the layout of the hand-over file aufgabe.md.
HEADER = (
    "# " + candidate["title"] + "\n\n"
    "Practice task for the Leistungskurs under \"Übungen Q3\" of the canonical Physics catalog, written on\n"
    "9 December 2026 as an author draft and revised the same day after one independent review; a candidate, not\n"
    "released. It requires and covers only `c71315c1-f329-4289-a145-d99819da7bad` (Interferenzphaenomene an Einzelspalt,\n"
    "Doppelspalt und Gitter experimentell untersuchen). Pass mark 18.5 of 22 (about $84.1\\,\\%$). All records are\n"
    "constructed for the task; their construction is described in the hand-over notes beside this file and can be\n"
    "recomputed with `rechnung.py`. The catalog entry holds the same texts.\n\n"
)


def table(lang):
    if lang == "de":
        head = "| Schritt | BE | Kriterium |\n| --- | ---: | --- |\n"
        return head + "\n".join(f"| {s['id']} | {s['points']} | {s['description']} |" for s in steps)
    head = "| Step | Points | Criterion |\n| --- | ---: | --- |\n"
    return head + "\n".join(f"| {s['id']} | {s['points']} | {s['descriptionEn']} |" for s in steps)


task_md = (HEADER + "## Aufgabe\n\n" + ed["taskContent"] + "\n\n## Lösung\n\n" + ed["solutionContent"]
           + "\n\n## Bewertung\n\n" + table("de") + "\n\nErreichbar sind 22 BE. Bestanden ist die Aufgabe mit 18,5 BE.\n\n# "
           + candidate["titleEn"] + "\n\n## Task\n\n" + ed["taskContentEn"] + "\n\n## Solution\n\n" + ed["solutionContentEn"]
           + "\n\n## Scoring\n\n" + table("en") + "\n\n22 points are available. 18.5 points is a pass.\n")
(BASE / "task-and-marking.md").write_text(task_md, encoding="utf-8")
assert hashlib.sha256(task_md.encode("utf-8")).hexdigest() == HANDOVER_MD_SHA256, "task-and-marking.md differs from the hand-over aufgabe.md"

# ---------------------------------------------------------------------------------------------
# Fully written submissions. Everything below is material a learner might submit.
# Case IDs carry no judgement. Expected results stay in author/expectations.json.
# Each block exists in German and English with the same performance.
# ---------------------------------------------------------------------------------------------

BLOCK = {}

# --- A ------------------------------------------------------------------------------------------
BLOCK["A", "ref", "de"] = r"""A (a) Laser, Blende im Diahalter und Schirm (matte weiße Wand) stehen in dieser Reihenfolge auf einer Linie. Der Strahl trifft die Blende senkrecht und mittig, die Wand steht senkrecht zum Strahl. Der Abstand von der Blende zur Wand beträgt $3{,}00\,\mathrm m$, gemessen mit dem Maßband. Auf der Wand klebt das Millimeterpapier waagerecht, also quer zu den senkrechten Spalten, mit dem Nullpunkt in der Mitte der hellsten Stelle. Abgelesen wird auf beiden Seiten des Nullpunkts: beim Einzelspalt die Grenzen der hellen Bereiche, also die dunklen Stellen, bei Doppelspalt und Gitter die Mitten der hellen Stellen. Auf dem Millimeterpapier wird auf $0{,}5\,\mathrm{mm}$ abgelesen, beim Gitter am Maßband auf $1\,\mathrm{mm}$. Die Helligkeit wird mit dem Auge in drei Stufen geschätzt (hell, mittel, schwach), verglichen mit der hellsten Stelle desselben Musters.

A (b) Von E1 zu E2 ändert sich die Spaltbreite, von $0{,}20\,\mathrm{mm}$ auf $0{,}10\,\mathrm{mm}$. Von D1 zu D2 ändert sich der Spaltabstand, von $0{,}50\,\mathrm{mm}$ auf $0{,}25\,\mathrm{mm}$; die Spaltbreite bleibt $0{,}02\,\mathrm{mm}$. Von D2 zu G ändern sich mindestens zwei bekannte Größen: der Spaltabstand, von $0{,}25\,\mathrm{mm}$ auf $0{,}025\,\mathrm{mm}$, und die Zahl der beleuchteten Spalte, von 2 auf etwa 120. Die Spaltbreite des Gitters ist nicht angegeben und kann sich ebenfalls geändert haben. In E1 bis G bleiben der Laser und damit die Lichtfarbe sowie der Schirmabstand von $3{,}00\,\mathrm m$ gleich. Ändert sich nur eine Größe, kann man eine Änderung des Musters dieser Größe zuordnen; ändern sich mehrere zugleich, bleibt offen, welche die Änderung bewirkt."""

BLOCK["A", "ref", "en"] = r"""A (a) Laser, aperture in the slide holder and screen (matt white wall) stand in this order on one line. The beam hits the aperture at right angles and in its centre, and the wall is perpendicular to the beam. The distance from the aperture to the wall is $3.00\,\mathrm m$, measured with the tape measure. The graph paper is fixed horizontally on the wall, that is across the vertical slits, with its zero at the centre of the brightest place. Readings are taken on both sides of the zero: for the single slit the boundaries of the bright regions, that is the dark places, and for the double slit and the grating the centres of the bright places. On the graph paper readings are taken to $0.5\,\mathrm{mm}$, for the grating on the tape measure to $1\,\mathrm{mm}$. Brightness is estimated by eye in three levels (bright, medium, faint), compared with the brightest place of the same pattern.

A (b) From E1 to E2 the slit width changes, from $0.20\,\mathrm{mm}$ to $0.10\,\mathrm{mm}$. From D1 to D2 the slit separation changes, from $0.50\,\mathrm{mm}$ to $0.25\,\mathrm{mm}$; the slit width stays $0.02\,\mathrm{mm}$. From D2 to G at least two known quantities change: the slit separation, from $0.25\,\mathrm{mm}$ to $0.025\,\mathrm{mm}$, and the number of illuminated slits, from 2 to about 120. The slit width of the grating is not stated and may have changed as well. In E1 to G the laser and hence the colour of the light and the screen distance of $3.00\,\mathrm m$ stay the same. If only one quantity changes, a change of the pattern can be attributed to that quantity; if several change at once, it stays open which of them causes the change."""

# Slip: unit of the screen distance missing in (a); (b) names the screen distance without a value.
BLOCK["A", "slip", "de"] = (BLOCK["A", "ref", "de"]
    .replace(r"beträgt $3{,}00\,\mathrm m$, gemessen", r"beträgt $3{,}00$, gemessen")
    .replace(r"sowie der Schirmabstand von $3{,}00\,\mathrm m$ gleich", "sowie der Schirmabstand gleich"))
BLOCK["A", "slip", "en"] = (BLOCK["A", "ref", "en"]
    .replace(r"is $3.00\,\mathrm m$, measured", r"is $3.00$, measured")
    .replace(r"and the screen distance of $3.00\,\mathrm m$ stay the same", "and the screen distance stay the same"))

# --- B-E1 ---------------------------------------------------------------------------------------
BLOCK["BE1", "ref", "de"] = r"""B, E1: Das Beugungsmuster hat in der Mitte ein breites zentrales Maximum und im vermessenen Bereich auf jeder Seite drei Nebenmaxima, getrennt durch Minima. Es ist symmetrisch zum zentralen Maximum. Das zentrale Maximum ist hell, die ersten Nebenmaxima sind mittel, die Nebenmaxima weiter außen schwach. Das zentrale Maximum reicht vom Minimum bei $-9{,}5\,\mathrm{mm}$ bis zum Minimum bei $+10{,}0\,\mathrm{mm}$ und ist damit $19{,}5\,\mathrm{mm}$ breit. Das erste Nebenmaximum rechts reicht von $+10{,}0\,\mathrm{mm}$ bis $+19{,}5\,\mathrm{mm}$ und ist $9{,}5\,\mathrm{mm}$ breit; nach ihren Grenzen sind alle Nebenmaxima $9{,}5\,\mathrm{mm}$ bis $10{,}0\,\mathrm{mm}$ breit, zum Beispiel das zweite links von $-29{,}0\,\mathrm{mm}$ bis $-19{,}5\,\mathrm{mm}$. Sie sind also etwa halb so breit wie das zentrale Maximum."""

BLOCK["BE1", "ref", "en"] = r"""B, E1: The diffraction pattern has a wide central maximum in the middle and, in the measured range, three secondary maxima on each side, separated by minima. It is symmetric about the central maximum. The central maximum is bright, the first secondary maxima are medium, and the secondary maxima further out are faint. The central maximum extends from the minimum at $-9.5\,\mathrm{mm}$ to the minimum at $+10.0\,\mathrm{mm}$ and is therefore $19.5\,\mathrm{mm}$ wide. The first secondary maximum on the right extends from $+10.0\,\mathrm{mm}$ to $+19.5\,\mathrm{mm}$ and is $9.5\,\mathrm{mm}$ wide; according to their boundaries all secondary maxima are $9.5\,\mathrm{mm}$ to $10.0\,\mathrm{mm}$ wide, for example the second one on the left from $-29.0\,\mathrm{mm}$ to $-19.5\,\mathrm{mm}$. So they are about half as wide as the central maximum."""

# Slip: swapped sign of the left boundary of the central maximum; the width is still computed correctly.
BLOCK["BE1", "slip", "de"] = BLOCK["BE1", "ref", "de"].replace(r"vom Minimum bei $-9{,}5\,\mathrm{mm}$", r"vom Minimum bei $+9{,}5\,\mathrm{mm}$")
BLOCK["BE1", "slip", "en"] = BLOCK["BE1", "ref", "en"].replace(r"from the minimum at $-9.5\,\mathrm{mm}$", r"from the minimum at $+9.5\,\mathrm{mm}$")

BLOCK["BE1", "everyday", "de"] = r"""B, E1: In der Mitte liegt ein breiter heller Fleck, rechts und links davon im vermessenen Bereich je drei schmalere helle Flecken, getrennt durch schmale dunkle Stellen. Rechts und links sieht das Bild gleich aus. Der mittlere Fleck ist hell, die beiden ersten seitlichen Flecken sind mittel, die weiter außen schwach. Der mittlere Fleck reicht von der dunklen Stelle bei $-9{,}5\,\mathrm{mm}$ bis zu der bei $+10{,}0\,\mathrm{mm}$ und ist damit $19{,}5\,\mathrm{mm}$ breit. Der erste seitliche Fleck rechts reicht von $+10{,}0\,\mathrm{mm}$ bis $+19{,}5\,\mathrm{mm}$ und ist $9{,}5\,\mathrm{mm}$ breit; nach ihren Grenzen sind alle seitlichen Flecken $9{,}5\,\mathrm{mm}$ bis $10{,}0\,\mathrm{mm}$ breit, zum Beispiel der zweite links von $-29{,}0\,\mathrm{mm}$ bis $-19{,}5\,\mathrm{mm}$. Sie sind also etwa halb so breit wie der mittlere Fleck."""

BLOCK["BE1", "everyday", "en"] = r"""B, E1: In the middle there is a wide bright patch, and to the right and left of it, in the measured range, three narrower bright patches on each side, separated by narrow dark places. The picture looks the same on the right and on the left. The middle patch is bright, the two first patches at the sides are medium, the ones further out are faint. The middle patch extends from the dark place at $-9.5\,\mathrm{mm}$ to the one at $+10.0\,\mathrm{mm}$ and is therefore $19.5\,\mathrm{mm}$ wide. The first patch on the right extends from $+10.0\,\mathrm{mm}$ to $+19.5\,\mathrm{mm}$ and is $9.5\,\mathrm{mm}$ wide; according to their boundaries all side patches are $9.5\,\mathrm{mm}$ to $10.0\,\mathrm{mm}$ wide, for example the second one on the left from $-29.0\,\mathrm{mm}$ to $-19.5\,\mathrm{mm}$. So they are about half as wide as the middle patch."""

# Explanation of the origin with a faulty path-difference condition (half instead of one wavelength).
BLOCK["BE1", "explain", "de"] = BLOCK["BE1", "ref", "de"] + r""" Erklärung: Die Minima liegen dort, wo der Gangunterschied zwischen den Randstrahlen des Spalts eine halbe Wellenlänge beträgt; dort löschen sich die Wellen aus."""
BLOCK["BE1", "explain", "en"] = BLOCK["BE1", "ref", "en"] + r""" Explanation: the minima lie where the path difference between the edge rays of the slit is half a wavelength; there the waves cancel."""

# --- B-D1 ---------------------------------------------------------------------------------------
BLOCK["BD1", "ref", "de"] = r"""B, D1: Im vermessenen Bereich liegen 21 schmale Maxima in gleichen Abständen, getrennt durch etwa gleich breite Minima: das Maximum 0. Ordnung bei $0\,\mathrm{mm}$ und auf jeder Seite die Maxima 1. bis 10. Ordnung. Das Muster ist symmetrisch zum Maximum 0. Ordnung. Alle vermessenen Maxima sind hell, die äußeren etwas schwächer als die mittleren. Die Maxima 10. Ordnung liegen bei $-39{,}0\,\mathrm{mm}$ und $+39{,}0\,\mathrm{mm}$, also $78{,}0\,\mathrm{mm}$ auseinander, und dazwischen liegen 20 Abstände. Der Abstand benachbarter Maxima ist also $\frac{78{,}0\,\mathrm{mm}}{20} = 3{,}9\,\mathrm{mm}$."""

BLOCK["BD1", "ref", "en"] = r"""B, D1: In the measured range there are 21 narrow maxima at equal distances, separated by minima of about the same width: the maximum of order 0 at $0\,\mathrm{mm}$ and on each side the maxima of orders 1 to 10. The pattern is symmetric about the maximum of order 0. All measured maxima are bright, the outer ones slightly fainter than the middle ones. The maxima of order 10 lie at $-39.0\,\mathrm{mm}$ and $+39.0\,\mathrm{mm}$, that is $78.0\,\mathrm{mm}$ apart, with 20 intervals between them. The distance between neighbouring maxima is therefore $\frac{78.0\,\mathrm{mm}}{20} = 3.9\,\mathrm{mm}$."""

# Slip: copying slip in the stated span (87,0 instead of 78,0); the division uses the right value.
BLOCK["BD1", "slip", "de"] = BLOCK["BD1", "ref", "de"].replace(r"also $78{,}0\,\mathrm{mm}$ auseinander", r"also $87{,}0\,\mathrm{mm}$ auseinander")
BLOCK["BD1", "slip", "en"] = BLOCK["BD1", "ref", "en"].replace(r"that is $78.0\,\mathrm{mm}$ apart", r"that is $87.0\,\mathrm{mm}$ apart")

BLOCK["BD1", "everyday", "de"] = r"""B, D1: Im vermessenen Bereich liegen 21 schmale helle Streifen in gleichen Abständen, dazwischen etwa gleich breite dunkle Streifen: der mittlere Streifen bei $0\,\mathrm{mm}$ und auf jeder Seite zehn weitere, gezählt als 1. bis 10. Streifen. Rechts und links sieht das Bild gleich aus. Alle vermessenen Streifen sind hell, die äußeren etwas schwächer als die mittleren. Die 10. Streifen liegen bei $-39{,}0\,\mathrm{mm}$ und $+39{,}0\,\mathrm{mm}$, also $78{,}0\,\mathrm{mm}$ auseinander, und dazwischen liegen 20 Abstände. Der Abstand benachbarter heller Streifen ist also $\frac{78{,}0\,\mathrm{mm}}{20} = 3{,}9\,\mathrm{mm}$."""

BLOCK["BD1", "everyday", "en"] = r"""B, D1: In the measured range there are 21 narrow bright stripes at equal distances, with dark stripes of about the same width between them: the middle stripe at $0\,\mathrm{mm}$ and ten more on each side, counted as the 1st to 10th stripe. The picture looks the same on the right and on the left. All measured stripes are bright, the outer ones slightly fainter than the middle ones. The 10th stripes lie at $-39.0\,\mathrm{mm}$ and $+39.0\,\mathrm{mm}$, that is $78.0\,\mathrm{mm}$ apart, with 20 intervals between them. The distance between neighbouring bright stripes is therefore $\frac{78.0\,\mathrm{mm}}{20} = 3.9\,\mathrm{mm}$."""

# Correct path-difference explanation and a wavelength calculation that the task does not require.
BLOCK["BD1", "explain", "de"] = BLOCK["BD1", "ref", "de"] + r""" Erklärung: Ein Maximum entsteht dort, wo der Gangunterschied der Wellen aus den beiden Spalten ein ganzzahliges Vielfaches der Wellenlänge ist. Mit $\lambda = \frac{0{,}50\,\mathrm{mm}\cdot 3{,}9\,\mathrm{mm}}{3000\,\mathrm{mm}} = 650\,\mathrm{nm}$ passt das zum Aufdruck des Lasers."""
BLOCK["BD1", "explain", "en"] = BLOCK["BD1", "ref", "en"] + r""" Explanation: a maximum arises where the path difference of the waves from the two slits is a whole multiple of the wavelength. With $\lambda = \frac{0.50\,\mathrm{mm}\cdot 3.9\,\mathrm{mm}}{3000\,\mathrm{mm}} = 650\,\mathrm{nm}$ this fits the label of the laser."""

# --- B-G ----------------------------------------------------------------------------------------
BLOCK["BG", "ref", "de"] = r"""B, G: Im vermessenen Bereich liegen fünf schmale, scharf begrenzte Maxima, getrennt durch breite dunkle Bereiche: das Maximum 0. Ordnung bei $0\,\mathrm{mm}$ und auf jeder Seite die Maxima 1. und 2. Ordnung. Das Muster ist symmetrisch zum Maximum 0. Ordnung. Die Maxima 0. und 1. Ordnung sind hell, die Maxima 2. Ordnung mittel. Die Maxima 2. Ordnung liegen bei $-156\,\mathrm{mm}$ und $+156\,\mathrm{mm}$, also $312\,\mathrm{mm}$ auseinander, mit vier Abständen dazwischen. Der Abstand benachbarter Maxima ist also $\frac{312\,\mathrm{mm}}{4} = 78\,\mathrm{mm}$. Jedes Maximum ist etwa $3\,\mathrm{mm}$ breit und damit viel schmaler als dieser Abstand, etwa ein Sechsundzwanzigstel davon."""

BLOCK["BG", "ref", "en"] = r"""B, G: In the measured range there are five narrow, sharply bounded maxima, separated by wide dark regions: the maximum of order 0 at $0\,\mathrm{mm}$ and on each side the maxima of orders 1 and 2. The pattern is symmetric about the maximum of order 0. The maxima of orders 0 and 1 are bright, the maxima of order 2 medium. The maxima of order 2 lie at $-156\,\mathrm{mm}$ and $+156\,\mathrm{mm}$, that is $312\,\mathrm{mm}$ apart, with four intervals between them. The distance between neighbouring maxima is therefore $\frac{312\,\mathrm{mm}}{4} = 78\,\mathrm{mm}$. Each maximum is about $3\,\mathrm{mm}$ wide and so much narrower than this distance, about one twenty-sixth of it."""

# Slip: unit of the width of the maxima missing.
BLOCK["BG", "slip", "de"] = BLOCK["BG", "ref", "de"].replace(r"Jedes Maximum ist etwa $3\,\mathrm{mm}$ breit und damit viel schmaler als dieser Abstand, etwa ein Sechsundzwanzigstel davon.", r"Jedes Maximum ist etwa $3$ breit und damit viel schmaler als dieser Abstand.")
BLOCK["BG", "slip", "en"] = BLOCK["BG", "ref", "en"].replace(r"Each maximum is about $3\,\mathrm{mm}$ wide and so much narrower than this distance, about one twenty-sixth of it.", r"Each maximum is about $3$ wide and so much narrower than this distance.")

BLOCK["BG", "everyday", "de"] = r"""B, G: Im vermessenen Bereich liegen fünf schmale, scharf begrenzte helle Punkte, getrennt durch breite dunkle Bereiche: der mittlere bei $0\,\mathrm{mm}$ und auf jeder Seite ein erster und ein zweiter. Rechts und links sieht das Bild gleich aus. Der mittlere und die beiden ersten Punkte sind hell, die beiden zweiten mittel. Die zweiten Punkte liegen bei $-156\,\mathrm{mm}$ und $+156\,\mathrm{mm}$, also $312\,\mathrm{mm}$ auseinander, mit vier Abständen dazwischen. Der Abstand benachbarter heller Punkte ist also $\frac{312\,\mathrm{mm}}{4} = 78\,\mathrm{mm}$. Jeder helle Punkt ist etwa $3\,\mathrm{mm}$ breit und damit viel schmaler als dieser Abstand."""

BLOCK["BG", "everyday", "en"] = r"""B, G: In the measured range there are five narrow, sharply bounded bright spots, separated by wide dark regions: the middle one at $0\,\mathrm{mm}$ and a first and a second one on each side. The picture looks the same on the right and on the left. The middle spot and the two first spots are bright, the two second spots medium. The second spots lie at $-156\,\mathrm{mm}$ and $+156\,\mathrm{mm}$, that is $312\,\mathrm{mm}$ apart, with four intervals between them. The distance between neighbouring bright spots is therefore $\frac{312\,\mathrm{mm}}{4} = 78\,\mathrm{mm}$. Each bright spot is about $3\,\mathrm{mm}$ wide and so much narrower than this distance."""

# --- C (a) to (c) -------------------------------------------------------------------------------
BLOCK["C", "ref", "de"] = r"""C (a) Das zentrale Maximum ist bei $0{,}20\,\mathrm{mm}$ Spaltbreite (E1) $19{,}5\,\mathrm{mm}$ breit und bei $0{,}10\,\mathrm{mm}$ Spaltbreite (E2) von $-19{,}5\,\mathrm{mm}$ bis $+19{,}5\,\mathrm{mm}$, also $39{,}0\,\mathrm{mm}$ breit. Regelmäßigkeit: Je schmaler der Spalt, desto breiter das Muster. Bei halber Spaltbreite ist das zentrale Maximum hier doppelt so breit.

C (b) Bei D2 liegen die äußersten vermessenen Maxima bei $-39{,}0\,\mathrm{mm}$ und $+39{,}0\,\mathrm{mm}$ mit zehn Abständen dazwischen, der Abstand benachbarter Maxima ist also $\frac{78{,}0\,\mathrm{mm}}{10} = 7{,}8\,\mathrm{mm}$; bei D1 sind es $3{,}9\,\mathrm{mm}$. Regelmäßigkeit: Je kleiner der Spaltabstand, desto weiter liegen die Maxima auseinander. Bei halbem Spaltabstand, $0{,}25\,\mathrm{mm}$ statt $0{,}50\,\mathrm{mm}$, ist ihr Abstand hier doppelt so groß.

C (c) Das Gitter hat mit $0{,}025\,\mathrm{mm}$ ein Zehntel des Spaltabstands von D2, und der Abstand seiner Maxima ist mit $78\,\mathrm{mm}$ das Zehnfache der $7{,}8\,\mathrm{mm}$ von D2. G passt also zur Regelmäßigkeit aus (b). Unterschied: Beim Doppelspalt sind helle und dunkle Streifen etwa gleich breit, bei D2 sind die Maxima etwa $4\,\mathrm{mm}$ breit bei $7{,}8\,\mathrm{mm}$ Abstand. Beim Gitter sind die Maxima mit etwa $3\,\mathrm{mm}$ viel schmaler als ihr Abstand von $78\,\mathrm{mm}$ und durch breite dunkle Bereiche getrennt."""

BLOCK["C", "ref", "en"] = r"""C (a) The central maximum is $19.5\,\mathrm{mm}$ wide for a slit width of $0.20\,\mathrm{mm}$ (E1) and extends from $-19.5\,\mathrm{mm}$ to $+19.5\,\mathrm{mm}$, that is $39.0\,\mathrm{mm}$, for a slit width of $0.10\,\mathrm{mm}$ (E2). Regularity: the narrower the slit, the wider the pattern. With half the slit width the central maximum is twice as wide here.

C (b) For D2 the outermost measured maxima lie at $-39.0\,\mathrm{mm}$ and $+39.0\,\mathrm{mm}$ with ten intervals between them, so the distance between neighbouring maxima is $\frac{78.0\,\mathrm{mm}}{10} = 7.8\,\mathrm{mm}$; for D1 it is $3.9\,\mathrm{mm}$. Regularity: the smaller the slit separation, the farther apart the maxima lie. With half the slit separation, $0.25\,\mathrm{mm}$ instead of $0.50\,\mathrm{mm}$, their distance is twice as large here.

C (c) At $0.025\,\mathrm{mm}$ the grating has one tenth of the slit separation of D2, and at $78\,\mathrm{mm}$ the distance between its maxima is ten times the $7.8\,\mathrm{mm}$ of D2. So G fits the regularity from (b). Difference: at the double slit bright and dark fringes are about equally wide; for D2 the maxima are about $4\,\mathrm{mm}$ wide at a distance of $7.8\,\mathrm{mm}$. At the grating the maxima, about $3\,\mathrm{mm}$ wide, are much narrower than their distance of $78\,\mathrm{mm}$ and separated by wide dark regions."""

# Slip: unit of the D2 distance missing in (b).
BLOCK["C", "slip", "de"] = BLOCK["C", "ref", "de"].replace(r"$\frac{78{,}0\,\mathrm{mm}}{10} = 7{,}8\,\mathrm{mm}$; bei D1", r"$\frac{78{,}0\,\mathrm{mm}}{10} = 7{,}8$; bei D1")
BLOCK["C", "slip", "en"] = BLOCK["C", "ref", "en"].replace(r"$\frac{78.0\,\mathrm{mm}}{10} = 7.8\,\mathrm{mm}$; for D1", r"$\frac{78.0\,\mathrm{mm}}{10} = 7.8$; for D1")

BLOCK["C", "everyday", "de"] = r"""C (a) Der mittlere helle Fleck ist bei $0{,}20\,\mathrm{mm}$ Spaltbreite (E1) $19{,}5\,\mathrm{mm}$ breit und bei $0{,}10\,\mathrm{mm}$ Spaltbreite (E2) von $-19{,}5\,\mathrm{mm}$ bis $+19{,}5\,\mathrm{mm}$, also $39{,}0\,\mathrm{mm}$ breit. Regelmäßigkeit: Je schmaler der Spalt, desto breiter das Muster. Bei halber Spaltbreite ist der mittlere Fleck hier doppelt so breit.

C (b) Bei D2 liegen die äußersten vermessenen hellen Streifen bei $-39{,}0\,\mathrm{mm}$ und $+39{,}0\,\mathrm{mm}$ mit zehn Abständen dazwischen, der Abstand benachbarter heller Streifen ist also $\frac{78{,}0\,\mathrm{mm}}{10} = 7{,}8\,\mathrm{mm}$; bei D1 sind es $3{,}9\,\mathrm{mm}$. Regelmäßigkeit: Je kleiner der Spaltabstand, desto weiter liegen die hellen Streifen auseinander. Bei halbem Spaltabstand, $0{,}25\,\mathrm{mm}$ statt $0{,}50\,\mathrm{mm}$, ist ihr Abstand hier doppelt so groß.

C (c) Das Gitter hat mit $0{,}025\,\mathrm{mm}$ ein Zehntel des Spaltabstands von D2, und der Abstand seiner hellen Punkte ist mit $78\,\mathrm{mm}$ das Zehnfache der $7{,}8\,\mathrm{mm}$ von D2. G passt also zur Regelmäßigkeit aus (b). Unterschied: Beim Doppelspalt sind helle und dunkle Streifen etwa gleich breit, bei D2 sind die hellen Streifen etwa $4\,\mathrm{mm}$ breit bei $7{,}8\,\mathrm{mm}$ Abstand. Beim Gitter sind die hellen Punkte mit etwa $3\,\mathrm{mm}$ viel schmaler als ihr Abstand von $78\,\mathrm{mm}$ und durch breite dunkle Bereiche getrennt."""

BLOCK["C", "everyday", "en"] = r"""C (a) The middle bright patch is $19.5\,\mathrm{mm}$ wide for a slit width of $0.20\,\mathrm{mm}$ (E1) and extends from $-19.5\,\mathrm{mm}$ to $+19.5\,\mathrm{mm}$, that is $39.0\,\mathrm{mm}$, for a slit width of $0.10\,\mathrm{mm}$ (E2). Regularity: the narrower the slit, the wider the pattern. With half the slit width the middle patch is twice as wide here.

C (b) For D2 the outermost measured bright stripes lie at $-39.0\,\mathrm{mm}$ and $+39.0\,\mathrm{mm}$ with ten intervals between them, so the distance between neighbouring bright stripes is $\frac{78.0\,\mathrm{mm}}{10} = 7.8\,\mathrm{mm}$; for D1 it is $3.9\,\mathrm{mm}$. Regularity: the smaller the slit separation, the farther apart the bright stripes lie. With half the slit separation, $0.25\,\mathrm{mm}$ instead of $0.50\,\mathrm{mm}$, their distance is twice as large here.

C (c) At $0.025\,\mathrm{mm}$ the grating has one tenth of the slit separation of D2, and at $78\,\mathrm{mm}$ the distance between its bright spots is ten times the $7.8\,\mathrm{mm}$ of D2. So G fits the regularity from (b). Difference: at the double slit bright and dark stripes are about equally wide; for D2 the bright stripes are about $4\,\mathrm{mm}$ wide at a distance of $7.8\,\mathrm{mm}$. At the grating the bright spots, about $3\,\mathrm{mm}$ wide, are much narrower than their distance of $78\,\mathrm{mm}$ and separated by wide dark regions."""

# Attribution of the difference to one quantity (not required, earns nothing, costs nothing).
BLOCK["C", "explain", "de"] = BLOCK["C", "ref", "de"] + " Ich vermute, dass die schmalen Maxima des Gitters von der großen Zahl beleuchteter Spalte kommen."
BLOCK["C", "explain", "en"] = BLOCK["C", "ref", "en"] + " I suspect that the narrow maxima of the grating come from the large number of illuminated slits."

# --- C (d) --------------------------------------------------------------------------------------
BLOCK["Cd", "own", "de"] = r"""C (d) Die Beobachtung stammt von mir: LED-Teelicht in etwa $4\,\mathrm m$ Abstand, Zimmer abgedunkelt. Spalt zwischen zwei Bleistiften, senkrecht gehalten: Quer zum Spalt, also waagerecht, ist die Lampe zu einem Lichtstreifen auseinandergezogen. In der Mitte liegt ein helles, breites zentrales Maximum, daneben auf jeder Seite ein bis zwei schwächere, schmalere Nebenmaxima, getrennt durch dunkle Minima. Drücke ich die Stifte zusammen, wird der Spalt enger, und das Muster wird breiter und dunkler. Das ist dieselbe Gliederung wie bei E1, und wie von E1 zu E2 wird das Muster beim engeren Spalt breiter; Maße habe ich keine. Feder: Durch eine saubere Feder sehe ich die Lampe mehrfach, als Reihen getrennter, regelmäßig angeordneter Lichtpunkte, die äußeren farbig. Das entspricht den getrennten, scharf begrenzten Maxima von G; anders als bei G liegen die Punkte in zwei schräg zueinander verlaufenden Reihen."""

BLOCK["Cd", "own", "en"] = r"""C (d) The observation is my own: LED tea light about $4\,\mathrm m$ away, room darkened. Slit between two pencils, held vertically: across the slit, that is horizontally, the lamp is drawn out into a streak of light. In the middle there is a bright, wide central maximum, and beside it on each side one or two fainter, narrower secondary maxima, separated by dark minima. When I press the pencils together, the slit becomes narrower and the pattern becomes wider and dimmer. This is the same structure as in E1, and as from E1 to E2 the pattern becomes wider for the narrower slit; I have no measures. Feather: through a clean feather I see the lamp several times, as rows of separate, regularly arranged points of light, the outer ones coloured. This corresponds to the separate, sharply bounded maxima of G; unlike G the points lie in two rows running at an angle to each other."""

BLOCK["Cd", "own-everyday", "de"] = r"""C (d) Die Beobachtung stammt von mir: LED-Teelicht in etwa $4\,\mathrm m$ Abstand, Zimmer abgedunkelt. Spalt zwischen zwei Bleistiften, senkrecht gehalten: Quer zum Spalt, also waagerecht, ist die Lampe zu einem Lichtstreifen auseinandergezogen. In der Mitte liegt ein heller, breiter Fleck, daneben auf jeder Seite ein bis zwei schwächere, schmalere Flecken, getrennt durch dunkle Stellen. Drücke ich die Stifte zusammen, wird der Spalt enger, und das Muster wird breiter und dunkler. Das ist dieselbe Gliederung wie bei E1, und wie von E1 zu E2 wird das Muster beim engeren Spalt breiter; Maße habe ich keine. Feder: Durch eine saubere Feder sehe ich die Lampe mehrfach, als Reihen getrennter, regelmäßig angeordneter Lichtpunkte, die äußeren farbig. Das entspricht den getrennten, scharf begrenzten hellen Punkten von G; anders als bei G liegen die Punkte in zwei schräg zueinander verlaufenden Reihen."""

BLOCK["Cd", "own-everyday", "en"] = r"""C (d) The observation is my own: LED tea light about $4\,\mathrm m$ away, room darkened. Slit between two pencils, held vertically: across the slit, that is horizontally, the lamp is drawn out into a streak of light. In the middle there is a bright, wide patch, and beside it on each side one or two fainter, narrower patches, separated by dark places. When I press the pencils together, the slit becomes narrower and the pattern becomes wider and dimmer. This is the same structure as in E1, and as from E1 to E2 the pattern becomes wider for the narrower slit; I have no measures. Feather: through a clean feather I see the lamp several times, as rows of separate, regularly arranged points of light, the outer ones coloured. This corresponds to the separate, sharply bounded bright spots of G; unlike G the points lie in two rows running at an angle to each other."""

# Null finding at the slit with conditions and a reasoned comparison; at the fabric a bare null statement.
BLOCK["Cd", "null", "de"] = r"""C (d) Eigene Beobachtung. Ich habe ein einzelnes Lämpchen einer batteriebetriebenen LED-Lichterkette, deren übrige Lämpchen abgedeckt waren, aus etwa $3{,}5\,\mathrm m$ Abstand im abgedunkelten Zimmer betrachtet. Spalt zwischen zwei Bleistiften, senkrecht gehalten, anfangs etwa $1\,\mathrm{mm}$ weit, dann so eng zusammengedrückt, wie ich konnte: Ich sehe die Lampe unverändert als kleinen hellen Punkt, ohne helle und dunkle Stellen daneben, auch beim Zusammendrücken. Nach E1 und E2 wird das Muster erst bei einem sehr schmalen Spalt breit, bei $0{,}10\,\mathrm{mm}$ schon $39\,\mathrm{mm}$ auf $3\,\mathrm m$; mein Spalt war dafür vermutlich zu weit, und das Licht der Lampe ist viel schwächer als das des Lasers. Durch den Stoff meines Regenschirms habe ich ebenfalls nichts Besonderes gesehen."""

BLOCK["Cd", "null", "en"] = r"""C (d) My own observation. I looked at a single lamp of a battery-operated string of LED fairy lights, with the other lamps covered, from about $3.5\,\mathrm m$ away in a darkened room. Slit between two pencils, held vertically, at first about $1\,\mathrm{mm}$ wide, then pressed together as narrow as I could: I see the lamp unchanged as a small bright point, without bright and dark places beside it, also when pressing the pencils together. According to E1 and E2 the pattern becomes wide only for a very narrow slit, already $39\,\mathrm{mm}$ at $3\,\mathrm m$ for $0.10\,\mathrm{mm}$; my slit was probably too wide for that, and the light of the lamp is much weaker than that of the laser. Through the cloth of my umbrella I did not see anything special either."""

BLOCK["Cd", "recordH", "de"] = r"""C (d) Die Beobachtung stammt aus Protokoll H, nicht von mir; ich konnte sie nicht selbst machen. Spalt: Quer zum senkrechten Spalt erscheint die Lampe als waagerechtes Muster mit einem hellen, breiten zentralen Maximum und auf jeder Seite zwei schwächeren, schmaleren Nebenmaxima, getrennt durch Minima. Das ist dieselbe Gliederung wie bei E1. Wird der Spalt enger, wird das Muster länger, wie von E1 zu E2. Anders als bei E1 gibt es keine Skala, und die Nebenmaxima haben farbige Ränder. Regenschirmstoff: Die Lampe erscheint als regelmäßiges Raster aus scharfen, getrennten Lichtpunkten. Das entspricht den scharf begrenzten, weit getrennten Maxima von G; anders als bei G liegt das Raster in zwei Richtungen, und die äußeren Punkte sind farbig."""

BLOCK["Cd", "recordH", "en"] = r"""C (d) The observation comes from record H, not from me; I could not make it myself. Slit: across the vertical slit the lamp appears as a horizontal pattern with a bright, wide central maximum and two fainter, narrower secondary maxima on each side, separated by minima. This is the same structure as in E1. When the slit becomes narrower, the pattern becomes longer, as from E1 to E2. Unlike E1 there is no scale, and the secondary maxima have coloured edges. Umbrella cloth: the lamp appears as a regular grid of sharp, separate points of light. This corresponds to the sharply bounded, widely separated maxima of G; unlike G the grid extends in two directions, and the outer points are coloured."""

# --- D (a) --------------------------------------------------------------------------------------
BLOCK["Da", "ref", "de"] = r"""D (a) Beobachtung: Bei $2{,}00\,\mathrm m$ Schirmabstand beträgt der Abstand benachbarter heller Streifen $2{,}6\,\mathrm{mm}$, bei $4{,}00\,\mathrm m$ beträgt er $5{,}2\,\mathrm{mm}$. Deutung: Der Doppelspalt der Gruppe hat einen kleineren Spaltabstand als der Doppelspalt aus D1. Nach ihren Messwerten macht der doppelte Schirmabstand den Abstand der Streifen doppelt so groß; der Doppelspalt war dabei derselbe. Die Beobachtung belegt die Deutung nicht: Die Gruppe vergleicht ihren Wert bei $4{,}00\,\mathrm m$ mit D1 bei $3{,}00\,\mathrm m$, und der größere Abstand der Streifen kann allein vom größeren Schirmabstand kommen. Ich nehme an, dass der Abstand der Streifen proportional zum Schirmabstand wächst, also um $1{,}3\,\mathrm{mm}$ je Meter. Dann sind bei $3{,}00\,\mathrm m$ Schirmabstand $3{,}9\,\mathrm{mm}$ zu erwarten. Das ist genau der Abstand der Maxima in D1; die Messwerte der Gruppe sprechen also für den gleichen Spaltabstand wie in D1, nicht für einen kleineren."""

BLOCK["Da", "ref", "en"] = r"""D (a) Observation: at a screen distance of $2.00\,\mathrm m$ the distance between neighbouring bright fringes is $2.6\,\mathrm{mm}$, at $4.00\,\mathrm m$ it is $5.2\,\mathrm{mm}$. Interpretation: the group's double slit has a smaller slit separation than the double slit of D1. According to its measured values, twice the screen distance makes the distance between the fringes twice as large; the double slit was the same. The observation does not establish the interpretation: the group compares its value at $4.00\,\mathrm m$ with D1 at $3.00\,\mathrm m$, and the larger distance between the fringes can come from the larger screen distance alone. I assume that the distance between the fringes grows in proportion to the screen distance, that is by $1.3\,\mathrm{mm}$ per metre. Then $3.9\,\mathrm{mm}$ is to be expected at a screen distance of $3.00\,\mathrm m$. This is exactly the distance between the maxima in D1; so the group's measured values speak for the same slit separation as in D1, not for a smaller one."""

# Slip: unit of the expected value missing.
BLOCK["Da", "slip", "de"] = BLOCK["Da", "ref", "de"].replace(r"Schirmabstand $3{,}9\,\mathrm{mm}$ zu erwarten", r"Schirmabstand $3{,}9$ zu erwarten")
BLOCK["Da", "slip", "en"] = BLOCK["Da", "ref", "en"].replace(r"Then $3.9\,\mathrm{mm}$ is to be expected", r"Then $3.9$ is to be expected")

BLOCK["Da", "everyday", "de"] = BLOCK["Da", "ref", "de"].replace("Das ist genau der Abstand der Maxima in D1", "Das ist genau der Abstand der hellen Streifen in D1")
BLOCK["Da", "everyday", "en"] = BLOCK["Da", "ref", "en"].replace("This is exactly the distance between the maxima in D1", "This is exactly the distance between the bright stripes in D1")

# Equivalent comparison: D1 converted to 4,00 m with the same visible assumption.
BLOCK["Da", "convert", "de"] = r"""D (a) Beobachtung: Bei $2{,}00\,\mathrm m$ Schirmabstand beträgt der Abstand benachbarter heller Streifen $2{,}6\,\mathrm{mm}$, bei $4{,}00\,\mathrm m$ beträgt er $5{,}2\,\mathrm{mm}$. Deutung: Der Doppelspalt der Gruppe hat einen kleineren Spaltabstand als der aus D1. Nach den Werten der Gruppe wächst der Abstand der Streifen mit dem Schirmabstand: doppelter Schirmabstand, doppelter Abstand. Die Beobachtung belegt die Deutung nicht, denn die Gruppe vergleicht einen Wert bei $4{,}00\,\mathrm m$ mit D1 bei $3{,}00\,\mathrm m$; der größere Abstand kann vom größeren Schirmabstand kommen. Ich nehme an, dass der Abstand der Streifen proportional zum Schirmabstand ist. Dann hätte D1 bei $4{,}00\,\mathrm m$ einen Abstand von $3{,}9\,\mathrm{mm}\cdot\frac{4{,}00\,\mathrm m}{3{,}00\,\mathrm m} = 5{,}2\,\mathrm{mm}$, genau den Wert der Gruppe. Die Messwerte sprechen also für den gleichen Spaltabstand wie in D1."""

BLOCK["Da", "convert", "en"] = r"""D (a) Observation: at a screen distance of $2.00\,\mathrm m$ the distance between neighbouring bright fringes is $2.6\,\mathrm{mm}$, at $4.00\,\mathrm m$ it is $5.2\,\mathrm{mm}$. Interpretation: the group's double slit has a smaller slit separation than that of D1. According to the group's values the distance between the fringes grows with the screen distance: twice the screen distance, twice the distance. The observation does not establish the interpretation, because the group compares a value at $4.00\,\mathrm m$ with D1 at $3.00\,\mathrm m$; the larger distance can come from the larger screen distance. I assume that the distance between the fringes is proportional to the screen distance. Then D1 would have a distance of $3.9\,\mathrm{mm}\cdot\frac{4.00\,\mathrm m}{3.00\,\mathrm m} = 5.2\,\mathrm{mm}$ at $4.00\,\mathrm m$, exactly the group's value. So the measured values speak for the same slit separation as in D1."""

# --- D (b) and (c) ------------------------------------------------------------------------------
BLOCK["Dbc", "ref", "de"] = r"""D (b) Bei geradliniger Ausbreitung des Lichts wäre hinter dem Spalt ein einziger, scharf begrenzter heller Streifen zu erwarten, etwa so breit wie der Spalt und höchstens so breit wie der Laserfleck ohne Blende, also $3\,\mathrm{mm}$; daneben läge Schatten, und ein schmalerer Spalt gäbe einen schmaleren Streifen. Beobachtet wird bei E1 aber ein zentrales Maximum von $19{,}5\,\mathrm{mm}$ Breite, dazu Nebenmaxima und Minima bis $\pm 39\,\mathrm{mm}$. Beim schmaleren Spalt E2 ist das zentrale Maximum nicht schmaler, sondern mit $39{,}0\,\mathrm{mm}$ doppelt so breit. Das Strahlenmodell beschreibt weder das Licht im Schattenraum noch die Minima noch die Verbreiterung; das Licht wird am Spalt gebeugt.

D (c) Die Helligkeit ist nur mit dem Auge in drei Stufen geschätzt. Deshalb lässt sich aus den Protokollen nichts Genaues über Helligkeitsverhältnisse schließen, zum Beispiel nicht, wie viel schwächer die Nebenmaxima als das zentrale Maximum sind."""

BLOCK["Dbc", "ref", "en"] = r"""D (b) With straight-line propagation of light one would expect a single, sharply bounded bright stripe behind the slit, about as wide as the slit and at most as wide as the laser spot without an aperture, that is $3\,\mathrm{mm}$; beside it there would be shadow, and a narrower slit would give a narrower stripe. What is observed for E1, however, is a central maximum $19.5\,\mathrm{mm}$ wide, together with secondary maxima and minima out to $\pm 39\,\mathrm{mm}$. For the narrower slit E2 the central maximum is not narrower but, at $39.0\,\mathrm{mm}$, twice as wide. The ray model describes neither the light in the shadow region nor the minima nor the widening; the light is diffracted at the slit.

D (c) Brightness was only estimated by eye in three levels. So nothing precise about brightness ratios can be concluded from the records, for example not how much fainter the secondary maxima are than the central maximum."""

# Slip: units of the values in the contradiction missing (one statement); the E2 sentence is not written.
BLOCK["Dbc", "slip", "de"] = BLOCK["Dbc", "ref", "de"].replace(
    r"Beobachtet wird bei E1 aber ein zentrales Maximum von $19{,}5\,\mathrm{mm}$ Breite, dazu Nebenmaxima und Minima bis $\pm 39\,\mathrm{mm}$. Beim schmaleren Spalt E2 ist das zentrale Maximum nicht schmaler, sondern mit $39{,}0\,\mathrm{mm}$ doppelt so breit. Das Strahlenmodell beschreibt weder das Licht im Schattenraum noch die Minima noch die Verbreiterung;",
    r"Beobachtet wird bei E1 aber ein zentrales Maximum von $19{,}5$ Breite, dazu Nebenmaxima und Minima bis $\pm 39$. Das Strahlenmodell beschreibt weder das Licht im Schattenraum noch die Minima;")
BLOCK["Dbc", "slip", "en"] = BLOCK["Dbc", "ref", "en"].replace(
    r"What is observed for E1, however, is a central maximum $19.5\,\mathrm{mm}$ wide, together with secondary maxima and minima out to $\pm 39\,\mathrm{mm}$. For the narrower slit E2 the central maximum is not narrower but, at $39.0\,\mathrm{mm}$, twice as wide. The ray model describes neither the light in the shadow region nor the minima nor the widening;",
    r"What is observed for E1, however, is a central maximum $19.5$ wide, together with secondary maxima and minima out to $\pm 39$. The ray model describes neither the light in the shadow region nor the minima;")

BLOCK["Dbc", "everyday-c", "de"] = BLOCK["Dbc", "ref", "de"].replace("wie viel schwächer die Nebenmaxima als das zentrale Maximum sind", "wie viel schwächer die seitlichen Flecken als der mittlere sind")
BLOCK["Dbc", "everyday-c", "en"] = BLOCK["Dbc", "ref", "en"].replace("how much fainter the secondary maxima are than the central maximum", "how much fainter the side patches are than the middle one")

# --- E ------------------------------------------------------------------------------------------
BLOCK["E", "ref", "de"] = r"""E (a) Ich prüfe die Regelmäßigkeit aus C (a): Je schmaler der Spalt, desto breiter das zentrale Maximum; bei halber Spaltbreite ist es doppelt so breit. Ich verändere die Spaltbreite und wähle vier Einstellungen: $0{,}10\,\mathrm{mm}$, $0{,}15\,\mathrm{mm}$, $0{,}20\,\mathrm{mm}$ und $0{,}40\,\mathrm{mm}$. So kommen zwei Halbierungen vor, und alle zentralen Maxima passen auf das Millimeterpapier.
(b) Ich halte den Laser und damit die Lichtfarbe sowie den Schirmabstand von $3{,}00\,\mathrm m$ fest. Laser, Diahalter und Wand bleiben stehen, ich wechsle nur die Blende, und ich messe den Schirmabstand vor und nach der Messreihe mit dem Maßband nach.
(c) Ich lese auf beiden Seiten des zentralen Maximums die Orte der ersten Minima ab. Die Breite des zentralen Maximums ist der Abstand dieser beiden Minima.
(d) Ich nehme jede Ablesung bei jeder Einstellung zweimal vor, das zweite Mal nach erneutem Einsetzen der Blende.
(e) Bei den breiten Spalten ist das zentrale Maximum schmal, und ein Ablesefehler von $0{,}5\,\mathrm{mm}$ wiegt schwer. Dort lese ich zusätzlich die dritten Minima auf beiden Seiten ab; ihr Abstand ist nach E1 dreimal so groß wie die Breite des zentralen Maximums, und ich teile ihn durch drei. So verteilt sich der Ablesefehler auf die dreifache Strecke.
(f) Ich bilde für jede Einstellung das Produkt aus Spaltbreite und Breite des zentralen Maximums. Gilt die Regelmäßigkeit, ist es bei allen vier Einstellungen im Rahmen der Ablesegenauigkeit gleich, nach E1 und E2 etwa $3{,}9\,\mathrm{mm^2}$."""

BLOCK["E", "ref", "en"] = r"""E (a) I test the regularity from C (a): the narrower the slit, the wider the central maximum; with half the slit width it is twice as wide. I change the slit width and choose four settings: $0.10\,\mathrm{mm}$, $0.15\,\mathrm{mm}$, $0.20\,\mathrm{mm}$ and $0.40\,\mathrm{mm}$. This includes two halvings, and all central maxima fit on the graph paper.
(b) I keep the laser and hence the colour of the light and the screen distance of $3.00\,\mathrm m$ fixed. Laser, slide holder and wall stay in place, I only exchange the aperture, and I measure the screen distance again with the tape measure before and after the series.
(c) On both sides of the central maximum I read the positions of the first minima. The width of the central maximum is the distance between these two minima.
(d) I take each reading twice for every setting, the second time after inserting the aperture again.
(e) For the wide slits the central maximum is narrow, and a reading error of $0.5\,\mathrm{mm}$ weighs heavily. There I also read the third minima on both sides; according to E1 their distance is three times the width of the central maximum, and I divide it by three. The reading error is thus spread over three times the length.
(f) For every setting I form the product of slit width and width of the central maximum. If the regularity holds, it is the same for all four settings within the reading accuracy, about $3.9\,\mathrm{mm^2}$ according to E1 and E2."""

# Slip: units of the settings missing.
BLOCK["E", "slip", "de"] = BLOCK["E", "ref", "de"].replace(
    r"$0{,}10\,\mathrm{mm}$, $0{,}15\,\mathrm{mm}$, $0{,}20\,\mathrm{mm}$ und $0{,}40\,\mathrm{mm}$.", r"$0{,}10$, $0{,}15$, $0{,}20$ und $0{,}40$.")
BLOCK["E", "slip", "en"] = BLOCK["E", "ref", "en"].replace(
    r"$0.10\,\mathrm{mm}$, $0.15\,\mathrm{mm}$, $0.20\,\mathrm{mm}$ and $0.40\,\mathrm{mm}$.", r"$0.10$, $0.15$, $0.20$ and $0.40$.")

# Three settings only; left and right of the zero offered as the repetition; claim of having carried it out.
BLOCK["E", "three", "de"] = r"""E (a) Ich prüfe die Regelmäßigkeit aus C (a): Je schmaler der Spalt, desto breiter das zentrale Maximum; bei halber Spaltbreite ist es doppelt so breit. Ich verändere die Spaltbreite und wähle drei Einstellungen: $0{,}10\,\mathrm{mm}$, $0{,}20\,\mathrm{mm}$ und $0{,}40\,\mathrm{mm}$, also zwei Halbierungen.
(b) Ich halte den Laser und damit die Lichtfarbe sowie den Schirmabstand von $3{,}00\,\mathrm m$ fest. Laser, Diahalter und Wand bleiben stehen, ich wechsle nur die Blende, und ich messe den Schirmabstand vor und nach der Messreihe mit dem Maßband nach.
(c) Ich lese auf beiden Seiten des zentralen Maximums die Orte der ersten Minima ab. Die Breite des zentralen Maximums ist der Abstand dieser beiden Minima.
(d) Ich nehme jede Ablesung zweimal vor: einmal links und einmal rechts vom Nullpunkt.
(e) Bei den breiten Spalten lese ich zusätzlich die dritten Minima auf beiden Seiten ab und teile ihren Abstand durch drei; so verteilt sich der Ablesefehler auf die dreifache Strecke.
(f) Ich bilde für jede Einstellung das Produkt aus Spaltbreite und Breite des zentralen Maximums. Gilt die Regelmäßigkeit, ist es bei allen drei Einstellungen im Rahmen der Ablesegenauigkeit gleich, nach E1 und E2 etwa $3{,}9\,\mathrm{mm^2}$.
Ich habe diese Messreihe im Kurs schon durchgeführt; das Produkt war jedes Mal gleich."""

BLOCK["E", "three", "en"] = r"""E (a) I test the regularity from C (a): the narrower the slit, the wider the central maximum; with half the slit width it is twice as wide. I change the slit width and choose three settings: $0.10\,\mathrm{mm}$, $0.20\,\mathrm{mm}$ and $0.40\,\mathrm{mm}$, that is two halvings.
(b) I keep the laser and hence the colour of the light and the screen distance of $3.00\,\mathrm m$ fixed. Laser, slide holder and wall stay in place, I only exchange the aperture, and I measure the screen distance again with the tape measure before and after the series.
(c) On both sides of the central maximum I read the positions of the first minima. The width of the central maximum is the distance between these two minima.
(d) I take each reading twice: once to the left and once to the right of the zero.
(e) For the wide slits I also read the third minima on both sides and divide their distance by three; the reading error is thus spread over three times the length.
(f) For every setting I form the product of slit width and width of the central maximum. If the regularity holds, it is the same for all three settings within the reading accuracy, about $3.9\,\mathrm{mm^2}$ according to E1 and E2.
I have already carried out this measurement series in the course; the product was the same every time."""

# Double-slit plan with a larger screen distance as the accuracy measure.
BLOCK["E", "double", "de"] = r"""E (a) Ich prüfe die Regelmäßigkeit aus C (b): Je kleiner der Spaltabstand, desto größer der Abstand der Maxima; bei halbem Spaltabstand ist er doppelt so groß. Ich verändere den Spaltabstand und wähle fünf Einstellungen: $0{,}20\,\mathrm{mm}$, $0{,}25\,\mathrm{mm}$, $0{,}40\,\mathrm{mm}$, $0{,}50\,\mathrm{mm}$ und $1{,}00\,\mathrm{mm}$.
(b) Ich halte den Laser und damit die Lichtfarbe, den Schirmabstand und die Spaltbreite fest; alle Doppelspalte haben die Spaltbreite $0{,}02\,\mathrm{mm}$. Laser, Diahalter und Wand bleiben stehen, ich wechsle nur die Blende und messe den Schirmabstand vor und nach der Reihe nach.
(c) Ich lese die Mitten der beiden äußersten gut sichtbaren Maxima links und rechts ab und zähle die Abstände dazwischen; der Abstand benachbarter Maxima ist ihr Abstand geteilt durch diese Zahl.
(d) Jede Ablesung nehmen zwei Personen unabhängig voneinander vor.
(e) Ich stelle den Schirm für die ganze Messreihe weiter weg, auf $5{,}00\,\mathrm m$. Dann liegen die Maxima weiter auseinander, und der Ablesefehler von $0{,}5\,\mathrm{mm}$ fällt weniger ins Gewicht.
(f) Für jede Einstellung bilde ich das Produkt aus Spaltabstand und Abstand der Maxima. Gilt die Regelmäßigkeit, ist es bei allen Einstellungen im Rahmen der Ablesegenauigkeit gleich; weicht es bei einer Einstellung deutlich ab, gilt sie dort nicht."""

BLOCK["E", "double", "en"] = r"""E (a) I test the regularity from C (b): the smaller the slit separation, the larger the distance between the maxima; with half the slit separation it is twice as large. I change the slit separation and choose five settings: $0.20\,\mathrm{mm}$, $0.25\,\mathrm{mm}$, $0.40\,\mathrm{mm}$, $0.50\,\mathrm{mm}$ and $1.00\,\mathrm{mm}$.
(b) I keep the laser and hence the colour of the light, the screen distance and the slit width fixed; all double slits have the slit width $0.02\,\mathrm{mm}$. Laser, slide holder and wall stay in place, I only exchange the aperture and measure the screen distance again before and after the series.
(c) I read the centres of the two outermost clearly visible maxima on the left and on the right and count the intervals between them; the distance between neighbouring maxima is their distance divided by this number.
(d) Two persons take each reading independently of each other.
(e) I place the screen farther away for the whole series, at $5.00\,\mathrm m$. Then the maxima lie farther apart, and the reading error of $0.5\,\mathrm{mm}$ weighs less.
(f) For every setting I form the product of slit separation and distance between the maxima. If the regularity holds, it is the same for all settings within the reading accuracy; if it deviates clearly for one setting, the regularity does not hold there."""

BLOCK["E", "missing", "de"] = "E: Diesen Teil habe ich nicht bearbeitet."
BLOCK["E", "missing", "en"] = "E: I did not work on this part."

PARTS = ["A", "BE1", "BD1", "BG", "C", "Cd", "Da", "Dbc", "E"]


def submission(lang, **variant):
    texts = []
    for part in PARTS:
        key = variant.get(part, "ref" if part != "Cd" else "own")
        if key is None:
            continue
        texts.append(BLOCK[part, key, lang])
    return "\n\n".join(texts)


scripts = []
expectations = []


def add(case_id, variant, points, rationale, purpose):
    assert list(points) == STEP_IDS
    scripts.append({"id": case_id, "responseDe": submission("de", **variant), "responseEn": submission("en", **variant)})
    total = sum(points.values())
    expectations.append({"id": case_id, "expectedPoints": points, "expectedTotal": total,
                         "expectedPass": total >= PASSING_POINTS, "rationale": rationale, "purpose": purpose})


def pts(**changes):
    full = {s["id"]: s["points"] for s in steps}
    key = {"A": "A", "BE1": "B-E1", "BD1": "B-D1", "BG": "B-G", "C": "C-abc", "Cd": "C-d", "Da": "D-a", "Dbc": "D-bc", "E": "E"}
    for k, v in changes.items():
        full[key[k]] = v
    return full


add("S01", {}, pts(),
    "Alle 44 Kriterien erfüllt. C (d) als eigene Beobachtung mit Muster (Spalt und Feder), dokumentiert und mit E1, E2 und G verglichen. E am Einzelspalt mit vier Einstellungen.",
    "Vollständige Referenzabgabe")
add("S02", {"E": "missing"}, pts(E=0),
    "A bis D vollständig; Teil E fehlt ganz. 18 BE liegen unter 18,5.",
    "Ein ganzer Teil fehlt (E)")
add("S03", {"BE1": "everyday", "BD1": "everyday", "BG": "everyday", "C": "everyday", "Cd": "own-everyday", "Da": "everyday", "Dbc": "everyday-c"},
    pts(BE1=0.5, BD1=0.5, BG=0.5),
    "Teil B nur in Alltagswörtern (Fleck, Streifen, Punkt, dunkle Stelle; Zählung als 1. bis 10. Streifen), Fachbegriffe erst in D (b). Die neun F-Kriterien in B sind nicht erfüllt; je Protokoll bleibt das vierte Kriterium (Nebenbreite aus den Grenzen, mehrere Abstände, Breite gegen Abstand), das keine Fachsprache verlangt. Ein Fachbegriff erst nach B ist kein Rückbezug auf einen zuvor fachsprachlich benannten Teil. C und D (a) in eigenen Worten kosten nichts. D (b) mit geradliniger Ausbreitung und zentralem Maximum voll. 17,5 BE.",
    "Fachsprache nur in Teil B vermieden")
add("S04", {"A": "slip", "BE1": "slip", "BD1": "slip", "BG": "slip", "C": "slip", "Da": "slip"},
    pts(A=3.5, BE1=1.5, BD1=1.5, BG=1.5, C=2.5, Da=1.5),
    "Sechs kleine formale Fehler an sechs Stellen, jeder einmal 0,5 BE an seiner Entstehung: A (a) Schirmabstand ohne Einheit; B-E1 vertauschtes Vorzeichen der linken Grenze (+9,5 statt −9,5) bei richtig bestimmter Breite 19,5 mm; B-D1 Abschreibfehler 87,0 mm statt 78,0 mm bei richtiger Division; B-G Breite der Maxima ohne Einheit; C (b) 7,8 ohne Einheit; D (a) erwarteter Wert 3,9 ohne Einheit. Keine Folgeabzüge. 19 BE.",
    "Sechs kleine formale Fehler, bestanden")
add("S05", {"A": "slip", "BE1": "slip", "BD1": "slip", "BG": "slip", "C": "slip", "Da": "slip", "Dbc": "slip", "E": "slip"},
    pts(A=3.5, BE1=1.5, BD1=1.5, BG=1.5, C=2.5, Da=1.5, Dbc=1.5, E=3.5),
    "Die sechs Fehler aus S04 und zwei weitere: D (b) Werte des Widerspruchs ohne Einheit (eine Aussage, einmal 0,5 im zweiten F-Kriterium; der Satz zu E2 fehlt, sodass keine zweite Belegvariante den Fehler auffängt); E (a) Einstellungen ohne Einheit. Acht Fehler, 18 BE.",
    "Acht kleine formale Fehler, nicht bestanden")
add("S06", {"BG": None}, pts(BG=0),
    "Die Dokumentation von G in Teil B fehlt; alles andere vollständig. B-G erhält 0. C (c) nennt Breite und Abstand der Gittermaxima als eigenen Nachweis für C (c); derselbe Nachweis zählt dort und ersetzt die fehlende Dokumentation von G in B nicht. Mehrdeutigkeit: Wer die Regel „Nachweise zählen an jeder Stelle“ weit liest, könnte das vierte Kriterium von B-G (Breite gegen Abstand) aus C (c) anrechnen; dann 20,5 BE, Urteil unverändert. 20 BE.",
    "Ein Muster in B fehlt")
add("S07", {"Cd": "null"}, pts(Cd=0.5),
    "Spalt: Nullbefund mit Bedingungen (Lampe, Abstand, Dunkelheit, Spalt und seine Weite) und begründetem Vergleich mit E1 und E2, 0,5. Gewebe: bloße Angabe „nichts Besonderes gesehen“ ohne Vergleich mit G, 0. 21,5 BE.",
    "Nullbefund in C (d) mit Bedingungen; zweiter Nullbefund ohne Vergleich")
add("S08", {"Cd": "recordH", "E": "double"}, pts(),
    "C (d) aus Protokoll H, Herkunft genannt, Spalt und Gewebe dokumentiert und mit E1, E2 und G verglichen: gleichwertig zur eigenen Beobachtung, 1. E am Doppelspalt mit fünf Einstellungen; festgehalten auch die Spaltbreite; Wiederholung durch zwei Personen; Genauigkeit durch größeren Schirmabstand für die ganze Reihe; prüfbares Merkmal gleiches Produkt. 22 BE.",
    "Protokoll H statt eigener Beobachtung; Messreihe am Doppelspalt")
add("S09", {"BE1": "explain", "BD1": "explain", "C": "explain", "Da": "convert"}, pts(),
    "Erklärungen der Entstehung mit Gangunterschied in B: bei D1 richtig samt Wellenlängenrechnung, bei E1 fehlerhaft (halbe statt ganzer Wellenlänge). Sie bringen nichts und kosten nichts, weil die Beobachtung richtig dokumentiert ist. In C (c) eine nicht verlangte Zuordnung des Unterschieds zur Zahl der Spalte, kostenlos. D (a) mit dem gleichwertigen Umrechnen von D1 auf 4,00 m unter sichtbarer Annahme der Proportionalität. 22 BE.",
    "Erklärung mit Gangunterschied; gleichwertiger Vergleich in D (a)")
add("S10", {"E": "three"}, pts(E=3),
    "E (a) nur drei Einstellungen: zweites Kriterium von (a) 0. E (d) bietet links und rechts vom Nullpunkt als Wiederholung an; das gehört nach der Bewertung zu (c) und zählt nicht, 0. Die Angabe, die Messreihe durchgeführt zu haben, bringt nichts. Übrige Kriterien von E erfüllt. 21 BE.",
    "Teil E mit nur drei Einstellungen und ohne zweite Ablesung")

save_json("blind/scripts.json", {"schemaVersion": 1, "cases": scripts})
(BASE / "blind/scripts.md").write_text(
    "# Abgaben / Submissions\n\n" + "\n\n".join(
        "## " + s["id"] + "\n\n### Deutsch\n\n" + s["responseDe"] + "\n\n### English\n\n" + s["responseEn"] for s in scripts) + "\n",
    encoding="utf-8")
save_json("blind/marking-template.json", {"candidate": "../candidate.goal.json", "cases": [
    {"id": s["id"], "pointsDe": {k: None for k in STEP_IDS}, "totalDe": None, "passDe": None,
     "pointsEn": {k: None for k in STEP_IDS}, "totalEn": None, "passEn": None,
     "evidenceAndRule": "", "ambiguities": []} for s in scripts],
    "taskAndRubricVerdict": None, "materialIssues": []})
(BASE / "blind/instructions.md").write_text("""# Getrennte Bewertung / Independent marking

Read `../candidate.goal.json`, `../task-and-marking.md` and `scripts.json` only; `scripts.md` holds the same submissions in readable form. Do not read `../author/`, this task's other marker, prior reviews or a proposed reconciliation, and do not search outside this directory. The case IDs carry no intended judgement.

The candidate is a bilingual practice task: 22 points, a pass from 18.5 points by the total alone, nine scoring steps `A`, `B-E1`, `B-D1`, `B-G`, `C-abc`, `C-d`, `D-a`, `D-bc`, `E` in `examData.scoring.steps`. Every step consists of criteria worth 0.5 points each; criteria marked F are bound to technical language.

Grade each fully written submission independently against the exact candidate, in steps of 0.5 points, separately for German (German texts and `description`) and English (English texts and `descriptionEn`). Assign the points of every step, the total and pass or fail for each language; explain any language difference. Use the empty `marking-template.json`. In `evidenceAndRule` name, for every step below its maximum, the criterion that is not met and the decisive evidence and rule, especially at the pass boundary and for minor formal slips, follow-through, omitted parts, everyday wording in F criteria, null findings, record H, explanations of how the patterns arise and the plan of part E. Do not invent unstated work and do not infer missing evidence from final values.

Also decide whether the task and its solution are physically correct, sufficiently clear and assessable in coach chat; whether each indispensable performance (A, B as a whole, C, D, E and the technical language) truly matters under the total-only threshold; whether minor formal slips are handled proportionately; and whether equivalent methods are treated fairly. Report any material ambiguity with the specific submission and a proposed minimal repair. This is a candidate, not an already released assessment. Do not edit it or provide marks to the other marker.

There is no author score key in this directory. The two language versions of each case represent the same intended submission, not two attempts by a learner.
""", encoding="utf-8")

save_json("author/expectations.json", {"status": "author-expectations-not-independent-review", "taskId": TASK_ID,
                                       "maxPoints": MAX_POINTS, "passingPoints": PASSING_POINTS, "stepIds": STEP_IDS,
                                       "cases": expectations})

manifest_files = ["candidate.goal.json", "task-and-marking.md", "rubric.json", "blind/scripts.json", "blind/scripts.md",
                  "blind/instructions.md", "blind/marking-template.json", "author/expectations.json"]
for path in manifest_files:
    assert (BASE / path).is_file(), path
manifest = {"status": "authored-marking-check-v1-awaiting-two-independent-markers",
            "taskId": TASK_ID, "goalId": GOAL,
            "authorTool": "Claude Code subagent", "authorModel": "claude-opus-5-5",
            "sealedAt": datetime.now(timezone.utc).isoformat(timespec="seconds"),
            "taskAndMarkingEqualsHandoverFile": {"path": "tmp/kk3-handover/aufgabe/aufgabe.md", "sha256": HANDOVER_MD_SHA256},
            "rubricVersion": 1, "maximumRubricVersions": 1,
            "files": [{"path": p, "sha256": hashlib.sha256((BASE / p).read_bytes()).hexdigest()} for p in manifest_files]}
save_json("author/manifest.json", manifest)

# Self-checks of the authored material.
for s in scripts:
    for lang in ("responseDe", "responseEn"):
        text = s[lang]
        assert "\\\\" not in text and "\f" not in text, (s["id"], lang)
        assert text.count("$") % 2 == 0, (s["id"], lang)
for e in expectations:
    assert all(v * 2 == int(v * 2) for v in e["expectedPoints"].values()), e["id"]
    assert all(0 <= e["expectedPoints"][s["id"]] <= s["points"] for s in steps), e["id"]
# Every variant must differ from its reference where a slip or change was intended.
for (part, key, lang), text in BLOCK.items():
    if key != "ref" and (part, "ref", lang) in BLOCK:
        assert text != BLOCK[part, "ref", lang], (part, key, lang)

print(json.dumps({"cases": len(scripts),
                  "totals": {e["id"]: e["expectedTotal"] for e in expectations},
                  "passed": [e["id"] for e in expectations if e["expectedPass"]],
                  "responseLengths": {s["id"]: [len(s["responseDe"]), len(s["responseEn"])] for s in scripts},
                  "manifest": manifest["files"]}, ensure_ascii=False, indent=2))
