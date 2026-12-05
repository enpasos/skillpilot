#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Regression checks for the explicit, source-bound HE duration projections."""
import copy
from collections import Counter
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

import generate_hessen_physics_stage_views as generator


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


class HessenPhysicsEPhasePlacement(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.views = {name: json.loads((generator.DIRECTORY / name).read_text())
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
            view = json.loads(path.read_text())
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
        outputs.update({path.name: view for path, view, _ in generator.duration_outputs()})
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
        outputs.update({path.name: view for path, view, _ in generator.duration_outputs()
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
        outputs.update({path.name: view for path, view, _ in generator.duration_outputs()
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
        outputs.update({path.name: view for path, view, _ in generator.duration_outputs()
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
        missing_topic = copy.deepcopy(original)
        phase = find(missing_topic, "physics-e-phase")
        phase["children"] = [node for node in phase["children"] if node.get("id") != "physics-e1-motion"]
        with self.assertRaisesRegex(ValueError, "expected one E-phase authoring topic physics-e1-motion"):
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

    def test_explicit_ephase_policy_and_separate_complete_requirement_candidates(self):
        expected_topics = [("physics-e2-newton-and-conservation", "physics-e1-motion"),
            ("he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49", "physics-e2-newton-and-conservation")]
        optional = list(generator.E_PHASE_TOPICS)[3:]
        e3 = "he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49"
        expected_topics.extend((identifier, "physics-e2-newton-and-conservation" if index == 2 else e3)
                               for index, identifier in enumerate(optional))
        outputs = list(self.views.values()) + [view for _, view, _ in generator.duration_outputs()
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
        views = list(self.views.values()) + [view for _, view, _ in generator.duration_outputs()]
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

    def test_all_he_thematic_parents_are_partial_and_srt_has_no_invented_q4_predecessor(self):
        views = list(self.views.values()) + [view for _, view, _ in generator.duration_outputs()]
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


class HessenPhysicsDurationViews(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.originals = {profile: json.loads((generator.DIRECTORY / f"de-he-{profile}.view.json").read_text())
                         for profile in ("gk", "lk")}
        cls.outputs = {path.name: (view, report) for path, view, report in generator.duration_outputs()}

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
            current = json.loads((generator.DIRECTORY / f"de-he-sekii-{profile}.view.json").read_text())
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
            self.assertTrue(any(node.get("goalId") == risk for node in field["children"]))
            self.assertFalse(any(node.get("goalId") == risk for node in generator.walk(find(current, "physics-b034-nuclear")["children"])))
            legacy = copy.deepcopy(current)
            root = find(legacy, "physics-root")
            stage = find(legacy, "physics-sekii-" + profile)
            global_support = [node for node in root["children"] if node is not stage]
            legacy["rootNodes"] = [root, *global_support]
            root["label"], root["labelEn"], root["children"] = stage["label"], stage["labelEn"], stage["children"]
            field = find(legacy, "b034-preserved-rootNodes-0-children-13-children-3")
            reference = next(node for node in field["children"] if node.get("goalId") == risk)
            field["children"].remove(reference)
            find(legacy, "physics-b034-nuclear")["children"].append(reference)
            repaired, _ = generator.generate_complete(legacy)
            self.assertEqual(generator.role_atoms(repaired), generator.role_atoms(legacy))
            self.assertEqual(atomic_basis(repaired), atomic_basis(legacy))
            self.assertEqual(repaired, current)


if __name__ == "__main__":
    unittest.main()
