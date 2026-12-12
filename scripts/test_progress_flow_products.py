# SPDX-License-Identifier: Apache-2.0
"""Unit coverage is a separate measurement from individual goals, tests and tasks."""

import json
from pathlib import Path
import unittest

import progress_flow_products as flow


TEXT = (Path(__file__).resolve().parents[1] / flow.DOSSIER).read_text(encoding="utf-8")
REPORT = f"{flow.GYM}/quality/learning-units/example/review.md"
SOURCE = f"{flow.GYM}/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json"
VIEWS = f"{flow.GYM}/composition-views/mathematik"
MATERIALS = f"{flow.GYM}/materials"
INPUTS = {REPORT: "report", SOURCE: "catalog", VIEWS: "courses", MATERIALS: "materials",
          "curricula/unit-learning-materials.json": "index"}
UNIT = "MA2.13"
KIND = "flow_chat"


def walk(item):
    yield item
    for child in item["children"]:
        yield from walk(child)


def completed(item):
    return [(unit["id"], row["kind"]) for unit in walk(item) for row in unit["rows"] if row["done"]]


class Repository:
    def __init__(self):
        self.visits = []
        self.changes = []
        self.files = {"base": {flow.DOSSIER: "doc", **INPUTS}, "proofs": {f"{UNIT}.{KIND}.actual.json": "receipt"}}
        self.blobs = {"doc": TEXT, "report": f"# {UNIT} · Durchlauf im Chat\nProtokoll der Chat-Erprobung"}
        self.record = {"unit": UNIT, "criterion": KIND, "outcome": "passed", "blockers": [],
                       "annexSha256": flow.inventory(TEXT)[1][UNIT][2], "report": REPORT, "inputs": INPUTS}
        self.files["current"] = {**self.files["base"], flow.EVIDENCE: "proofs"}

    def git(self, operation, *args):
        self.visits.append((operation, *args))
        if operation == "log":
            return "\n".join(self.changes).encode()
        if operation == "cat-file":
            if args[0] != "blob":
                raise AssertionError(args)
            return (json.dumps(self.record) if args[1] == "receipt" else self.blobs[args[1]]).encode()
        if operation != "ls-tree":
            raise AssertionError(operation)
        result = []
        for path, oid in self.files[args[0]].items():
            if args[2:] and path not in args[2:]:
                continue
            mode = "040000 tree" if path in {flow.EVIDENCE, VIEWS, MATERIALS} else "100644 blob"
            result.append(f"{mode} {oid}\t{path}")
        return "\n".join(result).encode()

    def products(self, *commits):
        return flow.flow_products([{"sha": name, "time": i, "counts": {}} for i, name in enumerate(commits)], self.git)


class ProductTests(unittest.TestCase):
    def setUp(self):
        self.repo = Repository()

    def test_exact_dossier_and_four_equal_rows_per_unit(self):
        tree, = self.repo.products("base")
        self.assertEqual((tree["id"], tree["units"]), ("2", 174))
        self.assertEqual([(node["id"], node["units"], len(node["children"])) for node in tree["children"]],
                         [("2.1", 85, 14), ("2.2", 89, 14)])
        identifiers = [node["id"] for node in walk(tree)]
        self.assertEqual(len(set(identifiers)), 1 + 2 + 28 + 174)
        self.assertIn("2.2.MM03.MA4.01b", identifiers)
        self.assertIn("2.2.MM14.MA4.06", identifiers)
        self.assertIn("2.1.PM01.M0.01", identifiers)
        for node in walk(tree):
            if node["children"]:
                self.assertEqual(node["rows"], [])
            else:
                self.assertEqual([r["kind"] for r in node["rows"]], list(flow.CRITERIA))
                self.assertEqual({(r["total"], r["open"], r["done"], r["group"]) for r in node["rows"]},
                                 {(1, 1, 0, "flow")})

    def test_inventory_does_not_silently_drop_or_duplicate_units(self):
        row = next(line for line in TEXT.splitlines() if line.startswith("| `MA2.13` |"))
        for malformed in (TEXT.replace(row, ""), TEXT + "\n" + row, TEXT.replace(row, row.replace("MM09", "MM08"))):
            with self.assertRaises(ValueError):
                flow.inventory(malformed)

    def test_the_receipt_counts_only_its_unit_and_criterion(self):
        self.assertEqual(completed(self.repo.products("current")[0]), [("2.2.MM09.MA2.13", "flow_chat")])
        for bad in [{"unit": "MA2.13b"}, {"criterion": "flow_path"}, {"outcome": "draft"},
                    {"blockers": ["missing reset after retry"]}, {"annexSha256": "obsolete"}, {"inputs": {}}]:
            with self.subTest(bad=bad):
                original = self.repo.record
                self.repo.record = {**original, **bad}
                self.assertFalse(completed(self.repo.products("current")[0]))
                self.repo.record = original

    def test_a_name_elsewhere_in_the_report_and_a_task_receipt_do_not_count(self):
        self.repo.blobs["report"] = "MA2.13\nMA2.13b · Durchlauf im Chat"
        self.assertFalse(completed(self.repo.products("current")[0]))
        self.repo.files["proofs"] = {"boards.actual.json": "wrong", "task-correction.successor.actual.json": "wrong"}
        self.assertFalse(completed(self.repo.products("current")[0]))

    def test_changed_inputs_reopen_work_even_if_the_receipt_is_unchanged(self):
        self.repo.files["old"] = {}
        self.repo.changes = ["base", "current"]
        names = ["old", "base", "current", "unchanged"]
        self.repo.files["unchanged"] = dict(self.repo.files["current"])
        for path in INPUTS:
            names.append(path)
            self.repo.files[path] = {**self.repo.files["current"], path: "changed"}
        trees = self.repo.products(*names)
        self.assertEqual([len(completed(tree)) for tree in trees], [0, 0, 1, 1] + [0] * len(INPUTS))
        self.assertEqual([tree["units"] for tree in trees], [174] * len(names))
        self.assertIs(trees[2], trees[3])
        self.assertEqual(self.repo.visits.count(("cat-file", "blob", "doc")), 1)

    def test_no_evidence_no_subject_or_course_reload(self):
        self.assertEqual(self.repo.products(), [])
        self.repo.files["tip"] = dict(self.repo.files["base"])
        snapshots = self.repo.products("base", *["unrelated-" + str(i) for i in range(50)], "tip")
        self.assertEqual(len(snapshots), 52)
        self.assertEqual(sum(call[0] == "ls-tree" for call in self.repo.visits), 2)
        self.assertEqual(sum(call[0] == "cat-file" for call in self.repo.visits), 1)


if __name__ == "__main__":
    unittest.main()
