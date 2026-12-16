#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Reproduce the 16 December planning experiment on its branch. Reads only."""
import csv
import json
import sys
from collections import Counter
from graphlib import TopologicalSorter
from pathlib import Path

HERE = Path(__file__).resolve().parent
GYM = HERE.parents[2]
sys.path.insert(0, str(GYM.parents[2] / "scripts"))
import progress_dashboard as dashboard  # noqa: E402

TERMS = ("I", "E1", "E2", "Q1", "Q2", "Q3", "Q4")
NEW = "SCHAETZEN"


def rows(name):
    with (HERE / f"{name}.tsv").open(encoding="utf-8") as file:
        data = csv.reader(file, delimiter="\t")
        size = len(next(data))
        for line, row in enumerate(data, 2):
            assert len(row) == size and all(row), (name, line)
            yield row


def load():
    subjects, atoms, graph = {}, {}, {}
    for subject in ("mathematik", "physik"):
        path = GYM / "canonical" / f"DE_DEU_S_GYM_CANONICAL_{subject.upper()}.de.json"
        goals = {g["id"]: g for g in json.loads(path.read_text(encoding="utf-8"))["goals"]}
        graph.update(goals)
        subjects[subject] = goals
        for key, goal in goals.items():
            if not goal.get("contains"):
                assert key[:8] not in atoms, key
                atoms[key[:8]] = goal
    needs = {
        key: {child[:8] for parent in g["requires"] for child in dashboard.atoms_below(parent, graph)}
        for key, g in atoms.items()
    }
    math = {k for k, g in atoms.items() if g["id"] in subjects["mathematik"]}
    physical = set(atoms) - math
    goals = {k for k in math if dashboard.kind_of(atoms[k]) == "goal"}
    assert not any(needs[k] & physical for k in math)
    return subjects["mathematik"], atoms, needs, goals, physical


def views(catalog):
    regular, national = set(), {}
    for path in sorted((GYM / "composition-views" / "mathematik").glob("de-*.view.json")):
        if path.name.startswith("de-de-") and path.name not in ("de-de-gk.view.json", "de-de-lk.view.json"):
            continue
        view = json.loads(path.read_text(encoding="utf-8"))
        sections = dashboard.sections_of(view, catalog)
        own = {k[:8] for s in [sections.root, *sections] for k in s.own if k in catalog}
        if path.name.startswith("de-de-"):
            national[view["scope"]["courseProfile"]] = own
        else:
            regular.update(own)
    return regular, national


def timetable(goals, atoms, needs):
    slots, levels, order, labels = {}, {}, {}, set()
    blocks = list(rows("bausteine"))
    for time, level, _, title, keys, _, _ in blocks:
        assert title not in labels
        labels.add(title)
        assert level in ({"I"} if time == "I" else {"G"} if time.startswith("E") else {"G", "L"})
        for key in keys.split():
            assert key not in slots, key
            slots[key] = TERMS.index(time)
            levels[key] = level
            order[key] = len(order)
    assert list(slots.values()) == sorted(slots.values())
    assert slots.keys() == goals | {NEW}, slots.keys() ^ (goals | {NEW})
    work = {k: needs[k].copy() for k in goals}
    work[NEW] = set()
    for target, old, new, _ in rows("vorwissen"):
        if old != "-":
            work[target].remove(old)
        if new != "-":
            work[target].update(new.split())
    for target, prerequisites in work.items():
        for source in prerequisites:
            if source not in goals | {NEW}:
                assert dashboard.kind_of(atoms[source]) == "opening", source
                assert source != "71cec9fb" or slots[target] > 0, target
                continue
            assert order[source] < order[target], (source, target)
            assert levels[source] != "L" or levels[target] == "L", (source, target)
    processes = list(rows("prozesse"))
    assert len({k for k, _, _ in processes}) == len(processes) == 91
    for key, anchor, _ in processes:
        assert slots[key] == slots[anchor], (key, anchor)
    for t, time in enumerate(TERMS):
        ids = [k for k in slots if slots[k] == t]
        gk = sum(levels[k] != "L" for k in ids)
        count = sum(b[0] == time and b[1] != "L" for b in blocks)
        print(time, "Ziele", gk, len(ids), "Bausteine", count, sum(b[0] == time for b in blocks))
    return slots, levels


def references(slots, levels, regular):
    standards = list(rows("grundniveau"))
    assert len({r[0] for r in standards}) == len(standards) == 144
    for code, _, _, current, fit, _, planned, detail in standards:
        assert current in slots and levels[planned] != "L", code
        assert fit == "passt" or detail != "–", code
    print("Zieltexte", Counter(r[4] for r in standards))
    assert {k for k, _, _ in rows("prozesse")} <= regular
    states = list(rows("laender"))
    pairs = {(r[0], r[1]) for r in states}
    keys = {b[2] for b in rows("bausteine")} - {"-"}
    assert len(pairs) == len(states) == 16 * len(keys) == 416
    assert {k for _, k in pairs} == keys and len({s for s, _ in pairs}) == 16
    for _, _, gk, lk, flag, files, _, _ in states:
        assert flag in ("F", "R")
        assert {gk, lk} <= set(TERMS) | {"E", "Q", "Q12", "Q34", "?", "–"}
        assert all((GYM / "input" / f).is_file() for f in files.split("|")), files
    for key in sorted(keys):
        votes = []
        for strict in (False, True):
            for column in (2, 3):
                periods = Counter(r[column] for r in states if r[1] == key and (not strict or r[4] != "R"))
                votes.append("/".join(str(sum(periods[t] for t in group)) for group in
                                     (("I",), ("E", "E1", "E2"), ("Q1", "Q2", "Q12"), ("Q3", "Q4", "Q34"))))
        print(key, *votes)


def physics(slots, levels, needs, physical):
    actual = {(p, k) for p in physical for k in needs[p] if k in slots}
    declared, times, cross = set(), {}, {}
    for p, time, old, new, mode, _ in rows("physik"):
        assert p in physical and times.setdefault(p, TERMS.index(time)) == TERMS.index(time), p
        if old != "-":
            assert (p, old) not in declared
            declared.add((p, old))
        if new == "-":
            assert mode == "lokal" and old != "-"
        else:
            assert slots[new] <= times[p], (new, p)
            assert mode == ("Vorbereitung" if levels[new] == "L" else "beide"), p
            cross.setdefault(p, set()).add(new)
    assert actual == declared, actual ^ declared
    # Carry the earliest possible time through *all* intermediate physics goals.
    lower = {}
    for p in TopologicalSorter({k: needs[k] & physical for k in physical}).static_order():
        first = max([lower[k] for k in needs[p] & physical] +
                    [slots[m] for m in cross.get(p, set())], default=0)
        lower[p] = times.get(p, first)
        assert first <= lower[p], p
    print("Physik", len(actual), "Bezüge an", len({p for p, _ in actual}), "Zielen/Aufgaben, mit Ergänzungen", len(times))


def main():
    if not __debug__:
        sys.exit("Ohne -O starten, damit die Prüfungen aktiv sind.")
    catalog, atoms, needs, goals, physical = load()
    regular, national = views(catalog)
    slots, levels = timetable(goals, atoms, needs)
    assert regular & goals <= slots.keys()
    print("Regulär in Ländern", len(regular & goals), "davon heute außerhalb des nationalen LK", len((regular & goals) - national["LK"]))
    references(slots, levels, regular)
    physics(slots, levels, needs, physical)
    tasks = {k for k, g in atoms.items() if g["id"] in catalog and dashboard.kind_of(g) == "task"}
    extra = {k for k in goals if levels[k] == "L"}
    affected = {k for k in tasks & national["GK"] if needs[k] & extra}
    mixed = {k for k in affected if needs[k] & (goals - extra)}
    print("Aufgaben", len(tasks), "davon im heutigen GK mit LK-Bedarf", len(affected), "gemischt", len(mixed))
    print("Betroffene IDs", *sorted(affected))
    for k, m, _, _ in rows("aufgaben"):
        assert k in tasks and (m == "–" or m in goals), (k, m)


if __name__ == "__main__":
    main()
