#!/usr/bin/env python3
"""Exercise runtime origins in the package independent of the authoring ledger."""
import copy
import json
from pathlib import Path
import unittest

import compile_curriculum_release_model as compiler
import validate_curriculum_release_model as validator


class PackageCardOrigins(unittest.TestCase):
    def test_existing_mirrors_and_cards_without_origins_stay_unchanged(self):
        for card in (
            {"tags": ["GK", "goal:g2", "goal:g1"], "originGoalIds": ["g1", "g2"]},
            {"tags": ["GK"]}, {},
        ):
            original = {"schemaVersion": 2, "cards": [card]}
            expected = {"cards": [{k: v for k, v in card.items() if k != "originGoalIds"}]}
            for module in (compiler, validator):
                self.assertEqual(module.project_source_deck(original), expected)
        legacy = {"cards": [{"tags": ["goal:g"]}]}
        for module in (compiler, validator):
            self.assertEqual(module.project_source_deck(legacy), legacy)

    def test_missing_mirrors_keep_selection_tags_and_origin_order(self):
        for fields, tags in (
            ({}, ["skillpilot:origin-mirror-only"]),
            ({"tags": []}, ["skillpilot:origin-mirror"]),
            ({"tags": ["GK"]}, ["GK", "skillpilot:origin-mirror"]),
        ):
            original = {"schemaVersion": 2, "cards": [dict(fields, originGoalIds=["g2", "g1"])]}
            frozen = copy.deepcopy(original)
            for module in (compiler, validator):
                self.assertEqual(module.project_source_deck(original), {
                    "cards": [{"tags": tags + ["goal:g2", "goal:g1"]}],
                })
                self.assertEqual(original, frozen)

    def test_conflicts_and_reserved_tags_are_rejected(self):
        for card in (
            {"originGoalIds": ["g"], "tags": ["goal:b"]}, {"tags": ["goal:g"]},
            {"originGoalIds": []}, {"originGoalIds": None}, {"originGoalIds": ["g", "g"]},
            {"originGoalIds": [" "]}, {"originGoalIds": ["g"], "tags": ["skillpilot:origin-mirror"]},
            {"tags": ["skillpilot:origin-mirror-only"]},
        ):
            for module, error in ((compiler, compiler.CompilationError), (validator, validator.ValidationError)):
                with self.subTest(card=card, reader=module.__name__), self.assertRaises(error):
                    module.project_source_deck({"schemaVersion": 2, "cards": [card]})

    def test_each_translation_keeps_the_ordered_ids_and_reviewed_origins(self):
        reviews = {("deck", "a"): {"originGoalIds": ["x", "y"]}, ("deck", "b"): {"originGoalIds": ["z"]}}
        primary = dict.fromkeys(reviews, {})
        a = {"id": "a", "tags": ["goal:y", "goal:x"]}
        b = {"id": "b", "tags": ["goal:z"]}
        extra = {"id": "c"}
        for module, error in ((compiler, compiler.CompilationError), (validator, validator.ValidationError)):
            for locale in ("en-GB", "fr-FR"):
                def check(cards, ledger=reviews):
                    module.check_runtime_card_origins(
                        [("deck.json", {"deckId": "deck", "language": locale, "cards": cards})], primary, ledger)

                check([a, b])
                for changed in ([a], [a, b, extra], [a, extra], [a, a], [b, a], [b],
                                [dict(a, tags=["goal:x"]), b], [a, {"id": "b"}]):
                    with self.subTest(cards=changed, locale=locale), self.assertRaises(error):
                        check(changed)
                with self.assertRaises(error):
                    check([a, {"id": "b"}], {("deck", "a"): reviews[("deck", "a")]})

    def test_each_math_and_physics_card_keeps_exactly_its_understanding_goals(self):
        directory = Path(__file__).resolve().parents[1] / "curricula/DE/Gymnasium/memory-decks"
        for subject in ("math", "physics"):
            for locale in ("de", "en"):
                sources = sorted(directory.glob(f"de_gymnasium_{subject}_*.{locale}.json"))
                self.assertTrue(sources)
                for path in sources:
                    source = json.loads(path.read_bytes())
                    compiled = compiler.project_source_deck(source)
                    self.assertEqual(compiled, validator.project_source_deck(source))
                    for raw, card in zip(source["cards"], compiled["cards"], strict=True):
                        self.assertEqual(raw["id"], card["id"])
                        self.assertNotIn("originGoalIds", card)
                        origins = [t[5:] for t in card.get("tags", []) if t.startswith("goal:")]
                        self.assertCountEqual(origins, raw.get("originGoalIds", []), card["id"])


if __name__ == "__main__":
    unittest.main()
