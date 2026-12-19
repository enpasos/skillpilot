"""Tests of the formula check for courses built with units. SPDX-License-Identifier: Apache-2.0"""

import json
from pathlib import Path
import sys
import tempfile
import unittest

sys.path.insert(0, str(Path(__file__).resolve().parent))
from check_course_formulas import check, check_bounds, check_comics, comic_text_findings, formula_findings  # noqa: E402
from comic_sets import ComicSet  # noqa: E402


class FormulaFindings(unittest.TestCase):
    def test_tex_formulas_pass(self):
        for text in (
            "The weights $1$ and $2$ give $1(1, 1)^{\\mathsf T} + 2(1, 2)^{\\mathsf T} = (3, 5)^{\\mathsf T}$.",
            "Use the system\n\n$$\n\\begin{aligned} x + y &= 3 \\\\ x + 2y &= 5 \\end{aligned}\n$$\n\nName the objects.",
            "U1 · Linear systems by geometry and elimination",
            "At 10:42 and 23:12 in Lecture 1, read the components. Sections 10:42.360–11:35.530.",
            "Run `total = total + 1` and then\n\n```python\nx = 3\n```",
            "Run `echo $HOME` in a shell.",
            "It costs \\$5 and \\$10 today.",
            "See [the lecture](https://www.youtube.com/watch?v=abc&t=147s) and https://example.org/?n=1.",
            "The pass mark is 13 of 16 (81.25%).",
            "![The lines x + y = 3 and x + 2y = 5 meet](figures/rows.svg)",
        ):
            self.assertEqual(formula_findings(text), [], text)

    def test_plain_text_formulas_are_reported(self):
        self.assertEqual(formula_findings("the columns are (1, 1)ᵀ and (1, 2)ᵀ"), ["ᵀ", "number tuple outside a formula"])
        self.assertEqual(formula_findings("coordinates b₁ and b₂"), ["₁", "₂"])
        self.assertEqual(formula_findings("have components (−2, 3)"), ["−", "number tuple outside a formula"])
        self.assertEqual(formula_findings("x + y = 3 define a line"), ["= outside a formula"])
        self.assertEqual(formula_findings("clear it with Rᵢ ← Rᵢ − mRⱼ"), sorted(["ᵢ", "ⱼ", "←", "−"]))
        self.assertEqual(formula_findings("```text\n⎡x⎤\n⎣z⎦\n```"), ["⎡", "⎣", "⎤", "⎦"])
        self.assertEqual(formula_findings("costs $5 today"), ["unpaired $"])
        self.assertEqual(formula_findings("Compare $5 and $10."), ["formula delimiter beside a space"])
        self.assertEqual(formula_findings("Expand x^2 + 1."), ["^ outside a formula"])
        self.assertEqual(formula_findings("The point (2, 3) lies on it."), ["number tuple outside a formula"])
        self.assertEqual(formula_findings("The point (−2, 3.5) lies on it."), ["−", "number tuple outside a formula"])


class CourseScope(unittest.TestCase):
    def write(self, root, name, document):
        path = root / "curricula" / "Course" / name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(json.dumps(document, ensure_ascii=False), encoding="utf-8")

    def course(self, description, coverage="complete"):
        return {"landscapeId": "course", "learningUnitCoverage": coverage, "goals": [
            {"id": "g", "title": "Goal", "description": description,
             "resourceLinks": [{"url": "https://example.org/watch?v=abc&t=1", "altText": "the lines x + y = 3 meet"}],
             "extendedData": {"vocabularySource": "/data/deck.json"}}]}

    def test_course_with_complete_coverage_and_its_deck_are_checked(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            self.write(root, "course.json", self.course("Solve $x + y = 3$."))
            self.write(root, "deck.json", {"cards": [{"front": "What is $Av$?", "back": "A vector."}]})
            self.assertEqual(check(root), (1, []))
            self.write(root, "deck.json", {"cards": [{"front": "What is m in Rᵢ?", "back": "A number."}]})
            courses, problems = check(root)
            self.assertEqual((courses, len(problems)), (1, 1))
            self.assertIn("deck.json/cards/0/front: ᵢ", problems[0])
            self.write(root, "course.json", self.course("Solve x + y = 3."))
            self.assertEqual(len(check(root)[1]), 2)

    def test_formula_error_in_english_deck_is_visible(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            course = self.course("Solve $x + y = 3$.")
            course["goals"][0]["extendedData"]["vocabularySourceEn"] = "/data/deck.en.json"
            self.write(root, "course.json", course)
            self.write(root, "deck.json", {"cards": []})
            self.write(root, "deck.en.json", {"cards": [{"front": "What is m in Rᵢ?"}]})
            self.assertEqual(len(check(root)[1]), 1)
            self.assertIn("deck.en.json/cards/0/front", check(root)[1][0])

    def test_links_alt_texts_and_other_landscapes_are_outside_the_check(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            self.write(root, "partial.json", self.course("Solve x + y = 3.", coverage="partial"))
            self.assertEqual(check(root), (0, []))

    def test_markdown_documents_beside_the_course_are_checked(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            self.write(root, "course.json", self.course("Solve $x + y = 3$."))
            self.write(root, "deck.json", {"cards": []})
            (root / "curricula" / "Course" / "lecture-map.md").write_text("| Write a system as Au = b |\n", encoding="utf-8")
            problems = check(root)[1]
            self.assertEqual(len(problems), 1)
            self.assertIn("lecture-map.md/markdown: = outside a formula", problems[0])

    def test_a_missing_deck_is_reported(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            self.write(root, "course.json", self.course("Solve $x + y = 3$."))
            self.assertEqual(len(check(root)[1]), 1)



class ComicTexts(unittest.TestCase):
    GOAL = "4e903d7a-e396-59e6-9de0-4f45f1349fdd"

    def test_a_comic_text_writes_math_only_inside_a_formula(self):
        for text in ("For $A = S\\Lambda S^{-1}$ every $u(0)$", "Linear Algebra · aligned with MIT 18.06",
                     "Panel 1 – Pilot asks", "costs \\$5"):
            self.assertEqual(comic_text_findings(text), [], text)
        self.assertEqual(comic_text_findings("du/dt = A·u"), ["= outside a formula", "math character outside a formula: ·"])
        self.assertEqual(comic_text_findings("eigenvalue λ of $A$"), ["math character outside a formula: λ"])
        self.assertEqual(comic_text_findings("e^(At) is invertible"), ["^ outside a formula"])

    def comic_set(self, root, **edition):
        texts = {"title": "The exponential $e^{At}$", "goalTitle": "Write the solution with $e^{At}$",
                 "summary": "Every start at once.", "altText": "Pilot shows e^(At) = S·e^(Λt)·S⁻¹", "panels": ["Panel 1"]}
        manifest = {"landscapeId": "course-1", "unitSlug": "u11", "courseSlug": "linear-algebra", "languages": ["de", "en"],
                    "firstLanguage": "de", "unitTitle": {"de": "Einheit", "en": "Unit"},
                    "handouts": [{"order": 1, "routeSlug": "matrix-exponential", "goalId": self.GOAL,
                                  "de": {**texts, "goalTitle": "Die Lösung mit $e^{At}$ schreiben"},
                                  "en": {**texts, **edition}}]}
        path = root / "comics" / "u11" / "oer-handouts.json"
        catalog = root / "curricula" / "Course" / "course.json"
        catalog.parent.mkdir(parents=True, exist_ok=True)
        catalog.write_text(json.dumps({"landscapeId": "course-1", "locale": "de-DE", "goals": [
            {"id": self.GOAL, "title": "Die Lösung mit $e^{At}$ schreiben", "titleEn": "Write the solution with $e^{At}$"}]}),
            encoding="utf-8")
        return ComicSet(path, manifest)

    def test_visible_comic_texts_are_tex_that_katex_sets_and_name_their_goal(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            # The image description stays plain: a screen reader reads it aloud.
            self.assertEqual(check_comics(root, [self.comic_set(root)]), [])
            problems = check_comics(root, [self.comic_set(root, summary="Then e^(At)·u(0) = u(t).")])
            self.assertEqual(problems, ["comics/u11/matrix-exponential/en/summary: = outside a formula, "
                                        "^ outside a formula, math character outside a formula: ·"])
            problems = check_comics(root, [self.comic_set(root, panels=["Panel 1: $\\undefinedcommand{A}$"])])
            self.assertEqual(len(problems), 1)
            self.assertIn("comics/u11/matrix-exponential/en/panels[0]: KaTeX cannot typeset $\\undefinedcommand{A}$", problems[0])
            problems = check_comics(root, [self.comic_set(root, goalTitle="Write the solution with e^(At)")])
            self.assertIn("comics/u11/matrix-exponential/en/goalTitle: is not the course goal's title "
                          "'Write the solution with $e^{At}$'", problems)


class CatalogBounds(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.root = Path(self.directory.name)
        (self.root / "scripts/config").mkdir(parents=True)
        (self.root / "curricula/DE/Gymnasium/canonical").mkdir(parents=True)
        (self.root / "curricula/DE/Gymnasium/memory-decks").mkdir(parents=True)

    def tearDown(self):
        self.directory.cleanup()

    def write(self, bound, goals, cards=()):
        (self.root / "scripts/config/formula-typesetting-bounds.json").write_text(
            json.dumps({"catalogs": {"cat.json": {"texts": bound}}}), encoding="utf-8")
        goals = [*goals, {"id": "deck", "title": "Karten", "extendedData": {"vocabularySource": "/data/deck.json"}}]
        (self.root / "curricula/DE/Gymnasium/canonical/cat.json").write_text(json.dumps({"goals": goals}), encoding="utf-8")
        (self.root / "curricula/DE/Gymnasium/memory-decks/deck.json").write_text(
            json.dumps({"cards": [{"front": front, "back": "-"} for front in cards]}), encoding="utf-8")

    def test_count_at_the_bound_passes(self):
        self.write(2, [{"id": "a", "description": "Es gilt a = b."}], cards=["Was ist x²?"])
        self.assertEqual(check_bounds(self.root), ({"cat.json": 2}, []))

    def test_a_new_plain_text_formula_fails(self):
        self.write(1, [{"id": "a", "description": "Es gilt a = b."}, {"id": "b", "examData": {"taskContent": "Löse x + 1 = 2."}}])
        self.assertIn("2 texts write a formula as plain text, the bound is 1", check_bounds(self.root)[1][0])

    def test_a_lower_count_must_lower_the_bound(self):
        self.write(2, [{"id": "a", "description": "Es gilt $a = b$."}], cards=["Was ist x²?"])
        self.assertIn("lower the bound", check_bounds(self.root)[1][0])


if __name__ == "__main__":
    unittest.main()
