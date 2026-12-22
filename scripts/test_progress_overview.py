# SPDX-License-Identifier: Apache-2.0
"""The course cards define scope, Git supplies the evidence."""
from datetime import date
import hashlib
import json
from unittest import TestCase
from unittest.mock import Mock, patch

from progress_block_evidence import inputs_sha256, observed_sha256
from progress_overview import COURSES, GYM, SUBJECTS, fingerprint, overview, provisional, sprint_blocks, totals


class OverviewTest(TestCase):
    def setUp(self):
        self.rows = {}
        self.courses = {}
        self.files = {}
        # The reference state is "old"; `log` lists the main states since then that touched the course files.
        self.base, self.log = b"old\n", b""
        self.git = Mock(side_effect=lambda *args: self.log if args[0] == "log" else self.base)
        for code, (name, suffix, prefix) in SUBJECTS.items():
            blocks = []
            for profile in ("seki", "gk", "lk"):
                term = "8" if profile == "seki" else "Q2"
                key = code + term
                ids = [key + "-x", key + "-y"]
                row = dict(id=key, title=key, term=term, question="?", goalIds=ids)
                if profile != "lk":
                    blocks.append(row)
                self.courses[prefix+"-"+profile] = dict(bausteine=[
                    dict(id=key, name=key, zeit=term, frage="?", ziele=[dict(id=i) for i in ids],
                         evidence={"review": {"outcome": "passed"}}, aufgabe={"id": "local"})])
            self.rows[name] = dict(schemaVersion=1, subject=name.lower(), blocks=blocks)
            for rev in ("now", "old"):
                self.files[rev+":"+GYM+"/canonical/DE_DEU_S_GYM_CANONICAL_"+suffix+".de.json"] = {
                    "goals": [dict(id=i) for b in blocks for i in b["goalIds"]]}
        self.task = dict(id="exam", requires=["elsewhere"],
                         examData=dict(coveredGoalIds=["M8-x", "M8-y"], reviewStatus="released"))
        self.files["now:"+GYM+"/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json"]["goals"] += [
            self.task, dict(id="excluded", extendedData={"applicabilityProjection": "excluded"},
                            examData={"coveredGoalIds": ["P8-x", "P8-y"]}),
            dict(id="prep", requires=["MQ2-x", "MQ2-y"], examData={"coveredGoalIds": ["MQ2-x", "extra"]})]
        self.files["now:"+GYM+"/memory-decks/a.de.json"] = dict(cards=[{"originGoalIds": ["M8-x", "M8-y"]}])
        self.files["now:"+GYM+"/materials/mathematik/a.json"] = dict(
            exercises=[{"goalId": g} for g in ("M8-x", "M8-x", "M8-y")])

    def publish(self, sha="now"):
        for code, path in COURSES.items():
            self.files[f"{sha}:{path}"] = json.dumps(self.rows[SUBJECTS[code][0]]).encode()

    def get(self, day=17, *, local=True):
        preview = Mock()
        preview.is_file.return_value = local
        preview.read_bytes.return_value = json.dumps(self.courses).encode()
        def tree(sha):
            return {k.split(":", 1)[1]: k for k in self.files if k.startswith(sha + ":")}
        def read(k):
            return self.files.get(k)
        obj = Mock(read=read, json=read)
        return overview("now", date(2026, 12, day), preview, self.git, tree, obj)

    def test_exact_coverage_deduplicates_profiles_and_exercises(self):
        result = self.get()
        self.assertEqual(4, len(result["blocks"]))
        self.assertEqual([0, 1, 1, 2], totals(result["blocks"]))
        self.assertEqual([2, 0, 0, 0], [b["state"] for b in result["blocks"]])
        self.assertEqual([0, 1, 1, 2], result["delta"])
        self.assertIn("--first-parent", self.git.call_args.args)
        self.base = b""
        self.assertIsNone(self.get()["delta"])

    def test_changes_and_reordering(self):
        first = self.get()
        b = self.courses["mathe-seki"]["bausteine"][0]
        b["ziele"].reverse()
        self.assertEqual(first["scope"], self.get()["scope"])
        b["ziele"][0]["id"] = "M8-z"
        # A preview list measures both states with the same blocks, so a change counts at once.
        changed = self.get()
        self.assertNotEqual(first["scope"], changed["scope"])
        self.assertIsNone(changed["reset"])
        self.assertEqual([0, 0, 1, 1], changed["delta"])
        b["ziele"][0]["id"] = "MQ2-x"
        with self.assertRaises(ValueError):
            fingerprint(list(provisional(self.courses)))

    def test_partial_rollout_uses_preview_only(self):
        first = self.get()
        self.publish()
        del self.files["now:"+COURSES["P"]]
        self.files["now:"+COURSES["M"]] = b"not a fallback scope"
        self.assertEqual(first, self.get())
        self.assertIsNone(self.get(local=False))
        self.publish()
        self.assertEqual(first["scope"], self.get(local=False)["scope"])
        self.assertFalse(self.get(local=False)["provisional"])
        self.files["now:"+COURSES["P"]] = self.files["now:"+COURSES["M"]]
        with self.assertRaises(ValueError):
            self.get()

    def test_planned_targets_keep_their_weight_but_do_not_create_materials(self):
        rows = self.rows["Physik"]["blocks"]
        rows[0].update(plannedGoalIds=["later"])
        rows[0]["goalIds"].append("later")
        rows.append(dict(id="new", title="Neu", term="Q3", question="?",
                         goalIds=["next"], plannedGoalIds=["next"]))
        self.files["now:"+GYM+"/memory-decks/a.de.json"]["cards"].append({"originGoalIds": ["next"]})
        goals = self.files["now:"+GYM+"/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json"]["goals"]
        goals.append(dict(id="early", examData=dict(coveredGoalIds=["next"], reviewStatus="released")))
        self.publish()
        first = self.get()
        self.assertEqual(5, len(first["blocks"]))
        self.assertEqual(10, sum(b["targets"] for b in first["blocks"]))
        self.assertEqual([0, 0, 1, 0, 1], [b["planned"] for b in first["blocks"]])
        self.assertEqual(0, first["blocks"][-1]["state"])
        self.assertEqual([0, 1, 1, 2], totals(first["blocks"]))
        rows[-1].pop("plannedGoalIds")
        self.publish()
        with self.assertRaises(ValueError):
            self.get()
        goals.append(dict(id="next"))
        self.assertEqual(first["scope"], self.get()["scope"])
        self.assertEqual(0, self.get()["blocks"][-1]["planned"])
        rows.pop()
        self.publish()
        with self.assertRaises(ValueError):
            self.get()

    def test_change_in_teaching_or_scoring_invalidates_only_the_reviewed_edition(self):
        block = self.rows["Mathematik"]["blocks"][0]
        block["taskId"] = "exam"
        report = self.files["now:report"] = b"review"
        catalog = self.files["now:"+GYM+"/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json"]["goals"]
        catalog.append(dict(id="deck", nodeKind="memory", extendedData={
            "vocabularySource": "/data/a.de.json", "vocabularySourceEn": "/data/a.en.json"}))
        goals = {g["id"]: g for g in catalog}
        self.task["requires"] = ["MQ2-x"]
        goals["MQ2-x"]["requires"] = ["MQ2-y"]
        prior = goals["MQ2-y"]
        exercises = self.files["now:"+GYM+"/materials/mathematik/a.json"]["exercises"]
        exercises.pop(1)
        deck = self.files["now:"+GYM+"/memory-decks/a.de.json"]
        deck["cards"][0]["id"] = "item"
        registry = self.files["now:curricula/unit-learning-materials.json"] = {
            "goalExercises": ["DE/Gymnasium/materials/mathematik/a.json"]}
        translation = self.files["now:"+GYM+"/memory-decks/a.en.json"] = {
            "cards": [dict(id="item", originGoalIds=["M8-x", "M8-y"])]}
        value = observed_sha256(block, goals, {e["goalId"]: [e] for e in exercises},
                                [("deck", "de", deck), ("deck", "en", translation)], 1)
        evidence = block["evidence"] = dict(author="A", task={"id": "exam"}, withPriorSha256=value)
        evidence["review"] = dict(reviewer="B", outcome="passed", blockers=[],
                                  inputsSha256=inputs_sha256("Mathematik", block),
                                  report={"path": "report", "sha256": hashlib.sha256(report).hexdigest()})
        self.publish()

        def state():
            return self.get()["blocks"][0]["state"]
        self.assertEqual(state(), 3)
        for obj in [self.task["examData"], goals["M8-x"], prior, exercises[0],
                    deck["cards"][0], translation["cards"][0]]:
            with self.subTest(obj=obj), patch.dict(obj, {"text": "revised"}):
                self.assertEqual(state(), 2)
        with patch.dict(registry, {"goalExercises": []}):
            self.assertEqual(state(), 2)
        with patch.dict(goals["deck"]["extendedData"], {"applicabilityProjection": "excluded"}):
            self.assertEqual(state(), 2)
        orphan = "now:" + GYM + "/memory-decks/orphan.de.json"
        with patch.dict(self.files, {orphan: {"cards": [{"id": "extra", "originGoalIds": ["M8-x"]}]}}):
            self.assertEqual(state(), 2)
        with patch.dict(goals["prep"], {"text": "unrelated"}):
            self.assertEqual(state(), 3)
        exercises.append(dict(exercises[0]))
        self.assertEqual(state(), 2)

    def test_publication_reads_only_main_and_never_backdates_reviews(self):
        first = self.get()
        b = self.rows["Mathematik"]["blocks"][0]
        b["taskId"] = "exam"
        evidence = b["evidence"] = {"author": "A", "task": {"id": "exam"}}
        evidence["review"] = dict(reviewer="B", outcome="passed", blockers=[],
                                  inputsSha256=inputs_sha256("Mathematik", b),
                                  report={"path": "report", "sha256": hashlib.sha256(b"ok").hexdigest()})
        self.files["now:report"] = b"ok"
        def publish():
            self.publish()
            return self.get()
        self.courses.clear()
        result = publish()
        self.assertFalse(result["provisional"])
        self.assertEqual([1, 1, 1, 2], result["delta"])
        # A previous main may already have the exact same materials and report
        # without the second course file. Never award it today's acceptance.
        for key, value in list(self.files.items()):
            if key.startswith("now:") and key != "now:"+COURSES["P"]:
                self.files["old:"+key[4:]] = value
        self.assertEqual([1, 0, 0, 0], publish()["delta"])
        self.files["now:report"] = b"changed"
        self.assertEqual(0, publish()["delta"][0])
        self.files["now:report"] = b"ok"
        evidence["review"]["reviewer"] = "a"
        self.assertEqual(0, publish()["delta"][0])
        evidence["review"]["reviewer"] = "B"
        self.assertEqual(1, publish()["delta"][0])
        for path in ("memory-decks/a.de.json", "materials/mathematik/a.json"):
            key = "now:"+GYM+"/"+path
            data = self.files.pop(key)
            self.assertEqual(1, publish()["blocks"][0]["state"])
            self.files[key] = data
        self.task["examData"]["reviewStatus"] = "needs_review"
        self.assertEqual(2, publish()["blocks"][0]["state"])
        self.task["examData"]["reviewStatus"] = "released"
        b["taskId"] = "another"
        evidence["review"]["inputsSha256"] = inputs_sha256("Mathematik", b)
        self.assertEqual(2, publish()["blocks"][0]["state"])
        self.publish("old")
        self.rows["Physik"]["blocks"][1]["goalIds"] = ["PQ2-y", "P8-x"]
        self.rows["Physik"]["blocks"][0]["goalIds"] = ["PQ2-x", "P8-y"]
        self.publish()
        # A recut is never compared across: the first main state of the new cut is the reference at once.
        self.assertIsNone(self.get()["delta"])
        self.log = b"now 1797508800\n"
        recut = self.get()
        self.assertEqual(("now", "2026-12-17", "2026-12-17"), (recut["base"], recut["reset"], recut["since"]))
        self.assertEqual([0, 0, 0, 0], recut["delta"])
        for key, value in list(self.files.items()):
            if key.startswith("now:") and not key.endswith("memory-decks/a.de.json"):
                self.files["mid:"+key[4:]] = value
        self.log = b"now 1797595200\nmid 1797508800\nold 1797422400\n"
        recut = self.get()
        self.assertEqual(("mid", "2026-12-17"), (recut["base"], recut["reset"]))
        self.assertEqual(1, recut["delta"][2], "a card added after the recut counts at once")

    def test_sprint_replays_the_overview_and_keeps_missing_blocks_open(self):
        block = self.rows["Mathematik"]["blocks"][0]
        block["taskId"] = "exam"
        evidence = block["evidence"] = {"author": "A", "task": {"id": "exam"}}
        evidence["review"] = dict(reviewer="B", outcome="passed", blockers=[],
                                  inputsSha256=inputs_sha256("Mathematik", block),
                                  report={"path": "report", "sha256": hashlib.sha256(b"ok").hexdigest()})
        self.files["now:report"] = b"ok"
        self.publish()
        goal = dict(kind="first_blocks", blocks=["M8", "missing"], node="2.2")
        history = [dict(sha=s) for s in ("old", "first", "same", "lost", "changed", "now")]
        def read(k):
            sha, path = k.split(":", 1)
            if k == "changed:report":
                return b"bad"
            return self.files.get(k if sha == "old" else "now:" + path)

        objects = Mock(read=read, json=self.files.get)

        def tree(sha, markers):
            self.assertIn("report", markers)
            self.assertNotIn(sha, ("old", "now"))
            files = {k[4:]: k for k in self.files if k.startswith("now:")}
            if sha == "lost":
                del files[GYM + "/memory-decks/a.de.json"]
            if sha == "changed":
                files["report"] = "changed"
            return files

        self.files["changed"] = b"bad"
        overall = self.get()
        checks = dict(sprint_blocks(history, [goal], "now", overall, tree, objects))
        self.assertNotIn("old", checks)
        self.assertEqual(list(checks), ["first", "same", "lost", "changed", "now"])
        for sha, (_, _, _, cases) in checks.items():
            self.assertEqual([passed for _, passed, _ in cases], [sha in {"first", "same", "now"}, False])
