# SPDX-License-Identifier: Apache-2.0
"""A complete application is not evidence that a learner can reach it."""
import hashlib
import json
from pathlib import Path
from unittest import TestCase
from unittest.mock import patch

from progress_sprint_evidence import (ACCELERATION, APPLICATIONS, BLOCK_ASSESSMENT, CAMERA, CAMERA_CHAT, CAMERA_PLANS,
                                      CAMERA_TASK, CAMERA_TRACE, MOTION_CHAT, acceleration_checks,
                                      CART, CATALOG, GYM, INSTANT, MOTION, REVIEWS, ROUTES, STATUS, SUBJECTS, TANGENT, UNITS,
                                      QUESTION, RUBRIC, UNIT, needs_every_part, opening,
                                      application_cases, check_physics, exam_digest, film_role_label, first_measurement_checks, motion_checks,
                                      PATH_A, PATH_A_CHAT, TACHO, path_a_checks, path_a_receipts,
                                      review_digest, route_checks, shared_motion_checks)


class SprintEvidenceTest(TestCase):
    def test_the_english_edition_of_an_image_is_no_change_of_the_goal(self):
        def goal(**image):
            return {"id": "a", "title": "Ziel", "resourceLinks": [{"type": "goal-visualization", "url": "/a.png", **image}]}

        now = goal(titleEn="New", altTextEn="New", urlEn="/a.en.png", reviewStatusEn="pilot")
        with patch("progress_sprint_evidence.former_image_texts", return_value={"a": {"titleEn": "Old", "altTextEn": None}}):
            self.assertEqual(exam_digest(now), exam_digest(goal(titleEn="Old")))
            self.assertNotEqual(exam_digest(now), exam_digest(goal(titleEn="Old", title="Other")))
        with patch("progress_sprint_evidence.former_image_texts", return_value={}):
            self.assertNotEqual(exam_digest(now), exam_digest(goal(titleEn="Old")))

    def test_path_a_needs_current_tasks_practice_courses_and_chat_review(self):
        root = Path(__file__).resolve().parents[1]
        changed = {}

        def read(path):
            return changed[path] if path in changed else (root / path).read_bytes()

        catalogs = {p: json.loads(read(p)) for p in (CATALOG + "MATHEMATIK.de.json", CATALOG + "PHYSIK.de.json")}

        def document(path):
            return catalogs[path] if path in catalogs else json.loads(read(path) or b"{}")

        def run():
            checks = path_a_checks(read, document)
            return [ok for _, _, _, cases in checks for _, ok, _ in cases]

        with patch.dict(changed, {REVIEWS: b"{}"}):
            self.assertEqual(run(), [False] * 4)
        # Only the test fixture supplies a chat review. The live pin requires both simulated runs.
        pins = json.loads(read(REVIEWS))
        chat = path_a_receipts(read, document)["path_a_chat"]
        self.assertEqual(pins.pop("path_a_chat", chat), chat)
        changed[REVIEWS] = json.dumps(pins).encode()
        self.assertEqual(run(), [True] * 3 + [False])
        pins["path_a_chat"] = chat
        changed[REVIEWS] = json.dumps(pins).encode()
        self.assertEqual(run(), [True] * 4)
        # Dropping signed changes from the discharge lesson must reopen the route.
        lesson, = (g for g in catalogs[CATALOG + "PHYSIK.de.json"]["goals"] if g["id"].startswith("6d9cfc4f"))
        with patch.dict(lesson, requires=[x for x in lesson["requires"] if not x.startswith("269675a9")]):
            self.assertEqual(run(), [True, False, False, False])
        for path, keep in ((PATH_A + "/assessment.md", 0), (PATH_A + "/assessments.actual.json", 0),
                           (GYM + "/materials/mathematik/signed-changes.json", 1),
                           (GYM + "/composition-views/physik/de-de-gym-physics-lk.view.json", 1),
                           (GYM + "/assessments/physik/solar-flash-20261216-v1/task.en.md", 2),
                           (PATH_A_CHAT, 3)):
            with self.subTest(path=path), patch.dict(changed, {path: None}):
                self.assertEqual(run(), [True] * keep + [False] * (4 - keep))

    def test_film_counts_follow_the_reviewed_national_stage(self):
        task = "3c5bfda6-7bce-5857-ba47-51e2f367a034"
        root = Path(__file__).resolve().parents[1]
        self.assertEqual(film_role_label(lambda path: (root / path).read_bytes(), task),
                         "4 Angebote mit Film und eigenem Versuch · 6 mit eigenem Versuch und der Aufgabe des Bausteins · "
                         "104 zur Vorbereitung · 13 ohne diesen Schritt")

        def earlier(*stages):
            return film_role_label(lambda path: task.encode() if path.endswith(stages) else b"{}", task)

        self.assertEqual(earlier("sekii-physics-gk.view.json", "sekii-physics-lk.view.json"),
                         "10 Angebote mit Film und eigenem Versuch · 104 zur Vorbereitung · 13 ohne diesen Schritt")
        self.assertEqual(earlier("seki-physics.view.json"),
                         "8 Angebote mit Film und eigenem Versuch · 107 zur Vorbereitung · 12 ohne diesen Schritt")
        self.assertIsNone(film_role_label(lambda path: None, task))

    def test_acceleration_checks_need_current_scope_review_and_chat(self):
        root = Path(__file__).resolve().parents[1]
        changed = {}

        def read(path):
            if path in changed:
                return changed[path]
            return (root / path).read_bytes()

        def run():
            return {key: [ok for _, ok, _ in cases] for _, key, _, cases in
                    acceleration_checks(read, lambda path: json.loads(read(path)))}

        film, handover = "motion_change", "motion_handover"
        complete = {film: [True] * 3, handover: [True] * 3}
        absent = {film: [False] * 3, handover: [False] * 3}
        with patch.dict(changed, {REVIEWS: b"{}"}):
            self.assertEqual(run(), absent)
        self.assertEqual(run(), complete)
        for file in ("de-de-gym-physics-gk", "de-bw-sekii-lk", "de-he-seki-g9"):
            path = f"{GYM}/composition-views/physik/{file}.view.json"
            with self.subTest(view=file), patch.dict(changed, {path: read(path) + b"\n"}):
                self.assertEqual(run(), {film: [True, False, False], handover: [True, False, False]})
        # A missing, repeated or stale K4 binding invalidates both placements.
        latest = json.loads(read("scripts/config/physics-arrow-current-receipts.json"))["k4CurrentOffer"]
        doc = json.loads(read(latest))
        rows = doc["viewBindings"]
        for invalid in (rows[:-1], [*rows, rows[0]], [{**rows[0], "sha256": "stale"}, *rows[1:]]):
            with patch.dict(changed, {latest: json.dumps({**doc, "viewBindings": invalid}).encode()}):
                self.assertEqual(run(), {film: [True, False, False], handover: [True, False, False]})
        for altered in (None, read(BLOCK_ASSESSMENT) + b" "):
            with patch.dict(changed, {BLOCK_ASSESSMENT: altered}):
                self.assertEqual(run(), {film: [True, True, False], handover: [True, True, False]})
        for key, name, exercise, deck in ((film, "Film", "windows", "motion_mean_acceleration"),
                                           (handover, "Handover", "laws", "mechanics_ephase")):
            registry = "curricula/unit-learning-materials.json"
            data = json.loads(read(registry))
            data["goalExercises"].remove(f"DE/Gymnasium/materials/physics/motion-{exercise}.json")
            with patch.dict(changed, {registry: json.dumps(data).encode()}):
                self.assertEqual(run(), {**complete, key: [False] * 3})
            note = f"{ACCELERATION}/{name.lower()}-review.md"
            with patch.dict(changed, {note: read(note) + b"?"}):
                self.assertEqual(run(), {**complete, key: [False] * 3})
            for file in (MOTION_CHAT + "Motion" + name + "IntegrationTest.java",
                         f"app/public/data/de_gymnasium_physics_flashcards_{deck}.en.json"):
                with self.subTest(path=file), patch.dict(changed, {file: None}):
                    self.assertEqual(run(), {**complete, key: [True, True, False]})
        # A corrected exercise counts only in the exact edition that a reading of its block confirmed.
        register = ACCELERATION.removesuffix("/assessment") + "/exercise-corrections.actual.json"
        rows = json.loads(read(register))["corrections"]
        windows, = [r for r in rows if r["path"].endswith("/motion-windows.json")]
        for invalid in ([], [*rows, windows], [{**windows, "currentSha256": "stale"}],
                        [{**windows, "confirmedBy": "scripts/README.md"}]):
            with patch.dict(changed, {register: json.dumps({"corrections": invalid}).encode()}):
                self.assertEqual(run(), {**complete, film: [False] * 3})
        for file, text in ((windows["path"], read(windows["path"]) + b" "), (windows["confirmedBy"], b"Verdict: changes required\n")):
            with self.subTest(path=file), patch.dict(changed, {file: text}):
                self.assertEqual(run(), {**complete, film: [False] * 3})
        path = CATALOG + "PHYSIK.de.json"
        data = json.loads(read(path))
        task, = [g for g in data["goals"] if g["id"].startswith("627f0953")]
        task["examData"]["scoring"]["passingPoints"] = 16
        with patch.dict(changed, {path: json.dumps(data).encode()}):
            self.assertEqual(run(), {**complete, handover: [False] * 3})
        self.assertEqual(run(), complete)

    def test_camera_distinguishes_own_solution_courses_old_plans_and_chat_cases(self):
        root = Path(__file__).resolve().parents[1]
        changed = {}

        def read(path):
            return changed[path] if path in changed else (root / path).read_bytes()

        def run():
            checks = acceleration_checks(read, lambda path: json.loads(read(path) or b"{}"), camera=True)
            return {key: [ok for _, ok, _ in cases] for _, key, _, cases in checks if key.startswith("camera_")}

        task, courses = "camera_task", "camera_courses"
        complete = {task: [True, True], courses: [True] * 3}
        absent = {task: [False, False], courses: [False] * 3}
        self.assertEqual(run(), complete)
        previous = {k: v for k, v in json.loads(read(REVIEWS)).items() if not k.startswith("camera_")}
        with patch.dict(changed, {REVIEWS: json.dumps(previous).encode()}):
            self.assertEqual(run(), absent)
        with patch.dict(changed, {CAMERA_TASK: read(CAMERA_TASK) + b"?"}):
            self.assertEqual(run(), absent)
        report = CAMERA + "/review.json"
        data = json.loads(read(report))
        data["closing"]["scoringProbe"]["omissions"][-1]["pointsOtherwiseFull"] = 51
        with patch.dict(changed, {report: json.dumps(data).encode()}):
            self.assertEqual(run(), {task: [True, False], courses: [False] * 3})
        # Without a Land a block may lose its M9. The review of a Land must still stand.
        status = json.loads(read(STATUS))
        unit, = [u for c in status["curricula"] if c["landscapeId"] == SUBJECTS["Physik"][1]
                 for u in c["learningFlow"]["units"] if u["id"] == "S1.06"]
        for prefix, expected in (("de-de-", complete), ("de-mv-", {**complete, courses: [False] * 3})):
            rows = [p for p in unit["projections"] if p["key"].startswith(prefix)]
            self.assertTrue(rows)
            with self.subTest(place=prefix), patch.dict(unit, accepted=False), patch.dict(rows[0], accepted=False):
                with patch.dict(changed, {STATUS: json.dumps(status).encode()}):
                    self.assertEqual(run(), expected)
        # A stale view, plan contract or simulated trace invalidates only the affected stage and its successors.
        for path, count in ((f"{GYM}/composition-views/physik/de-de-gym-physics-gk.view.json", 0),
                            (STATUS, 0), (BLOCK_ASSESSMENT, 1), (CAMERA_PLANS, 1), (CAMERA_CHAT, 2), (CAMERA_TRACE, 2)):
            with self.subTest(path=path), patch.dict(changed, {path: None}):
                self.assertEqual(run(), {**complete, courses: [True] * count + [False] * (3 - count)})
        catalog = CATALOG + "PHYSIK.de.json"
        data = json.loads(read(catalog))
        single, = [g for g in data["goals"] if g["id"].startswith("235a6d5f")]
        single["examData"]["reviewStatus"] = "draft"
        with patch.dict(changed, {catalog: json.dumps(data).encode()}):
            self.assertEqual(run(), {**complete, courses: [True, False, False]})

    def test_first_measurement_needs_each_lesson_and_both_visits_on_one_account(self):
        root = Path(__file__).resolve().parents[1]
        changed = {}

        def read(path):
            return changed[path] if path in changed else (root / path).read_bytes()

        def run():
            routes = [("2.1", "early_motion", "", [("Sachsen · Klasse 6", True, ""), ("Saarland · Klasse 7", False, "")]),
                      ("2.1", "motion_st", "", [("Sek I", True, "")])]
            return [[ok for _, ok, _ in cases] for _, _, _, cases in
                    first_measurement_checks(read, lambda path: json.loads(read(path)), routes)]

        self.assertEqual(run(), [[True] * 3, [True, False, True]])
        with patch.dict(changed, {BLOCK_ASSESSMENT: read(BLOCK_ASSESSMENT) + b" "}):
            self.assertEqual(run(), [[True] * 3, [False] * 3])
        status = json.loads(read(STATUS))
        unit, = [u for c in status["curricula"] if c["landscapeId"] == SUBJECTS["Physik"][1]
                 for u in c["learningFlow"]["units"] if u["id"] == "S1.06"]
        for suffix in ("SekI|G8|-", "CrossStage|G8|GK", "CrossStage|G8|LK", "CrossStage|G8|GK+LK"):
            key = f"{SUBJECTS['Physik'][1]}|DE-SN|{suffix}"
            profile, = [p for p in unit["projections"] if key in p.get("offeringIds", [])]
            for mutation in ({"accepted": False}, {"offeringIds": []}, {"offeringIds": [key, key]}):
                with self.subTest(offer=suffix, mutation=mutation), patch.dict(profile, mutation):
                    changed[STATUS] = json.dumps(status).encode()
                    self.assertEqual(run(), [[True] * 3, [False, False, True]])
        changed.clear()
        for file in ("first_diagram.md", "upper_two_visits.md"):
            with self.subTest(file=file):
                path = f"{UNITS}/applications/{file}"
                changed[path] = read(path) + b"?"
                self.assertEqual(run(), [[True] * 3, [False] * 3])
                changed.clear()
        trace = f"{UNITS}/applications/chat-two-visits.json"
        changed[trace] = json.dumps(json.loads(read(trace))[:-1]).encode()
        self.assertEqual(run(), [[True] * 3, [False] * 3])
        changed.clear()
        source = f"{GYM}/materials/physics/motion-reading.json"
        lesson = json.loads(read(source))
        del lesson["exercises"][0]["en"]["prompt"]
        changed[source] = json.dumps(lesson).encode()
        self.assertEqual(run(), [[True, True, False], [False] * 3])

        for file, goal in (("mathematik/motion-coordinates", "af3d6bff"), ("physics/motion-reading", "13b338eb")):
            changed.clear()
            source = f"{GYM}/materials/{file}.json"
            lesson = json.loads(read(source))
            exercise, = [e for e in lesson["exercises"] if e["goalId"].startswith(goal)]
            exercise["de"]["evidenceCriteria"] = []
            changed[source] = json.dumps(lesson).encode()
            self.assertEqual(run(), [[True] * 3, [False] * 3])

    def test_motion_practice_needs_registered_material_and_each_selectable_course(self):
        root = Path(__file__).resolve().parents[1]
        registry = "curricula/unit-learning-materials.json"
        files = {path: json.loads((root / path).read_bytes())
                 for path in (registry, "curricula/" + CART, "curricula/" + TANGENT, STATUS)}
        physics = next(s for s in files[STATUS]["curricula"] if s["subject"] == "Physik")
        unit = next(u for u in physics["learningFlow"]["units"] if u["id"] == "S1.06")
        projections = unit["projections"]

        def result():
            return {kind: [ok for _, ok, _ in cases] for _, kind, _, cases in motion_checks(files.__getitem__)}

        # Optional practice says nothing about acceptance of the unit or a course.
        for row in [unit, *projections]:
            row["accepted"] = False
        self.assertEqual(result(), {"motion_common": [True] * 3, "motion_instant": [True] * 3})
        with patch.dict(files[registry], sharedUnitExercises=[]):
            self.assertEqual(result()["motion_common"], [False] * 3)
        with patch.dict(files["curricula/" + CART]["exercises"][0], en={}):
            self.assertEqual(result()["motion_common"], [False, True, True])
        with patch.dict(files["curricula/" + TANGENT]["exercises"][0], de={}):
            self.assertEqual(result()["motion_instant"], [False] * 3)
        joint = next(p for p in projections if any(k.endswith("|DE-default|SekII|-|GK+LK")
                                                  for k in p.get("offeringIds", [])))
        with patch.dict(joint, practiceGoalIds=[g for g in joint["practiceGoalIds"] if g != INSTANT]):
            self.assertEqual(result()["motion_instant"], [True, True, False])
        early = next(p for p in projections if any(k.endswith("|DE-SL|SekI|G9|-") for k in p.get("offeringIds", [])))
        for i in (1, 2):
            with patch.dict(early, practiceGoalIds=[*early["practiceGoalIds"], MOTION[i][1]]):
                self.assertEqual(result()["motion_common"], [j != i for j in range(3)])
        reused = next(p for p in projections if len(p.get("offeringIds", [])) == 2)
        with patch.dict(reused, practiceGoalIds=[g for g in reused["practiceGoalIds"] if g != MOTION[2][1]]):
            self.assertEqual(result()["motion_common"], [True, True, False])
        with patch.dict(reused, offeringIds=reused["offeringIds"][:1] * 2):
            self.assertEqual(result()["motion_common"], [False] * 3)
        with patch.dict(files, {STATUS: {}}):
            self.assertEqual(result(), {"motion_common": [False] * 3, "motion_instant": [False] * 3})
        # A previous revision with the tangent exercise needs no read of the large QA report.
        del files[registry]["sharedUnitExercises"], files[STATUS]
        self.assertEqual(result(), {"motion_common": [False] * 3, "motion_instant": [False] * 3})

    def test_complex_credit_requires_the_assessments_in_the_reviewed_subtree(self):
        root = Path(__file__).resolve().parents[1]
        path = CATALOG + "MATHEMATIK.de.json"
        catalog = json.loads((root / path).read_bytes())
        _, route, subject, core, _, profiles = next(row for row in ROUTES if row[1] == "complex_credit")
        exercises = next(g for g in catalog["goals"] if g["id"] == "57f07e66-800c-5f7e-99ab-11dd6e520eb1")

        def read(name):
            if name == path:
                return json.dumps(catalog)
            return (root / name).read_bytes()

        def matches_review():
            return [ok for _, ok, _ in application_cases(read, subject, core, route=route, profiles=profiles)]

        self.assertEqual(matches_review(), [True, True])
        # These courses import the Q4 exercises via canonicalSubtree. Both task texts
        # and all authored view files stay unchanged when a task leaves its parent.
        for task in (core, "29a3514b-f2fa-577f-8888-f0bd6f408194"):
            with self.subTest(task=task), patch.dict(exercises):
                self.assertIn(task, exercises["contains"])
                exercises["contains"] = [i for i in exercises["contains"] if i != task]
                self.assertEqual(matches_review(), [False, False])

    def test_measurement_routes_bind_their_own_tasks_cards_and_chat(self):
        root = Path(__file__).resolve().parents[1]
        folder = f"{UNITS}/math-physics-learning-flow-20261215-measurement-uncertainty-v1"
        for land in ("ni", "nw", "hb"):
            route = "upper_" + land
            _, _, subject, core, _, profiles = next(row for row in ROUTES if row[1] == route)
            self.assertEqual(core, "092df3f3-a556-547b-a9cc-3c50e9bbedc2")
            receipt = json.loads((root / UNITS / "applications" / (route + ".actual.json")).read_bytes())
            names = ["prediction", "limits"] if land == "hb" else ["prediction"]
            exercises = ["motion-tangent.json", *("motion-" + name + ".json" for name in names)]
            self.assertEqual(receipt["goalExercises"], ["DE/Gymnasium/materials/physics/" + f for f in exercises])
            for name in ("prediction", "limits"):
                required = name in names
                for path in (f"{GYM}/assessments/physik/motion-uncertainty-20261215-v1/{name}.md",
                             f"{GYM}/materials/physics/motion-{name}.json",
                             *(f"{GYM}/memory-decks/de_gymnasium_physics_flashcards_motion_{name}.{lang}.json"
                               for lang in ("de", "en"))):
                    self.assertEqual(path in receipt["files"], required, (route, path))
            expected = {"ec183d9d", "13f07a51", "c1812ded", "b615830a", "f6b1d812"}
            limits = {"fb45c7a0", "7837d03e", "3bf7cf08"}
            present = {key[:8] for key in receipt["goals"]}
            self.assertEqual(present & (expected | limits), expected | (limits if land == "hb" else set()))
            self.assertNotIn("235a6d5f", present)  # A preparation has no own assessment.

            def results(stale=None):
                def read(path):
                    data = (root / path).read_bytes()
                    return data + b"\n" if path == stale else data
                return [ok for _, ok, _ in application_cases(read, subject, core, route=route, profiles=profiles)]

            with self.subTest(route=route):
                self.assertEqual(results(), [True] * 3)
                for trace in ("hb", "ni-nw"):
                    self.assertEqual(results(f"{folder}/chat-{trace}.json"), [(trace == "hb") != (land == "hb")] * 3)
                self.assertEqual(results(f"{folder}/review-{land}.json"), [False] * 3)
                self.assertEqual(results(f"{GYM}/memory-decks/de_gymnasium_physics_flashcards_motion_limits.en.json"),
                                 [land != "hb"] * 3)
                self.assertEqual(results(f"{GYM}/composition-views/physik/de-{land}-sekii-gk.view.json"),
                                 [False, True, False])
                for course in ("gk", "lk"):
                    self.assertEqual(results(f"{GYM}/composition-views/mathematik/de-{land}-sekii-{course}.view.json"),
                                     [False] * 3)

    def test_combined_course_needs_both_stages_and_actual_joint_enrolment(self):
        root = Path(__file__).resolve().parents[1]
        status = json.loads((root / STATUS).read_bytes())
        courses = [p for c in status["curricula"] for u in c.get("learningFlow", {}).get("units", [])
                   if u["id"] == "S1.06" for p in u["projections"]]
        joint, = [p for p in courses if any(k.endswith("|DE-HB|CrossStage|G8|GK+LK") for k in p.get("offeringIds", []))]

        def results(stale=None):
            def read(path):
                data = (root / path).read_bytes()
                return data + b" " if path == stale else data

            def document(path):
                return status if path == STATUS else json.loads(read(path))

            return {kind: {label: ok for label, ok, _ in cases}
                    for _, kind, _, cases in route_checks(read, document)}

        valid = results()
        self.assertEqual(valid["axes_first"], dict.fromkeys(["Niedersachsen", "Nordrhein-Westfalen", "Sachsen"], True))
        self.assertEqual(valid["cart_both"], dict.fromkeys(
            ["Brandenburg", "Bremen", "Niedersachsen", "Nordrhein-Westfalen"], True))
        with patch.dict(joint, accepted=False):
            self.assertEqual(results()["cart_both"], {**valid["cart_both"], "Bremen": False})
        stale = results(f"{GYM}/composition-views/physik/de-bb-lk.view.json")
        self.assertEqual(stale["cart_both"], {**valid["cart_both"], "Brandenburg": False})
        self.assertEqual(stale["upper_bb"], valid["upper_bb"])
        stale = results(f"{GYM}/composition-views/mathematik/de-sn-seki.view.json")
        self.assertFalse(stale["axes_first"]["Sachsen"])

    def test_tacho_and_acceleration_need_the_projected_choices_and_the_actual_lesson(self):
        root = Path(__file__).resolve().parents[1]
        status = json.loads((root / STATUS).read_bytes())
        courses = [p for c in status["curricula"] for u in c.get("learningFlow", {}).get("units", [])
                   if u["id"] == "S1.06" for p in u["projections"]]
        # Fix the M9 of the blocks without a Land, so that its later loss never stops a change.
        for profile in courses:
            if profile["key"].startswith("de-de-"):
                profile["accepted"] = True

        def results(stale=None, extra=b" "):
            def read(path):
                data = (root / path).read_bytes()
                return data + extra if path == stale else data

            return {kind: {label: ok for label, ok, _ in cases}
                    for _, kind, _, cases in shared_motion_checks(read, lambda path: status)}

        tacho, acceleration = "upper_tacho", "upper_acceleration"
        valid = results()
        self.assertEqual(valid[tacho], dict.fromkeys(["Ohne Landeswahl", "Mecklenburg-Vorpommern",
                         "Schleswig-Holstein", "Saarland · Oberstufe", "Sachsen · Oberstufe"], True))
        self.assertEqual(valid[acceleration], dict.fromkeys(["Hamburg", "Rheinland-Pfalz", "Thüringen"], True))
        transfer = "cart_transfer"
        self.assertEqual(valid[transfer], dict.fromkeys(["Berlin", "Bayern", "Baden-Württemberg · G8",
                                                        "Baden-Württemberg · G9", "Rampe als Vorbereitung · 7 Angebote"], True))
        ramp = "Rampe als Vorbereitung · 7 Angebote"
        for item in ("materials/physics/motion-acceleration.json", "composition-views/mathematik/de-rp-seki-g9.view.json",
                     "composition-views/physik/de-bw-sekii-lk.view.json", "quality/learning-units/applications/chat-ramp.json"):
            self.assertEqual(results(f"{GYM}/{item}")[transfer], {**valid[transfer], ramp: False})
        for suffix, kind, name in (("DE-default|CrossStage|-|GK+LK", tacho, "Ohne Landeswahl"),
                                   ("DE-RP|SekI|-|-", transfer, ramp),
                                   ("DE-BW|SekII|-|GK+LK", transfer, ramp),
                                   ("DE-BY|SekII|-|LK", transfer, ramp),
                                   ("DE-BE|SekII|-|LK", transfer, "Berlin"),
                                   ("DE-BY|CrossStage|G9|GK+LK", transfer, "Bayern"),
                                   ("DE-SL|SekII|-|LK", tacho, "Saarland · Oberstufe"),
                                   ("DE-TH|CrossStage|G8|GK+LK", acceleration, "Thüringen")):
            joint, = [p for p in courses if any(k.endswith("|" + suffix) for k in p.get("offeringIds", []))]
            with patch.dict(joint, accepted=False):
                self.assertEqual(results()[kind], {**valid[kind], name: False})
        g9 = "|DE-BW|SekI|G9|-"
        shared, = [p for p in courses if any(k.endswith(g9) for k in p.get("offeringIds", []))]
        with patch.dict(shared, offeringIds=[k for k in shared["offeringIds"] if not k.endswith(g9)]):
            self.assertEqual(results()[transfer], {**valid[transfer], "Baden-Württemberg · G9": False})
        with patch.dict(shared, accepted=False):
            self.assertEqual(results()[transfer], {**valid[transfer], "Baden-Württemberg · G8": False,
                                                    "Baden-Württemberg · G9": False})
        stale = results(f"{GYM}/composition-views/mathematik/de-by-seki.view.json")
        self.assertEqual(stale[transfer], {**valid[transfer], "Bayern": False})
        self.assertEqual(stale[acceleration], valid[acceleration])
        stale = results(f"{GYM}/composition-views/physik/de-rp-lk.view.json")
        self.assertEqual(stale[acceleration], {**valid[acceleration], "Rheinland-Pfalz": False})
        # Only a view that still holds the individual check needs the signed review of that check.
        national = f"{GYM}/composition-views/physik/de-de-gym-sekii-physics-gk.view.json"
        self.assertEqual(results(national)[tacho], valid[tacho])
        self.assertEqual(results(national, TACHO.encode())[tacho], {**valid[tacho], "Ohne Landeswahl": False})
        stale = results(f"{GYM}/composition-views/mathematik/de-mv-gk.view.json")
        self.assertEqual(stale[tacho], {**valid[tacho], "Mecklenburg-Vorpommern": False})
        self.assertEqual(stale[acceleration], valid[acceleration])
        # The digest of a block binds its exercises itself. The Länder share one receipt for the tangent exercise.
        stale = results(f"{GYM}/materials/physics/motion-tangent.json")
        self.assertEqual(stale[tacho], {**dict.fromkeys(valid[tacho], False), "Ohne Landeswahl": True})
        self.assertFalse(any(stale[acceleration].values()))

    def test_routes_need_a_separate_review_of_the_actual_course_profiles(self):
        for _, name, subject, task_id, _, profiles in ROUTES:
            with self.subTest(route=name):
                def results():
                    return [ok for _, ok, _ in application_cases(
                        files.get, subject, task_id, route=name, profiles=profiles)]

                base = f"{UNITS}/applications/{name}"
                material = f"{GYM}/assessments/{subject}/material.md"
                goals = [{"id": "p"}, {"id": task_id, "requires": ["p"], "examData": {
                    "reviewStatus": "released", "sourceArtifactPath": material,
                    "scoring": {"steps": [{"points": 4}] * 3, "maxPoints": 12, "passingPoints": 10}}}]
                files = {CATALOG + subject.upper() + ".de.json": json.dumps({"goals": goals}),
                         material: b"task", base + ".md": b"route review"}
                self.assertEqual(results(), [False] * len(profiles))
                views = [view for _, view in profiles if isinstance(view, str)]
                if name == "complex_credit":
                    views.extend(["de-hh-gk", "de-he-lk-g8"])
                for view in views:
                    files[f"{GYM}/composition-views/{subject}/{view}.view.json"] = view.encode()
                receipt = {"review": hashlib.sha256(files[base + ".md"]).hexdigest(),
                           "goals": {g["id"]: exam_digest(g) for g in goals},
                           "foreignGoals": {"mathematik": {}} if subject == "physik" else {},
                           "files": {material: hashlib.sha256(files[material]).hexdigest()},
                           "offers": {v: hashlib.sha256(v.encode()).hexdigest() for v in views}}
                # This lesson is part of the reviewed route, outside the exam's own prerequisites.
                lesson = f"{GYM}/materials/{subject}/lesson.json"
                registry = "curricula/unit-learning-materials.json"
                files[lesson] = b"lesson"
                receipt["files"][lesson] = hashlib.sha256(files[lesson]).hexdigest()
                transfer = {"id": "later", "title": "Transfer"}
                if subject == "physik":
                    receipt["foreignGoals"]["mathematik"][transfer["id"]] = exam_digest(transfer)
                    files[CATALOG + "MATHEMATIK.de.json"] = json.dumps({"goals": [transfer]})
                else:
                    receipt["goals"][transfer["id"]] = exam_digest(transfer)
                    files[CATALOG + "MATHEMATIK.de.json"] = json.dumps({"goals": goals + [transfer]})
                files[base + ".actual.json"] = json.dumps(receipt)
                digest = review_digest(exam_digest(goals[1]), receipt["review"], receipt)
                entry = lesson.removeprefix("curricula/")
                files[registry] = json.dumps({"materials": [entry]})
                files[REVIEWS] = json.dumps({task_id: digest})
                self.assertEqual(results(), [False] * len(profiles))
                files[REVIEWS] = json.dumps({name: digest})
                self.assertEqual(results(), [True] * len(profiles))
                if name == "complex_credit":
                    for view, expected in (("de-hh-gk", [False, True]), ("de-he-lk-g8", [True, False])):
                        with patch.dict(files, {f"{GYM}/composition-views/{subject}/{view}.view.json": b"changed"}):
                            self.assertEqual(results(), expected)
                # One process reads successively both sides of a merge. The same
                # positive review now binds a revised teaching input and receipt.
                old = dict(files)
                files[lesson] = b"updated lesson"
                receipt["files"][lesson] = hashlib.sha256(files[lesson]).hexdigest()
                files[base + ".actual.json"] = json.dumps(receipt)
                self.assertEqual(results(), [False] * len(profiles))
                updated = review_digest(exam_digest(goals[1]), receipt["review"], receipt)
                files[REVIEWS] = json.dumps({name: updated})
                self.assertEqual(results(), [True] * len(profiles))
                with patch.dict(files, old, clear=True):
                    self.assertEqual(results(), [True] * len(profiles))
                    del files[REVIEWS]
                    self.assertEqual(results(), [False] * len(profiles))
                    files["scripts/progress_sprint_evidence.py"] = (
                        f"raise RuntimeError()\nREVIEWED_APPLICATIONS = {{'{name}': '{digest}'}}".encode())
                    self.assertEqual(results(), [True] * len(profiles))
                    files[REVIEWS] = b"{}"
                    self.assertEqual(results(), [False] * len(profiles))
                with patch.dict(files, {CATALOG + "MATHEMATIK.de.json": json.dumps({"goals": goals})}):
                    self.assertEqual(results(), [False] * len(profiles))
                alternate = {**receipt, "goalExercises": [entry]}
                with patch.dict(files, {base + ".actual.json": json.dumps(alternate),
                                        REVIEWS: json.dumps({name: review_digest(exam_digest(goals[1]), receipt["review"], alternate)})}):
                    self.assertEqual(results(), [False] * len(profiles))
                    files[registry] = json.dumps({"goalExercises": [entry]})
                    self.assertEqual(results(), [True] * len(profiles))
                    files[registry] = json.dumps({"goalExercises": [entry], "materials": [entry]})
                    self.assertEqual(results(), [False] * len(profiles))
                for count in (0, 2):
                    with patch.dict(files, {registry: json.dumps({"materials": [entry] * count})}):
                        self.assertEqual(results(), [False] * len(profiles))
                files[f"{GYM}/composition-views/{subject}/{views[0]}.view.json"] = b"changed"
                if any(isinstance(view, tuple) for _, view in profiles):
                    self.assertEqual(results(), [False, True, False])
                    with patch.dict(files, {f"{GYM}/composition-views/{subject}/{views[0]}.view.json": views[0].encode(),
                                            f"{GYM}/composition-views/{subject}/{views[1]}.view.json": b"changed"}):
                        self.assertEqual(results(), [True, False, False])
                else:
                    self.assertEqual(results(), [False] + [True] * (len(profiles) - 1))
                receipt["offers"][views[0]] = hashlib.sha256(b"changed").hexdigest()
                files[base + ".actual.json"] = json.dumps(receipt)
                self.assertEqual(results(), [False] * len(profiles))


class AcceptanceTest(TestCase):
    def test_application_needs_both_course_profiles_and_the_exact_reviewed_inputs(self):
        for _, _, subject, key in APPLICATIONS:
            def results():
                return [result for _, result, _ in application_cases(files.get, subject, key)]
            material = f"{GYM}/assessments/{subject}/material.md"
            task = {"id": key, "requires": ["a"], "examData": {"reviewStatus": "released", "sourceArtifactPath": material,
                    "scoring": {"steps": [{"points": 4}] * 5, "maxPoints": 20, "passingPoints": 17}}}
            goals = [task, {"id": "a", "requires": ["m"] if subject == "physik" else []}, {"id": "unrelated"}]
            catalog = CATALOG + subject.upper() + ".de.json"
            files = {catalog: json.dumps({"goals": goals})}
            self.assertEqual(results(), [False] * 3)
            proof = f"{UNITS}/applications/{key}"
            files[proof + ".md"] = b"review"
            files[material] = b"task"
            foreign = {}
            if subject == "physik":
                math = {"id": "m", "title": "Geradensteigung"}
                files[CATALOG + "MATHEMATIK.de.json"] = json.dumps({"goals": [math]})
                foreign = {"mathematik": {"m": exam_digest(math)}}
            views = ["de-he-sekii-gk", "de-he-sekii-lk", "de-by-seki", "de-be-sekii-gk"]
            for view in views:
                files[f"{GYM}/composition-views/{subject}/{view}.view.json"] = view.encode()
            files[proof + ".actual.json"] = json.dumps({
                "review": hashlib.sha256(b"review").hexdigest(),
                "files": {material: hashlib.sha256(b"task").hexdigest()}, "foreignGoals": foreign,
                "goals": {g["id"]: exam_digest(g) for g in goals[:2]},
                "offers": {v: hashlib.sha256(v.encode()).hexdigest() for v in views}})
            receipt = json.loads(files[proof + ".actual.json"])
            files[REVIEWS] = json.dumps({key: review_digest(exam_digest(task), receipt["review"], receipt["files"])})
            self.assertEqual(results(), [True, subject == "physik", False])
            # Re-hashing a negative review or a different material cannot confer approval.
            invalid = b"NO APPROVAL"
            for change in ({"review": hashlib.sha256(invalid).hexdigest()},
                           {"files": {material: hashlib.sha256(invalid).hexdigest()}}):
                with patch.dict(files, {proof + ".actual.json": json.dumps({**receipt, **change}),
                                        (material if "files" in change else proof + ".md"): invalid}):
                    self.assertFalse(any(results()))
            if foreign:
                decoy = {"id": "decoy"}
                wrong = {"mathematik": {"decoy": exam_digest(decoy)}}
                with patch.dict(files, {CATALOG + "MATHEMATIK.de.json": json.dumps({"goals": [math, decoy]}),
                                        proof + ".actual.json": json.dumps({**receipt, "foreignGoals": wrong})}):
                    self.assertFalse(any(results()))
            goals[-1]["title"] = "Unrelated change"
            files[catalog] = json.dumps({"goals": goals})
            self.assertTrue(results()[0])
            if foreign:
                with patch.dict(files, {CATALOG + "MATHEMATIK.de.json": b"{}"}):
                    self.assertFalse(any(results()))
            for path in (proof + ".md", material, f"{GYM}/composition-views/{subject}/de-he-sekii-lk.view.json"):
                with patch.dict(files, {path: b"changed"}):
                    self.assertFalse(results()[0])
            goals[1]["title"] = "Changed prerequisite"
            files[catalog] = json.dumps({"goals": goals})
            self.assertEqual(results(), [False] * 3)

    def test_skip_a_whole_part_or_ignore_a_misconception_prevents_credit(self):
        points = {"maxPoints": 10, "passingPoints": 8,
                  "steps": [{"points": n, "description": RUBRIC} for n in (4, 3, 3)]}
        self.assertTrue(needs_every_part(points))
        self.assertFalse(needs_every_part({**points, "passingPoints": 7}))
        self.assertFalse(needs_every_part({**points, "passingPoints": 11}))
        points["steps"][1]["description"] = "Die Rechnung genügt."
        self.assertFalse(needs_every_part(points))

    def test_only_the_reviewed_opening_in_its_actual_position_counts(self):
        goal = {"id": "start", "semanticKind": "orientation"}
        material = {"unit": {"orientationGoalId": "start", "compositionNodeId": UNIT, "viewIds": ["GK"]},
                    "intro": {"de": {"question": QUESTION, "promise": "Eine neue Zahl verstehen."}}}
        first = {"kind": "goalEntry", "goalId": "start"}
        entries = [first, {"kind": "goalEntry", "goalId": "add"}]
        view = {"viewId": "GK", "rootNodes": [{"id": UNIT, "children": entries}]}
        self.assertTrue(opening(view, material, goal))
        self.assertFalse(opening({**view, "viewId": "LK"}, material, goal))
        self.assertFalse(opening(view, material, {**goal, "semanticKind": "understanding"}))
        entries.reverse()
        self.assertFalse(opening(view, material, goal))
        entries.insert(0, first)
        self.assertFalse(opening(view, material, goal))
        entries.pop()
        material["intro"]["de"]["question"] = "Wie addiert man?"
        self.assertFalse(opening(view, material, goal))


class ScoredExamTest(TestCase):
    """A changed exam counts only with the receipt that the W1 registry binds and with its live payload."""

    def setUp(self):
        self.goal = "aaaaaaaa-0000-0000-0000-000000000001"
        exam = '{"taskContent":"Prüfe die Änderung","points":30}'.encode()
        self.path = "pilot/lc/task-correction.successor.actual.json"
        self.row = {"goalId": self.goal, "previousExamDataSha256": "1" * 64,
                    "currentExamDataSha256": hashlib.sha256(exam).hexdigest()}
        self.receipt = json.dumps({"rows": [self.row]}).encode()
        self.binding = {"goalId": self.goal, "frozenExamDataSha256": self.row["previousExamDataSha256"],
                        "currentExamDataSha256": self.row["currentExamDataSha256"],
                        "successorRecord": {"path": self.path, "sha256": hashlib.sha256(self.receipt).hexdigest()}}
        self.physics = {"id": self.goal, "examData": json.loads(exam)}

    def test_w1_requires_the_bound_receipt_and_the_current_payload(self):
        def verified(binding, receipt=self.receipt, exam=self.physics["examData"]):
            return check_physics(receipt, self.path, {"successors": [binding]}, {self.goal: {"examData": exam}})

        self.assertEqual(verified(self.binding), ["aaaaaaaa"])
        self.assertEqual(verified(self.binding, receipt=self.receipt + b"\n"), [])
        self.assertEqual(verified(self.binding, exam={**self.physics["examData"], "points": 31}), [])
        for key in ("frozenExamDataSha256", "currentExamDataSha256"):
            with self.subTest(field=key):
                self.assertEqual(verified({**self.binding, key: "0" * 64}), [])
        for key, value in (("sha256", "0" * 64), ("path", "elsewhere.json")):
            with self.subTest(field=key):
                successor = {**self.binding["successorRecord"], key: value}
                self.assertEqual(verified({**self.binding, "successorRecord": successor}), [])
        # A fresh hash of the receipt cannot repair a false hash of the exam inside it.
        bad = json.dumps({"rows": [{**self.row, "currentExamDataSha256": "0" * 64}]}).encode()
        rebound = {"path": self.path, "sha256": hashlib.sha256(bad).hexdigest()}
        self.assertEqual(verified({**self.binding, "successorRecord": rebound}, receipt=bad), [])

    def test_w1_checks_the_previous_hash_even_if_receipt_and_registry_agree(self):
        def verify(previous, frozen=None):
            raw = json.dumps({"rows": [{**self.row, "previousExamDataSha256": previous}]}).encode()
            receipt = {"path": self.path, "sha256": hashlib.sha256(raw).hexdigest()}
            binding = {**self.binding, "successorRecord": receipt, "frozenExamDataSha256": previous}
            return check_physics(raw, self.path, {"successors": [binding]}, {self.goal: self.physics}, frozen=frozen)

        old = self.row["previousExamDataSha256"]
        self.assertEqual(verify(old, {self.goal: old}), ["aaaaaaaa"])
        self.assertEqual(verify("wrong"), [])
        self.assertEqual(verify("2" * 64, {self.goal: old}), [])
        self.assertEqual(verify(old, {}), [])
        self.assertEqual(verify(self.row["currentExamDataSha256"]), [])
