#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Regression checks for the explicit, source-bound HE duration projections."""
import copy
from collections import Counter
from contextlib import ExitStack
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

import generate_hessen_physics_stage_views as generator
from math_course_predecessor import Q3_ASSESSMENT_EDITIONS


CIRCUITS = generator.CircuitProjection(generator.GOALS, generator.role_atoms)


def fixed_input(path):
    # The source planner uses its reviewed authority. The additional projection has its own check.
    current = json.loads(path.read_text())
    previous = CIRCUITS.source(current)
    if CIRCUITS.author(previous) != current:
        raise AssertionError(f"Missing current circuit edition in {path}")
    return previous


def find(view, identifier):
    return next(node for node in generator.walk(view["rootNodes"]) if node.get("id") == identifier)


def atomic_basis(view):
    seeds = generator.role_atoms(view)["target"]
    return seeds, seeds | {required for seed in seeds for required in generator.prerequisites(seed)}


def year_ownership(view):
    ownership = {}
    for year in find(view, "physics-seki")["children"]:
        if year["kind"] != "structure":
            continue
        for atom in generator.role_atoms({"rootNodes": [year]})["target"]:
            if atom in ownership:
                raise AssertionError("Repeated SekI learning place: " + atom)
            ownership[atom] = int(year["id"].split("-j")[1].split("-")[0])
    return ownership


class CircuitSourceGraphTest(unittest.TestCase):
    def test_release_hash_and_both_physics_tails_are_required(self):
        from generate_physics_circuit_places import fingerprint
        from physics_course_predecessor import _before_assessments
        root = {"id": "bf980fff-b62b-4ea4-a20d-31681a7ad785", "type": "cluster", "contains": ["old"]}
        old = {"id": "old"}
        first, last = ({"id": key, "type": "atomic", "nodeKind": "exam", "contains": [],
                        "examData": {"reviewStatus": "released"}} for key in ("first", "last"))
        parent = dict(root, contains=["old", "first", "last"])
        pins = [{"goalId": row["id"], "releasedSha256": fingerprint(row)} for row in (first, last)]
        published = {"goals": [root, old]}

        def replay(*rows):
            live = {"goals": list(rows)}
            config = {"assessments": pins, "currentCatalogSha256WithoutLearningUnits": fingerprint(live)}
            return _before_assessments(live, config, fingerprint(published))

        self.assertEqual(replay(parent, old, first, last), published)
        for rows in ([parent, old, last, first], [root, old, first, last], [parent, old, first, dict(last, title="other")],
                     [parent, dict(old, title="other"), first, last]):
            with self.assertRaisesRegex(ValueError, "Physics course assessment"):
                replay(*rows)

    def test_completed_image_texts_restore_the_published_picture(self):
        from generate_physics_circuit_places import fingerprint
        from physics_course_predecessor import _before_assessments
        root = {"id": "bf980fff-b62b-4ea4-a20d-31681a7ad785", "type": "cluster", "contains": ["old"]}
        picture = {"type": "goal-visualization", "url": "/old.png", "altText": "Ein Graph", "description": "Notiz"}
        task = {"id": "task", "type": "atomic", "nodeKind": "exam", "contains": [], "examData": {"reviewStatus": "released"}}
        published = {"goals": [root, {"id": "old", "resourceLinks": [picture]}]}

        def replay(completed, earlier):
            live = {"goals": [dict(root, contains=["old", "task"]), {"id": "old", "resourceLinks": [completed]}, task]}
            config = {"assessments": [{"goalId": "task", "releasedSha256": fingerprint(task)}],
                      "currentCatalogSha256WithoutLearningUnits": fingerprint(live),
                      "previousImageTextsByGoalId": {"old": earlier}}
            return _before_assessments(live, config, fingerprint(published))

        completed = dict(picture, description="Ort über der Zeit", altTextEn="A graph")
        earlier = {"description": "Notiz", "altTextEn": None}
        self.assertEqual(replay(completed, earlier), published)
        # The address and the German alternative text bind the evidence of the picture, and every other change needs its entry.
        for changed, fields in ((completed, {"altTextEn": None}), (completed, {}), (dict(completed, url="/new.png"), earlier),
                                (dict(completed, url="/new.png"), {**earlier, "url": "/old.png"}),
                                (dict(completed, altText="Anders"), {**earlier, "altText": "Ein Graph"}),
                                (completed, {**earlier, "titleEn": None})):
            with self.assertRaisesRegex(ValueError, "restore the previous catalog|earlier Physics image texts"):
                replay(changed, fields)

    def test_appended_assessments_follow_their_course_edition(self):
        config = generator.ROOT / "scripts/config/physics-course-assessment-replay-20261217.json"
        physics = [row["goalId"] for row in json.loads(config.read_text())["assessments"]]
        self.assertTrue(physics)
        harmonic = "2f4b2db0-c4e6-5229-bc51-6b6f189b21e3"
        math_config = generator.ROOT / "app/scripts/config/math-course-prerequisite-replay-20261217.json"
        math_replay = json.loads(math_config.read_text())
        # A revised edition stands where path B released its task. The former one moved to the end of the archive.
        editions = {row["former"]: row["current"] for layer in math_replay["assessmentEditions"] for row in layer["editions"]}
        path_b = [editions.get(row["goalId"], row["goalId"]) for row in math_replay["pathB"]["assessments"]]
        self.assertTrue(path_b)
        course_tasks = [row["goalId"] for row in math_replay["courseTasks"]["tasks"]]
        # The course tasks keep their former editions in the register, in the order in which they left.
        register = json.loads((generator.ROOT / "scripts/config/mathematics-course-tasks.json").read_text())["tasks"]
        course_editions = {row["goalId"]: row["replacedBy"] for row in register if row.get("replacedBy")}
        self.assertTrue(set(course_editions.values()) <= set(course_tasks))
        additions = {"bf980fff-b62b-4ea4-a20d-31681a7ad785": physics,
                     "c01b1ce9-a667-4a46-b251-ec33ae602b15": [harmonic, *path_b, *(task for task in course_tasks if task not in course_editions)]}
        q3 = "f24096c6-6ca0-5c15-a2f5-7bdaec789a8d"
        archive = "72c22362-17b9-5b6a-804e-286819e380ef"
        replacements = list(Q3_ASSESSMENT_EDITIONS.values())
        archived = [*Q3_ASSESSMENT_EDITIONS, *editions, *course_editions]
        physics_delta = json.loads((generator.ROOT / "app/scripts/config/physics-course-prerequisite-replay-20261217.json").read_text())
        course_goals = [row["goalId"] for row in [*physics_delta["courseGoals"], *math_replay["courseGoals"]["goals"]]]
        appended = [*physics, harmonic, *path_b, *course_tasks, *replacements, *editions, *course_goals]
        live = generator.GOALS.copy()
        # These two appended atoms replace Q3 entries in place. Neither belongs at the subject root.
        self.assertEqual(len(replacements), 2)
        self.assertEqual(live[archive]["contains"][-len(archived):], archived)
        self.assertFalse(set(course_editions) & set(live["c01b1ce9-a667-4a46-b251-ec33ae602b15"]["contains"]))
        for old, new in Q3_ASSESSMENT_EDITIONS.items():
            self.assertNotIn(old, live[q3]["contains"])
            self.assertIn(new, live[q3]["contains"])
            self.assertNotIn(new, live["c01b1ce9-a667-4a46-b251-ec33ae602b15"]["contains"])
            self.assertEqual(generator.prerequisites(new), CIRCUITS.current_requires(old))
        for root, tasks in additions.items():
            self.assertEqual(live[root]["contains"][-len(tasks):], tasks)
            for task in tasks:
                self.assertEqual(generator.prerequisites(task), CIRCUITS.current_requires(task))
        # The edition before path B already has this exam. Its older goals had fewer prerequisites than today.
        self.assertIn("565fcd3f-52cd-5402-a0ac-a1069ed9c598", CIRCUITS.math_requires(harmonic))
        for task in [*physics, *path_b, *course_tasks, *replacements, *editions, *course_goals]:
            with self.assertRaises(KeyError):
                CIRCUITS.math_requires(task)
        with self.assertRaisesRegex(RuntimeError, "interrupted"):
            with CIRCUITS.source_graph(generator.GOALS, generator.prerequisites):
                for goals in (generator.GOALS, CIRCUITS.goals, CIRCUITS.previous):
                    self.assertEqual(live.keys() - goals.keys(), set(appended))
                    self.assertEqual(goals[archive]["contains"], live[archive]["contains"][:-len(archived)])
                    self.assertEqual([Q3_ASSESSMENT_EDITIONS.get(key, key) for key in goals[q3]["contains"]],
                                     live[q3]["contains"])
                    for root, tasks in additions.items():
                        self.assertEqual(goals[root]["contains"], live[root]["contains"][:-len(tasks)])
                for task in appended:
                    with self.assertRaises(KeyError):
                        generator.prerequisites(task)
                raise RuntimeError("interrupted")
        self.assertEqual(list(generator.GOALS), list(live))
        self.assertEqual(generator.GOALS, live)
        for task in appended:
            self.assertEqual(generator.prerequisites(task), CIRCUITS.current_requires(task))

    def test_replay_rejects_reordered_prefix(self):
        def reordered(catalog, root):
            first, second = catalog["goals"][:2]
            return {"goals": [second, first, *catalog["goals"][2:]]}

        with patch("generate_physics_circuit_places.catalog_before_physics_course", reordered):
            with self.assertRaisesRegex(ValueError, "PHYSIK course goal order"):
                generator.CircuitProjection(generator.GOALS, generator.role_atoms)


class HessenPhysicsEPhasePlacement(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        stack = ExitStack()
        cls.addClassCleanup(stack.close)
        stack.enter_context(CIRCUITS.source_graph(generator.GOALS, generator.prerequisites))
        cls.views = {name: fixed_input(generator.DIRECTORY / name)
                     for name in generator.FILES}

    def test_h1_q1_charge_is_a_single_regular_pair(self):
        for name, view in self.views.items():
            if view["scope"]["stage"] != "SekII":
                continue
            goal, task = generator.H1_CHARGE_PAIR
            with self.subTest(view=name):
                field = find(view, generator.H1_ELECTRIC_FIELD)
                child = find({"rootNodes": [field]}, "physics-q1-charge-current")
                children = child["children"]
                for identifier in (goal, task):
                    references = [n for n in generator.walk(view["rootNodes"]) if n.get("goalId") == identifier]
                    self.assertEqual(len(references), 1)
                    self.assertIn(references[0], children)
                    self.assertNotEqual(references[0].get("projectionRole"), "prerequisiteOnly")
                    self.assertNotIn("acquisitionPlacement", references[0])
                self.assertIn(goal, generator.GOALS[task]["requires"])

    def test_induction_is_acquired_in_q2_and_keeps_earlier_power_acquisition(self):
        induction = {
            "a522c8c0-f3a4-5568-acae-3010ed9feb87",
            "1a037489-3c95-540b-8cae-0acd360358ee",
            "fdcd5faf-f9bf-4fa9-87f4-4e22d8d3387c",
            "af1094c1-511a-5aae-9e0a-3e9196a82d9a",
            "eb1ea150-ec6c-5000-bce3-f46c820dccf8",
            "d18d4190-ddc1-5181-b1b6-e79947b737c2",
            "e5c33afc-a233-50ff-a17f-63c085dfb89c",
        }
        induction_lk_only = "d18d4190-ddc1-5181-b1b6-e79947b737c2"
        power = "b92827a7-5d62-5fdb-a6f5-ac44461f4a7b"
        for path in sorted(generator.DIRECTORY.glob("de-he-*.view.json")):
            view = fixed_input(path)
            stage = view["scope"]["stage"]
            if stage == "SekI":
                continue
            with self.subTest(view=view["viewId"]):
                children = find(view, generator.Q2_INDUCTION)["children"]
                section = next(node for node in children
                               if generator.role_atoms({"rootNodes": [node]})["target"])
                self.assertEqual(section["id"], "physics-q2-induction-foundations")
                roles = generator.role_atoms({"rootNodes": [section]})
                self.assertEqual(roles["target"], induction)
                expected_seeds = induction - ({induction_lk_only} if view["scope"]["courseProfile"] == "GK" else set())
                self.assertEqual(generator.course_seeds(roles["target"], generator.GOALS, view["scope"]), expected_seeds)
                q1 = generator.role_atoms({"rootNodes": [find(view, "physics-q1")]})
                self.assertTrue(induction.isdisjoint(q1["target"]))
                if stage == "SekII":
                    self.assertIn(power, roles["prerequisiteOnly"])
                    acquisition = next(node for node in section["children"] if node.get("goalId") == power)
                    self.assertIs(acquisition.get("acquisitionPlacement"), True)
                else:
                    earlier = generator.role_atoms({"rootNodes": [find(view, "physics-seki")]})
                    self.assertIn(power, earlier["target"])
                    self.assertNotIn(power, roles["prerequisiteOnly"])

    def test_energy_derivation_and_ordinary_assessment_in_all_eight_ephase_views(self):
        # Since the pilot integration of 1 December 2026 the K3 edition closes the derivation in its child
        # unit; the released K3 stays a target of the views and stands in E.2 after the children.
        derivation = "2d3f849e-20b1-5b3e-90d0-63d98c6b2b1b"
        edition = generator.HESSEN_ENERGY_DERIVATION_EDITION
        # The edition stands in the energy child once released; until then the released K3 is the task there.
        task = edition if edition in generator.placed_unit_goals() else generator.HESSEN_ENERGY_DERIVATION_ASSESSMENT
        released = generator.HESSEN_ENERGY_DERIVATION_ASSESSMENT
        outputs = {name: generator.generate_complete(view)[0] for name, view in self.views.items()}
        outputs.update({path.name: view for path, view, _ in generator.duration_outputs(CIRCUITS.source)})
        admitted = []
        for name, view in outputs.items():
            roles = generator.role_atoms(view)
            if view["scope"]["stage"] == "SekI":
                self.assertFalse({derivation, task, released} & (roles["target"] | roles["prerequisiteOnly"]))
                continue
            admitted.append(name)
            energy = find(view, "physics-e2-energy")
            self.assertTrue({derivation, task} <= generator.role_atoms({"rootNodes": [energy]})["target"])
            if task == edition:
                self.assertNotIn(released, generator.role_atoms({"rootNodes": [energy]})["target"])
                self.assertIn(released, [node.get("goalId") for node in find(view, generator.E2_TOPIC)["children"]])
            self.assertEqual(generator.GOALS[task]["requires"], [derivation])
            self.assertEqual(generator.GOALS[task]["examData"]["coveredGoalIds"], [derivation])
            self.assertNotIn("learningUnit", energy)
        self.assertEqual(len(admitted), 8)

    def test_source_numbering_status_and_kinematic_learning_place(self):
        expected_topics = [
            ("physics-e1-motion", "E.1 Bewegungen und ihre Beschreibung"),
            ("physics-e2-newton-and-conservation", "E.2 Newton'sche Axiome und Erhaltungssätze"),
            ("he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49", "E.3 Kreisbewegung (Wurf bei E.1)"),
            ("he-physics-topic-04d1d2df-a94b-5db4-8d07-cbb512c2e0b9", "E.4 Weitere Bewegungen (nicht verbindlich)"),
            ("he-physics-topic-0ade0d10-8b32-5a95-a1a9-8ac64e2a8089", "E.5 Gravitation (nicht verbindlich)"),
            ("he-physics-topic-df11eb33-4900-52bf-93b3-eb82ff0f9a28", "E.6 Grundlagen der Thermodynamik (nicht verbindlich)"),
            ("he-physics-topic-9743baad-9371-52b6-98ee-72bc6dc68701", "E.7 Drehbewegungen (nicht verbindlich)"),
        ]
        outputs = {name: generator.generate_complete(view)[0] for name, view in self.views.items()}
        outputs.update({path.name: view for path, view, _ in generator.duration_outputs(CIRCUITS.source)
                        if view["scope"]["stage"] != "SekI"})
        self.assertEqual(len(outputs), 8)
        for name, view in outputs.items():
            with self.subTest(view=name):
                phase = find(view, "physics-e-phase")
                self.assertEqual(phase["label"], "Einführungsphase: Mechanik")
                actual = [(node["id"], node["label"]) for node in phase["children"]
                          if node.get("id") in dict(expected_topics)]
                self.assertEqual(actual, expected_topics)
                motion = find(view, "physics-e1-motion")
                # Retired exams keep their identity in the catalog and have no place in a view:
                # the earlier throw edition and, since 25 Nov 2026, the mixed E.1 exam.
                self.assertFalse({"6ea3fb3c-abdc-568f-ab13-97c36dc274e4", "a9562b05-c54d-5635-9244-3f7dd24a8642"}
                                 & {node.get("goalId") for node in generator.walk(view["rootNodes"])})
                motion_atoms = generator.role_atoms({"rootNodes": [motion]})["target"]
                e3 = find(view, expected_topics[2][0])
                e3_atoms = generator.role_atoms({"rootNodes": [e3]})["target"]
                # E.1 cut (23 Nov 2026): the throw stays in E.1, vectors go to E.3.
                self.assertIn("89a8cf15-7ba4-46c1-b1dc-fd161b20d9c2", motion_atoms)
                self.assertTrue(set(generator.E1_TO_E3) <= e3_atoms)
                self.assertFalse(set(generator.E1_TO_E3) & motion_atoms)
                self.assertFalse([node for node in generator.walk(phase["children"])
                                  if node.get("goalId") == generator.HORIZONTAL_THROW])
                units = [node for node in motion["children"] if node["kind"] == "structure"
                         and not node["id"].startswith("physics-required-preparation-")]
                self.assertEqual([(node["id"], node["label"], node["labelEn"]) for node in units],
                                 [unit[:3] for unit in generator.HESSEN_E1_CHILD_UNITS])
                self.assertEqual(motion["childOrder"]["after"], [
                    {"unit": units[index + 1]["id"], "after": units[index]["id"]} for index in range(3)])
                self.assertFalse(motion_atoms & e3_atoms)
                self.assertIn("Waagerechter Wurf", generator.GOALS["287739a3-6143-55d0-abe7-1a08889e9b49"]["title"])

    def test_assessments_are_local_without_importing_later_motion_content(self):
        obsolete = {"he-physics-topic-424b07df-bf66-5d7f-99f5-f28b32ad1f22",
                    "physics-current-measurement-5ff392b6", "physics-current-digital-modelling-5ff392b6",
                    "physics-he-practice-physics-e-phase"}
        outputs = {name: generator.generate_complete(view)[0] for name, view in self.views.items()}
        outputs.update({path.name: view for path, view, _ in generator.duration_outputs(CIRCUITS.source)
                        if view["scope"]["stage"] != "SekI"})
        for name, view in outputs.items():
            with self.subTest(view=name):
                phase = find(view, "physics-e-phase")
                self.assertFalse(obsolete & {node.get("id") for node in generator.walk(phase["children"])})
                motion = find(view, "physics-e1-motion")
                for unit_id, assessments in (("physics-e1-air-and-vacuum", {generator.HESSEN_E1_VERTICAL_THROW_ASSESSMENT}),
                                             ("physics-e1-two-motions", {"bcc56921-7107-5f5f-b721-3d5e0d7e1cd9",
                                                                         "39f52dcb-ff1d-5cad-9ccb-30da803cfa85"})):
                    self.assertTrue(assessments <= {node.get("goalId") for node in find(view, unit_id)["children"]})
                self.assertEqual(motion["children"][-1]["id"], generator.HESSEN_E1_CHILD_UNITS[-1][0])
                self.assertEqual([node["id"] for node in motion["children"] if node.get("id") in
                                  {item[0] for item in generator.HESSEN_E1_CHILD_UNITS}],
                                 [item[0] for item in generator.HESSEN_E1_CHILD_UNITS])
                self.assertNotIn("2b9e565f-d9b4-5e23-b5b7-b7977cecff06", generator.role_atoms(view)["target"])
                self.assertNotIn(generator.TRAFFIC, generator.role_atoms({"rootNodes": [motion]})["target"])
                # The mixed E.1 exam "Bewegungsanalyse und freier Fall" is retired (25 Nov 2026):
                # its claimed goals have their own exams, and its steps do not fit E.1 since
                # the cut. The cross-topic section keeps the other mixed exams.
                mixed = "a9562b05-c54d-5635-9244-3f7dd24a8642"
                cross_topic = find(view, generator.E_PHASE_CROSS_TOPIC_ASSESSMENTS)
                self.assertEqual(cross_topic["label"], "Themenübergreifende Prüfungen")
                self.assertEqual([node.get("goalId") for node in cross_topic["children"]],
                                 list(generator.E_PHASE_ASSESSMENT_PLACEMENTS[generator.E_PHASE_CROSS_TOPIC_ASSESSMENTS]))
                self.assertNotIn(mixed, {node.get("goalId") for node in generator.walk(phase["children"])})
                self.assertNotIn(mixed, generator.role_atoms(view)["target"])
                for identifier in ("ac25ffe3-fd42-592d-a937-79cc13460313", "30ddb2d7-b991-55fe-9e74-37ffe1048f9f"):
                    self.assertIn(identifier, generator.role_atoms({"rootNodes": [find(view,
                        "he-physics-topic-04d1d2df-a94b-5db4-8d07-cbb512c2e0b9")]})["target"])
                self.assertIn("5fd45dbc-0eb1-591b-99a9-7386336f1456", generator.role_atoms({"rootNodes": [find(view,
                    "physics-e2-newton-and-conservation")]})["target"])
                methods = find(view, "he-physics-topic-1e9ec823-384b-5e5f-974c-4ce224d05c19")
                self.assertTrue({"0521c3ce-999b-5b35-bb3c-7042f24a30ce", "de1ed3f0-80b2-5544-9971-c8392f76a3e8",
                                 "16bfb017-53d6-5328-a4e3-2e2b4e4398a9"}
                                <= {node.get("goalId") for node in methods["children"]})

    def test_e2_groups_its_content_into_six_child_structures_in_learning_order(self):
        # Cut accepted by the Product Owner on 24 Nov 2026: three axioms, one interplay of
        # forces, two conservation laws. Gravitation is E.5 content.
        # Once the K3 edition is released (1 December 2026 integration) the released K3 counts for no
        # coverage and stands with the exams.
        exams = {"68061652-d617-5e51-8d2a-1c686c3c49df", "22561c66-3957-5d55-b07a-25de1f359930",
                 "72649cf5-893c-5f03-88bd-a2497171d434", "be6d4895-65ab-545b-8df9-84e5a308a5e3"}
        if generator.HESSEN_ENERGY_DERIVATION_EDITION in generator.placed_unit_goals():
            exams.add(generator.HESSEN_ENERGY_DERIVATION_ASSESSMENT)
        outputs = {name: generator.generate_complete(view)[0] for name, view in self.views.items()}
        outputs.update({path.name: view for path, view, _ in generator.duration_outputs(CIRCUITS.source)
                        if view["scope"]["stage"] != "SekI"})
        self.assertEqual(len(outputs), 8)
        for name, view in outputs.items():
            with self.subTest(view=name):
                targets = generator.role_atoms(view)["target"]
                e2 = find(view, generator.E2_TOPIC)
                self.assertEqual([node["id"] for node in e2["children"] if node["kind"] == "structure"],
                                 [unit_id for unit_id, *_ in generator.HESSEN_E2_CHILD_UNITS])
                placed = set()
                for unit_id, label, label_en, members in generator.HESSEN_E2_CHILD_UNITS:
                    unit = find(view, unit_id)
                    self.assertEqual((unit["label"], unit["labelEn"]), (label, label_en))
                    own = [node["goalId"] for node in unit["children"] if node.get("projectionRole") != "prerequisiteOnly"]
                    moved_k3 = (generator.HESSEN_ENERGY_DERIVATION_ASSESSMENT
                                if generator.HESSEN_ENERGY_DERIVATION_EDITION in generator.placed_unit_goals() else None)
                    expected = [member for member in members if member in targets and member != moved_k3]
                    if unit_id == "physics-e2-several-forces":
                        # The W1 force goal and its task stand before their consumer, the friction task N7.
                        friction = "90c1eaca-f54d-5d18-8639-d7c6a0d0abf6"
                        at = expected.index(friction) if friction in expected else len(expected)
                        expected[at:at] = ["6ba20688-8cbf-5db1-bda8-346893798d2f",
                                           "d513289a-80a3-5e48-95d3-5791736cddba"]
                    self.assertEqual(own, expected)
                    self.assertTrue(all(node["kind"] != "structure" for node in unit["children"]))
                    placed.update(own)
                # Everything else at E.2 level is one of its four exams, after the child structures,
                # or the explicit support reference of a goal that is no target of this view.
                direct = [node for node in e2["children"] if node["kind"] != "structure"]
                self.assertEqual(direct[0]["goalId"], generator.HESSEN_E2_OPENING)
                own = {generator.HESSEN_E2_OPENING}
                self.assertEqual({node["goalId"] for node in direct if node.get("projectionRole") != "prerequisiteOnly"},
                                 exams | own)
                support = [node["goalId"] for node in direct if node.get("projectionRole") == "prerequisiteOnly"]
                self.assertEqual(len(support), len(set(support)))
                self.assertFalse(set(support) & targets)
                self.assertEqual([node["goalId"] for node in e2["children"][-len(exams):]],
                                 [node["goalId"] for node in direct if node["goalId"] in exams])
                e2_atoms = generator.role_atoms({"rootNodes": [e2]})["target"]
                self.assertEqual(e2_atoms, placed | exams | own)
                e5_atoms = generator.role_atoms({"rootNodes": [find(view, generator.E5_TOPIC)]})["target"]
                for identifier in generator.E2_TO_E5:
                    self.assertNotIn(identifier, e2_atoms)
                    self.assertEqual(identifier in e5_atoms, identifier in targets)
                # The child order is the actual demand between the structures, nothing more.
                short = lambda identifier: identifier.removeprefix("physics-e2-")
                self.assertEqual({(short(pair["unit"]), short(pair["after"])) for pair in e2["childOrder"]["after"]}, {
                    ("force-mass-acceleration", "inertia"), ("force-and-counterforce", "force-mass-acceleration"),
                    ("several-forces", "force-mass-acceleration"), ("energy", "force-mass-acceleration"),
                    ("momentum", "force-and-counterforce"), ("momentum", "energy")})

    def test_momentum_is_a_target_and_rates_stay_needed_preparation(self):
        imp = "53afbda1-5776-502b-8867-471975d7b766"
        mean = "ecbaa101-cb10-5da3-9368-ae40ff587d74"
        instant = "059c1adc-e4d2-5222-a923-15abc417d59f"
        proof = "f524f05c-4456-4fc3-a1f7-f40741fc1f16"
        for view in self.views.values():
            with self.subTest(view=view["viewId"]):
                roles = generator.role_atoms(view)
                self.assertIn(imp, roles["target"])
                self.assertFalse({mean, instant} & roles["target"])
                unit = find(view, "physics-e2-momentum")
                children = [n["goalId"] for n in unit["children"] if n.get("goalId")]
                self.assertLess(children.index(imp), children.index("839ecc8f-3a60-418b-bc92-64bfeef33824"))
                if view["scope"]["courseProfile"] == "LK":
                    self.assertLess(children.index(mean), children.index(instant))
                    self.assertLess(children.index(instant), children.index(proof))
                    for rate in (mean, instant):
                        templates = [n for n in generator.walk(unit["children"]) if n.get("goalId") == rate and n.get("acquisitionPlacement") is True]
                        self.assertEqual(len(templates), 1)
                        self.assertEqual(templates[0]["projectionRole"], "prerequisiteOnly")

    def test_e1_assessment_admission_only_adds_the_two_targets(self):
        exams = set(generator.HESSEN_E1_ASSESSMENTS)
        for name, current in self.views.items():
            with self.subTest(view=name):
                previous = copy.deepcopy(current)
                motion = find(previous, "physics-e1-motion")
                motion["children"] = [node for node in motion["children"] if node.get("goalId") not in exams]
                generated, _ = generator.generate_complete(previous)
                self.assertEqual(generated, current)
                old_seeds, old_learning = atomic_basis(previous)
                new_seeds, new_learning = atomic_basis(generated)
                self.assertEqual(new_seeds, old_seeds | exams)
                self.assertEqual(new_learning, old_learning | exams)
                self.assertEqual(generator.role_atoms(generated)["prerequisiteOnly"],
                                 generator.role_atoms(previous)["prerequisiteOnly"])

    def test_e1_child_assessments_replace_historical_references_one_for_one(self):
        replacements = generator.HESSEN_E1_CHILD_ASSESSMENT_VARIANTS
        historical_by_variant = {variant: historical for historical, variant in replacements.items()}
        for name, current in self.views.items():
            with self.subTest(view=name):
                previous = copy.deepcopy(current)
                motion = find(previous, "physics-e1-motion")
                for node in generator.walk(motion["children"]):
                    identifier = node.get("goalId")
                    if identifier in historical_by_variant:
                        node["goalId"] = historical_by_variant[identifier]
                generated, _ = generator.generate_complete(previous)
                self.assertEqual(generated, current)
                old_seeds, old_learning = atomic_basis(previous)
                new_seeds, new_learning = atomic_basis(generated)
                self.assertEqual(new_seeds, {replacements.get(identifier, identifier) for identifier in old_seeds})
                self.assertEqual(new_learning, {replacements.get(identifier, identifier) for identifier in old_learning})
                self.assertEqual(generator.role_atoms(generated)["prerequisiteOnly"],
                                 generator.role_atoms(previous)["prerequisiteOnly"])
                references = [node.get("goalId") for node in generator.walk(generated["rootNodes"])]
                self.assertTrue(set(replacements).isdisjoint(references))
                self.assertTrue(all(references.count(variant) == 1 for variant in replacements.values()))

    def test_pre_cut_throw_subtree_is_opened_once_with_unchanged_roles(self):
        for name, current in self.views.items():
            with self.subTest(view=name):
                # Reproduce the pre-cut input: the reviewed throw subtree inside E.1
                # instead of its atoms. Opening it must not change roles or basis.
                legacy = copy.deepcopy(current)
                parts = set(generator.GOALS[generator.HORIZONTAL_THROW]["contains"])
                for node in generator.walk(find(legacy, "physics-e-phase")["children"]):
                    if node["kind"] == "structure":
                        node["children"] = [child for child in node["children"] if child.get("goalId") not in parts
                                            or child.get("projectionRole") == "prerequisiteOnly"]
                find(legacy, "physics-e1-motion")["children"].append(
                    {"kind": "canonicalSubtree", "goalId": generator.HORIZONTAL_THROW})
                repaired, _ = generator.generate_complete(legacy)
                self.assertEqual(generator.role_atoms(repaired), generator.role_atoms(current))
                self.assertEqual(atomic_basis(repaired), atomic_basis(current))
                self.assertEqual(repaired, current)
                self.assertEqual(generator.generate_complete(repaired)[0], repaired)

    def test_missing_topic_or_duplicate_or_wrong_throw_reference_fails_closed(self):
        original = self.views["de-he-gk.view.json"]
        # With the joint assessment still present, removing E.1 breaks its coverage first.
        # Its predecessor must still fail specifically on the missing authoring topic.
        for view, message in (
            (original, "Unexpected S1.06 closing assessment"),
            (generator.without_motion_closing(original), "expected one E-phase authoring topic physics-e1-motion"),
        ):
            with self.subTest(message=message):
                missing_topic = copy.deepcopy(view)
                phase = find(missing_topic, "physics-e-phase")
                phase["children"] = [node for node in phase["children"] if node.get("id") != "physics-e1-motion"]
                with self.assertRaisesRegex(ValueError, message):
                    generator.generate_complete(missing_topic)
        for mutation in ("duplicate", "wrong-kind"):
            with self.subTest(mutation=mutation):
                invalid = copy.deepcopy(original)
                motion = find(invalid, "physics-e1-motion")
                throw = {"kind": "canonicalSubtree" if mutation == "duplicate" else "goalEntry",
                         "goalId": generator.HORIZONTAL_THROW}
                motion["children"].extend([throw, copy.deepcopy(throw)] if mutation == "duplicate" else [throw])
                with self.assertRaisesRegex(ValueError, "at most one reviewed horizontal-throw subtree"):
                    generator.generate_complete(invalid)
        missing_member = copy.deepcopy(original)
        unit = find(missing_member, "physics-e1-two-motions")
        unit["children"] = [node for node in unit["children"] if node.get("goalId") != "39f52dcb-ff1d-5cad-9ccb-30da803cfa85"]
        generated, _ = generator.generate_complete(missing_member)
        self.assertEqual(generated, original, "an E.1 assessment is admitted again into its child unit")

    def test_weight_is_prepared_once_before_both_optional_topics(self):
        weight = "9c328f68-41ed-55dd-9e02-34414a6246f2"
        for profile in ("gk", "lk"):
            view = self.views[f"de-he-sekii-{profile}.view.json"]
            with self.subTest(view=view["viewId"]):
                unit = find(view, "physics-e2-force-mass-acceleration")
                goals = [entry.get("goalId") for entry in unit["children"]]
                self.assertEqual(goals[goals.index(weight) + 1], "5f289cdc-fda1-4058-b44f-041ba1398e79")
                places = [entry for entry in generator.walk(view["rootNodes"])
                          if entry.get("goalId") == weight and entry.get("acquisitionPlacement")]
                self.assertEqual(places, [unit["children"][goals.index(weight)]])
                self.assertEqual(places[0]["projectionRole"], "prerequisiteOnly")
                for user in ("12260012-cf04-5409-b57d-f5b3a46d9126", "eb0ffdea-c12d-56df-b7e8-c0297d2f8aff"):
                    self.assertIn(weight, generator.GOALS[user]["requires"])

    def test_explicit_ephase_policy_and_separate_complete_requirement_candidates(self):
        expected_topics = [("physics-e2-newton-and-conservation", "physics-e1-motion"),
            ("he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49", "physics-e2-newton-and-conservation")]
        optional = list(generator.E_PHASE_TOPICS)[3:]
        e3 = "he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49"
        expected_topics.extend((identifier, "physics-e2-newton-and-conservation" if index == 2 else e3)
                               for index, identifier in enumerate(optional))
        outputs = list(self.views.values()) + [view for _, view, _ in generator.duration_outputs(CIRCUITS.source)
                                               if view["scope"]["stage"] != "SekI"]
        orders = []
        for view in outputs:
            with self.subTest(view=view["viewId"]):
                self.assertEqual(view["$schema"], generator.PARTIAL_ORDER_SCHEMA)
                self.assertEqual(view["viewFormatVersion"], "1.2")
                phase = find(view, "physics-e-phase")
                order, witnesses = generator.ephase_child_order(phase, lambda node: generator.role_atoms({"rootNodes": [node]})["target"])
                self.assertEqual({(pair["unit"], pair["after"]) for pair in phase["childOrder"]["after"]
                                  if pair["unit"] in generator.E_PHASE_TOPICS and pair["after"] in generator.E_PHASE_TOPICS}, set(expected_topics))
                orders.append(phase["childOrder"])
                pairs = {(pair["unit"], pair["after"]) for pair in order["after"]}
                self.assertEqual(pairs & {(later, earlier) for later in generator.E_PHASE_TOPICS for earlier in generator.E_PHASE_TOPICS}, set(expected_topics))
                ancestors = lambda unit: self.order_ancestors(unit, pairs)
                for unit, previous in pairs:
                    self.assertFalse(any(previous in ancestors(middle) for middle in ancestors(unit) if middle != previous), (unit, previous))
                for left in optional:
                    for right in optional:
                        self.assertNotIn(right, ancestors(left))
                ownership = {atom: node["id"] for node in phase["children"] if node["kind"] == "structure"
                             for atom in generator.role_atoms({"rootNodes": [node]})["target"]}
                for dependent, unit in ownership.items():
                    for required in generator.prerequisites(dependent):
                        if required in ownership and ownership[required] != unit:
                            self.assertIn(ownership[required], ancestors(unit), (dependent, required))
                for record in witnesses:
                    witness = record["witness"]
                    self.assertEqual(witness["kind"], "canonicalRequirement")
                    self.assertIn(witness["requiredGoalId"], generator.prerequisites(witness["dependentGoalId"]))
                    self.assertEqual(ownership[witness["dependentGoalId"]], record["unit"])
                    self.assertEqual(ownership[witness["requiredGoalId"]], record["after"])
        combined = {(p["unit"], p["after"]) for order in orders for p in order["after"]}
        for unit, _ in combined:
            self.assertNotIn(unit, self.order_ancestors(unit, combined), "Course-specific preparation must merge without a cycle")
        for left in optional:
            for right in optional:
                if left != right:
                    self.assertNotIn(right, self.order_ancestors(left, combined), "The optional E.4--E.7 fields stay parallel after profile union")

    @staticmethod
    def order_ancestors(unit, pairs):
        found, pending = set(), [previous for later, previous in pairs if later == unit]
        while pending:
            previous = pending.pop()
            if previous in found:
                continue
            found.add(previous)
            pending.extend(earlier for later, earlier in pairs if later == previous)
        return found

    def test_conflicting_real_demands_cannot_be_covered_with_a_planning_cycle(self):
        identifiers = list(generator.E_PHASE_TOPICS)[:3]
        phase = {"children": [generator.structure(identifier, identifier, []) for identifier in identifiers]}
        atoms = {identifier: {str(index)} for index, identifier in enumerate(identifiers)}
        with patch.object(generator, "prerequisites", side_effect=lambda atom: {"1"} if atom == "0" else set()):
            with self.assertRaisesRegex(ValueError, "Cyclic E-phase planning order"):
                generator.ephase_child_order(phase, lambda node: atoms[node["id"]])

    def test_q3_groups_keep_named_members_and_move_five_goals_to_their_reviewed_phase(self):
        # Raw authored references include LK-only goals even in GK; the
        # native course filter, not editing scope, determines their seeds.
        groups = (
            ('physics-q3-electromagnetic-light', 'Licht als elektromagnetische Welle', (
                "4a7cbe83-b694-57d3-85ce-1eeca418daaf",
                "5da7d4d0-878e-44fd-b398-1b1de8b636a4",
                "5b90066f-b5b3-4e82-8d31-7b95ff0a0451",
                "8ad305d2-bde0-4223-9477-517b2943148b",
                "549269d3-1aef-5c55-9640-ee2a8e2ee9a1",
                "58fc7852-722c-5a67-be6a-bfd1be0b527e",
            )),
            ('physics-q3-light-interference', 'Interferenz und Beugung von Licht', (
                "c71315c1-f329-4289-a145-d99819da7bad",
                "2c6af966-7703-4176-a117-5ddb8295bedf",
                "6270e558-d657-5363-a6b2-e49a032a453b",
                "f6a3a602-1e45-5018-b0ff-3d49933cf634",
                "d1e26b52-78a7-5f3b-ac9f-97f3e62d7db1",
                "4c919da9-157a-5a14-a725-f7343975c9ab",
                "91683676-01cf-5003-80fa-a04d043b4e61",
            )),
            ('physics-q3-optical-applications', 'Vertiefungen zur Optik', (
                "91f1838c-80fc-55f5-ac30-e7d1498fccee",
                "122e83ac-c9cf-50c1-8a73-a1e3db347f21",
                "31ed4e95-3ed4-4cfb-9b11-9f3c1341f2d4",
                "c2b6acd8-b298-4e4e-aa7a-553a8a65f913",
                "709e688c-eb07-5f83-a506-82c9bfe0d89f",
                "0693f68f-1bd4-50a9-ba2b-af95b1c949ee",
                "3d3e5917-d367-535d-a6ad-b9d87259e6ce",
            )),
            ('he-physics-topic-9fd26b99-b790-5efd-8858-c7e6c20b005e', 'Welle-Teilchen-Dualismus', (
                "d2860d7f-32ff-5d74-b2f8-b7bfc8d75aec",
                "cb0e05ff-e47d-55e7-bd5b-f8d78f2cb91f",
                "28f6a324-5f5e-5771-91d2-c007f6c275aa",
                "5476480f-7ff2-529f-aade-968198c782a9",
                "dfa53498-34f5-5326-9d94-87e7b528caf3",
                "2aa2ef4b-8204-59b9-ad53-71c994cd6180",
                "f75c494c-5723-5cd8-8ec9-dc3d8ec7eca6",
                "e296aba6-f407-5944-a2bd-e5296e4c9f06",
            )),
            ('physics-q3-bohr-energy-levels', "Bohr'sches Atommodell und Energieniveaus", (
                "ce89fa04-bbd8-53b2-be01-812e3b3044ed",
                "d7244ce4-5409-58d1-a1b4-bfae35f391e1",
                "cf340ce4-8d91-5d22-a1d9-53bf408abdb3",
                "bacae732-2016-5a83-bc61-d0f94ed5a0e4",
                "904670af-8e4c-543e-bc9b-e6248d87a10d",
                "badb0ef3-233d-560e-bc2a-9df99f09fe7d",
            )),
            ('physics-q3-spectra-x-rays', 'Spektren und Röntgenstrahlung', (
                "974a2d1c-2225-519d-965f-7744fe8aafd5",
                "ea2d5085-4ec1-5e33-87e0-15edcad635bf",
                "7e9e814c-fe12-42a9-8d80-e09e7fb52964",
                "48e77690-17f7-5ebe-a8f7-87b2ee9820da",
                "81c0d811-e6de-5489-8415-3b257c734a2e",
                "c14857d3-634f-4a59-9a3f-8d0638fc5784",
            )),
        )
        moves = (
            ("b1f00a6d-1a03-496c-b1bd-c1f2259f59a8", "he-physics-topic-ab636b78-6031-5a5b-afa2-9ffefbdd5dda", "physics-q4"),
            ("8ea46612-7f0d-4ef4-a732-9428e640ae92", "he-physics-topic-ab636b78-6031-5a5b-afa2-9ffefbdd5dda", "physics-q4"),
            ("0172ca41-cc42-51d6-94ad-f0f4680059e4", "he-physics-topic-2f4190c6-7803-5f9e-b5cd-864970aa5bec", "physics-q4"),
            ("c5413852-abae-566b-b435-f9939209ca63", "he-physics-topic-ab636b78-6031-5a5b-afa2-9ffefbdd5dda", "physics-q4"),
            ("e296aba6-f407-5944-a2bd-e5296e4c9f06", "he-physics-topic-9fd26b99-b790-5efd-8858-c7e6c20b005e", "physics-q3"),
        )
        views = list(self.views.values()) + [view for _, view, _ in generator.duration_outputs(CIRCUITS.source)]
        named_goals = {goal for _, _, members in groups for goal in members} | {goal for goal, _, _ in moves}
        seen = set()
        for view in views:
            if view["scope"]["stage"] == "SekI":
                continue
            with self.subTest(view=view["viewId"]):
                seen.add(view["viewId"])
                q3 = find(view, "physics-q3")
                optics_ids = {"b034-preserved-rootNodes-0-children-12-children-0",
                              "b034-preserved-rootNodes-0-children-11-children-3-children-0"}
                optics = [node for node in q3["children"] if node.get("id") in optics_ids]
                self.assertEqual(len(optics), 1)
                atom = find({"rootNodes": [q3]}, "he-physics-topic-dd5a8efd-5d11-5388-aa2a-5147dec4348f")
                for index, (identifier, label, goals) in enumerate(groups):
                    parent = optics[0] if index < 3 else atom if index >= 4 else q3
                    matches = [node for node in parent["children"] if node.get("id") == identifier]
                    self.assertEqual(len(matches), 1, identifier)
                    group = matches[0]
                    self.assertEqual(group["label"], label)
                    references = {node["goalId"] for node in generator.walk(group["children"]) if node.get("goalId")}
                    self.assertEqual(references & named_goals, set(goals), identifier)
                exercise_id = "he-physics-topic-b47a2a23-b56d-5433-9036-075d6bb7c782"
                upper = find(view, "physics-sekii-" + view["scope"]["courseProfile"].lower())
                child_ids = [child.get("id") for child in upper["children"]]
                self.assertEqual(child_ids.count(exercise_id), 1)
                self.assertLess(child_ids.index("physics-q4"), child_ids.index(exercise_id))
                self.assertLess(child_ids.index(exercise_id), child_ids.index("physics-he-abitur"))
                exercise = find({"rootNodes": [upper]}, exercise_id)
                self.assertEqual(exercise["label"], "Übungen Q3 und Q4")
                original_tasks = (
                    "7e2017d0-e76e-559c-bace-d5d7809a241f",
                    "36d5b915-1cb8-5a05-b64a-5f9497a33d1f",
                    "22bdd29e-00d3-5d43-97d6-8b442b8bfc8c",
                    "2c3f9ee1-fe78-5583-8eb1-fa6369b95905",
                    "d0eb16e9-9a52-5237-baca-ad5a14a4c59b",
                    "23530be9-66b6-57d7-9ff8-0c55dd5b1295",
                    "a94f9b05-ecb1-5a13-8364-44c1c98be8e4",
                    "caf8fc1e-83d5-5aaf-8863-0f7d4948ace5",
                    "45b3a745-16ec-57b0-8f54-dd36292f4958",
                    "90f8f0dc-d919-54a2-a487-93547706e40e",
                    "e1abfda1-f1c4-5b32-a6bd-da605698bf73",
                )
                # KK3 (a): the own Leistungskurs task on interference patterns ends the collection in the LK views
                # only (`REVIEWED_OWN_TASK_ADMISSIONS`); the GK views keep the eleven authored tasks.
                if view["scope"]["courseProfile"] == "LK":
                    original_tasks += ("28c24066-77e9-5e41-8aee-5b6d4b67cb05",)
                self.assertEqual(tuple(child["goalId"] for child in exercise["children"]
                                       if child.get("projectionRole") != "prerequisiteOnly"), original_tasks)
                support_goal = ("bacae732-2016-5a83-bc61-d0f94ed5a0e4" if view["scope"]["courseProfile"] == "GK"
                                else "c64820e1-c0ee-4342-9225-f981650f0c52")
                support = [child for child in exercise["children"] if child.get("projectionRole") == "prerequisiteOnly"]
                self.assertEqual(len(support), 1)
                self.assertEqual(support[0]["goalId"], support_goal)
                self.assertTrue(support[0]["acquisitionPlacement"])
                pairs = {(pair["unit"], pair["after"]) for pair in upper["childOrder"]["after"]}
                self.assertIn("physics-q4", self.order_ancestors(exercise_id, pairs))
                for goal, destination, phase in moves:
                    phase_node = find(view, phase)
                    other_phase = find(view, "physics-q4" if phase == "physics-q3" else "physics-q3")
                    target = find({"rootNodes": [phase_node]}, destination)
                    self.assertIn(goal, generator.role_atoms({"rootNodes": [target]})["target"])
                    self.assertNotIn(goal, generator.role_atoms({"rootNodes": [other_phase]})["target"])
        self.assertEqual(len(seen), 8)

    def test_q4_groups_keep_reviewed_atoms_and_all_stable_parent_ids(self):
        # Keep the independently reviewed Q4 group membership and the original
        # nuclear/star section IDs. LK-only atom references remain authored in
        # GK; course projection decides whether they become regular seeds.
        groups = (
            ('quanta', 'physics-q4-double-slit', 'Quantenobjekte am Doppelspalt: Zufall, Interferenz, Komplementarität', (
                "a359c859-eee0-40ef-a9d1-88db2e6c55b2",
                "4245c54f-d609-41bc-9eff-e9ceeff4902f",
                "5c57dbc7-d258-4aad-a84c-e773f3c493ae",
                "1a1c09f0-96b7-4c33-a623-0e8101537876",
                "c5413852-abae-566b-b435-f9939209ca63",
                "6031bed0-9baa-4f45-b2a5-57ffb00d39cc",
            )),
            ('quanta', 'physics-q4-potential-well', 'Atommodell im Potenzialtopf', (
                "b1f00a6d-1a03-496c-b1bd-c1f2259f59a8",
                "8ea46612-7f0d-4ef4-a732-9428e640ae92",
                "51bc5513-6879-548f-b19a-9746b667f1a3",
                "ef6d5067-96b0-5388-87dd-5ac4e6a3e313",
                "d05a146f-7fcd-56ae-b9b9-b54203328579",
                "f2538793-8b0a-5c3b-b216-5d329a4e87bd",
                "d5bff282-741f-4cc5-9622-b77584fdcc5a",
                "43adaa0b-1f37-5d55-a496-6900555274a1",
            )),
            ('quanta', 'physics-q4-uncertainty', 'Unbestimmtheit und Messung', (
                "f6e5929f-d52a-42a4-a5d2-ff498ee7083f",
                "9e881b3b-68cd-5f52-819f-c2e33b5ba631",
                "b05da028-65e4-5cd1-a13c-6c1a95b6dfdf",
                "8c97c234-a932-5e84-aed5-237b4e2a8336",
                "aef1e312-6a0c-5323-9202-c22ae84086f2",
                "52b6722a-b3b2-5d2d-a507-0215532b0422",
                "48e3d6c2-00bf-5afd-8846-ba3dbd01e96d",
            )),
            ('quanta', 'physics-q4-quantum-worldview', 'Quantenphysikalisches Weltbild', (
                "defe44d2-c3d3-456b-a786-fad2cef13fe8",
                "727d0946-7019-50ed-8fc6-85db12508733",
                "b9fcbad4-a855-54b7-8017-4caac1e2ffb7",
            )),
            ('nuclear', 'physics-q4-radioactive-decay', 'Radioaktive Strahlung und Zerfallsgesetze', (
                "e5c08365-a0d3-592c-ad8e-d2c2c6e2b717",
                "bb5c5eab-2fc1-5336-b8cf-14d147695487",
                "a12fddce-0215-58d9-bd91-21be8a960d25",
                "3b50255a-6b01-578b-8f5c-4383536a3221",
                "64b30d2e-cbe1-55d8-915a-a050d736b96e",
                "e6a50c74-c922-508c-aa27-07bac2566955",
                "b1ad9493-acca-5366-9ecd-4b7bf7edaf4a",
            )),
            ('nuclear', 'physics-b034-nuclear', 'Bindungsenergie, Kernreaktionen und Kernmodelle', (
                "cde9b548-2cf4-59ad-b5d4-a71872afbe56",
                "50877233-7abf-54df-b347-6d3224678fc9",
                "7d78da7f-6af5-440a-9d6b-6cab4bee8dd2",
                "7e719cc2-0866-5267-a252-e7e7ac0d03f1",
                "5492f0e0-cbae-574e-a853-182616205ed3",
                "6e7c35e0-7a38-5996-a42e-005038eff0db",
                "76bcbdcb-3003-5e6a-952e-aa36eb8f97ee",
            )),
            ('relativity', 'physics-q4-relativity-postulates', 'Postulate, Zeitdilatation und Längenkontraktion', (
                "a684bec1-ba59-59d0-98d2-4ca37236f64c",
                "512f81af-1480-56a8-ae52-af3aa1a6a859",
                "a08e33db-d821-457b-86dd-870e7648c5f4",
                "19aef2ed-eb46-55b1-9486-ee83f7520bb6",
                "0c305cf9-3923-51cf-a9ae-5849edc99c9f",
                "a9169a74-de19-54a9-a8ac-a2ce43c7342e",
                "6ebb6182-f221-5f4c-b112-4ac72b104321",
            )),
            ('relativity', 'physics-q4-lorentz-energy', 'Lorentztransformation, Masse und Energie', (
                "57ec031c-9a91-5331-81a7-6ef900f7c63e",
                "2239cb67-82cb-585f-ab82-e1f2510eb4f7",
                "79da5c34-86b2-5c10-9726-9de886ccef7d",
                "bfea7a23-1ce1-4a42-badd-1fc9bf30124a",
            )),
            ('astro', 'physics-q4-solar-system', 'Unser Sonnensystem', (
                "af5dfdbc-5fd6-5c3e-a81b-093cb7c14b93",
                "37013646-f13a-5faf-954c-940f2fd7502f",
                "982df2f3-e040-5f4b-b668-0fe05d994b29",
                "2b700858-bc2e-5ddf-a791-b14d44160480",
                "7c986fca-1129-5eff-a17e-0a04bb7346ee",
            )),
            ('astro', 'physics-q4-cosmology', 'Kosmologie', (
                "1b060e79-dc2d-5e4e-abb5-42eca39f9cc7",
                "c52d55c3-b687-586c-b0f9-8ffcd1069424",
                "db0394ca-297c-5892-b414-525ec186f928",
                "3d466956-04fb-58d7-9008-ad8090f8706d",
                "b4772b06-b10c-52dd-841b-a96ffb7c7e28",
                "6ae54ff9-dc3b-563b-b2ee-09a0f0d00162",
            )),
            ('astro', 'physics-b034-stars', 'Sonne und Sterne', (
                "4c5c7cb1-f238-52c8-b82c-159c6c299c0e",
                "206fe51d-cc78-5422-b139-32cc97eb1c37",
                "6f896466-e0ec-5f8d-82ad-2890433c82ba",
            )),
            ('astro', 'physics-q4-sky-observation', 'Vertiefung: Himmelsbeobachtung', (
                "d024aa45-5dbb-51f7-87a6-9ba939858696",
                "e06dd9c7-8c36-5ca4-880b-57b02d837085",
                "0b8a4215-e6ed-56c8-88c3-b3a2a99723c7",
                "6e1cd027-040b-51d9-8764-3cf3daddb5ec",
                "44766569-6379-5fbc-8976-cd3fc2fd6ec4",
                "5cf160e5-e0c2-5552-b2cf-0f04871c5e7e",
                "db6b8de4-21e0-58e8-a347-2ae39f538f92",
                "826af579-3e51-5ac9-bc2a-208d8a2fc99e",
            )),
            ('astro', 'physics-q4-stellar-spectra', 'Vertiefung: Sonne und Sternspektren', (
                "bebc3738-0be6-52cf-83db-f8b948f7cf7b",
                "5e9cd796-3887-5457-8a1f-26863ca7eb28",
                "9851bd02-ca48-5ce4-8e9f-9ec4af1c43b8",
                "23335a89-f8e6-5c22-8705-d71193aeac96",
                "4e823349-b60c-5d2a-b96f-d3f23ae50e3a",
                "f9c025ce-4327-5de7-8288-a3358e14a576",
                "89124b92-5769-5e13-8a5d-78497936260f",
                "da3169ae-c72a-5782-ad95-408167a5c6da",
            )),
            ('astro', 'physics-q4-stars-and-gravity', 'Vertiefung: Sterne, Doppelsterne und Gravitationswellen', (
                "9f85de48-1b3f-5afb-8a34-ce94cf7a1b49",
                "ce037050-f94c-5828-883a-76385c84d1f7",
                "5c5d6698-c056-5850-8ecd-6dd87fb44549",
                "2014791b-af68-58d0-838b-fc9701202096",
                "1b7e800a-1c0d-5faa-886b-7ef2f3b8348c",
                "09995ab9-86aa-5b02-8a58-62b16a37831d",
                "ba16948b-5e07-54af-b77b-776e677c6906",
                "14d99a65-8d58-5647-88ab-02137b96d55b",
            )),
            ('astro', 'physics-q4-galaxies-and-exoplanets', 'Vertiefung: Galaxien, Kosmologie und Exoplaneten', (
                "f3dbcafa-1849-5ee1-8807-81e8d7fed73d",
                "c53b3f0c-b4fe-5509-8803-a36c2883e5d6",
                "206a7d3d-9b11-56be-89ff-73898445c4f5",
                "44f0eefa-2d93-5954-879f-f6c49e5cebc7",
                "aa0fa5fb-7bfb-5f9f-a606-3f7187cfb745",
                "e28381b4-50ef-5cac-bfa4-b7c8e03aef82",
                "e2014db8-c97f-5ce1-82c5-2a42741f4a61",
                "a5031dfc-6d25-5a04-850a-5c7d8a254c21",
            )),
        )
        views = list(self.views.values()) + [view for _, view, _ in generator.duration_outputs(CIRCUITS.source)]
        named_goals = {goal for _, _, _, goals in groups for goal in goals}
        seen = set()
        for view in views:
            if view["scope"]["stage"] == "SekI":
                continue
            with self.subTest(view=view["viewId"]):
                seen.add(view["viewId"])
                q4 = find(view, "physics-q4")
                cross = view["scope"]["stage"] == "CrossStage"
                parents = {
                    "quanta": "he-physics-topic-ab636b78-6031-5a5b-afa2-9ffefbdd5dda",
                    "nuclear": "b034-preserved-rootNodes-0-children-11-children-4-children-3" if cross else "b034-preserved-rootNodes-0-children-13-children-3",
                    "relativity": "he-physics-topic-157c404a-e14b-598a-9389-6924f8f9262e",
                    "astro": "b034-preserved-rootNodes-0-children-11-children-4-children-7" if cross else "b034-preserved-rootNodes-0-children-13-children-7",
                }
                for field, identifier, label, expected in groups:
                    if cross and identifier == "physics-b034-nuclear":
                        identifier = "physics-b034-nuclear-sekii"
                        # The old lower-stage acquisition of nuclear reactions
                        # remains exactly in the retained SekI section.
                        early = "50877233-7abf-54df-b347-6d3224678fc9"
                        expected = tuple(goal for goal in expected if goal != early)
                        lower = find(view, "physics-he-g8-topic-9g-3" if view["scope"].get("durationModel") == "G8" else "physics-b034-nuclear-seki")
                        self.assertIn(early, generator.role_atoms({"rootNodes": [lower]})["target"])
                    parent = find({"rootNodes": [q4]}, parents[field])
                    matches = [node for node in parent["children"] if node.get("id") == identifier]
                    self.assertEqual(len(matches), 1, identifier)
                    group = matches[0]
                    self.assertEqual(group["label"], label)
                    roles = generator.role_atoms({"rootNodes": [group]})
                    self.assertEqual((roles["target"] | roles["prerequisiteOnly"]) & named_goals, set(expected), identifier)
                antimatter = "48e3d6c2-00bf-5afd-8846-ba3dbd01e96d"
                particles = find({"rootNodes": [q4]}, "he-physics-topic-7add799b-2d76-58db-81e5-d54393718f50")
                self.assertNotIn(antimatter, generator.role_atoms({"rootNodes": [particles]})["target"])
                self.assertIn(antimatter, generator.role_atoms({"rootNodes": [find(view, parents["quanta"])]})["target"])
        self.assertEqual(len(seen), 8)

    def test_e5_to_e7_children_keep_reviewed_references_and_leave_preparations_at_the_topic(self):
        # Decisions of 5 December 2026 on package PE: E.5 to E.7 get child sections in this order, the
        # catalog clusters stay whole (7c33dae8 in the second E.7 child), only target references move,
        # preparations acquired in a topic stay at the topic and the topic labels are unchanged.
        topics = {
            "E5": ("he-physics-topic-0ade0d10-8b32-5a95-a1a9-8ac64e2a8089", "E.5 Gravitation (nicht verbindlich)"),
            "E6": ("he-physics-topic-df11eb33-4900-52bf-93b3-eb82ff0f9a28", "E.6 Grundlagen der Thermodynamik (nicht verbindlich)"),
            "E7": ("he-physics-topic-9743baad-9371-52b6-98ee-72bc6dc68701", "E.7 Drehbewegungen (nicht verbindlich)"),
        }
        # (topic, ID, label, LK references, GK references where they differ)
        groups = (
            ("E5", "physics-e5-gravitation-planets", "Massenanziehung und Planetenbewegung", (
                "92d8f398-0c9f-523c-88d7-44165b6b4768",
                "156edddc-ce8d-580d-8d17-d9376d59e60e",
                "eb0ffdea-c12d-56df-b7e8-c0297d2f8aff",
                "60211ac1-cbe1-5182-87ef-673a068c5b0a",
                "497f1311-17d6-56ff-afb1-422a738e5c16",
            ), None),
            ("E5", "physics-e5-worldviews", "Astronomische Weltbilder", (
                "eb31f0a7-f6c0-5737-b09a-90ce3eff41b3",
                "423e21b9-0d0c-5709-899d-7ab738b55e36",
                "6d18104b-5704-5c45-b39a-2c84565b1796",
            ), (
                "eb31f0a7-f6c0-5737-b09a-90ce3eff41b3",
                "6d18104b-5704-5c45-b39a-2c84565b1796",
            )),
            ("E5", "physics-e5-potential-energy-kepler", "Vertiefung: Gravitationspotenzial, Energie und Kepler-Gesetze", (
                "a42f91a4-0d21-5aa9-ae11-f48be6f2e431",
                "594f7f21-6b8a-531c-8424-5f1dcbaf0f23",
                "e359f8bb-6106-44aa-9edf-694528d2d2a9",
                "16caf92e-2800-57d1-946c-5b92ce848a96",
                "89cadf81-143b-5f6b-82bd-29ba20d92a1b",
            ), (
                "a42f91a4-0d21-5aa9-ae11-f48be6f2e431",
                "594f7f21-6b8a-531c-8424-5f1dcbaf0f23",
                "e359f8bb-6106-44aa-9edf-694528d2d2a9",
            )),
            ("E6", "physics-e6-internal-energy-laws", "Innere Energie und die beiden Hauptsätze", (
                "88d07c80-5d7d-5c70-b385-b22769381e44",
                "2088ccf0-48f4-51d4-be5f-67affd0fb099",
                "5f17e992-fd07-56ee-80a0-567f45bbd10c",
                "912a5489-abcc-55f9-8f1a-9ee1e2d7fd9d",
            ), None),
            ("E6", "physics-e6-ideal-gas", "Ideales Gas und Zustandsänderungen", (
                "37b33812-d428-5953-852e-57a53a4347fe",
                "cd1903a5-d70a-5320-9124-b6b24917ba14",
                "fb73c94b-6a23-5351-8fef-db2c2533e361",
                "7fe3022f-fad0-5f41-af1c-d55ff214ebc6",
                "7982cd8e-2151-59e7-858d-c1361c5d249e",
                "93ece389-78c5-5141-9ef1-c68bd558306e",
                "23c5382a-4b0f-5715-84b5-cf87b8323152",
            ), None),
            ("E6", "physics-e6-entropy-state", "Entropie als Zustandsgröße", (
                "36c4590c-6032-5a37-b660-f15951dee076",
                "0de2ca8c-7272-59ed-9c89-0971d6ce2f47",
                "239aac49-1137-5df5-b197-49e72292e40c",
                "e713dc34-beeb-5807-8a90-f872e049aa4e",
                "6e79ef4a-2666-5f7a-885c-b175954506f8",
                "741e7056-69e4-59be-a159-0e2583d748d1",
                "eaef821b-4dbe-52a4-a0e2-574e5ce2040d",
            ), None),
            ("E6", "physics-e6-entropy-balance", "Entropiebilanz und Richtung der Vorgänge", (
                "14099861-897c-53f4-8c6c-48d088ee9f01",
                "be921c3b-7db9-50b5-a110-92f31673fc62",
                "81a45dec-37be-529b-89ce-2f3101237293",
                "616ac6cf-901b-509a-8cbb-bd422ddecf05",
                "91b20476-12cf-50d6-880a-ea509ffe8a9a",
            ), None),
            ("E6", "physics-e6-entropy-microstates", "Entropie und Mikrozustände", (
                "b61d233a-1902-526b-a9b5-6b3d553f4013",
                "b6dfd3e6-2dd3-5983-9a27-7e7db70e8db8",
                "77604656-7ffe-516c-8af3-7cbe7de2f2a4",
                "161502b8-e52d-58d0-8f01-9f777b56d392",
            ), None),
            ("E6", "physics-e6-efficiency", "Wirkungsgrad und Energieentwertung", (
                "d0cebf18-8b2a-52d6-857d-ef18cd64541c",
                "18058384-a1bc-5ba2-8f5d-1fe9498acbf0",
                "73b5af24-7750-520a-bb16-43136ce19a5c",
                "cbdc0b5f-8a48-5ade-be53-ab6aacaa3e73",
                "5e7c8fdb-8027-5a54-9e43-e1100da6fbdb",
            ), None),
            ("E7", "physics-e7-torque-angular-momentum", "Drehmoment, Drehimpuls und Rotationsenergie", (
                "cf570e66-2ce2-5923-9033-c97d74119553",
                "37f17e7e-9fcf-5dca-ac10-e94cb8420be5",
                "642aebd7-66cd-5a50-b543-73c4b207525d",
                "c2c3cdc5-3e87-47c4-89fd-4eb2c5c2f2ea",
                "5a951a0b-fd6c-51a1-9ffb-2a34ed6d3931",
            ), None),
            ("E7", "physics-e7-precession-applications", "Präzession und Anwendungsbeispiele für Drehbewegungen", (
                "b49e0f6b-df2a-5643-b3ce-a9dfdf25f3bc",
                "7c33dae8-f57a-51a1-a1b4-75ee6d5b200e",
            ), None),
        )
        tasks = {"E5": {"GK": ("7e0308d8",), "LK": ("1b432223", "8a1d4093")}, "E6": ("6ba2e47f",), "E7": ("6d25344c",)}
        views = list(self.views.values()) + [view for _, view, _ in generator.duration_outputs(CIRCUITS.source)]
        seen = set()
        for view in views:
            if view["scope"]["stage"] == "SekI":
                continue
            course = "LK" if view["scope"].get("courseProfile") == "LK" else "GK"
            with self.subTest(view=view["viewId"]):
                seen.add(view["viewId"])
                for field, (identifier, label) in topics.items():
                    topic = find(view, identifier)
                    self.assertEqual(topic["label"], label)
                    expected = [group for group in groups if group[0] == field]
                    children = [node for node in topic["children"] if node["kind"] == "structure"]
                    self.assertEqual([node["id"] for node in children], [group[1] for group in expected])
                    for (_, key, name, lk, gk), child in zip(expected, children):
                        self.assertEqual(child["label"], name)
                        self.assertNotIn("labelEn", child)
                        references = lk if course == "LK" or gk is None else gk
                        self.assertEqual(tuple(node["goalId"] for node in child["children"]), references, key)
                        for node in child["children"]:
                            self.assertEqual(node.get("projectionRole", "target"), "target", key)
                            self.assertFalse(node.get("acquisitionPlacement"), key)
                    sequence = [group[1] for group in expected]
                    pairs = {(pair["unit"], pair["after"]) for pair in topic["childOrder"]["after"]}
                    for unit, previous in zip(sequence[1:], sequence[:-1]):
                        self.assertIn(previous, self.order_ancestors(unit, pairs))
                    last = max(topic["children"].index(child) for child in children)
                    own = tasks[field][course] if isinstance(tasks[field], dict) else tasks[field]
                    for prefix in own:
                        place = [index for index, node in enumerate(topic["children"]) if node.get("goalId", "").startswith(prefix)]
                        self.assertEqual(len(place), 1, prefix)
                        self.assertGreater(place[0], last, prefix)
                    # Acquired preparations stay at the topic, before its children.
                    for index, node in enumerate(topic["children"]):
                        if node.get("acquisitionPlacement"):
                            self.assertLess(index, topic["children"].index(children[0]))
        self.assertEqual(len(seen), 8)

    def test_e5_to_e7_cut_restores_a_moved_reference(self):
        for name, current in self.views.items():
            if current["scope"]["stage"] == "SekI":
                continue
            with self.subTest(view=name):
                mutated = copy.deepcopy(current)
                child = find(mutated, "physics-e7-precession-applications")
                topic = find(mutated, "he-physics-topic-9743baad-9371-52b6-98ee-72bc6dc68701")
                moved = child["children"].pop(0)
                topic["children"].append(moved)
                topic["childOrder"]["after"] = []
                repaired, _ = generator.generate_complete(mutated)
                self.assertEqual(repaired, current)

    def test_seki_7_1_7_4_8_2_children_keep_their_references_and_order_from_demand(self):
        # Decisions of 5 December 2026 on package PS: the Hessian lower-stage sections 7.1, 7.4 and 8.2 (G9) get
        # child sections after the official numbered items, the catalog clusters stay whole, only target references
        # move, preparations acquired in a section stay loose before its children, the section labels are unchanged
        # and the order of the children comes from actual demand only (no reviewed chain). G8 keeps its own sections.
        sections = {
            "physics-he-seki-light": ("7.1 Optik 1", ("b378c8b3-5e83-5abf-8243-b0f345037bfc",)),
            "physics-he-seki-mechanics": ("7.4 Mechanik", (
                "b77a7e93-22f9-5722-a4cc-f18a149ab030",
                "da26294f-4316-5bd5-a37a-bd89397b3b8b",
                "d3c153b9-e09b-5668-8386-73105546a7c1",
            )),
            "physics-seki-voltage-circuits-safety-batch-011": ("8.2 Elektrizität 2", ()),
        }
        # (section, ID, label, references, references in the lower-stage view where they differ)
        groups = (
            ("physics-he-seki-light", "physics-he-seki-light-rays", "Licht, Schatten und Strahlenmodell", (
                "dd7cdcea-0950-461b-96ac-ce49989fca47",
                "79cb1695-f985-443a-b93e-27b57ab474b7",
                "9a9e2085-5ab6-534f-b622-83774d51f36b",
                "1fede37b-6554-5dd3-93d9-08ed1fd09c91",
                "1ab5f599-0927-579d-94cc-feecdf3b5603",
            ), None),
            ("physics-he-seki-light", "physics-he-seki-light-reflection-refraction", "Reflexion und Brechung", (
                "cca06d84-28fe-4b80-9bcd-968dda026e0e",
                "6a4c6042-052b-502b-a39a-0ed8941247ac",
            ), None),
            ("physics-he-seki-light", "physics-he-seki-light-lenses-eye", "Linsen, Auge und Sicherheit", (
                "078ce4d2-3193-4cd0-ae59-4fb8ab16e9e5",
                "90e1e6cf-4092-41d6-81f7-5206f9d68f84",
                "71b51afd-c71b-506f-8128-d6de36b509d1",
            ), None),
            ("physics-he-seki-mechanics", "physics-he-seki-mechanics-bodies", "Eigenschaften von Körpern: Volumen, Masse, Dichte", (
                "e41356c1-968b-435a-af25-b663f080ae5a",
            ), None),
            ("physics-he-seki-mechanics", "physics-he-seki-mechanics-motion", "Bewegungen beschreiben", (
                "ae67bcf1-f3ee-50d6-9a12-25a159dff659",
                "d61ea362-f6c3-5eab-ac30-2d0e265ac0f6",
                "677a192d-8bbe-57fc-bb7a-1c1ed5fba32b",
            ), None),
            ("physics-he-seki-mechanics", "physics-he-seki-mechanics-forces", "Kräfte: Wirkung, Eigenschaften und Reibung", (
                "5ea765ac-c279-551a-8a94-a07da2381e5b",
                "9c328f68-41ed-55dd-9e02-34414a6246f2",
                "10bb8262-fb0f-40cf-94ef-408420ec7cf2",
                "581c0766-b84b-54cb-b8b6-375310329a41",
                "722857cf-f327-5740-8151-64eb92195ec8",
            ), (
                # The balance of forces on a line and its task lie in E.2 in the cross-stage views.
                "5ea765ac-c279-551a-8a94-a07da2381e5b",
                "9c328f68-41ed-55dd-9e02-34414a6246f2",
                "6ba20688-8cbf-5db1-bda8-346893798d2f",
                "10bb8262-fb0f-40cf-94ef-408420ec7cf2",
                "581c0766-b84b-54cb-b8b6-375310329a41",
                "722857cf-f327-5740-8151-64eb92195ec8",
                "d513289a-80a3-5e48-95d3-5791736cddba",
            )),
            ("physics-seki-voltage-circuits-safety-batch-011", "physics-he-seki-electricity-static", "Statische Elektrizität und Spannung", (
                "32111497-d5ca-453e-906d-d352f885b126",
            ), None),
            ("physics-seki-voltage-circuits-safety-batch-011", "physics-he-seki-electricity-circuits", "Spannung, Stromstärke und Widerstand in Schaltungen", (
                "53196a71-9dbd-4835-b2f9-ff21b8a8962c",
                "01bebdfc-5819-4610-a03e-ea5e794fc954",
                "8a84de16-2fde-58ec-827a-f803e2ce8564",
                "267170bd-f880-56a7-9719-ffb9751872c5",
                "8f833b36-4126-52db-b210-79fb0023c7d9",
                "ec5cac7b-ad31-590c-8ab0-5b3ef24d2bca",
                "0dd1e39c-8557-5a4e-b467-caae964fff67",
            ), None),
            ("physics-seki-voltage-circuits-safety-batch-011", "physics-he-seki-electricity-household", "Umgang mit elektrischen Stromkreisen: Versorgung, Geräte, Sicherheit", (
                "b92827a7-5d62-5fdb-a6f5-ac44461f4a7b",
                "50431e92-eec9-54d6-b437-ea7a51b6f474",
                "1911920e-b099-4310-82f2-b47f51a78b33",
            ), None),
        )
        # Every pair has a direct demand between the two children; no pair without one.
        demand = {
            "physics-he-seki-light": {("physics-he-seki-light-reflection-refraction", "physics-he-seki-light-rays"),
                                      ("physics-he-seki-light-lenses-eye", "physics-he-seki-light-rays")},
            "physics-he-seki-mechanics": {("physics-he-seki-mechanics-forces", "physics-he-seki-mechanics-motion")},
            "physics-seki-voltage-circuits-safety-batch-011": {
                ("physics-he-seki-electricity-circuits", "physics-he-seki-electricity-static"),
                ("physics-he-seki-electricity-household", "physics-he-seki-electricity-circuits")},
        }
        child_ids = {group[1] for group in groups}
        views = list(self.views.values()) + [view for _, view, _ in generator.duration_outputs(CIRCUITS.source)]
        seen = set()
        for view in views:
            identifiers = {node.get("id") for node in generator.walk(view["rootNodes"])}
            if "physics-he-seki-light" not in identifiers:
                self.assertFalse(child_ids & identifiers, view["viewId"])
                continue
            lower_stage = view["scope"]["stage"] == "SekI"
            with self.subTest(view=view["viewId"]):
                seen.add(view["viewId"])
                for identifier, (label, preparations) in sections.items():
                    section = find(view, identifier)
                    self.assertEqual(section["label"], label)
                    expected = [group for group in groups if group[0] == identifier]
                    children = [node for node in section["children"] if node["kind"] == "structure"]
                    self.assertEqual([node["id"] for node in children], [group[1] for group in expected])
                    first = section["children"].index(children[0])
                    loose = section["children"][:first]
                    self.assertEqual(section["children"][first:], children, "nothing loose after the children")
                    self.assertEqual(tuple(node["goalId"] for node in loose), preparations)
                    for node in loose:
                        self.assertEqual(node["projectionRole"], "prerequisiteOnly")
                        self.assertTrue(node.get("acquisitionPlacement"))
                    for (_, key, name, references, lower), child in zip(expected, children):
                        self.assertEqual(child["label"], name)
                        self.assertNotIn("labelEn", child)
                        wanted = lower if lower_stage and lower is not None else references
                        self.assertEqual(tuple(node["goalId"] for node in child["children"]), wanted, key)
                        for node in child["children"]:
                            self.assertEqual(node.get("projectionRole", "target"), "target", key)
                            self.assertFalse(node.get("acquisitionPlacement"), key)
                    pairs = {(pair["unit"], pair["after"]) for pair in section["childOrder"]["after"]}
                    self.assertEqual(pairs, demand[identifier])
                if not lower_stage:
                    e2 = find(view, generator.E2_TOPIC)
                    held = {node.get("goalId") for node in generator.walk(e2["children"])}
                    self.assertTrue({"6ba20688-8cbf-5db1-bda8-346893798d2f", "d513289a-80a3-5e48-95d3-5791736cddba"} <= held)
        self.assertEqual(seen, {"de-he-gym-physics-gk", "de-he-gym-physics-lk", "de-he-gym-physics-gk-g9",
                                "de-he-gym-physics-lk-g9", "de-he-gym-seki-physics-g9"})

    def test_seki_cut_restores_a_moved_reference(self):
        for name, current in self.views.items():
            if current["scope"]["stage"] != "CrossStage":
                continue
            with self.subTest(view=name):
                mutated = copy.deepcopy(current)
                section = find(mutated, "physics-he-seki-mechanics")
                child = find(mutated, "physics-he-seki-mechanics-forces")
                moved = child["children"].pop(0)
                section["children"].append(moved)
                section["childOrder"]["after"] = []
                repaired, _ = generator.generate_complete(mutated)
                self.assertEqual(repaired, current)

    DIODE_TASK_VIEWS = tuple(f"de-he-{name}.view.json" for name in (
        "gk", "lk", "gk-g8", "lk-g8", "gk-g9", "lk-g9", "sekii-gk", "sekii-lk"))
    # The one goal each diode task requires and examines: a preparation of the semiconductor section.
    DIODE_TASK_PREPARATIONS = {
        "a8d99168-62cc-5771-bb5d-9ba833d84193": "9f265f49-1342-5ba7-9c5d-54e97fdb2f19",
        "8670cff6-fe9c-5f7e-8cba-d170134965a6": "dc55adac-91a5-5cc3-ab47-be008480616f",
    }
    DIODE_FIELD_ORDER = {"after": [
        {"unit": "physics-final-diode-sekii", "after": "physics-semiconductor-sekii"},
        {"unit": "physics-b034-transistor", "after": "physics-final-diode-sekii"}]}

    @staticmethod
    def diode_field(view, diode):
        return next(node for node in generator.walk(view["rootNodes"]) if node["kind"] == "structure"
                    and any(child is diode for child in node["children"]))

    def test_diode_tasks_close_diodes_and_each_preparation_has_one_learning_place_before_them(self):
        # Package "Diodenaufgaben" (6 December 2026, corrected the same day): in the eight Hessian views with the upper
        # stage the two tasks are the last children of "Dioden". Each examines one preparation; that preparation has
        # one explicit place, in the semiconductor section, as its learning place, so the section keeps both also where
        # Grundkurs and Leistungskurs merge. The section stands directly before "Dioden" and holds no regular target.
        self.assertEqual(tuple(self.DIODE_TASK_PREPARATIONS), generator.DIODE_TASKS)
        self.assertEqual(tuple(self.DIODE_TASK_PREPARATIONS.values()), generator.DIODE_PREPARATIONS)
        for task, preparation in self.DIODE_TASK_PREPARATIONS.items():
            self.assertEqual(generator.GOALS[task].get("requires"), [preparation])
            self.assertTrue(generator.GOALS[task].get("examData"))
        for name in self.DIODE_TASK_VIEWS:
            with self.subTest(view=name):
                view = fixed_input(generator.DIRECTORY / name)
                diode = find(view, generator.DIODE_SECTION)
                semiconductor = find(view, generator.SEMICONDUCTOR_SECTION)
                self.assertEqual(diode["label"], "Dioden")
                self.assertEqual(diode["children"][-2:], [
                    {"kind": "goalEntry", "goalId": task, "projectionRole": "target"} for task in generator.DIODE_TASKS])
                self.assertEqual(semiconductor["label"], "Halbleiter und Dioden: notwendige Vorbereitung")
                self.assertEqual(semiconductor["children"], [
                    {"kind": "goalEntry", "goalId": preparation, "projectionRole": "prerequisiteOnly",
                     "acquisitionPlacement": True} for preparation in generator.DIODE_PREPARATIONS])
                self.assertEqual(generator.role_atoms({"rootNodes": [semiconductor]})["target"], set())
                references = Counter(node["goalId"] for node in generator.walk(view["rootNodes"])
                                     if node.get("goalId") in (*generator.DIODE_TASKS, *generator.DIODE_PREPARATIONS))
                self.assertEqual(references, Counter((*generator.DIODE_TASKS, *generator.DIODE_PREPARATIONS)))
                field = self.diode_field(view, diode)
                self.assertEqual(field["label"], "Festkörperphysik")
                sections = [child["id"] for child in field["children"] if child["kind"] == "structure"]
                self.assertEqual(sections.index(generator.DIODE_SECTION), sections.index(generator.SEMICONDUCTOR_SECTION) + 1)
                self.assertEqual(field["childOrder"], self.DIODE_FIELD_ORDER)
                self.assertEqual(generator.diode_places(view), (field, semiconductor, diode))

    def former_diode_form(self, view, tasks=None, preparations=None, order=True):
        """The form of 76021e4942 for the given tasks and preparations: tasks in the semiconductor section, each
        preparation in "Dioden" with its learning place and in the semiconductor section without it, the section after
        "Transistorschaltungen" and its former child order."""
        diode = find(view, generator.DIODE_SECTION)
        semiconductor = find(view, generator.SEMICONDUCTOR_SECTION)
        for task in generator.DIODE_TASKS if tasks is None else tasks:
            reference = next(node for node in diode["children"] if node.get("goalId") == task)
            diode["children"].remove(reference)
            semiconductor["children"].insert(1, reference)
        for preparation in reversed(generator.DIODE_PREPARATIONS if preparations is None else preparations):
            next(node for node in semiconductor["children"] if node.get("goalId") == preparation).pop("acquisitionPlacement")
            diode["children"].insert(0, {"kind": "goalEntry", "goalId": preparation, "projectionRole": "prerequisiteOnly",
                                         "acquisitionPlacement": True})
        if order:
            field = self.diode_field(view, diode)
            field["children"].remove(semiconductor)
            field["children"].append(semiconductor)
            field["childOrder"] = {"after": [{"unit": "physics-b034-transistor", "after": generator.DIODE_SECTION}]}
        return view

    def test_diode_step_restores_the_former_form_through_the_whole_generator(self):
        # The former form of the base, wholly or in parts, comes back as the current views: through `generate_complete`
        # for the four input files and through `complete_authoring` for the four derived duration views.
        variants = {"all": {}, "first task": {"tasks": generator.DIODE_TASKS[:1], "preparations": (), "order": False},
                    "second task": {"tasks": generator.DIODE_TASKS[1:], "preparations": (), "order": False},
                    "preparations": {"tasks": (), "preparations": generator.DIODE_PREPARATIONS, "order": False},
                    "one preparation and order": {"tasks": (), "preparations": generator.DIODE_PREPARATIONS[1:]}}
        for name in self.DIODE_TASK_VIEWS:
            current = fixed_input(generator.DIRECTORY / name)
            for variant, arguments in variants.items():
                with self.subTest(view=name, variant=variant):
                    mutated = self.former_diode_form(copy.deepcopy(current), **arguments)
                    self.assertNotEqual(mutated, current)
                    if name in generator.FILES:
                        repaired, _ = generator.generate_complete(mutated)
                    else:
                        repaired = generator.complete_authoring(mutated)
                    self.assertEqual(repaired, current)

    def test_diode_step_fails_closed_before_any_step_touches_the_input(self):
        task, other = generator.DIODE_TASKS
        doping, junction = generator.DIODE_PREPARATIONS
        def reference(section, goal=task):
            return next(node for node in section["children"] if node.get("goalId") == goal)
        def drop(view, identifier):
            for node in generator.walk(view["rootNodes"]):
                if node["kind"] == "structure":
                    node["children"] = [child for child in node["children"] if child.get("id") != identifier]
        def entry(goal, **fields):
            return {"kind": "goalEntry", "goalId": goal, "projectionRole": "prerequisiteOnly", **fields}
        cases = {
            "missing diode task structure \\['physics-semiconductor-sekii'\\]":
                lambda view, diode, semiconductor: drop(view, generator.SEMICONDUCTOR_SECTION),
            "missing diode task structure \\['physics-final-diode-sekii'\\]":
                lambda view, diode, semiconductor: drop(view, generator.DIODE_SECTION),
            "need the common parent Festkörperphysik":
                lambda view, diode, semiconductor: (drop(view, generator.SEMICONDUCTOR_SECTION),
                                                    find(view, "physics-q4")["children"].append(semiconductor)),
            "need the common parent Festkörperphysik ":
                lambda view, diode, semiconductor: (drop(view, generator.SEMICONDUCTOR_SECTION),
                                                    view["rootNodes"].append(semiconductor)),
            f"diode task {task} at a third place \\['physics-final-diode-sekii', 'physics-q4'\\]":
                lambda view, diode, semiconductor: find(view, "physics-q4")["children"].append(copy.deepcopy(reference(diode))),
            # A copy that an earlier step (E.2) would remove silently is refused before that step runs.
            f"diode task {task} at a third place \\['physics-e2-inertia', 'physics-final-diode-sekii'\\]":
                lambda view, diode, semiconductor: find(view, "physics-e2-inertia")["children"].append(copy.deepcopy(reference(diode))),
            f"diode task {task} at a third place \\['rootNodes'\\]":
                lambda view, diode, semiconductor: view["rootNodes"].append(diode["children"].pop(diode["children"].index(reference(diode)))),
            f"diode task {task} in both physics-semiconductor-sekii and physics-final-diode-sekii":
                lambda view, diode, semiconductor: semiconductor["children"].append(copy.deepcopy(reference(diode))),
            f"diode task {task} needs exactly one reference, found 2":
                lambda view, diode, semiconductor: diode["children"].append(copy.deepcopy(reference(diode))),
            f"diode task {other} needs exactly one reference, found 0":
                lambda view, diode, semiconductor: diode["children"].remove(reference(diode, other)),
            f"diode task {task} has no plain target reference":
                lambda view, diode, semiconductor: reference(diode).update(projectionRole="prerequisiteOnly"),
            f"diode preparation {doping} at unexpected places":
                lambda view, diode, semiconductor: find(view, "physics-q4")["children"].append(entry(doping)),
            f"diode preparation {junction} at unexpected places ":
                lambda view, diode, semiconductor: reference(semiconductor, junction).pop("acquisitionPlacement"),
            f"diode preparation {doping} at unexpected places  ":
                lambda view, diode, semiconductor: diode["children"].insert(0, entry(doping, acquisitionPlacement=True)),
            f"diode preparation {junction} at unexpected places   ":
                lambda view, diode, semiconductor: semiconductor["children"].remove(reference(semiconductor, junction)),
        }
        for name in ("de-he-gk.view.json", "de-he-sekii-gk.view.json", "de-he-lk-g9.view.json"):
            original = fixed_input(generator.DIRECTORY / name)
            for message, change in cases.items():
                if "physics-e2-inertia" in message and not any(node.get("id") == "physics-e2-inertia"
                                                               for node in generator.walk(original["rootNodes"])):
                    continue
                with self.subTest(view=name, message=message.strip()):
                    view = copy.deepcopy(original)
                    change(view, find(view, generator.DIODE_SECTION), find(view, generator.SEMICONDUCTOR_SECTION))
                    with self.assertRaisesRegex(ValueError, message.strip()):
                        if name in generator.FILES:
                            generator.generate_complete(view)
                        else:
                            generator.complete_authoring(view)
        # Lower-stage views hold neither section nor task and pass unchanged.
        seki = fixed_input(generator.DIRECTORY / "de-he-seki-g9.view.json")
        self.assertIsNone(generator.diode_places(seki))
        self.assertEqual(generator.author_diode_task_places(copy.deepcopy(seki)), seki)

    def test_all_he_thematic_parents_are_partial_and_srt_has_no_invented_q4_predecessor(self):
        views = list(self.views.values()) + [view for _, view, _ in generator.duration_outputs(CIRCUITS.source)]
        # Q1 editorial progression approved on 4 December: these two
        # specific sibling pairs are pedagogical order, not prerequisites.
        q1_policy = {
            generator.H1_ELECTRIC_FIELD: ("electrical-source-0895074d-c4af-56ea-88dd-ae0fdae443ed", "physics-q1-coulomb-field"),
            "he-physics-topic-13e882bd-2fc6-59c6-a2a8-32eb1fbf1751": ("physics-q1-magnets-dipoles", "physics-q1-magnetic-particles"),
        }
        # The three additional didactic progression pairs are Q3-specific.
        optics_order = {("physics-q3-light-interference", "physics-q3-electromagnetic-light"),
                        ("physics-q3-optical-applications", "physics-q3-light-interference")}
        atom_order = {("physics-q3-spectra-x-rays", "physics-q3-bohr-energy-levels")}
        q3_policy = {
            "b034-preserved-rootNodes-0-children-12-children-0": optics_order,
            "b034-preserved-rootNodes-0-children-11-children-3-children-0": optics_order,
            "he-physics-topic-dd5a8efd-5d11-5388-aa2a-5147dec4348f": atom_order,
        }
        seen_q3_views = {"optics": set(), "atom": set()}
        q4_sequences = {
            "he-physics-topic-ab636b78-6031-5a5b-afa2-9ffefbdd5dda": ("physics-q4-double-slit", "physics-q4-potential-well", "physics-q4-uncertainty", "physics-q4-quantum-worldview"),
            "he-physics-topic-157c404a-e14b-598a-9389-6924f8f9262e": ("physics-q4-relativity-postulates", "physics-q4-lorentz-energy"),
            "b034-preserved-rootNodes-0-children-13-children-3": ("physics-q4-radioactive-decay", "physics-b034-nuclear"),
            "b034-preserved-rootNodes-0-children-11-children-4-children-3": ("physics-q4-radioactive-decay", "physics-b034-nuclear-sekii"),
            "b034-preserved-rootNodes-0-children-13-children-7": ("physics-q4-solar-system", "physics-q4-cosmology", "physics-b034-stars", "physics-q4-sky-observation", "physics-q4-stellar-spectra", "physics-q4-stars-and-gravity", "physics-q4-galaxies-and-exoplanets"),
            "b034-preserved-rootNodes-0-children-11-children-4-children-7": ("physics-q4-solar-system", "physics-q4-cosmology", "physics-b034-stars", "physics-q4-sky-observation", "physics-q4-stellar-spectra", "physics-q4-stars-and-gravity", "physics-q4-galaxies-and-exoplanets"),
        }
        seen_q4_views = {key: set() for key in q4_sequences}
        # Package PE (5 December 2026): the reviewed chains of the E.5 to E.7 children, in list order.
        e_sequences = {
            "he-physics-topic-0ade0d10-8b32-5a95-a1a9-8ac64e2a8089": ("physics-e5-gravitation-planets", "physics-e5-worldviews", "physics-e5-potential-energy-kepler"),
            "he-physics-topic-df11eb33-4900-52bf-93b3-eb82ff0f9a28": ("physics-e6-internal-energy-laws", "physics-e6-ideal-gas", "physics-e6-entropy-state", "physics-e6-entropy-balance", "physics-e6-entropy-microstates", "physics-e6-efficiency"),
            "he-physics-topic-9743baad-9371-52b6-98ee-72bc6dc68701": ("physics-e7-torque-angular-momentum", "physics-e7-precession-applications"),
        }
        seen_e_views = {key: set() for key in e_sequences}

        expected_q1_views = {view["viewId"] for view in views if view["scope"]["stage"] in ("CrossStage", "SekII")}
        self.assertEqual(len(expected_q1_views), 8)
        seen_q1_views = {parent: set() for parent in q1_policy}
        for view in views:
            for parent in generator.walk(view["rootNodes"]):
                if parent["kind"] != "structure":
                    continue
                groups = [node for node in parent["children"] if node["kind"] == "structure"]
                if len(groups) < 2:
                    continue
                with self.subTest(view=view["viewId"], parent=parent["id"]):
                    self.assertIn("childOrder", parent)
                    raw_selected = generator.role_atoms(view)["target"]
                    seeds = generator.course_seeds(raw_selected, generator.GOALS, view["scope"])
                    learning = seeds | {p for seed in seeds for p in generator.prerequisites(seed)}
                    selected = raw_selected & learning
                    ownership = {atom: node["id"] for node in groups
                                 for atom in generator.learning_atoms(node, selected, learning)}
                    pairs = {(pair["unit"], pair["after"]) for pair in parent["childOrder"]["after"]}
                    actual = {(unit, ownership[required]) for atom, unit in ownership.items()
                              for required in generator.GOALS[atom].get("requires", []) if required in ownership and ownership[required] != unit}
                    temporal = parent["id"] in ("physics-root", "physics-seki") or parent["id"].startswith("physics-sekii-")
                    if not temporal:
                        # Declared unit progressions cover the direct atomic
                        # cuts; paths through a loose parent atom remain
                        # independently demand-ordered rather than inventing
                        # an extra whole-unit predecessor.
                        allowed = actual | set(generator.E_PHASE_PLANNING_POLICY if parent["id"] == "physics-e-phase" else [])
                        if parent["id"] in q1_policy:
                            reviewed_pair = q1_policy[parent["id"]]
                            self.assertIn(reviewed_pair, pairs)
                            seen_q1_views[parent["id"]].add(view["viewId"])
                            allowed.add(reviewed_pair)
                        if parent["id"] in q3_policy:
                            reviewed = q3_policy[parent["id"]]
                            for unit, previous in reviewed:
                                self.assertIn(previous, self.order_ancestors(unit, pairs))
                            seen_q3_views["atom" if reviewed is atom_order else "optics"].add(view["viewId"])
                            allowed.update(reviewed)
                        if parent["id"] in q4_sequences:
                            sequence = q4_sequences[parent["id"]]
                            reviewed = set(zip(sequence[1:], sequence[:-1]))
                            for unit, previous in reviewed:
                                self.assertIn(previous, self.order_ancestors(unit, pairs))
                            allowed.update(reviewed)
                            seen_q4_views[parent["id"]].add(view["viewId"])
                        if parent["id"] in e_sequences:
                            sequence = e_sequences[parent["id"]]
                            reviewed = set(zip(sequence[1:], sequence[:-1]))
                            for unit, previous in reviewed:
                                self.assertIn(previous, self.order_ancestors(unit, pairs))
                            allowed.update(reviewed)
                            seen_e_views[parent["id"]].add(view["viewId"])
                        for unit, previous in actual:
                            self.assertIn(previous, self.order_ancestors(unit, pairs))
                        for unit, previous in pairs:
                            self.assertIn(previous, self.order_ancestors(unit, allowed))
            phases = [node for node in generator.walk(view["rootNodes"]) if node.get("id") == "physics-q4"]
            if phases:
                q4 = phases[0]
                srt = next(node for node in q4["children"] if node.get("label") == "Spezielle Relativitätstheorie")
                self.assertFalse(any(pair["unit"] == srt["id"] for pair in q4["childOrder"]["after"]))
                srt_atoms = generator.role_atoms({"rootNodes": [srt]})["target"]
                other_q4 = generator.role_atoms({"rootNodes": [q4]})["target"] - srt_atoms
                self.assertFalse({required for atom in srt_atoms for required in generator.prerequisites(atom)} & other_q4)
        for covered in seen_q1_views.values():
            self.assertEqual(covered, expected_q1_views)
        self.assertEqual(seen_q3_views, {"optics": expected_q1_views, "atom": expected_q1_views})
        self.assertEqual(seen_q4_views["he-physics-topic-ab636b78-6031-5a5b-afa2-9ffefbdd5dda"], expected_q1_views)
        self.assertEqual(seen_q4_views["he-physics-topic-157c404a-e14b-598a-9389-6924f8f9262e"], expected_q1_views)
        self.assertEqual(seen_e_views, {key: expected_q1_views for key in e_sequences})
        for suffix in ("3", "7"):
            cross = seen_q4_views["b034-preserved-rootNodes-0-children-11-children-4-children-" + suffix]
            upper = seen_q4_views["b034-preserved-rootNodes-0-children-13-children-" + suffix]
            self.assertFalse(cross & upper)
            self.assertEqual(cross | upper, expected_q1_views)



class HessenPhysicsDurationViews(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        stack = ExitStack()
        cls.addClassCleanup(stack.close)
        stack.enter_context(CIRCUITS.source_graph(generator.GOALS, generator.prerequisites))
        cls.originals = {profile: fixed_input(generator.DIRECTORY / f"de-he-{profile}.view.json")
                         for profile in ("gk", "lk")}
        cls.outputs = {path.name: (view, report) for path, view, report in generator.duration_outputs(CIRCUITS.source)}

    def test_exact_scope_roles_seeds_basis_and_common_upper_secondary(self):
        for profile, original in self.originals.items():
            for duration in ("g8", "g9"):
                view, _ = self.outputs[f"de-he-{profile}-{duration}.view.json"]
                with self.subTest(profile=profile, duration=duration):
                    self.assertEqual(generator.role_atoms(view), generator.role_atoms(original))
                    self.assertEqual(atomic_basis(view), atomic_basis(original))
                    self.assertEqual(find(view, "physics-sekii-" + profile), find(original, "physics-sekii-" + profile))
                    self.assertEqual(view["viewId"], f"de-he-gym-physics-{profile}-{duration}")
                    self.assertEqual(view["scope"], {**original["scope"], "durationModel": duration.upper()})
            g9, _ = self.outputs[f"de-he-{profile}-g9.view.json"]
            self.assertEqual(g9["rootNodes"], original["rootNodes"])

    def test_seki_scope_is_the_same_reviewed_excerpt_for_both_profiles(self):
        for duration in ("g8", "g9"):
            view, _ = self.outputs[f"de-he-seki-{duration}.view.json"]
            self.assertEqual(view["scope"]["stage"], "SekI")
            self.assertNotIn("courseProfile", view["scope"])
            self.assertFalse(any(node.get("id", "").startswith("physics-sekii-") for node in generator.walk(view["rootNodes"])))
            self.assertTrue(set(generator.HESSEN_E1_ASSESSMENTS).isdisjoint(atomic_basis(view)[1]))
            for profile in ("gk", "lk"):
                crossstage, _ = self.outputs[f"de-he-{profile}-{duration}.view.json"]
                self.assertEqual(generator.role_atoms({"rootNodes": [find(view,"physics-seki")]})["target"] - {"6ba20688-8cbf-5db1-bda8-346893798d2f","d513289a-80a3-5e48-95d3-5791736cddba"},
                                 generator.role_atoms({"rootNodes": [find(crossstage,"physics-seki")]})["target"])
                self.assertEqual(generator.role_atoms(view)["target"], generator.role_atoms({"rootNodes": [find(crossstage, "physics-seki")]})["target"] | {"6ba20688-8cbf-5db1-bda8-346893798d2f","d513289a-80a3-5e48-95d3-5791736cddba"})

    def test_g8_source_years_topic_status_and_distinct_content_splits(self):
        view, _ = self.outputs["de-he-gk-g8.view.json"]
        self.assertEqual([node["id"] for node in find(view, "physics-seki")["children"]],
                         [f"physics-he-seki-j{year}-g8" for year in (6, 7, 8, 9)])
        places = year_ownership(view)
        expected = {
            "dd7cdcea-0950-461b-96ac-ce49989fca47": 6,  # basic light
            "51de4fd9-6827-5b3d-b2ca-5e27ba961a7f": 6,  # thermometer
            "f778a659-1467-4aa7-97b2-bed78c530634": 6,  # permanent magnets
            "078ce4d2-3193-4cd0-ae59-4fb8ab16e9e5": 7,  # lenses, not basic optics6
            "9ac4973a-21d5-48a5-90b4-eb90e10391ae": 7,  # particle model
            "f1a078ae-6262-4444-a4bc-a5ab275621cf": 7,  # current measurement
            "5308de76-79f0-44f4-8cb7-fc9de4772217": 8,  # pressure is mandatory
            "c1006f55-0406-48cc-92d4-0d8345897cf4": 8,  # optional acoustics
            "a4681378-ade4-4f20-bf77-fb020469510f": 8,  # optional colours
            "2a6703e0-2a6f-4ebf-a5c6-7aa05a4b86eb": 9,  # atom/nuclear topic
            "0dd1e39c-8557-5a4e-b467-caae964fff67": 9,  # supply application
        }
        for atom, year in expected.items():
            self.assertEqual(places[atom], year, atom)
        self.assertNotIn("fakultativ", find(view, "physics-he-g8-topic-8g-3")["label"])
        for code in ("8g-4a", "8g-4b"):
            self.assertIn("fakultativ", find(view, "physics-he-g8-topic-" + code)["label"])
        source = json.loads(generator.G8_SOURCE.read_text())
        self.assertNotIn("passages", source, "Do not distribute full official-PDF text as verification evidence")
        optional = {topic["topicCode"]: topic["officialOptionalPlacementReferences"]
                    for topic in source["placementTopics"] if "officialOptionalPlacementReferences" in topic}
        self.assertEqual(optional, {
            "7G.1": ["6367d45e-919e-4c19-bcd9-7770a2d51139"],
            "8G.1": ["e41356c1-968b-435a-af25-b663f080ae5a", "581c0766-b84b-54cb-b8b6-375310329a41"]})

    def test_seki_excerpt_does_not_free_upper_course_support(self):
        upper_support = {
            "09029573-864f-40ca-bf8a-cee7bf6dcb73", "09f2cdbd-64e0-55d2-ada7-1190f4fd50df",
            "1b833656-cd16-5b21-973a-9810960dcfd2", "206fe51d-cc78-5422-b139-32cc97eb1c37",
            "330808f6-789a-583d-86df-e271a7683d8b", "38e0ff49-f132-44c8-b17a-73dada5344db",
            "481ffd56-d585-56fe-b525-ed423e30eed3", "73b309ed-1aab-5778-8494-d9b65f5a352b",
            "a0aaedcb-41f8-4891-af77-a69a76b8c10d", "ad984bb6-e225-432a-952d-d83cda40b7f8",
            "c968d263-8be4-5cf9-b320-e95398fe648f", "e3bce51c-cfeb-4706-b95e-a22b76e7dd73",
            "e4b38061-1f28-43ad-8371-a3e7c0e81856",
        }
        for duration in ("g8", "g9"):
            view, report = self.outputs[f"de-he-seki-{duration}.view.json"]
            crossstage, _ = self.outputs[f"de-he-gk-{duration}.view.json"]
            self.assertEqual({item["goalId"] for item in report["stageResolvedSupportPruning"]}, upper_support)
            self.assertFalse(upper_support & generator.role_atoms(view)["prerequisiteOnly"])
            self.assertFalse(upper_support & atomic_basis(view)[1])
            self.assertTrue({"13b338eb-f761-5817-9058-11043b9cb253", "f74c691b-0b76-54e0-8fd6-a22211994e0a"}
                            <= generator.role_atoms(view)["prerequisiteOnly"])
            old_seeds,old_learning=atomic_basis({"rootNodes": [find(crossstage,"physics-seki")]})
            own_lower={"6ba20688-8cbf-5db1-bda8-346893798d2f","d513289a-80a3-5e48-95d3-5791736cddba"}
            self.assertEqual(atomic_basis(view),(old_seeds|own_lower,old_learning|own_lower|{p for g in own_lower for p in generator.prerequisites(g)}))
            def outer_foreign_refs(nodes):
                found = []
                for node in nodes:
                    if node.get("id") == "physics-seki" or node.get("id", "").startswith("physics-sekii-"):
                        continue
                    if node["kind"] == "structure":
                        found.extend(outer_foreign_refs(node["children"]))
                    elif generator.GOAL_OWNERS[node["goalId"]] != view["landscapeId"]:
                        found.append(node)
                return found
            self.assertEqual(outer_foreign_refs(view["rootNodes"]), outer_foreign_refs(crossstage["rootNodes"]))

    def test_true_early_demands_and_latest_exercise_placement_are_preserved(self):
        for profile in ("gk", "lk"):
            view, report = self.outputs[f"de-he-{profile}-g8.view.json"]
            ownership = year_ownership(view)
            self.assertEqual({shift["goalId"] for shift in report["earlierDemandPlacements"]}, {
                "5ea765ac-c279-551a-8a94-a07da2381e5b", "ae67bcf1-f3ee-50d6-9a12-25a159dff659",
                "722857cf-f327-5740-8151-64eb92195ec8", "eeba6bf8-a2b9-4d7d-a1d6-67286c923cef",
                "b92827a7-5d62-5fdb-a6f5-ac44461f4a7b"})
            for shift in report["earlierDemandPlacements"]:
                self.assertIn(shift["goalId"], generator.prerequisites(shift["neededBy"]))
                self.assertLess(ownership[shift["goalId"]], shift["sourcePlacement"]["year"])
            for atom, year in ownership.items():
                for required in generator.prerequisites(atom) & ownership.keys():
                    self.assertLessEqual(ownership[required], year, (atom, required))
                if generator.GOALS[atom]["title"].startswith("Prüfungsaufgabe:"):
                    latest = max((ownership[required] for required in generator.prerequisites(atom) & ownership.keys()), default=6)
                    self.assertEqual(year, latest, atom)

    def test_replay_does_not_write_four_retained_inputs(self):
        before = {name: (generator.DIRECTORY / name).read_bytes() for name in generator.FILES}
        subprocess.run(["python", str(Path(generator.__file__)), "--write", "--duration-views"], check=True)
        subprocess.run(["python", str(Path(generator.__file__)), "--check", "--duration-views"], check=True)
        self.assertEqual(before, {name: (generator.DIRECTORY / name).read_bytes() for name in generator.FILES})

    def test_missing_anchor_unknown_scope_and_changed_source_fail_closed(self):
        original = self.originals["gk"]
        unknown = copy.deepcopy(original)
        unknown["scope"]["jurisdiction"] = "DE-BY"
        with self.assertRaisesRegex(ValueError, "HE CrossStage"):
            generator.generate_g8(unknown)
        missing = copy.deepcopy(original)
        find(missing, "physics-he-seki-methods")["children"] = []
        with self.assertRaisesRegex(ValueError, "missing G8 authoring reference"):
            generator.generate_g8(missing)
        source = json.loads(generator.G8_SOURCE.read_text())
        source["sourceDocument"]["sha256"] = "0" * 64
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "source.json"
            path.write_text(json.dumps(source))
            with patch.object(generator, "G8_SOURCE", path), self.assertRaisesRegex(ValueError, "placement extraction digest mismatch"):
                generator.generate_g8(original)

    def test_optional_pdf_cache_needs_no_network_and_supplied_bytes_are_checked(self):
        with tempfile.TemporaryDirectory() as directory:
            pdf = Path(directory) / "absent-working-copy.pdf"
            self.assertFalse(generator.check_g8_working_copy(pdf, "0" * 64))
            pdf.write_bytes(b"a supplied, altered PDF working copy")
            with self.assertRaisesRegex(ValueError, "source digest mismatch"):
                generator.check_g8_working_copy(pdf, "0" * 64)
        expected, _ = generator.generate_g8(self.originals["gk"])
        # Use the real no-cache branch while all retained source bytes stay intact.
        check = generator.check_g8_working_copy
        with tempfile.TemporaryDirectory() as directory:
            absent = Path(directory) / "not-cached.pdf"
            with patch.object(generator, "check_g8_working_copy", lambda _path, digest: check(absent, digest)):
                actual, _ = generator.generate_g8(self.originals["gk"])
        self.assertEqual(actual, expected)

    def test_upper_only_stage_identity_and_late_risk_placement_repair(self):
        for profile in ("gk", "lk"):
            current = fixed_input(generator.DIRECTORY / f"de-he-sekii-{profile}.view.json")
            root = find(current, "physics-root")
            stage = find(current, "physics-sekii-" + profile)
            self.assertIn(stage, root["children"])
            self.assertTrue(all(node.get("projectionRole") == "prerequisiteOnly"
                                for child in root["children"] if child is not stage
                                for node in generator.walk([child]) if node["kind"] != "structure"))
            self.assertEqual(root["label"], "Physik")
            self.assertEqual(stage["label"], "Sekundarstufe II (" + profile.upper() + ")")
            risk = "bb5c5eab-2fc1-5336-b8cf-14d147695487"
            field = find(current, "b034-preserved-rootNodes-0-children-13-children-3")
            decay = find(current, "physics-q4-radioactive-decay")
            self.assertIn(decay, field["children"])
            self.assertTrue(any(node.get("goalId") == risk for node in generator.walk(decay["children"])))
            self.assertFalse(any(node.get("goalId") == risk for node in generator.walk(find(current, "physics-b034-nuclear")["children"])))
            legacy = copy.deepcopy(current)
            root = find(legacy, "physics-root")
            stage = find(legacy, "physics-sekii-" + profile)
            global_support = [node for node in root["children"] if node is not stage]
            legacy["rootNodes"] = [root, *global_support]
            root["label"], root["labelEn"], root["children"] = stage["label"], stage["labelEn"], stage["children"]
            decay = find(legacy, "physics-q4-radioactive-decay")
            reference = next(node for node in decay["children"] if node.get("goalId") == risk)
            decay["children"].remove(reference)
            find(legacy, "physics-b034-nuclear")["children"].append(reference)
            repaired, _ = generator.generate_complete(legacy)
            self.assertEqual(generator.role_atoms(repaired), generator.role_atoms(legacy))
            self.assertEqual(atomic_basis(repaired), atomic_basis(legacy))
            self.assertEqual(repaired, current)


if __name__ == "__main__":
    unittest.main()
