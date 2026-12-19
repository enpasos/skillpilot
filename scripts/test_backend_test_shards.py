"""The CI shards preserve partition boundaries and minimum execution counts."""

# SPDX-License-Identifier: Apache-2.0
from pathlib import Path
import tempfile
import unittest
from unittest import mock
from xml.etree import ElementTree as ET

import verify_backend_test_partition as checks


class ShardTests(unittest.TestCase):
    def setUp(self):
        scratch = tempfile.TemporaryDirectory()
        self.addCleanup(scratch.cleanup)
        self.reports = Path(scratch.name)
        self.path = self.reports / "shards.tsv"
        self.rows = (
            "remainder\tmotion-a\t2\tcom.skillpilot.backend.MotionTest\n"
            "remainder\tmotion-b\t1\tcom.skillpilot.backend.CameraTest\n"
            "assessment\treplay\t3\tcom.skillpilot.backend.ReplayTest\n"
        )
        self.path.write_text(self.rows)
        self.rules = [
            checks.Rule("assessment", 2, "com.skillpilot.backend.ReplayTest", None),
            checks.Rule("assessment", 1, "com.skillpilot.backend.MixedTest", "chosen"),
            checks.Rule("specialized", 1, "com.skillpilot.backend.PostgresTest", None),
        ]

    def report(self, name, *methods, skipped=False):
        name = f"com.skillpilot.backend.{name}"
        suite = ET.Element("testsuite", name=name, tests=str(len(methods)), skipped=str(int(skipped)))
        for method in methods:
            case = ET.SubElement(suite, "testcase", classname=name, name=method)
        if skipped:
            ET.SubElement(case, "skipped")
        ET.ElementTree(suite).write(self.reports / f"TEST-{name}.xml")

    def verify(self, mode, shard):
        with mock.patch.object(checks, "SHARDS", self.path):
            return checks.verify(mode, self.reports, self.rules, shard)

    def test_motion_owns_whole_class_and_requires_all_cases_to_run(self):
        self.report("MotionTest", "one")
        with self.assertRaisesRegex(ValueError, "Missing required execution"):
            self.verify("remainder", "motion-a")
        self.report("MotionTest$Nested", "two", skipped=True)
        with self.assertRaisesRegex(ValueError, "skipped"):
            self.verify("remainder", "motion-a")
        self.report("MotionTest$Nested", "two")
        self.assertEqual(self.verify("remainder", "motion-a"), 2)
        for shard in ("default", "motion-b", "replay"):
            with self.subTest(shard=shard), self.assertRaises(ValueError):
                self.verify("remainder", shard)
        self.assertEqual(checks.verify("remainder", self.reports, self.rules), 2)

    def test_extra_cases_cannot_replace_a_missing_class(self):
        self.path.write_text(self.rows + "remainder\tmotion-b\t1\tcom.skillpilot.backend.OtherTest\n")
        self.report("CameraTest", "one", "two")
        with self.assertRaisesRegex(ValueError, "OtherTest needs 1, got 0"):
            self.verify("remainder", "motion-b")

    def test_replay_enforces_higher_minimum_and_stays_out_of_default(self):
        self.report("ReplayTest", "one", "two")
        with self.assertRaisesRegex(ValueError, "Missing required execution"):
            self.verify("assessment", "replay")
        self.report("ReplayTest", "one", "two", "three")
        self.assertEqual(self.verify("assessment", "replay"), 3)
        self.report("MixedTest", "chosen()")
        with self.assertRaises(ValueError):
            self.verify("assessment", "default")
        self.assertEqual(checks.verify("assessment", self.reports, self.rules), 4)

    def test_mixed_class_methods_stay_on_their_original_defaults(self):
        self.report("MixedTest", "chosen()")
        self.assertEqual(self.verify("assessment", "default"), 1)
        with self.assertRaises(ValueError):
            self.verify("remainder", "default")
        self.report("MixedTest", "other()")
        self.assertEqual(self.verify("remainder", "default"), 1)
        with self.assertRaises(ValueError):
            self.verify("assessment", "default")

    def test_invalid_moves_are_rejected_even_by_default(self):
        for old, new in (("CameraTest", "MotionTest"), ("CameraTest", "MixedTest"),
                         ("CameraTest", "PostgresTest"), ("CameraTest", "CameraTest$Nested"),
                         ("CameraTest", "CameraTest.method"), ("ReplayTest", "MixedTest"),
                         ("replay\t3", "replay\t1"), ("motion-b", "motion-a")):
            with self.subTest(new=new), self.assertRaises(ValueError):
                self.path.write_text(self.rows.replace(old, new))
                checks.read_shards(self.path, self.rules)

    def test_committed_shards_match_partition_rules(self):
        checks.read_shards(checks.SHARDS, checks.read_rules(checks.SELECTION))


if __name__ == "__main__":
    unittest.main()
