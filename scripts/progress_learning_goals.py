# SPDX-License-Identifier: Apache-2.0
"""Read the central subject results on main. This report never assigns M8."""

from collections import defaultdict
import hashlib
import json

from progress_flow_products import DOSSIER, GYM, inventory
from progress_unit_forecast import unit_forecast

STATUS = "docs/qa-ci/status/curriculum-quality-status.json"
SUBJECTS = {
    "Mathematik": ("MM", "68a8ac50-f5f5-4e24-8aa9-5e408ca01ced"),
    "Physik": ("PM", "7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a"),
}
COUNTRIES = ("DE", *("DE-" + code for code in "BW BY BE BB HB HH HE MV NI NW RP SL SN ST SH TH".split()))
LINK = "https://github.com/enpasos/skillpilot/blob/"


def _index(rows, key):
    """Duplicate evidence is ambiguous, including when both copies agree."""
    result = {}
    for row in rows:
        name = row[key]
        if not isinstance(name, str) or not name or name in result:
            raise ValueError(f"Unklare oder doppelte Kennung im QS-Stand ({key}).")
        result[name] = row
    return result


def _passed(row):
    return row.get("accepted") is True and row.get("blockers") == []


def subject_result(name, expected, status):
    """Count complete units, complete routes and complete offerings separately."""
    result = {"subject": name, "total": len(expected), "done": [], "paths": [], "places": [],
              "blocks": [], "offers": [],
              "maturity": status.get("maturity"), "known": False, "placesKnown": False, "allPathsKnown": False}
    scope = status.get("learningFlow")
    if not scope or scope.get("schemaVersion") != 1:
        return result
    units = _index(scope["units"], "id")
    if units.keys() != expected or not units:
        return result
    by_place = defaultdict(list)
    by_unit = {}
    for key, unit in units.items():
        projections = _index(unit["projections"], "key")
        # A course selection may reuse a projection. QA also checks internal
        # variants that cannot be chosen. Never count either by the view ID.
        choices = {}
        for p in projections.values():
            if p["jurisdiction"] not in COUNTRIES:
                raise ValueError("Unbekannte Landeszuordnung in der Einheitenprüfung.")
            ids = p.get("offeringIds", [])
            if not isinstance(ids, list):
                raise ValueError("Unklare Kursauswahl in der Einheitenprüfung.")
            for identifier in ids:
                if not isinstance(identifier, str) or not identifier or identifier in choices:
                    raise ValueError("Unklare oder doppelte Kursauswahl in der Einheitenprüfung.")
                choices[identifier] = p["accepted"] is True
                by_place[p["jurisdiction"]].append(choices[identifier])
        passed = {code for code, p in projections.items() if p["accepted"] is True and p.get("offeringIds")}
        if choices:
            result["offers"].append({"unit": key, "checked": sum(choices.values()), "total": len(choices)})
        for block in _index(unit.get("reviewedBlocks", []), "goalId").values():
            if block["projectionKey"] in passed and block["taskId"] and block["title"]:
                result["blocks"].append({"unit": key, **block})
        by_unit[key] = (bool(projections) and _passed(unit) and
                        all(p["accepted"] is True for p in projections.values()))
    result["known"] = True
    result["done"] = sorted(key for key, passed in by_unit.items() if passed)
    if scope.get("projectionsComplete") is True and all(u["projections"] for u in units.values()):
        result["placesKnown"] = all(by_place[place] for place in COUNTRIES)
        result["places"] = [place for place in COUNTRIES if by_place[place] and all(by_place[place])]
    for path in _index(scope["paths"], "id").values():
        keys = path["unitIds"]
        if not keys or not set(keys) <= expected:
            raise ValueError("Ein Lernweg verweist auf fehlende Einheiten.")
        accepted = _passed(path) and all(by_unit[key] for key in keys)
        result["paths"].append({"label": path["label"], "passed": accepted})
    result["allPathsKnown"] = scope.get("pathsComplete") is True and bool(result["paths"])
    return result


def summarize(units, quality):
    records = _index(quality.get("curricula", []), "landscapeId")
    subjects = []
    for name, (prefix, landscape) in SUBJECTS.items():
        expected = {key for key, (module, *_) in units.items() if module.startswith(prefix)}
        subjects.append(subject_result(name, expected, records.get(landscape, {})))
    places = [place for place in COUNTRIES if all(place in s["places"] for s in subjects)]
    paths = [p for subject in subjects for p in subject["paths"]]
    offers = [o for s in subjects for o in s["offers"]]
    return {"blockCount": sum(len(_index(s["blocks"], "goalId")) for s in subjects),
            "offerCount": sum(o["checked"] for o in offers), "offerTotal": sum(o["total"] for o in offers),
            "offerUnits": [o["unit"] for o in offers],
            "subjects": subjects, "total": len(units), "done": sum(len(s["done"]) for s in subjects),
            "places": places, "placesTotal": len(COUNTRIES), "pathCount": sum(p["passed"] for p in paths),
            "pathTotal": len(paths) if all(s["allPathsKnown"] for s in subjects) else None,
            "placesKnown": all(s["placesKnown"] for s in subjects),
            "known": all(s["known"] for s in subjects)}


# Keep the counterexamples tied to the exact goal under review. A change to an
# unrelated part of the subject has no effect. A changed example needs review.
EXAMPLES = (
    ("Mathematik", "6420e4be-fcb1-537a-8367-206431e5b14e",
     "19aa8ea181c94c8ae6e5f97009b624d9d3edcad8625d4936b4cf6e0568262045",
     "Vom Zufluss zum Wasserstand",
     "Die Becheraufgabe zählt als Nachweis der Bestandsrechnung. Volle Punkte sind ohne eine einzige Änderungsrate möglich.",
     "An zwei neuen Kurven begründen, wann die Menge am schnellsten wächst und wann sie am größten ist."),
    ("Physik", "cd182a3c-be23-5f5a-87f6-0898ea16cb74",
     "12bcad5cfce3a688061503cbeceac2d8138494623f10171fe9041fb0af185397",
     "Wohin fährt der Wagen?",
     "Die Messaufgabe verlangt Geschwindigkeiten aus Messwerten. Als Vorbereitung ist nur die Ortsmessung gesichert.",
     "Die Methode rechtzeitig üben und nach der Umkehr Fahrstrecke und Ortsänderung begründen."),
    ("Mathematik", "a8525adc-fad3-53f5-953f-213bd37b09e8",
     "53be67c3d7f077d60102bb6ef0f83ffa2381d861fc45f80ab286dcc1204dbf0d",
     "Komplexe Zahlen im Grundkurs",
     "Die gemeinsame Prüfung verlangt Matrizen aus dem Leistungskurs. Dadurch entfällt sie im Grundkurs.",
     "Den gemeinsamen Teil auch ohne Matrizen prüfen und die Vertiefung getrennt abschließen."),
)


def obstacles(head, read):
    result, sources = [], {}
    for name, key, fingerprint, title, problem, action in EXAMPLES:
        path = f"{GYM}/canonical/DE_DEU_S_GYM_CANONICAL_{name.upper()}.de.json"
        if path not in sources:
            raw = (read(f"{head}:{path}") or b"{}").decode()
            sources[path] = (raw, {goal["id"]: goal for goal in json.loads(raw).get("goals", [])})
        raw, goals = sources[path]
        goal = goals.get(key)
        if not goal:
            continue
        data = json.dumps(goal, ensure_ascii=False, sort_keys=True, separators=(",", ":")).encode()
        if hashlib.sha256(data).hexdigest() != fingerprint:
            continue
        line = raw[:raw.index(f'"id": "{key}"')].count("\n") + 1 if f'"id": "{key}"' in raw else 1
        result.append({"subject": name, "title": title, "problem": problem, "action": action,
                       "url": f"{LINK}{head}/{path}#L{line}"})
    return result


def learning_goals(log, read, git, now, zone):
    """Only sample the first-parent changes of the two sources that can grant credit."""
    head = log[-1]["sha"]
    units = inventory(read(f"{head}:{DOSSIER}").decode())[1]
    result = summarize(units, json.loads(read(f"{head}:{STATUS}") or b"{}"))
    history = []
    if result["known"]:
        first = log[0]["sha"]
        changes = {first, head}
        changes.update(git("log", "--first-parent", "--format=%H", f"{first}..{head}",
                           "--", DOSSIER, STATUS).decode().splitlines())
        for point in log:
            sha = point["sha"]
            if sha not in changes:
                continue
            doc = read(f"{sha}:{DOSSIER}")
            if not doc:
                continue
            scope = inventory(doc.decode())[1]
            status = summarize(scope, json.loads(read(f"{sha}:{STATUS}") or b"{}"))
            if not status["known"]:
                history.clear()
                continue
            done = frozenset(key for subject in status["subjects"] for key in subject["done"])
            history.append((point["time"], frozenset(scope), done))
    result.update(head=head, obstacles=obstacles(head, read), forecast=unit_forecast(history, now, zone),
                  dossier=f"{LINK}{head}/{DOSSIER}#steuerung")
    return result
