#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Bind the review of named course blocks to their current edition after an independent re-reading.

Without --write the script only reports which reviewed blocks differ from what their reviewer saw. A block that is
not named is never renewed: its review must first be repeated.

  python3 scripts/renew_course_block_review.py
  python3 scripts/renew_course_block_review.py --block <id> --reviewer "Claude · Nachlesung" --report <path> --write
"""
import argparse
import hashlib
import json
from pathlib import Path

import progress_overview
from progress_block_evidence import inputs_sha256

ROOT = Path(__file__).resolve().parents[1]


def observed_editions(courses):
    """Recompute, with the dashboard's own rules, what a reviewer of each block would see in the working tree."""
    files = {p.relative_to(ROOT).as_posix() for part in ("materials", "memory-decks", "canonical")
             for p in (ROOT / progress_overview.GYM / part).rglob("*.json")}
    files.add(progress_overview.MATERIALS)
    parsed, editions = {}, {}

    def read(path):
        if path not in parsed:
            parsed[path] = json.loads((ROOT / path).read_text(encoding="utf8"))
        return parsed[path]

    rows = [(key, block) for key, course in courses.items() for block in course["blocks"]]
    progress_overview.measure(rows, files, read, lambda path: (ROOT / path).read_bytes(), published_scope=True,
                              editions=editions)
    return editions


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--block", action="append", default=[])
    parser.add_argument("--reviewer")
    parser.add_argument("--report", help="repository path of the report of the independent reading")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()
    courses = {key: json.loads((ROOT / path).read_text(encoding="utf8"))
               for key, path in progress_overview.COURSES.items()}
    editions = observed_editions(courses)
    if args.write and not (args.block and args.reviewer and args.report):
        parser.error("--write needs --block, --reviewer and --report")
    unknown = set(args.block) - set(editions)
    if unknown:
        parser.error(f"no block with evidence: {sorted(unknown)}")
    for key, course in courses.items():
        label = progress_overview.SUBJECTS[key][0]
        for block in course["blocks"]:
            evidence = block.get("evidence")
            if not evidence:
                continue
            if args.write and block["id"] in args.block:
                if editions[block["id"]] is None:
                    raise SystemExit(f"{block['id']}: the current edition is incomplete or ambiguous")
                report = (ROOT / args.report).read_bytes()
                evidence["task"] = {"id": block["taskId"]}
                evidence["withPriorSha256"] = editions[block["id"]]
                evidence["review"] = {"reviewer": args.reviewer, "outcome": "passed", "blockers": [],
                                      "inputsSha256": inputs_sha256(label, block),
                                      "report": {"path": args.report, "sha256": hashlib.sha256(report).hexdigest()}}
                print("renewed", block["id"], block["title"])
                continue
            report = evidence.get("review", {}).get("report", {})
            reasons = []
            if "withPriorSha256" in evidence and evidence["withPriorSha256"] != editions[block["id"]]:
                reasons.append("edition")
            if evidence.get("review", {}).get("inputsSha256") != inputs_sha256(label, block):
                reasons.append("block entry")
            path = ROOT / report.get("path", "missing")
            if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest() != report.get("sha256"):
                reasons.append("report")
            if reasons:
                print("differs", block["id"], block["title"], "·", ", ".join(reasons))
        if args.write:
            path = ROOT / progress_overview.COURSES[key]
            text = json.dumps(course, ensure_ascii=False, indent=2) + "\n"
            if text != path.read_text(encoding="utf8"):
                path.write_text(text, encoding="utf8")


if __name__ == "__main__":
    main()
