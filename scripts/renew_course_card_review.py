#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Renews the two derived records of the school course ledgers in Mathematics after a package changed cards.

The school course grows package by package (docs/dev/m9-mathematik-physik.md). One generation of the publication
evidence profile serves this whole work: the folder SCHOOL_COURSE holds the current card ledger, which gets a new
row for every changed or new card. A goal ledger moves there as well once a goal text changes; until then the
unchanged ledger of the previous generation counts. Earlier generations stay as they are.

A picture that replaces one a person had approved goes into human-approval-lapsed.actual.json.

The records compare the ledgers with the previous generation, count their decisions and bind the bytes.
generate_curriculum_package_v13_contracts.py refuses ledgers that differ from them. Every decision stands in the
ledger with its reader, this script adds none. Order after a package: memoryCardReview.ts (fingerprints and report),
this script, the package contracts, then generate_curriculum_source_verification_review.py --update
--publication-candidate-v13 when the counts moved.
Usage: python3 -B scripts/renew_course_card_review.py
"""
import collections
import hashlib
import json
from pathlib import Path

import generate_curriculum_package_v13_contracts as contracts

ROOT, FOLDER = contracts.ROOT, contracts.SCHOOL_COURSE
SUCCESSIONS = FOLDER / "successions.actual.json"
COUNTS = FOLDER / "package-publication-quality-counts.actual.json"
VISUALIZATION_QA = ROOT / "curricula/DE/Gymnasium/quality/goal-visualization-qa/mathematik.qa.json"


def digest(path: str) -> str:
    return "sha256:" + hashlib.sha256((ROOT / path).read_bytes()).hexdigest()


def rows(path: str) -> list[dict]:
    return [json.loads(line) for line in (ROOT / path).read_text(encoding="utf8").splitlines() if line.strip()]


def current(previous: str) -> str:
    """The ledger of the school course where it has one, else the unchanged one of the previous generation."""
    own = FOLDER / Path(previous).name
    return own.relative_to(ROOT).as_posix() if own.is_file() else previous


def compare(old: str, new: str, key: str) -> dict:
    before = {row[key]: row["fingerprint"] for row in rows(old)}
    after = {row[key]: row["fingerprint"] for row in rows(new)}
    if len(before) != len(rows(old)) or len(after) != len(rows(new)) or before.keys() - after.keys():
        raise SystemExit(f"{new} repeats or drops a decision of {old}")
    changes = [{key: name, "previousFingerprint": before.get(name), "successorFingerprint": value}
               for name, value in sorted(after.items()) if before.get(name) != value]
    added = len(after.keys() - before.keys())
    return {"previousRowCount": len(before), "rowCount": len(after),
            "unchangedRows": len(after) - len(changes), "addedRows": added, "changes": changes}


def bound(binding: dict, field: str) -> dict:
    old = binding[field[0].lower() + field[1:] + "Path"]
    new = current(old)
    return {f"old{field}Path": old, f"old{field}Sha256": digest(old),
            f"next{field}Path": new, f"next{field}Sha256": digest(new)}


def main() -> None:
    predecessor = contracts.publication_evidence_20261218_path_b_profile()
    reviews = []
    for lane, category in (("semanticAtomicity", "A"), ("memoryCards", "M")):
        binding = predecessor["qualitySources"][lane]
        record = {"category": category, **bound(binding, "Config"), **bound(binding, "Review")}
        record |= compare(record["oldReviewPath"], record["nextReviewPath"], "goalId")
        config = json.loads((ROOT / record["nextConfigPath"]).read_text(encoding="utf8"))
        if category == "M":
            record |= bound(binding, "CardReview")
            record["cards"] = compare(record["oldCardReviewPath"], record["nextCardReviewPath"], "cardId")
        if config["reviewPath"] != record["nextReviewPath"] or config.get("cardReviewPath") != record.get("nextCardReviewPath"):
            raise SystemExit(f"{record['nextConfigPath']} reads other ledgers than the ones it stands for")
        reviews.append(record)
    SUCCESSIONS.write_bytes(contracts.raw({"schemaVersion": 1, "subject": "mathematik", "reviews": reviews}))

    goals = collections.Counter(row["status"] for row in rows(reviews[1]["nextReviewPath"]))
    cards = collections.Counter(row["status"] for row in rows(reviews[1]["nextCardReviewPath"]))
    before = predecessor["expectedCounts"]["quality"]
    after = {**before, "semanticAtomicityDecisions": reviews[0]["rowCount"], "memoryGoalDecisions": reviews[1]["rowCount"],
             "noMemoryNeeded": goals["no_memory_needed"], "memoryRequired": goals["memory_required"],
             "cardLedgerDecisions": sum(cards.values()), "activeKeptCardDecisions": cards["kept"],
             "authoringOnlyRemovedCardDecisions": cards["remove"]}
    lapsed = json.loads(contracts.LAPSED_APPROVALS.read_text(encoding="utf8"))["humanApprovalLapsed"]
    contracts.check_lapsed_approvals(lapsed)
    after["humanApprovedVisualizations"] -= len(lapsed)
    after["openVisualizations"] += len(lapsed)
    # A goal the school course added has one picture, which no person has approved yet.
    pictures = {row["goalId"]: row for row in json.loads(VISUALIZATION_QA.read_text(encoding="utf8"))["records"]}
    joined = [change["goalId"] for change in reviews[0]["changes"] if change["previousFingerprint"] is None]
    if any(pictures[goal]["humanApproved"] != "no" for goal in joined):
        raise SystemExit("A person approved the picture of a new goal. Count it as approved here.")
    for name in ("visualizationDecisions", "visualizationScopeGoals", "openVisualizations"):
        after[name] += len(joined)
    after["publishedQualityDecisions"] = (after["semanticAtomicityDecisions"] + after["memoryGoalDecisions"]
                                          + after["activeKeptCardDecisions"] + after["visualizationDecisions"])
    changed = [change["cardId"] for change in reviews[1]["cards"]["changes"]]
    reasons = dict.fromkeys(("humanApprovedVisualizations", "openVisualizations"),
                            f"New pictures without an approval by a person, listed in {contracts.LAPSED_APPROVALS.name}.")
    if joined:
        reasons |= dict.fromkeys(("visualizationDecisions", "visualizationScopeGoals"),
                                 "New goals of the school course, each with one picture: " + ", ".join(joined) + ".")
    cards_reason = "The packages of the school course added or revised these cards: " + ", ".join(changed) + "."
    profile = contracts.apply_review_successions(
        predecessor, SUCCESSIONS, contracts.PUBLICATION_PROFILE_ID, contracts.PUBLICATION_PROFILE_VERSION, advance_cards=True)
    profile["expectedCounts"]["quality"] = after
    predecessor_path = contracts.PUBLICATION_PROFILE_20261218_PATH_B
    COUNTS.write_bytes(contracts.raw({
        "schemaVersion": 1,
        "basis": "Counted by scripts/renew_course_card_review.py from the two goal ledgers, the card ledger and the list of lapsed approvals.",
        "predecessorProfile": {"path": predecessor_path.relative_to(ROOT).as_posix(), "profileId": predecessor["profileId"],
                               "version": predecessor["version"], "sha256": hashlib.sha256(predecessor_path.read_bytes()).hexdigest()},
        "successorProfile": {"path": contracts.PUBLICATION_PROFILE.relative_to(ROOT).as_posix(), "profileId": profile["profileId"],
                             "version": profile["version"], "sha256": hashlib.sha256(contracts.raw(profile)).hexdigest()},
        "reviewSuccessions": {"path": SUCCESSIONS.relative_to(ROOT).as_posix(), "sha256": digest(SUCCESSIONS.relative_to(ROOT).as_posix())[7:]},
        "changedQualityCounts": {name: {"before": before[name], "after": value,
                                        "reason": reasons.get(name, cards_reason)}
                                 for name, value in after.items() if value != before[name]},
        "unchangedQualityCounts": {name: value for name, value in after.items() if value == before[name]},
    }))
    print(f"{len(changed)} cards differ from the previous generation, counts moved: "
          f"{sorted(name for name, value in after.items() if value != before[name]) or 'none'}")


if __name__ == "__main__":
    main()
