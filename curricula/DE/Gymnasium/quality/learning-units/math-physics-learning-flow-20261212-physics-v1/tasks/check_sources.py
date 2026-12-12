# SPDX-License-Identifier: Apache-2.0
"""Check the retained subject mappings against their own source, never against a later grading rule."""
from hashlib import sha256
import json
from pathlib import Path
import subprocess

HERE = Path(__file__).parent
GYM = Path("curricula/DE/Gymnasium")


def read(path):
    return json.loads(Path(path).read_bytes())


sources = read(HERE / "sources.actual.json")
for file, expected in sources["digests"].items():
    assert sha256(Path(file).read_bytes()).hexdigest() == expected, file
for page in sources["pages"]:
    number = str(page["pdfPage"])
    text = subprocess.check_output(["pdftotext", "-layout", "-f", number, "-l", number, page["path"], "-"],
                                   encoding="utf-8")
    page_text = " ".join(text.split())
    for term in page["keywords"]:
        assert term in page_text, (page["path"], number, term)

# Check absence as well as positive hits. A partial mapping stays partial.
bindings = sources["mappings"]
actual = {goal: [] for goal in bindings}
for file in sorted((GYM / "mapping").rglob("*phys*json")):
    data = read(file)
    for row in data.get("mappings", []) if isinstance(data, dict) else ():
        goal = row.get("canonicalGoalId")
        if goal in actual:
            actual[goal].append((str(file), row["legacyGoalId"], row["matchType"]))
for goal, items in bindings.items():
    expected = [(row["sourceMapping"], row["legacyGoalId"], row["matchType"]) for row in items]
    assert actual[goal] == expected, goal
    for row in items:
        if "extraction" in row:
            extracted = read(row["extraction"])["sourceGoals"]
            source = next(item for item in extracted if item["id"] == row["legacyGoalId"])
            assert source.get("sourceSpan") == row["sourceSpan"]

previous = {row["goalId"][:8]: row for row in read(HERE / "catalog-delta.actual.json")["changes"]}
snapshot = {g["id"]: g for g in read(sources["C6Snapshot"])["goals"]}
for code, legacy in [("8a1d4093", "53d3fb0e"), ("2c3f9ee1", "5e4e0a1b")]:
    (hit,) = bindings[previous[code]["goalId"]]
    assert hit["legacyGoalId"].startswith(legacy) and hit["matchType"] == "exact"
    source = snapshot[hit["legacyGoalId"]]
    if code == "8a1d4093":
        assert sorted(source["examData"]) == ["scoring", "solutionContent", "taskContent"]
        for key, value in source["examData"].items():
            assert previous[code]["previousExamData"][key] == value
    else:
        assert not source.get("examData")
assert not bindings[previous["2c195204"]["goalId"]]
for code in ("a4681378", "cdab9fd1"):
    matches = next(rows for goal, rows in bindings.items() if goal.startswith(code))
    assert any("/DE-BW/" in row["sourceMapping"] and row["matchType"] == "partial"
               and row.get("sourceSpan") == "3.2.2 (12)" for row in matches)
print(f"Verified {len(bindings)} mapping inventories and {len(sources['pages'])} PDF pages.")
