# SPDX-License-Identifier: Apache-2.0
"""Product 2. Read the dossier and unit evidence from the measured revisions of main.

This reports individual M8 criteria. A corrected task, a board comparison or a
test registration alone cannot attest a complete unit. The dashboard neither
issues a milestone nor changes the historical subject measurements.
"""

import hashlib
import json
import re
from functools import lru_cache

DOSSIER = "docs/dev/canonical-math-physics-learning-flow-dossier-2026-12-11.md"
GYM = "curricula/DE/Gymnasium"
EVIDENCE = f"{GYM}/quality/learning-units/math-physics-learning-flow-m8-v1"
SUBJECTS = (("2.1", "Physik", "PM", 85), ("2.2", "Mathematik", "MM", 89))
CRITERIA = {
    "flow_promise": "Lernversprechen und Erarbeitung",
    "flow_path": "Lernweg im tatsächlichen Angebot",
    "flow_assessment": "Aussage des Abschlusses",
    "flow_chat": "Durchlauf im Chat",
}
UNIT = r"(?:M0|S[0-9]+|MA[0-9]+)\.\d{2}[a-z]?"


def inventory(text):
    """The module tables order the products. Annexes A and B identify their content."""
    modules, units = {}, {}
    for line in text.splitlines():
        # A vertical bar in the mathematics of MA4.06 is escaped.
        cells = [part.strip(" `") for part in re.split(r"(?<!\\)\|", line)[1:-1]]
        if len(cells) != 7:
            continue
        key = cells[0]
        if not re.fullmatch(r"[PM]M\d{2}|" + UNIT, key):
            continue
        title = re.search(r"\*\*(.+?)\*\*", cells[2])
        if not title or key in modules or key in units:
            raise ValueError(f"Unklare oder doppelte Zeile für {key} im Lernfluss-Dossier.")
        label = title[1].replace("$", "").replace(r"\cdot", "·")
        if re.fullmatch(UNIT, key):
            units[key] = (cells[1][:4], label, hashlib.sha256(line.encode()).hexdigest())
        else:
            members = re.findall(UNIT, cells[6])
            if len(members) != int(cells[3]):
                raise ValueError(f"Abweichende Zahl der Einheiten in {key}.")
            modules[key] = (label, members)

    seen = set()
    for _, subject, prefix, expected in SUBJECTS:
        keys = [key for key in modules if key.startswith(prefix)]
        if len(keys) != 14 or sum(len(modules[key][1]) for key in keys) != expected:
            raise ValueError(f"Unvollständiger Lernfluss für {subject}.")
        for key in keys:
            for unit in modules[key][1]:
                if unit in seen or unit not in units or units[unit][0] != key:
                    raise ValueError(f"Keine eindeutige Zuordnung für {unit} in {key}.")
                seen.add(unit)
    if seen != units.keys():
        raise ValueError("Einheiten in Anhang A oder B ohne Modul.")
    return modules, units


def _product(modules, units, accepted):
    def parent(key, label, children):
        return {"id": key, "label": label, "units": sum(item["units"] for item in children),
                "children": children, "rows": []}

    def leaf(key, unit):
        rows = []
        for kind, label in CRITERIA.items():
            done = int((unit, kind) in accepted)
            rows.append({"kind": kind, "label": label, "total": 1, "done": done, "open": 1 - done, "group": "flow"})
        return {"id": f"{key}.{unit}", "label": f"{unit} · {units[unit][1]}",
                "units": 1, "children": [], "rows": rows}

    subjects = []
    for key, subject, prefix, _ in SUBJECTS:
        children = []
        for module, (title, members) in modules.items():
            if module.startswith(prefix):
                mid = f"{key}.{module}"
                children.append(parent(mid, f"{module} · {title}", [leaf(mid, unit) for unit in members]))
        subjects.append(parent(key, subject, children))
    return parent("2", "Gemeinsamer Lernfluss · Mathematik und Physik", subjects)


def _objects(git, commit, *paths, blobs_only=False):
    entries = git("ls-tree", commit, "--", *paths).decode().splitlines()
    result = {}
    for entry in entries:
        meta, name = entry.split("\t", 1)
        mode, _, oid = meta.split()
        if mode in {"100644", "100755"} or (mode == "040000" and not blobs_only):
            result[name] = oid
    return result


def _accepted(receipts, units, sha, git, blob):
    """A receipt binds one reviewed dossier row to its report and the inputs it used.

    The receipt name is <unit>.<kind>.actual.json. inputs maps repository paths
    (including the review) to their Git blob or tree IDs. An unchanged receipt
    must still be checked when a catalog, offering, material or report changes.
    """
    candidates = {}
    for name, oid in receipts.items():
        match = re.fullmatch(rf"({UNIT})\.(flow_\w+)\.actual\.json", name)
        if not match:
            continue
        unit, kind = match.groups()
        if unit not in units or kind not in CRITERIA:
            continue
        try:
            record = json.loads(blob(oid))
        except ValueError:
            continue
        if not isinstance(record, dict) or record.get("unit") != unit or record.get("criterion") != kind:
            continue
        if record.get("outcome") != "passed" or record.get("blockers") != []:
            continue
        if record.get("annexSha256") != units[unit][2]:
            continue
        subject = "mathematik" if units[unit][0].startswith("MM") else "physik"
        inputs, report = record.get("inputs"), record.get("report")
        if not isinstance(inputs, dict) or not isinstance(report, str) or not report.endswith(".md"):
            continue
        if not all(re.fullmatch(r"[a-zA-Z0-9_./-]+", path) and not path.startswith("/")
                   and ".." not in path.split("/") for path in inputs):
            continue
        required = {report, f"{GYM}/canonical/DE_DEU_S_GYM_CANONICAL_{subject.upper()}.de.json",
                    f"{GYM}/composition-views/{subject}", "curricula/unit-learning-materials.json",
                    f"{GYM}/materials"}
        if required <= inputs.keys():
            candidates[(unit, kind)] = (report, inputs)
    if not candidates:
        return frozenset()
    actual = _objects(git, sha, *sorted({path for _, inputs in candidates.values() for path in inputs}))
    accepted = set()
    for (unit, kind), (report, inputs) in candidates.items():
        if not all(path in actual and actual[path] == oid for path, oid in inputs.items()):
            continue
        text = blob(actual[report]).decode("utf-8", "replace")
        if any(re.search(rf"\b{re.escape(unit)}\b", line) and CRITERIA[kind] in line for line in text.splitlines()):
            accepted.add((unit, kind))
    return frozenset(accepted)


def flow_products(log, git) -> list[dict]:
    """One read-only product per first-parent history point, independent of the subject cache."""
    if not log:
        return []
    first, last = log[0]["sha"], log[-1]["sha"]
    changes = {first, last}
    if first != last:
        changes.update(git("log", "--first-parent", "--no-patch", "--format=%H",
                           f"{first}..{last}", "--", DOSSIER, EVIDENCE).decode().splitlines())
        if not changes.issubset({point["sha"] for point in log}):
            # A caller requesting only a few dates can skip a change in between.
            changes = {point["sha"] for point in log}

    @lru_cache(maxsize=None)
    def blob(oid):
        return git("cat-file", "blob", oid)

    @lru_cache(maxsize=None)
    def contents(oid):
        return inventory(blob(oid).decode())

    latest = _objects(git, last, DOSSIER, EVIDENCE)
    if DOSSIER not in latest:
        raise ValueError("Im gemessenen Stand fehlt das Lernfluss-Dossier.")
    result, products = [], {}
    for point in log:
        sha = point["sha"]
        if sha in changes:
            files = latest if sha == last else _objects(git, sha, DOSSIER, EVIDENCE)
            # Before the dossier, show today's backlog with no credited work.
            revision = files.get(DOSSIER, latest[DOSSIER])
            modules, units = contents(revision)
            receipts = _objects(git, files[EVIDENCE], blobs_only=True) if DOSSIER in files and EVIDENCE in files else {}
        accepted = _accepted(receipts, units, sha, git, blob)
        key = (revision, accepted)
        if key not in products:
            products[key] = _product(modules, units, accepted)
        result.append(products[key])
    return result
