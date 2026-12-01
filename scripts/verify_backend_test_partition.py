#!/usr/bin/env python3
"""Verify the expected coverage of a CI backend test partition."""

# SPDX-License-Identifier: Apache-2.0
import argparse
from collections import Counter
from dataclasses import dataclass
from fnmatch import fnmatchcase
from pathlib import Path
import re
from xml.etree import ElementTree


SELECTION = Path(__file__).resolve().parents[1] / "backend/backend-assessment-tests.tsv"
LANES = {
    "assessment": {"assessment"},
    "specialized": {"specialized"},
    "assessment-standalone": {"assessment", "specialized"},
    "remainder": {"assessment", "specialized"},
}
SELECTOR = re.compile(
    r"(com\.skillpilot\.backend(?:\.[a-z][\w]*)*\.[A-Z][\w$]*)"
    r"(?:\.([A-Za-z_$][\w$]*|\*[A-Za-z_$][\w$]*\*))?"
)
TEST_STATUSES = ("skipped", "failure", "error")


@dataclass(frozen=True)
class Rule:
    lane: str
    minimum: int
    class_name: str
    method: str | None

    def matches(self, class_name, display):
        if class_name != self.class_name and not class_name.startswith(self.class_name + "$"):
            return False
        return self.method is None or (
            class_name == self.class_name and fnmatchcase(display.split("(", 1)[0], self.method)
        )

    def __str__(self):
        return self.class_name + (f".{self.method}" if self.method else "")


def read_rules(path):
    rules = []
    for line in path.read_text(encoding="utf-8").splitlines():
        if not line.strip():
            continue
        lane, minimum, selector = line.split("\t")
        match = SELECTOR.fullmatch(selector)
        if lane not in {"assessment", "specialized"} or not match or int(minimum) < 1:
            raise ValueError(f"Invalid partition rule: {line}")
        rule = Rule(lane, int(minimum), *match.groups())
        if rule in rules or any(
            prior.class_name == rule.class_name and (
                prior.lane != rule.lane or prior.method in (None, rule.method) or rule.method is None
            )
            for prior in rules
        ):
            raise ValueError(f"Conflicting partition rule: {selector}")
        rules.append(rule)
    if {rule.lane for rule in rules} != {"assessment", "specialized"}:
        raise ValueError("Missing required partition rules")
    return rules


def verify(mode, reports, rules):
    selected = [rule for rule in rules if rule.lane in LANES[mode]]
    paths = sorted(reports.glob("TEST-*.xml"))
    if not paths:
        raise ValueError(f"No current JUnit reports in {reports}")
    total = 0
    counts = Counter()
    for path in paths:
        suite = ElementTree.parse(path).getroot()
        cases = suite.findall("testcase")
        if (suite.tag != "testsuite" or f"TEST-{suite.get('name')}.xml" != path.name
                or not cases or len(cases) != int(suite.get("tests", "0"))):
            raise ValueError(f"Incomplete or misidentified report: {path}")
        outcomes = Counter(child.tag for case in cases for child in case if child.tag in TEST_STATUSES)
        for tag, field in (("skipped", "skipped"), ("failure", "failures"), ("error", "errors")):
            if outcomes[tag] != int(suite.get(field, "0")):
                raise ValueError(f"Inconsistent {tag} count in {path}")
        for case in cases:
            name, display = case.get("classname"), case.get("name")
            if name != suite.get("name") or not display:
                raise ValueError(f"Malformed test case in {path}: {name} {display}")
            # Gradle's XML can repeat a display label across parameterized
            # methods. The console transcript retains the enclosing method.
            total += 1
            matching = [rule for rule in selected if rule.matches(name, display)]
            if mode == "remainder":
                if matching:
                    raise ValueError(f"Test belongs to another partition: {name} {display}")
                if any(case.find(tag) is not None for tag in ("failure", "error")):
                    raise ValueError(f"Test failed: {name} {display}")
                continue
            if len(matching) != 1 or any(case.find(tag) is not None for tag in TEST_STATUSES):
                raise ValueError(f"Unassigned, overlapping, skipped or failed test: {name} {display}")
            counts[matching[0]] += 1
    if mode != "remainder":
        for rule in selected:
            if counts[rule] < rule.minimum:
                raise ValueError(f"Missing required execution: {rule} needs {rule.minimum}, got {counts[rule]}")
    return total


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=LANES)
    parser.add_argument("reports", type=Path)
    args = parser.parse_args()
    try:
        count = verify(args.mode, args.reports, read_rules(SELECTION))
    except (OSError, ValueError, ElementTree.ParseError) as error:
        parser.exit(1, f"Backend partition verification failed: {error}\n")
    print(f"Verified {args.mode} backend partition with {count} reported cases.")


if __name__ == "__main__":
    main()
