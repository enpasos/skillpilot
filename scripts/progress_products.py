# SPDX-License-Identifier: Apache-2.0
"""Product breakdown of the measured rows. There is deliberately no scheduling model here."""

from copy import deepcopy
from datetime import datetime
import re
from zoneinfo import ZoneInfo


BERLIN = ZoneInfo("Europe/Berlin")
WEEK = 7 * 86400
MONTHS = "Januar Februar März April Mai Juni Juli August September Oktober November Dezember".split()
LAND = dict(zip("BW BY BE BB HB HH HE MV NI NW RP SL SN ST SH TH".split(), (
    "Baden-Württemberg", "Bayern", "Berlin", "Brandenburg", "Bremen", "Hamburg", "Hessen",
    "Mecklenburg-Vorpommern", "Niedersachsen", "Nordrhein-Westfalen", "Rheinland-Pfalz", "Saarland",
    "Sachsen", "Sachsen-Anhalt", "Schleswig-Holstein", "Thüringen")))
GROUPS = {
    "structure": ("Zuschnitt der Einheiten", ("placed", "incourse", "sized", "ordered", "family")),
    "openings": ("Einstiege", ("openings", "promises")),
    "tasks": ("Aufgaben", ("tasked", "closing", "passmarks")),
    "media": ("Bilder und Lernkarten", ("images", "cards")),
    "language": ("Formelsatz und englische Bezeichnungen", ("formulas", "labels")),
    "sources": ("Quellenbelege", ("sources",)),
    "corrected": ("Fachliche Fehler", ("corrected",)),
    "units": ("Gliederung in Lerneinheiten", ("views", "sections", "scopes")),
}
GROUP_OF = {kind: group for group, (_, kinds) in GROUPS.items() for kind in kinds}
NAMES = {
    "placed": "zugeordnete Aufgaben", "incourse": "Kurszuordnungen", "sized": "passend große Einheiten",
    "ordered": "Lernreihenfolgen", "family": "einheitliche Zuordnungen", "openings": "Einstiege",
    "promises": "Lernversprechen", "tasked": "Einheiten mit Aufgabe", "closing": "Abschlussaufgaben",
    "passmarks": "Bestehensgrenzen", "images": "geprüfte Bilder", "cards": "Lernkarten",
    "formulas": "Formelsatz", "labels": "englische Bezeichnungen", "sources": "Quellenbelege",
    "corrected": "behobene Fehler", "views": "Ansichten", "sections": "Abschnitte", "scopes": "Länder und Stufen",
}
SUBJECTS = {"physik": "3.1", "mathematik": "3.2", "chemie": "4.1", "biologie": "4.2", "wirtschaft": "4.3"}
HESSE = {("physik", "SekII"): "1.1", ("mathematik", "SekII"): "1.2",
         ("physik", "SekI"): "1.3", ("mathematik", "SekI"): "1.4"}


def node(key, label, units=0):
    return {"id": key, "label": label, "units": units, "children": [], "rows": []}


def part(scope, counts):
    raw = scope.split("/")[-1]
    title = counts.get("label", raw)
    if raw in ("e-phase", "physics-e-phase"):
        return "E", "E · " + title.split(": ")[-1]
    if match := re.search(r"(q[1-4])$", raw):
        return match[1].upper(), match[1].upper() + " · " + re.sub(r"^Q[1-4]:?\s*", "", title)
    if match := re.search(r"j(\d+)", raw):
        return "J" + match[1], title
    return raw, title


def products(rows, plan, counts, flow):
    """Route every measured line exactly once. Stable keys do not depend on ordering or labels."""
    root = node("0", "Gymnasium in neuer Form")
    by_id = {}
    def add(parent, key, label, units=0):
        if key not in by_id:
            by_id[key] = node(key, label, units)
            parent["children"].append(by_id[key])
        return by_id[key]

    focus = add(root, "1", "Hessen · Mathematik und Physik")
    # A dossier revision is shared by many measurements. Enrich only our own copy.
    root["children"].append(deepcopy(flow))
    others = add(root, "3", "Weitere Länder · Mathematik und Physik")
    sciences = add(root, "4", "Chemie, Biologie, Wirtschaftswissenschaften")
    rest = add(root, "5", "Übrige 15 Fächer · Gliederung in Lerneinheiten")
    for number, name in enumerate(("Physik, Oberstufe", "Mathematik, Oberstufe",
                                   "Physik, Sekundarstufe I", "Mathematik, Sekundarstufe I"), 1):
        add(focus, f"1.{number}", name)
    for task in plan["phases"][0]["tasks"]:
        subject = task["subject"]
        if subject in SUBJECTS:
            add(others if subject in ("physik", "mathematik") else sciences, SUBJECTS[subject], task["label"])
        else:
            amount = counts.get(subject, {}).get("views/all", {}).get("sections", [0, 0])[1]
            add(rest, "5." + task["id"].removeprefix("p1-"), task["label"], amount)
    for order, source in enumerate(rows):
        subject, scope, kind = source["subject"], source["scopes"][0], source["kind"]
        group = GROUP_OF[kind]
        row = {**source, "group": group, "order": order, "label": NAMES[kind],
               "byOpen": bool(plan["kinds"][kind].get("byOpen"))}
        if group == "corrected":
            code, name = ("1.5", "Physik") if subject == "physik" else ("1.6", "Mathematik")
            target = add(focus, code, name + " · Fachliche Fehler")
        elif group == "units":
            if subject in SUBJECTS:
                # The sections already supply the Land counts. Never add their size again.
                key = SUBJECTS[subject]
                target = add(by_id[key], key + ".units", GROUPS[group][0])
            else:
                target = by_id["5." + source["task"].removeprefix("p1-")]
        elif scope.startswith("catalog/"):
            key = SUBJECTS[subject]
            target = add(by_id[key], key + ".shared", "Gemeinsame Inhalte")
        else:
            raw = counts.get(subject, {}).get(scope, {})
            units = raw.get("sized", (0, 0))[1]
            land, stage, *parts = scope.split("/")
            if land == "DE-HE" and (subject, stage) in HESSE:
                key = HESSE[subject, stage]
                code, label = part(scope, raw) if parts else ("all", "Gesamter Kurs")
            else:
                key = SUBJECTS[subject]
                code = land.removeprefix("DE-")
                label = "Bundesweit" if code == "DE" else LAND[code]
            location = add(by_id[key], key + "." + code, label, units)
            location["mean"] = True
            target = add(location, location["id"] + "." + group, GROUPS[group][0], units)
        target["rows"].append(row)
    for key in SUBJECTS.values():
        by_id[key]["children"].sort(key=lambda c: (c["id"].endswith((".units", ".shared")), c["label"]))
    for key in HESSE.values():
        for place in by_id[key]["children"]:
            place["children"].sort(key=lambda c: list(GROUPS).index(c["rows"][0]["group"]))
    return root


def walk(root):
    yield root
    for child in root["children"]:
        yield from walk(child)


def date_label(stamp, day=True):
    date = datetime.fromtimestamp(stamp, BERLIN)
    return (f"{date.day}. " if day else "") + MONTHS[date.month - 1] + f" {date.year}"


def window(eta, now):
    first, last = eta["early"], eta["late"]
    days = last <= now + 8 * WEEK
    left, right = date_label(first, days), date_label(last, days)
    if left == right:
        return right
    if left[-4:] == right[-4:]:
        left = left[:-5]
    return f"{left} bis {right}"


def reason(row):
    if row.get("beyond"):
        return "Das gemessene Tempo reicht für diesen Umfang noch nicht aus."
    if row.get("pace"):
        return "Für vorgelagerte Arbeit fehlt noch ein Termin."
    if row["group"] == "flow":
        return "Für die vier Merkmale fehlen zeitlich vergleichbare Nachweise je Lerneinheit."
    return "Ein Tempo wird erst ab zehn erledigten Punkten an mindestens zwei Tagen geschätzt."


def german_list(items):
    return ", ".join(items[:-1]) + " und " + items[-1] if len(items) > 1 else items[0]


def summarize(root, state, stamp, now=None):
    """Roll up unrounded fractions. Child deadlines are maxima of the original forecast, never extrapolated."""
    children, rows = root["children"], root["rows"]
    for row in rows:
        if row.get("group") == "flow":
            row.update(order=100000, pace=None, eta=None, byOpen=False)
    for child in children:
        summarize(child, state, stamp, now)
    changes = tuple((r["kind"], r["done"], r["total"]) for r in rows)
    last_seen, last_change = state.get(root["id"], (None, stamp))
    if children:
        # Two products have their own scale. They still have to finish before the project can finish.
        weighted = [c for c in children if c["id"] in {"1", "3", "4"}] if root["id"] == "0" else children
        if not root.get("mean"):
            root["units"] = sum(child["units"] for child in weighted)
        weights = [1 if root.get("mean") else max(1, child["units"]) for child in weighted]
        share = sum(child["_share"] * w for child, w in zip(weighted, weights)) / sum(weights)
        finished = all(child["finished"] for child in children)
        changes = tuple((c["id"], c["_changed"]) for c in children)
    else:
        share = sum(r["done"] / r["total"] for r in rows) / len(rows) if rows else 0
        finished = bool(rows) and all(r["open"] == 0 for r in rows)
    if changes != last_seen:
        last_change = stamp
    state[root["id"]] = (changes, last_change)
    root.update(_share=share, _changed=last_change, finished=finished,
                percent=100.0 if finished else min(99.0, 100 * share), eta=None, unknown=[])
    if now is None:
        return
    root["stand"] = f"{root['units']} Einheiten" if root["units"] != 1 else "1 Einheit"
    if len(rows) == 1:
        row = rows[0]
        name = {"openings": "Einstiegen", "corrected": "Fehlern behoben", "images": "Bildern geprüft",
                "sources": "Quellenbelegen", "formulas": "Formeln"}.get(row["kind"], row["label"])
        root["stand"] = f"{row['done']} von {row['total']} {name}"
    elif not root["units"] and rows:
        root["stand"] = f"{len(rows)} Zählungen"
    if finished:
        root.update(etaLabel="fertig", detail="", paused=False, reasons=[])
        return
    waiting = [r for r in rows if r["open"]]
    dated = [item["eta"] for item in (children or waiting) if item.get("eta")]
    undated = [r for r in waiting if not r.get("eta")]
    missing = [r["label"] for r in undated] + [label for c in children for label in c["unknown"]]
    reasons = [reason(r) for r in undated] + [msg for c in children for msg in c["reasons"]]
    if not rows and not children:
        missing.append(root["label"])
        reasons.append("Für diesen Teil liegt noch keine Messung vor.")
    root["unknown"] = sorted(set(missing))
    root["reasons"] = list(dict.fromkeys(reasons))
    text = ""
    if dated:
        root["eta"] = {key: max(value[key] for value in dated) for key in ("early", "late")}
        label = window(root["eta"], now)
        if missing:
            label = "frühestens " + label
            text = "Ohne " + german_list(root["unknown"]) + ". "
    else:
        label = "noch kein Termin"
    text += " ".join(root["reasons"])
    paused = now - last_change >= WEEK
    if paused:
        label += " · ruht"
        text += " Seit " + date_label(last_change) + " ohne Änderung."
        if dated:
            text += " Der Termin gilt bei Wiederaufnahme der Arbeit."
    root.update(etaLabel=label, detail=text.strip(), paused=paused)


def history_trees(log, plan, prior, forecast, flows, now):
    """Keep earlier trees free of information from future commits, including later scope growth."""
    history, state = [], {}
    for entry, rows, flow in zip(log, prior, flows, strict=True):
        current = entry is log[-1]
        if current:
            rows = [r for phase in forecast for t in phase["tasks"] for r in t["rows"]]
        tree = products(rows, plan, entry["counts"], flow)
        summarize(tree, state, entry["time"], now if current else None)
        history.append({k: entry[k] for k in ("time", "sha", "merge", "title")} | {"root": tree})
    past = next((h for h in reversed(history) if h["time"] <= now - WEEK), None)
    comparison = {n["id"]: n["percent"] for n in walk(past["root"])} if past else {}
    for item in walk(history[-1]["root"]):
        old = comparison.get(item["id"])
        item["delta"] = item["percent"] - old if old is not None else None
    return history
