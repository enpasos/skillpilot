# SPDX-License-Identifier: Apache-2.0
"""Checks of the learning outcomes that the confirmed sprint goals name. Read every file at one revision."""

import ast
from functools import cache
import hashlib
import json
from pathlib import Path
import re

from goals_before_english_images import former_english_texts, goal_before_english_image

GYM = "curricula/DE/Gymnasium"
STATUS = "docs/qa-ci/status/curriculum-quality-status.json"
SUBJECTS = {
    "Mathematik": ("MM", "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced"),
    "Physik": ("PM", "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a"),
}
COUNTRIES = ("DE", *("DE-" + code for code in "BW BY BE BB HB HH HE MV NI NW RP SL SN ST SH TH".split()))
UNITS = f"{GYM}/quality/learning-units"
W1 = "scripts/config/w1-scored-payload-successors.json"
FROZEN = f"{UNITS}/w1-goal-scoped-reading-20261130-v1/frozen-goal-index.actual.json"
PILOTS = f"{UNITS}/math-physics-learning-flow-20261212-pilot-exams-v1"
SLIT = f"{UNITS}/math-physics-single-slit-232-20261212-v1"
EXAMS = {"1659e056": "Fadenpendel", "82feb329": "Induktion", "7e2017d0": "Polarisation",
         "11c964ff": "Motor und Transformator", "e1abfda1": "Einzelspalt"}
MATERIAL = f"{GYM}/materials/mathematik/he-q4-complex-numbers.json"
UNIT = "he-upper-4-q4-3-forms-arithmetic-equations"
CATALOG = f"{GYM}/canonical/DE_DEU_S_GYM_CANONICAL_"
# A different prompt or rubric needs another content review before it counts for this sprint.
QUESTION = "Kannst du aus eins die Zahl minus eins machen, indem du zweimal mit derselben Zahl multiplizierst?"
RUBRIC = ("Ohne den Kernnachweis oder bei einer ausdrücklich aufrechterhaltenen Fehlvorstellung "
          "dazu erhält dieser Teil 0 BE.")


@cache
def former_image_texts():
    return former_english_texts(Path(__file__).resolve().parents[1])


def exam_digest(exam):
    """The digest of an exam or of a whole goal. The English edition of a goal image has a reading of its own."""
    exam = goal_before_english_image(exam, former_image_texts())
    return hashlib.sha256(json.dumps(exam, ensure_ascii=False, separators=(",", ":")).encode()).hexdigest()


def check_physics(raw, path, registry, goals, frozen=None):
    """A changed exam counts only with a matching W1 entry, record and live payload."""
    if not raw:
        return []
    receipt = {"path": path, "sha256": hashlib.sha256(raw).hexdigest()}
    bindings = {(row["goalId"], row["frozenExamDataSha256"], row["currentExamDataSha256"])
                for row in registry.get("successors", []) if row.get("successorRecord") == receipt}
    verified = set()
    for row in json.loads(raw)["rows"]:
        goal = row["goalId"]
        exam = goals.get(goal, {}).get("examData")
        if not exam:
            continue
        digest = exam_digest(exam)
        previous = row["previousExamDataSha256"]
        if not re.fullmatch(r"[a-f0-9]{64}", previous) or frozen is not None and frozen.get(goal) != previous:
            continue
        if (goal, previous, digest) in bindings and previous != digest and row["currentExamDataSha256"] == digest:
            verified.add(goal[:8])
    return sorted(verified)


def opening(view, material, goal):
    def sections(nodes):
        for item in nodes:
            if item.get("id") == UNIT:
                yield item.get("children", [])
            yield from sections(item.get("children", []))

    unit = material.get("unit", {})
    identifier = unit.get("orientationGoalId")
    text = material.get("intro", {}).get("de", {})
    placements = list(sections(view.get("rootNodes", [])))
    return bool(identifier and goal.get("id") == identifier and goal.get("semanticKind") == "orientation"
                and unit.get("compositionNodeId") == UNIT and view.get("viewId") in unit.get("viewIds", [])
                and text.get("question") == QUESTION and text.get("promise") and len(placements) == 1 and placements[0]
                and placements[0][0].get("kind") == "goalEntry" and placements[0][0].get("goalId") == identifier
                and sum(item.get("goalId") == identifier for item in placements[0]) == 1)


def needs_every_part(scoring):
    """Every part withholds credit for a persistent misconception. Can the other points offset it?"""
    points = [step["points"] for step in scoring.get("steps", [])]
    return (len(points) > 1 and sum(points) == scoring.get("maxPoints")
            and all(RUBRIC in step.get("description", "") for step in scoring["steps"])
            and sum(points) - min(points) < scoring.get("passingPoints", 0) <= sum(points))


# Only an independently reviewed task in the actual course can count. A catalog
# entry or a successful attempt in a different jurisdiction is insufficient.
APPLICATIONS = (
    ("2.1", "motion_displacement", "physik", "092df3f3-a556-547b-a9cc-3c50e9bbedc2"),
    ("2.2", "cistern_peak", "mathematik", "9cad015d-6dad-5658-bf0e-84529d49dab4"),
)


def upper_profiles(land):
    """The joint enrolment needs both independently current source views."""
    gk, lk = (f"de-{land}-sekii-{level}" for level in ("gk", "lk"))
    return (("Grundkurs", gk), ("Leistungskurs", lk), ("GK und LK gemeinsam", (gk, lk)))


# A reviewed end-to-end route is independent of the earlier application review.
# Each route uses the existing course receipt format and its own review. For
# these reviews the binding includes the measured profiles as well as the inputs.
ROUTES = (
    ("2.1", "early_motion", "physik", "cd182a3c-be23-5f5a-87f6-0898ea16cb74",
     "Frühe Bewegungsmessung", (("Sachsen · Klasse 6", "de-sn-seki"), ("Saarland · Klasse 7", "de-sl-seki"))),
    ("2.1", "motion_st", "physik", "cd182a3c-be23-5f5a-87f6-0898ea16cb74",
     "Bewegungsmessung und Vorhersage in Sachsen-Anhalt",
     (("Sek I", "de-st-seki"), ("Gesamtkurs · GK", "de-st-gk"), ("Gesamtkurs · LK", "de-st-lk"))),
    ("2.1", "upper_bb", "physik", "092df3f3-a556-547b-a9cc-3c50e9bbedc2",
     "Vom Messversuch zur Beschleunigung in Brandenburg",
     upper_profiles("bb")),
    ("2.1", "upper_st", "physik", "235a6d5f-efc1-5c67-8cf4-c7301c82f6de",
     "Durchschnitt und Tachoanzeige in Sachsen-Anhalt",
     upper_profiles("st")),
    ("2.1", "upper_ni", "physik", "092df3f3-a556-547b-a9cc-3c50e9bbedc2",
     "Messunsicherheit in Niedersachsen", upper_profiles("ni")),
    ("2.1", "upper_nw", "physik", "092df3f3-a556-547b-a9cc-3c50e9bbedc2",
     "Digitale Messung in Nordrhein-Westfalen", upper_profiles("nw")),
    ("2.1", "upper_hb", "physik", "092df3f3-a556-547b-a9cc-3c50e9bbedc2",
     "Geschwindigkeitsbereich in Bremen", upper_profiles("hb")),
    ("2.2", "axes_st", "mathematik", "f4fda40d-dca5-510b-bd6d-f7874b3d7b9b",
     "Achsen und Funktionswerte vor der Anwendung in Sachsen-Anhalt",
     (("Sek I", "de-st-seki"), ("Gesamtkurs · GK", "de-st-gk"), ("Gesamtkurs · LK", "de-st-lk"))),
    ("2.2", "cistern_chat", "mathematik", "9cad015d-6dad-5658-bf0e-84529d49dab4",
     "Zisterne im Coach-Chat", (("Grundkurs", "de-by-sekii-gk"), ("Leistungskurs", "de-by-sekii-lk"))),
    ("2.2", "balance_credit", "mathematik", "9cad015d-6dad-5658-bf0e-84529d49dab4",
     "Bestandsrechnung getrennt nachweisen", (("Hessen · Leistungskurs", "de-he-sekii-lk"), ("Berlin · Leistungskurs", "de-be-sekii-lk"))),
    ("1.2.Q4", "complex_credit", "mathematik", "95445a98-d6c5-53e5-b4d9-b11e8a0ea962",
     "Gemeinsamer Abschluss und Matrixdarstellung", (("Grundkurs", "de-he-sekii-gk"), ("Leistungskurs", "de-he-sekii-lk"))),
)


# Bind the positive reviews to the exact task, handout and independent
# evidence. The course tests can regenerate placement receipts, not an approval.
REVIEWS = "scripts/config/progress-dashboard-reviews.json"


def reviewed_applications(read):
    """Use the pins of the measured revision, even if the server started before a merge."""
    data = read(REVIEWS)
    if data is not None:
        return json.loads(data)
    # Older commits stored the pins in a literal. Never run code from the measured tree.
    legacy = read("scripts/progress_sprint_evidence.py")
    if legacy:
        for node in ast.parse(legacy).body:
            if isinstance(node, ast.Assign) and any(isinstance(t, ast.Name) and t.id == "REVIEWED_APPLICATIONS"
                                                   for t in node.targets):
                return ast.literal_eval(node.value)
    return {}


def review_digest(task, review, files):
    content = json.dumps([task, review, files], sort_keys=True, separators=(",", ":"))
    return hashlib.sha256(content.encode()).hexdigest()


def covers_path(task_id, catalogs, bindings):
    """Check all actual prerequisites in their own subject, including cross-subject steps."""
    remaining, visited = [task_id], set()
    while remaining:
        key = remaining.pop()
        if key in visited:
            continue
        visited.add(key)
        for subject, catalog in catalogs.items():
            if key in catalog:
                goal = catalog[key]
                if bindings.get(subject, {}).get(key) != exam_digest(goal):
                    return False
                remaining.extend(goal.get("requires", []))
                break
        else:
            return False
    return True


def application_cases(read, subject, task_id, *, route=None, profiles=()):
    """Match the course test's inputs to this revision. Do not infer a projected role from a raw goal entry."""
    key = route or task_id
    base = f"{UNITS}/applications/{key}"
    path = base + ".actual.json"
    receipt = json.loads(read(path) or b"{}")
    offers = receipt.get("offers", {})
    valid = False

    def catalog(name):
        data = json.loads(read(CATALOG + name.upper() + ".de.json") or b"{}")
        return {g["id"]: g for g in data.get("goals", [])}

    def current_source(source, digest):
        if not source.startswith(GYM + "/") or ".." in source.split("/") or not source.isprintable():
            return False
        data = read(source)
        return bool(data) and hashlib.sha256(data).hexdigest() == digest

    # These groups share the lesson but each jurisdiction has its own maths prerequisites.
    grouped = route in ("upper_tacho", "upper_acceleration")
    maths = f"{GYM}/composition-views/mathematik/"

    if offers:
        goals = catalog(subject)
        task = goals.get(task_id, {})
        exam = task.get("examData", {})
        score = exam.get("scoring", {})
        points = [step["points"] for step in score.get("steps", [])]
        inputs = receipt.get("goals", {})
        files = receipt.get("files", {})
        other = receipt.get("foreignGoals", {})
        catalogs = {subject: goals}
        bindings = {subject: inputs}
        if subject == "physik":
            catalogs["mathematik"] = catalog("mathematik")
            bindings["mathematik"] = other.get("mathematik", {})
        review = read(base + ".md")
        valid = (exam.get("reviewStatus") == "released" and bool(task.get("requires"))
                 and bool(points) and sum(points) == score.get("maxPoints")
                 and sum(points) - min(points) < score.get("passingPoints", 0) <= sum(points)
                 and bool(review) and receipt.get("review") == hashlib.sha256(review).hexdigest()
                 and exam.get("sourceArtifactPath") in files
                 and reviewed_applications(read).get(key) == review_digest(
                     exam_digest(task), receipt["review"], receipt if route else files)
                 and all(current_source(source, digest) for source, digest in files.items()
                         if not (grouped and source.startswith(maths)))
                 and set(other) == set(catalogs) - {subject}
                 and covers_path(task_id, catalogs, bindings))

        # A route includes teaching and later transfer beyond the first task's closure.
        if valid and route:
            registry = json.loads(read("curricula/unit-learning-materials.json") or b"{}")
            materials = registry.get("materials", [])
            shared = registry.get("goalExercises", [])
            def registered(path):
                entry = path.removeprefix("curricula/")
                if entry in receipt.get("goalExercises", []):
                    return shared.count(entry) == 1 and entry not in materials
                return materials.count(entry) == 1 and entry not in shared

            valid = (all(name in catalogs[owner] and exam_digest(catalogs[owner][name]) == digest
                         for owner, entries in bindings.items() for name, digest in entries.items())
                     and all(registered(path)
                             for path in files if path.startswith(GYM + "/materials/")))

    def checked(view):
        if grouped:
            name = view.replace("de-de-gym-", "de-de-").replace("-physics-", "-")
            path = f"{maths}{name}.view.json"
            if not current_source(path, files.get(path)):
                return False
        return current_source(f"{GYM}/composition-views/{subject}/{view}.view.json", offers.get(view))

    if route:
        for label, view in profiles:
            # The signed joint review covers the merged tree. Either input can invalidate it.
            required = {view} if isinstance(view, str) else set(view)
            if route == "complex_credit":
                # Both milestones cover every reviewed view at that level, including G8/G9.
                course = view.rsplit("-", 1)[-1]
                required.update(name for name in offers if course in name.split("-"))
            yield label, valid and all(checked(name) for name in required), base + ".md"
        return
    for land, label in (("he", "Hessen"), ("by", "Bayern"), ("be", "Berlin")):
        courses = ("seki",) if subject == "physik" and land == "by" else ("sekii-gk", "sekii-lk")
        yield label, valid and all(checked(f"de-{land}-{course}") for course in courses), base + ".md"


CART = "DE/Gymnasium/materials/physics/motion-cart.json"
TANGENT = "DE/Gymnasium/materials/physics/motion-tangent.json"
MOTION = (
    ("Messung", "ce431132-dfc4-42c2-aff6-bd72035190f8", 115),
    ("Gleichförmigkeit", "971beafa-6ba5-4c82-ac8b-7ebf66eec3dd", 114),
    ("Umkehr", "1e459a1b-4159-5049-84eb-9928129c1610", 114),
)
INSTANT = "bf8517a9-142b-5789-826a-767f3b277998"


def motion_checks(document):
    """Count optional practice in selectable courses, independently of unit acceptance."""
    registry = document("curricula/unit-learning-materials.json")
    shared = [row["goalIds"] for row in registry.get("sharedUnitExercises", []) if row["material"] == CART]
    shared_goals = shared[0] if len(shared) == 1 and registry.get("materials", []).count(CART) == 1 else []
    cart = document("curricula/" + CART) if shared_goals else {}
    tangent = document("curricula/" + TANGENT) if registry.get("goalExercises", []).count(TANGENT) == 1 else {}
    physics = SUBJECTS["Physik"][1]

    def bilingual(source, goal):
        rows = [ex for ex in source.get("exercises", []) if ex["goalId"] == goal]
        return (source.get("unit", source).get("landscapeId") == physics and len(rows) == 1
                and all(rows[0].get(lang, {}).get(field, "").strip()
                        for lang in ("de", "en") for field in ("prompt", "hint", "solution")))

    # Older revisions already have the tangent exercise but predate both per-offering checks.
    status = document(STATUS) if "sharedUnitExercises" in registry else {}
    units = [unit for subject in status.get("curricula", []) if subject["landscapeId"] == physics
             for unit in (subject.get("learningFlow") or {}).get("units", []) if unit["id"] == "S1.06"]
    # G8 and G9 can share one projection. Internal QA variants have no offering IDs.
    pairs = [(key, p.get("practiceGoalIds", [])) for p in (units[0]["projections"] if len(units) == 1 else [])
             for key in p.get("offeringIds", [])]
    offers = dict(pairs)
    if len(offers) != len(pairs) or any(not key.startswith(physics + "|") for key in offers):
        offers.clear()

    def covered(goal, keys, excluded=()):
        return all(isinstance(offers.get(key), list) and offers[key].count(goal) == (0 if key in excluded else 1)
                   for key in keys)

    # In the Saarland lower stage the cart stops after the measurement.
    early = physics + "|DE-SL|SekI|G9|-"
    common = []
    for label, goal, total in MOTION:
        excluded = {early} if total == 114 else set()
        valid = (shared_goals.count(goal) == 1 and bilingual(cart, goal)
                 and len(offers) == 115 and early in offers and covered(goal, offers, excluded))
        common.append((f"{label} · {total} Angebote", valid, "curricula/" + CART))

    instant = []
    for profile in ("GK", "LK", "GK+LK"):
        keys = {f"{physics}|{country if country != 'DE' else 'DE-default'}|SekII|-|{profile}" for country in COUNTRIES}
        valid = bilingual(tangent, INSTANT) and covered(INSTANT, keys)
        instant.append((f"{profile} · 17 Angebote", valid, "curricula/" + TANGENT))
    return [("2.1", "motion_common", "Freiwillige Wagenübungen auf Deutsch und Englisch", common),
            ("2.1", "motion_instant", "Momentan- und Durchschnittsgeschwindigkeit in der Oberstufe", instant)]


def route_checks(read, document):
    """Reuse the existing signed course checks and keep both stage choices distinguishable."""
    full_courses = {"upper_bb": "Brandenburg", "upper_hb": "Bremen", "upper_ni": "Niedersachsen",
                    "upper_nw": "Nordrhein-Westfalen"}
    axes = []
    cart = {}
    for node, kind, subject, task, label, profiles in ROUTES:
        extra = ()
        if kind in full_courses:
            land = kind.removeprefix("upper_")
            extra = (("Beide Stufen", (f"de-{land}-gk", f"de-{land}-lk")),)
        cases = list(application_cases(read, subject, task, route=kind, profiles=profiles + extra))
        yield node, kind, label, cases[:len(profiles)]
        if kind == "early_motion":
            files = document(f"{UNITS}/applications/early_motion.actual.json").get("files", {})
            # Older receipts checked the early experiment in Physics alone.
            for code, name in (("ni", "Niedersachsen"), ("nw", "Nordrhein-Westfalen"), ("sn", "Sachsen")):
                bound = all(f"{GYM}/composition-views/{course}/de-{code}-{level}.view.json" in files
                            for course in ("mathematik", "physik") for level in ("seki", "gk", "lk"))
                axes.append((name, bound and cases[0][1], cases[0][2]))
        if kind in full_courses:
            cart[kind] = (full_courses[kind], all(ok for _, ok, _ in cases), cases[0][2])

    # The source views alone cannot prove GK+LK. Check all six exact choices.
    if any(ok for _, ok, _ in cart.values()):
        physics = SUBJECTS["Physik"][1]
        units = [u for c in document(STATUS).get("curricula", []) if c["landscapeId"] == physics
                 for u in c.get("learningFlow", {}).get("units", []) if u["id"] == "S1.06"]
        checked = [key for p in (units[0]["projections"] if len(units) == 1 else [])
                   if p.get("accepted") is True for key in p.get("offeringIds", [])]
        for kind, (name, ok, link) in cart.items():
            code = kind.removeprefix("upper_").upper()
            expected = (f"{physics}|DE-{code}|{stage}|{duration}|{course}"
                        for stage, duration in (("SekII", "-"), ("CrossStage", "G8" if code == "HB" else "-"))
                        for course in ("GK", "LK", "GK+LK"))
            cart[kind] = (name, ok and all(checked.count(key) == 1 for key in expected), link)
    yield "2.1", "axes_first", "Achsen vor dem ersten Weg-Zeit-Diagramm", axes
    yield "2.1", "cart_both", "Dieselbe Wagenfahrt bei beiden Einstiegen", list(cart.values())


TACHO = "235a6d5f-efc1-5c67-8cf4-c7301c82f6de"


def rests_on_blocks(read):
    """Without a Land the cart rests on the M9 evidence of its blocks once the individual checks have left its views."""
    view = read(f"{GYM}/composition-views/physik/de-de-gym-sekii-physics-gk.view.json")
    return bool(view) and TACHO.encode() not in view


def shared_motion_checks(read, document):
    """Report each real course choice once. A common receipt still needs every projected result."""
    groups = (
        ("upper_tacho", TACHO, "Tachoanzeige begründen",
         (("de", "Ohne Landeswahl"), ("mv", "Mecklenburg-Vorpommern"), ("sh", "Schleswig-Holstein"),
          ("sl", "Saarland · Oberstufe"), ("sn", "Sachsen · Oberstufe"))),
        ("upper_acceleration", "092df3f3-a556-547b-a9cc-3c50e9bbedc2", "Von der Geschwindigkeit zur Beschleunigung",
         (("hh", "Hamburg"), ("rp", "Rheinland-Pfalz"), ("th", "Thüringen"))),
    )
    physics = SUBJECTS["Physik"][1]
    units = [u for c in document(STATUS).get("curricula", []) if c["landscapeId"] == physics
             for u in (c.get("learningFlow") or {}).get("units", []) if u["id"] == "S1.06"]
    offers = [key for p in (units[0]["projections"] if len(units) == 1 else [])
              if p.get("accepted") is True for key in p.get("offeringIds", [])]
    # The same cart and the same three exams can start before the upper years.
    # Retain the previous sprint's scope. Every selection needs its actual placement.
    for route, task, title, countries in groups:
        profiles = []
        complete = {}
        for land, label in countries:
            stages = ("SekII",) if land in {"sl", "sn"} else ("SekII", "CrossStage")
            jurisdiction = "DE-default" if land == "de" else "DE-" + land.upper()
            duration = "G8" if land in {"mv", "hh", "th"} else "-"
            ids = [f"{physics}|{jurisdiction}|{stage}|{duration if stage == 'CrossStage' else '-'}|{course}"
                   for stage in stages for course in ("GK", "LK", "GK+LK")]
            complete[label] = all(offers.count(key) == 1 for key in ids)
            names = []
            for stage in stages:
                term = "sekii-" if stage == "SekII" else ""
                prefix = "de-de-gym-" + term + "physics-" if land == "de" else "de-" + land + "-" + term
                names.extend(prefix + level for level in ("gk", "lk"))
            profiles.append((label, tuple(names)))
        cases = application_cases(read, "physik", task, route=route, profiles=profiles)
        # The accepted choices without a Land already carry the M9 of every block (learningFlowQuality.ts).
        own = {dict(countries).get("de")} if rests_on_blocks(read) else set()
        yield "2.1", route, title, [(name, (ok or name in own) and complete[name], link) for name, ok, link in cases]
        if route != "upper_acceleration":
            continue

        transfer = []
        for state, duration, label in (("be", "-", "Berlin"), ("by", "G9", "Bayern"),
                                        ("bw", "G8", "Baden-Württemberg · G8"), ("bw", "G9", "Baden-Württemberg · G9")):
            prefix = f"{physics}|DE-{state.upper()}|"
            names = [f"de-{state}-gk", f"de-{state}-lk"]
            choices = [f"CrossStage|{duration}|{course}" for course in ("GK", "LK", "GK+LK")]
            if state == "be":
                names.extend(["de-be-sekii-gk", "de-be-sekii-lk"])
                choices.extend(f"SekII|-|{course}" for course in ("GK", "LK", "GK+LK"))
            else:
                names.append(f"de-{state}-seki")
                choices.append(f"SekI|{duration}|-")
            transfer.append((label, tuple(names)))
            complete[label] = all(offers.count(prefix + key) == 1 for key in choices)
        cases = application_cases(read, "physik", task, route=route, profiles=transfer)
        regular = [(name, ok and complete[name], link) for name, ok, link in cases]
        # The same five skills can serve as preparation without a cart exam or deck.
        required = [f"{physics}|DE-RP|SekI|-|-", *(
            f"{physics}|DE-{land}|SekII|-|{level}" for land in ("BY", "BW") for level in ("GK", "LK", "GK+LK"))]
        report = f"{UNITS}/applications/upper_ramp.md"
        valid = all(offers.count(key) == 1 for key in required) and (
            reviewed_applications(read).get("ramp") == ramp_digest(read, report))
        yield "2.1", "cart_transfer", "Von der Umkehr zur Beschleunigung", [
            *regular, ("Rampe als Vorbereitung · 7 Angebote", valid, report)]


def ramp_digest(read, report):
    tests = "backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/ClaudeV1"
    reviews = f"{UNITS}/math-physics-learning-flow-20261214-upper-motion-v1"
    files = [f"{GYM}/materials/physics/motion-acceleration.json", f"{UNITS}/applications/chat-ramp.json",
             f"{reviews}/assessment-ramp.md", f"{reviews}/review-ramp.json",
             tests + "MotionPreparationIntegrationTest.java", tests + "SectionWalkSupport.java"]
    for subject in ("physik", "mathematik"):
        base = f"{GYM}/composition-views/{subject}/de-"
        files.extend(base + f"{land}-sekii-{level}.view.json" for land in ("by", "bw") for level in ("gk", "lk"))
        files.extend(base + f"rp-seki{suffix}.view.json" for suffix in (("",) if subject == "physik" else ("-g8", "-g9")))
    return review_digest("ramp", hashlib.sha256(read(report) or b"").hexdigest(),
                         {f: hashlib.sha256(read(f) or b"").hexdigest() for f in files})


SERVICE = "backend/src/main/java/com/skillpilot/backend/service/"
BLOCK_ASSESSMENT = SERVICE + "BlockAssessment.java"


def motion_services(read):
    """Include the block completion rule from its first revision onward."""
    learner = SERVICE + "LearnerService.java"
    return (learner, BLOCK_ASSESSMENT) if read(BLOCK_ASSESSMENT) is not None else (learner,)


def first_measurement_checks(read, document, routes):
    """Check both visits on one account. Test execution is a separate CI result."""
    registry = document("curricula/unit-learning-materials.json")
    pins = reviewed_applications(read)
    lessons = []
    later = []
    for subject, file, targets in (
        ("Mathematik", "mathematik/motion-coordinates", (("Achsen und Einheiten", "80c232f1"),
                                                         ("Messpunkte und Verbindungen", "25593605"),
                                                         ("Steigung und Startort", "af3d6bff"))),
        ("Physik", "physics/motion-reading", (("Bewegung und Messgenauigkeit", "ae67bcf1"),
                                               ("Mittlere Änderung", "13b338eb"))),
    ):
        source = f"{GYM}/materials/{file}.json"
        registered = registry.get("goalExercises", []).count(source.removeprefix("curricula/")) == 1
        data = document(source) if registered else {}
        for label, prefix in targets:
            matches = [row for row in data.get("exercises", []) if row["goalId"].startswith(prefix)]
            ok = (len(matches) == 1 and data["landscapeId"] == SUBJECTS[subject][1]
                  and pins.get(matches[0]["goalId"]) == review_digest(matches[0]["goalId"], data["landscapeId"], matches[0]))
            section = later if prefix in {"af3d6bff", "13b338eb"} else lessons
            section.append((label, ok, source))
    yield "2.1", "first_diagram", "Vom Messpunkt zur Fahrt", lessons

    report = f"{UNITS}/applications/first_diagram.md"
    continuation = f"{UNITS}/applications/upper_two_visits.md"
    root = "backend/src/"
    tests = root + "test/java/com/skillpilot/backend/connectors/claude/v1/mcp/ClaudeV1"
    files = (*motion_services(read),
             tests + "FirstMeasurementIntegrationTest.java", tests + "SectionWalkSupport.java",
             f"{UNITS}/math-physics-learning-flow-20261214-st-motion-v1/chat-seki.json",
             f"{UNITS}/applications/chat-measurement-sl.json",
             f"{UNITS}/applications/chat-two-visits.json", continuation)

    def checksum(path):
        return hashlib.sha256(read(path) or b"").hexdigest()
    valid = (all(ok for _, ok, _ in lessons + later) and pins.get("first_measurement") ==
             review_digest("first_measurement", checksum(report), {path: checksum(path) for path in files}))
    physics = SUBJECTS["Physik"][1]
    units = [u for c in document(STATUS).get("curricula", []) if c["landscapeId"] == physics
             for u in (c.get("learningFlow") or {}).get("units", []) if u["id"] == "S1.06"]
    offers = [key for profile in (units[0]["projections"] if len(units) == 1 else [])
              if profile.get("accepted") is True for key in profile.get("offeringIds", [])]
    checked = {kind: dict((label, ok) for label, ok, _ in cases) for _, kind, _, cases in routes}
    courses = []
    for land, track, route, case, label in (
        ("SN", "G8", "early_motion", "Sachsen · Klasse 6", "Sachsen · Klasse 6"),
        ("SL", "G9", "early_motion", "Saarland · Klasse 7", "Saarland · Klasse 7"),
        ("ST", "G8", "motion_st", "Sek I", "Sachsen-Anhalt · Klasse 6"),
    ):
        required = [f"{physics}|DE-{land}|SekI|{track}|-"]
        required.extend(f"{physics}|DE-{land}|CrossStage|{track}|{course}" for course in ("GK", "LK", "GK+LK"))
        accepted = all(offers.count(key) == 1 for key in required)
        courses.append((label, valid and accepted and checked.get(route, {}).get(case, False), continuation))
    yield "2.1", "first_measurement", "Von der ersten Messung bis zum Tacho im selben Konto", courses


ACCELERATION = f"{UNITS}/math-physics-learning-flow-20261216-acceleration-v1/assessment"
ACCELERATION_CASES = (
    ("motion_change", "Film", "3c5bfda6-7bce-5857-ba47-51e2f367a034",
     "Wann kehrt der Wagen um?", "Film und eigener Versuch in den Kursangeboten", "Bayern"),
    ("motion_handover", "Handover", "627f0953-1c61-5215-922e-158b39b78428",
     "Ort und Geschwindigkeit bei der Übergabe", "107 Angebote mit Übergabe · 7 zur Vorbereitung · 13 ohne diesen Schritt",
     "Grundkurs in Hessen und ohne Landeswahl"),
)
NATIVE_CHECK = "app/scripts/testMathPhysicsNativeInventory.ts"
MOTION_CHAT = "backend/src/test/java/com/skillpilot/backend/connectors/claude/v1/mcp/ClaudeV1"


CAMERA = f"{UNITS}/math-physics-learning-flow-20261216-camera-v1"
CAMERA_ID = "eb19a416-1df6-5016-b7ef-1f0b99d42c46"
CAMERA_TASK = f"{GYM}/assessments/physik/motion-camera-20261216-v1/camera.md"
CAMERA_CHAT = MOTION_CHAT + "MotionClosingIntegrationTest.java"
CAMERA_TRACE = f"{UNITS}/applications/chat-motion-closing.json"
CAMERA_PLANS = MOTION_CHAT.removesuffix("ClaudeV1") + "MathPhysicsPlanReplayIntegrationTest.java"


def camera_receipts(document, goals, files, full_views, on_blocks):
    """Reuse the reviewed task, the measured choices and the two automated Coach cases."""
    goal = goals[CAMERA_ID]
    exam = goal.get("examData", {})
    score = exam.get("scoring", {})
    steps = score.get("steps", [])
    review = document(CAMERA + "/review.json")
    closing = review.get("closing", {})
    probe = closing.get("scoringProbe", {})
    findings = review.get("findings", {})
    skills = [key for _, key, _ in MOTION] + [INSTANT]
    task = files((CAMERA_TASK, CAMERA + "/assessment.md"))
    result = {}
    if (exam.get("reviewStatus") == "released" and exam.get("sourceArtifactPath") == CAMERA_TASK
            and exam.get("coveredGoalIds") == skills and goal.get("requires") == skills[-2:]
            and closing.get("taskId") == CAMERA_ID and all(task.values())):
        result["camera_task"] = review_digest(exam_digest(goal), CAMERA_ID, task)
    if (probe.get("taskId") == CAMERA_ID
            and findings.get("assessment", {}).get("outcome") == "passed"
            and [step.get("points") for step in steps] == [10] * 6
            and score.get("maxPoints") == probe.get("validAlternative") == 60
            and score.get("passingPoints") == 51 and probe.get("minorSlip") == 59.5
            and probe.get("omissions") == [{"performanceId": name, "pointsOtherwiseFull": 50} for name in (
                "own-protocol", "signed-intervals", "uniform-model", "instantaneous-speed", "start-from-end", "frame-count")]):
        result["camera_scoring"] = review_digest(CAMERA_ID, findings["assessment"], probe)

    # Count actual choices. One profile can have two durations, while the catalog and internal tests have none.
    physics = SUBJECTS["Physik"][1]
    units = [u for c in document(STATUS).get("curricula", []) if c["landscapeId"] == physics
             for u in (c.get("learningFlow") or {}).get("units", []) if u["id"] == "S1.06"]
    profiles = units[0]["projections"] if len(units) == 1 and (on_blocks or units[0].get("accepted") is True) else []
    if on_blocks:
        # A changed block loses its M9 without stopping any change (Product Owner, 18 December 2026).
        # Count the places of the choices that rest on blocks, not their present M9.
        profiles = [{**p, "accepted": True} if p["key"].startswith("de-de-") else p for p in profiles]
    offers = [k for p in profiles for k in p.get("offeringIds", [])]
    complete = [p for p in profiles if set(p["key"].split(":")[0].split("+")) <= full_views]
    singles = goal.get("extendedData", {}).get("individualAssessmentGoalIds", [])
    registry = document("curricula/unit-learning-materials.json")
    lessons = [CART, *(f"DE/Gymnasium/materials/physics/{name}.json" for name in
                       ("motion-measurement", "he-e1-motion-practice", "he-e1-uniform-motion"))]
    course = files((CAMERA + "/review.json", "app/scripts/lib/learningFlowInventory.ts",
                    "app/scripts/testLearningFlowInventory.ts", "curricula/" + TANGENT,
                    *("curricula/" + path for path in lessons)))
    plans = files((SERVICE + "LearnerService.java", BLOCK_ASSESSMENT,
                   "backend/src/test/java/com/skillpilot/backend/service/BlockAssessmentTest.java", CAMERA_PLANS))
    if (len(full_views) == 32 and len(complete) == 48 and sum(len(p["offeringIds"]) for p in complete) == 45
            and len(offers) == len(set(offers)) == len(profiles) == 115 and all(course.values())
            and all(registry.get("materials", []).count(path) == 1 for path in lessons)
            and registry.get("goalExercises", []).count(TANGENT) == 1
            and {p["key"] for p in profiles} == set(review.get("profiles", {}))
            and all(p.get("accepted") is True for p in profiles)
            and all(set(skills) <= set(p.get("practiceGoalIds", [])) for p in complete)
            and all(key in goals for key in skills)):
        shared = [item for item in registry.get("sharedUnitExercises", []) if item.get("material") == CART]
        result["camera_courses"] = review_digest([exam_digest(goals[key]) for key in skills], [profiles, shared], course)
    if (all(plans.values()) and len(singles) == 4 and all(key in goals for key in singles)
            and all(goals[key].get("examData", {}).get("reviewStatus") == "released" for key in singles)):
        result["camera_plans"] = review_digest(CAMERA_ID, [exam_digest(goals[key]) for key in singles], plans)

    chat = files((CAMERA_TRACE, CAMERA_CHAT, MOTION_CHAT + "SectionWalkSupport.java", SERVICE + "srs/SrsCardScope.java"))
    if all(chat.values()) and closing.get("chatRuns") == [
            {"autoPilot": flag, "chatOnly": True, "automated": True, "trace": CAMERA_TRACE} for flag in (False, True)]:
        result["camera_chat"] = review_digest(CAMERA_ID, closing["chatRuns"], chat)
    return result


def acceleration_receipts(read, document, *, camera=False):
    """Fingerprint the reviewed cases. Test execution is a separate CI result, never an M8 or human award."""
    def checksum(path):
        data = read(path)
        return hashlib.sha256(data).hexdigest() if data else None

    def files(paths):
        return {path: checksum(path) for path in paths}

    # The 90 authored views feed 127 selectable offerings. Use the same input set as
    # the placement regression, including both unchanged Hessian lower-stage views.
    earlier = document(f"{UNITS}/math-physics-learning-flow-20261216-motion-v1/k4-current-offer.successor.actual.json")
    delta = "scripts/test_generate_laender_physics_stage_views.acceleration.json"
    changes = document(delta)
    views = {row["path"]: changes.get(row["path"].split("/")[-1], {}).get("currentSha256", row["sha256"])
             for row in earlier.get("viewBindings", [])}
    checks = files((delta, "scripts/test_generate_laender_physics_stage_views.py", NATIVE_CHECK,
                    "app/scripts/reportMathPhysicsNativeInventory.ts", "app/src/generated/gymnasiumDurationOfferings.ts",
                    CATALOG + "OVERVIEW.de.json"))
    # Keep the original acceleration snapshot. Later view editions must bind both
    # snapshots to the same 90 paths and match the current K4 inventory byte for byte.
    source = document("scripts/config/physics-arrow-current-receipts.json").get("k4CurrentOffer", "")
    rows = (document(source).get("viewBindings", []) if isinstance(source, str) and source.startswith(UNITS + "/")
            and source.endswith("/k4-current-offer.successor.actual.json")
            and source.isprintable() and ".." not in source else [])
    current = {row.get("path"): row.get("sha256") for row in rows if isinstance(row, dict)}
    if current != views:
        checks.update(files(("scripts/generate_hessen_physics_stage_views.py",)))
    # Collect the complete view IDs while verifying the exact same bytes, once per revision.
    full_views = set()

    def matches(path, expected):
        data = read(path)
        if not data or hashlib.sha256(data).hexdigest() != expected:
            return False
        if camera and CAMERA_ID.encode() in data:
            full_views.add(json.loads(data)["viewId"])
        return True

    result = {}
    if (len(views) == len(rows) == 90 and current.keys() == views.keys() and all(checks.values()) and all(
            path.startswith(f"{GYM}/composition-views/physik/") and path.isprintable() and ".." not in path
            and expected and matches(path, expected) for path, expected in current.items())):
        snapshots = views if current == views else [views, current]
        result["motion_places"] = review_digest("motion_places", snapshots, checks)

    goals = {g["id"]: g for name in ("PHYSIK", "MATHEMATIK")
             for g in document(CATALOG + name + ".de.json").get("goals", [])}
    if camera and CAMERA_ID in goals:
        result.update(camera_receipts(document, goals, files, full_views, rests_on_blocks(read)))
    receipt = document(ACCELERATION + "/graded-additions.actual.json")
    if receipt.get("reviewAuthority") != "independent-ai-review":
        return result
    registered = document("curricula/unit-learning-materials.json").get("goalExercises", [])
    corrections = document(ACCELERATION.removesuffix("/assessment") + "/exercise-corrections.actual.json").get("corrections", [])

    def accepted(source):
        """An exercise corrected later counts only in the edition that a reading of its block confirmed.

        app/scripts/lib/correctedExercise.ts applies the same rule."""
        matches = [c for c in corrections if c["path"] == source["path"] and c["gradedSha256"] == source["sha256"]]
        if not matches:
            return source["sha256"]
        reading = matches[0]["confirmedBy"]
        confirmed = (len(matches) == 1 and reading.startswith(f"{GYM}/quality/building-blocks/") and ".." not in reading
                     and (read(reading) or b"").startswith(b"Verdict: confirmed\n"))
        return matches[0]["currentSha256"] if confirmed else None

    for key, name, task, *_ in ACCELERATION_CASES:
        rows = [r for r in receipt.get("additions", []) if r["goalId"] == task]
        if len(rows) != 1 or task not in goals:
            continue
        row, goal = rows[0], goals[task]
        exam = goal.get("examData", {})
        if not {"exercise", "skillGoalId", "sourceArtifact", "independentReview", "releasedGoalSha256"} <= row.keys():
            continue
        practice = [row["exercise"]]
        pending = [task]
        if name == "Film":
            # The physical experiment and its own assessment remain distinct from interpreting the film.
            pending.extend(["327d1635-b6fe-546d-a779-3c82b57b6f62", "7c2a3450-9b82-54e6-b302-358a964b34ec"])
            practice.extend(r for r in receipt.get("goalExercises", [])
                            if r.get("path", "").endswith("/motion-windows.json"))
            if len(practice) != 2:
                continue
        bindings = {}
        while pending:
            identifier = pending.pop()
            if identifier not in bindings and identifier in goals:
                bindings[identifier] = exam_digest(goals[identifier])
                pending.extend(goals[identifier].get("requires", []))
        sources = [*practice, row["sourceArtifact"], row["independentReview"], *row.get("decks", [])]
        if (row["releasedGoalSha256"] == exam_digest(goal) and exam.get("reviewStatus") == "released"
                and goal.get("requires") == exam.get("coveredGoalIds") == [row["skillGoalId"]]
                and all(registered.count(r.get("path", "").removeprefix("curricula/")) == 1 for r in practice)
                and all(r.get("path", "").startswith(GYM + "/") and r["path"].isprintable()
                        and ".." not in r["path"]
                        and r.get("sha256") and checksum(r["path"]) == accepted(r) for r in sources)):
            result[key] = review_digest(task, bindings, [row, practice])
        chat = files((MOTION_CHAT + "Motion" + name + "IntegrationTest.java", MOTION_CHAT + "SectionWalkSupport.java",
                      *motion_services(read), SERVICE + "srs/SrsCardScope.java"))
        deck = "motion_mean_acceleration" if name == "Film" else "mechanics_ephase"
        for lang in ("de", "en"):
            file = f"de_gymnasium_physics_flashcards_{deck}.{lang}.json"
            source = f"{GYM}/memory-decks/{file}"
            chat[source] = checksum(source)
            if checksum("app/public/data/" + file) != chat[source]:
                chat[source] = None
        if all(chat.values()):
            result[key + "_chat"] = review_digest(task, name, chat)
    return result


def film_role_label(read, task):
    """Distinguish the two reviewed editions after verifying motion_places against all 90 views."""
    # Moving the national experiment to E1 adds GK, LK and their joint selection,
    # removes one Sek I offer and leaves the combined course and all Länder intact.
    # Since 25 December 2026 the block of these six choices closes with a task of its own.
    prefix = f"{GYM}/composition-views/physik/de-de-gym-"
    stages = tuple(task.encode() in (read(prefix + suffix + ".view.json") or b"")
                   for suffix in ("seki-physics", "sekii-physics-gk", "sekii-physics-lk"))
    counts = {(True, False, False): (8, 107, 12), (False, True, True): (10, 104, 13)}.get(stages)
    if counts:
        return "{} Angebote mit Film und eigenem Versuch · {} zur Vorbereitung · {} ohne diesen Schritt".format(*counts)
    if not any(stages) and all(read(prefix + suffix + ".view.json") for suffix in ("sekii-physics-gk", "sekii-physics-lk")):
        return ("4 Angebote mit Film und eigenem Versuch · 6 mit eigenem Versuch und der Aufgabe des Bausteins · "
                "104 zur Vorbereitung · 13 ohne diesen Schritt")


def acceleration_checks(read, document, *, camera=False):
    pins = reviewed_applications(read)
    present = any(k in pins for k, *_ in ACCELERATION_CASES) or "camera_task" in pins
    actual = acceleration_receipts(read, document, camera=camera) if present else {}

    def valid(key):
        return bool(actual.get(key) and actual[key] == pins.get(key))

    for key, name, task, title, roles, course in ACCELERATION_CASES:
        verified = valid(key)
        if name == "Film" and verified and valid("motion_places"):
            roles = film_role_label(read, task) or roles
        yield "2.1", key, title, [
            ("Übung und unabhängige KI-Prüfung der Aufgabe", verified, f"{ACCELERATION}/{name.lower()}-review.md"),
            (roles, verified and valid("motion_places"), NATIVE_CHECK),
            (f"Coach-Prüffall hinterlegt · {course} · mit und ohne AutoPilot", verified and valid("motion_places") and valid(key + "_chat"),
             MOTION_CHAT + "Motion" + name + "IntegrationTest.java"),
        ]

    if not camera:
        return
    task = valid("camera_task")
    scored = task and valid("camera_scoring")
    course = scored and valid("motion_places") and valid("camera_courses")
    protected = course and valid("camera_plans")
    yield "2.1", "camera_task", "Den Startort der Kamera selbst ermitteln", [
        ("Eigene Messung, Rückrechnung und Deutung der Bildfolge", task, CAMERA_TASK),
        ("Ohne eine der sechs Leistungen bleiben höchstens 50 von 60 Punkten. 51 sind nötig.",
         scored, CAMERA + "/assessment.md"),
    ]
    yield "2.1", "camera_courses", "Eine gemeinsame Abschlussaufgabe", [
        ("45 vollständige Angebote mit der Kamera · 70 mit Teilumfang oder Vorbereitung",
         course, "app/scripts/testLearningFlowInventory.ts"),
        ("Vier Einzelaufgaben und frühere Pläne bleiben erhalten", protected, CAMERA_PLANS),
        ("Automatisierter Coach-Prüffall im Kurs ohne Land mit und ohne AutoPilot",
         protected and valid("camera_chat"), CAMERA_CHAT),
    ]


PATH_A = f"{UNITS}/math-physics-learning-flow-20261216-path-a-v1"
PATH_A_CHAT = MOTION_CHAT + "PathAIntegrationTest.java"
PATH_A_REVIEW = "app/scripts/lib/pathAAssessmentReview.ts"


def path_a_receipts(read, document):
    """Reuse the reviewed editions and their dependencies. Never infer a chat run from test code."""
    rows = document(PATH_A + "/assessments.actual.json")
    proof = document(PATH_A + "/review-bindings.actual.json")
    if (not isinstance(rows, list) or len(rows) != 14 or len(proof.get("assessments", {})) != 14
            or {r["goalId"] for r in rows} != set(proof["assessments"]) or len(proof.get("lessons", {})) != 42):
        return {}
    goals = {g["id"]: goal_before_english_image(g, former_image_texts()) for name in ("MATHEMATIK", "PHYSIK")
             for g in document(CATALOG + name + ".de.json").get("goals", [])}
    result = {}

    def bind(name, data, paths):
        digests = {}
        for path in paths:
            raw = read(path)
            if not raw:
                return
            digests[path] = hashlib.sha256(raw).hexdigest()
        result[name] = review_digest(name, data, digests)

    # A changed task, source, diagram or marking scheme needs a new review.
    for subject, count, key in (("mathematik", 10, "path_a_rates"), ("physik", 4, "path_a_flash")):
        exams = {}
        files = [PATH_A + "/assessment.md", PATH_A_REVIEW, "app/scripts/testMotionLearningFlow.ts"]
        for row in rows:
            goal = goals.get(row["goalId"], {})
            exam = goal.get("examData", {})
            source = exam.get("sourceArtifactPath", "")
            if not source.startswith(f"{GYM}/assessments/{subject}/"):
                continue
            encoded = (json.dumps(goal, ensure_ascii=False, indent=2) + "\n").encode()
            if (".." in source or not source.isprintable() or exam.get("reviewStatus") != "released"
                    or hashlib.sha256(encoded).hexdigest() != row.get("releasedSha256")):
                return result
            exams[goal["id"]] = [row, proof["assessments"][goal["id"]]]
            files.append(source)
            if subject == "physik":
                files.append(source.rsplit("/", 1)[0] + "/task.en.md")
        if subject == "mathematik":
            for path in proof.get("diagrams", {}):
                if not path.startswith("/assets/assessment-materials/mathematik/") or ".." in path or not path.isprintable():
                    return {}
                files.append("app/public" + path)
        if len(exams) == count:
            bind(key, exams, files)

    # Include the prerequisites of the blind trial, even those taught in the other subject.
    pending = list(proof["assessments"]) + list(proof["lessons"])
    lessons = {}
    while pending:
        key = pending.pop()
        if key not in goals:
            return result
        if key not in lessons:
            lessons[key] = exam_digest(goals[key])
            pending.extend(goals[key].get("requires", []))
    registry = document("curricula/unit-learning-materials.json")
    shared = {e["material"]: e["goalIds"] for e in registry.get("sharedUnitExercises", [])}
    practice = {}
    for path in [*registry.get("goalExercises", []), *shared]:
        if not path.startswith(("DE/Gymnasium/materials/mathematik/", "DE/Gymnasium/materials/physics/")):
            continue
        if ".." in path or not path.isprintable():
            return result
        for item in document("curricula/" + path).get("exercises", []):
            key = item.get("goalId")
            if key in lessons and (path not in shared or key in shared[path]):
                if key in practice:
                    return result
                practice[key] = [path, exam_digest(item)]
    if not proof["lessons"].keys() <= practice.keys():
        return result
    views = f"{GYM}/composition-views/"
    bind("path_a_courses", [lessons, practice, proof], [
        "scripts/test_mathematics_stage_views.py", "scripts/test_generate_laender_physics_stage_views.py",
        "scripts/generate_physics_circuit_places.py",
        *(views + name + level + ".view.json" for level in ("gk", "lk")
          for name in ("mathematik/de-de-", "physik/de-de-gym-physics-"))])
    bind("path_a_chat", lessons, [PATH_A_CHAT, MOTION_CHAT + "SectionWalkSupport.java", *motion_services(read),
                                  SERVICE + "srs/SrsCardScope.java"])
    return result


def path_a_checks(read, document):
    pins = reviewed_applications(read)
    actual = path_a_receipts(read, document) if any(k.startswith("path_a_") for k in pins) else {}

    def valid(key):
        return bool(actual.get(key) and actual[key] == pins.get(key))

    rates = valid("path_a_rates")
    course = rates and valid("path_a_courses")
    flash = course and valid("path_a_flash")
    yield "2.2", "path_a_rates", "Aus der Rate den Bestand ermitteln", [
        ("Zehn Aufgaben mit Rückwärtsfrage und Deutung", rates, PATH_A + "/assessment.md"),
        ("Vorwissen und Übungen für die Anwendung in Mathematik und Physik", course, PATH_A_REVIEW),
    ]
    yield "2.1", "path_a_flash", "Von der Strommessung zum Lichtblitz", [
        ("Drei Aufgaben zum Stromkreis und die unabhängige KI-Probe zum Lichtblitz", flash, PATH_A + "/assessment.md"),
        ("Simulierter Coach-Chat im Grundkurs ohne Land mit und ohne AutoPilot",
         flash and valid("path_a_chat"), PATH_A_CHAT),
    ]


def evidence(read):
    def document(path):
        return json.loads(read(path) or b"{}")

    material = document(MATERIAL)
    if material and MATERIAL.removeprefix("curricula/") not in document("curricula/unit-learning-materials.json").get("materials", []):
        material = {}
    identifier = material.get("unit", {}).get("orientationGoalId")
    goal = next((g for g in document(CATALOG + "MATHEMATIK.de.json")["goals"]
                 if g["id"] == identifier), {}) if identifier else {}
    entries = []
    for course in ("gk", "lk"):
        for suffix, label in [(course, "beide Stufen"), (course + "-g8", "G8"), (course + "-g9", "G9"),
                              ("sekii-" + course, "Oberstufe")]:
            path = f"{GYM}/composition-views/mathematik/de-he-{suffix}.view.json"
            passed = bool(goal) and opening(document(path), material, goal)
            entries.append((course.upper() + " · " + label, passed, path))

    verified, goals = set(), {}
    for folder in (PILOTS, SLIT):
        path = folder + "/tasks/task-correction.successor.actual.json"
        raw = read(path)
        if not raw or not read(folder + "/README.md"):
            continue
        if not goals:
            goals = {g["id"]: g for g in document(CATALOG + "PHYSIK.de.json")["goals"]}
        frozen = dict(document(FROZEN).get("scoredPhysicsPayloads", []))
        current = check_physics(raw, path, document(W1), goals, frozen)
        for key, item in goals.items():
            if key[:8] in current and needs_every_part(item.get("examData", {}).get("scoring", {})):
                verified.add(key[:8])
    tasks = [(label, code in verified, (SLIT if code == "e1abfda1" else PILOTS) + "/README.md")
             for code, label in EXAMS.items()]
    routes = list(route_checks(read, document))
    return [("1.2.Q4", "complex_entry", "Kursansichten mit Einstieg", entries),
            ("2.1", "physics_reasoning", "Aufgaben mit erforderlicher Begründung", tasks),
            *motion_checks(document),
            *((node, kind, "Länder mit geprüftem Lernweg und Bewertung", list(application_cases(read, subject, task)))
              for node, kind, subject, task in APPLICATIONS),
            *routes, *first_measurement_checks(read, document, routes),
            *shared_motion_checks(read, document), *acceleration_checks(read, document, camera=True),
            *path_a_checks(read, document)]
