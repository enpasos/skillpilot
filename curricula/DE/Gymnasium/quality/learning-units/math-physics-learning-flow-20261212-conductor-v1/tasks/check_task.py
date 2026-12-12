# SPDX-License-Identifier: Apache-2.0
"""Reconstruct the reviewed conductor-force assessment and test its numerical implications."""
import hashlib
import json
import math
from fractions import Fraction as F
from pathlib import Path

here = Path(__file__).resolve().parent
proof = json.loads((here / "review.actual.json").read_bytes())
change, = json.loads((here / "catalog-delta.actual.json").read_bytes())["changes"]
history = json.loads((here / "history.actual.json").read_bytes())
cases, = json.loads((here / "counterexamples.json").read_bytes())["rows"]
catalog = Path("curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json")
goal, = [g for g in json.loads(catalog.read_bytes())["goals"] if g["id"] == proof["goalId"]]
assert history["goalId"] == change["goalId"] == cases["goalId"] == goal["id"]
exam = goal["examData"]
old = change["previousExamData"]


def digest(obj, *, canonical=False):
    data = json.dumps(obj, ensure_ascii=False, sort_keys=canonical, separators=(",", ":"))
    return hashlib.sha256(data.encode()).hexdigest()


def revisions(data):
    binding = {
        "taskRevision": "sha256:" + digest({k: data[k] for k in ("taskContent", "solutionContent")}, canonical=True),
        "rubricRevision": "sha256:" + digest(data["scoring"], canonical=True),
    }
    texts = {k: data[k] for k in ("taskContentEn", "solutionContentEn")}
    return {**binding, "fingerprint": "sha256:" + digest({**binding, **texts}, canonical=True)}


def cross(a, b):
    return [a[i - 2] * b[i - 1] - a[i - 1] * b[i - 2] for i in range(3)]


def scaled(k, vector):
    return [k * c for c in vector]


assert digest(exam) == proof["currentExamDataSha256"] == change["currentExamDataSha256"] == cases["examDataSha256"]
trial = {**exam, "reviewNote": proof["previewNote"]}
assert digest(trial) == proof["reviewedExamDataSha256"]
raw = json.dumps({**goal, "examData": trial}, indent=2, ensure_ascii=False) + "\n"
assert hashlib.sha256(raw.encode()).hexdigest() == proof["candidateSha256"]
assert proof["postReviewChanges"] == ["examData.reviewNote"]
assert revisions(old) == proof["prior"]
assert revisions(trial) == revisions(exam) == proof["reviewed"]
assert goal["requires"] == exam["coveredGoalIds"] == old["coveredGoalIds"]
assert goal["requires"] == ["c6355a22-24cf-5d8b-88af-ea11711460fb"]
assert "Richtungsangaben in Worten" in exam["taskContent"]
assert "directions in words" in exam["taskContentEn"]

current, length, field = F(2), F("0.120"), F("0.400")
x, y, z = [1, 0, 0], [0, 1, 0], [0, 0, 1]
for angle in (0, 30, 90, 180):
    rad = math.radians(angle)
    magnetic = scaled(float(field), [math.cos(rad), math.sin(rad), 0])
    for si, sb, sign in ((1, 1, 1), (-1, 1, -1), (1, -1, -1), (-1, -1, 1)):
        force = scaled(float(current * length), cross(scaled(si, x), scaled(sb, magnetic)))
        expected = {0: 0, 30: 0.048, 90: 0.096, 180: 0}[angle]
        assert math.isclose(math.hypot(*force), expected, abs_tol=1e-12)
        assert force[:2] == [0, 0] and math.isclose(force[2], expected * sign, abs_tol=1e-12)
    # Opposite drift and charge sign give the same force sense as conventional current.
    assert scaled(-1, cross(scaled(-1, x), magnetic)) == cross(x, magnetic)
assert cross(y, z) == x
assert cross(y, scaled(-1, z)) == scaled(-1, x)
for suffix in ("", "En"):
    task = exam["taskContent" + suffix].replace(",", ".")
    assert all(v in task for v in ("0.120 m", "0.400 T", "2.0 A", "30°", "+x", "+y", "+z"))
    rows = [r for r in task.splitlines() if r.startswith("|")]
    xs, ys = [[F(value.strip()) for value in r.split("|")[2:-1]] for r in (rows[0], rows[2])]
    assert xs == [0, 1, 2] and ys == [F("0.002"), F("0.050"), F("0.098")]
    slopes = {(ys[j] - ys[i]) / (xs[j] - xs[i]) for i, j in [(0, 1), (1, 2), (0, 2)]}
    assert slopes == {length * field}
    slope, = slopes
    offset = sum(ys) / 3 - slope * sum(xs) / 3
    assert offset == ys[0] and slope / length == field
    assert all((v - offset) / (i * length) == field for i, v in zip(xs[1:], ys[1:]))
    single = ys[1] / (xs[1] * length)
    assert single == F(5, 12) and (single - field) / field == F(1, 24)
    solution = exam["solutionContent" + suffix].replace("{,}", ".").replace(",", ".")
    assert all(s in solution for s in ("0.048", "0.096", "0.002", "0.400", "0.417", "+z", "-z", "+x"))

score = exam["scoring"]
assert score["maxPoints"] == old["scoring"]["maxPoints"] == 12
assert score["passingPoints"] == old["scoring"]["passingPoints"] == 10
assert [(s["id"], s["points"]) for s in score["steps"]] == [("k1", 4), ("k2", 4), ("k3", 4)]
for s, example in zip(score["steps"], cases["steps"], strict=True):
    assert s["id"] == example["step"] and sum(example["subpoints"]) == s["points"]
    assert s["description"].startswith("Fehlt der fachliche Kern")
    assert s["descriptionEn"].startswith("If the core performance is missing")
    assert 12 - s["points"] == example["missingCoreMaximum"] == 8
    assert 12 - max(example["subpoints"]) >= 10
    assert example["remainingScore"] >= 10
k2 = score["steps"][1]
assert "entfallen nur die gemeinsamen 0,5 Punkte" in k2["description"]
assert "deduct only the shared 0.5 points" in k2["descriptionEn"]
assert "der Doppelumkehr ganz" in k2["description"] and "double reversal is entirely absent" in k2["descriptionEn"]
# Classifications below are expert judgements. These assertions check the numerical effects.
for case in cases["reversalCases"]:
    pts = 4 - case["sharedDeduction"] if case["corePresent"] else 0
    assert pts == case["stepScore"] and pts + 8 == case["total"]
    assert (pts + 8 >= score["passingPoints"]) == case["passes"]
assert 12 - 4 * 0.5 == score["passingPoints"] and 10 / 12 <= 0.85
print("C14 checked. Both languages, 16 vector cases, three slope pairs, zero offset, rubric and fingerprints.")
