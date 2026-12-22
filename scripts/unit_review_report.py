#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Unit review report: what a person reads before cutting a section of a composition view into units.

    python3 scripts/unit_review_report.py --view de-he-gym-sekii-physics-lk --section Q1
    python3 scripts/unit_review_report.py --view <viewId> [--section <id or label prefix>] [--ref HEAD] [--bound 8]
                                          [--json] [--out <file outside the repository, or under tmp/>]

Read-only. For every section of the view, or of the subtree of `--section`, that owns an understanding goal (kind
`goal` as scripts/progress_dashboard.py classifies it) the report lists:

1. the path of labels, the section ID, its understanding goals, tasks, openings and decks, and whether it is above
   the bound;
2. per goal its direct official rows in the Land of the view (`topicCode` and count), the rows it has only through an
   ancestor cluster (never counted as direct), its `requires` in the section, in other sections of the view and
   outside the view, and the tasks of the section that cover it (`requires` only if `examData.coveredGoalIds` is absent);
3. the findings `other-field` (direct rows, none in a topic field of the section; a topic field is a topic code that
   carries at least a third of the section's goals with direct rows), `no-direct-row` (split into goals that a goal
   of the view with a direct row needs, following `requires` transitively inside the view, and goals that none
   needs), `parent-needs-child` (an own goal of the section requires a goal owned by a section below it) and
   `no-task` (no task of the view covers the goal);
4. for a section above the bound, a first cut into groups (a heuristic for a person, never a decision);
5. the totals of the selection.

Source rows are the decisions of the mapping reviews
`curricula/DE/Gymnasium/mapping/<Land>/**/*source_extraction_to_canonical_*.review.json` whose `targetLandscapeId` is
the `landscapeId` of the view's catalog. Sections, targets and the place of tasks follow the dashboard's readers
(`sections_of`, `place_tasks`, `kind_of`); every file is read from the git objects of `--ref`, so a sparse checkout
without `curricula/` works. Only the standard library is needed; nothing is written but the file of `--out`.
"""

import argparse
from collections import Counter, defaultdict
from fnmatch import fnmatchcase
import heapq
import json
from pathlib import Path
import subprocess
import sys

import progress_dashboard as dashboard

GYMNASIUM = dashboard.GYMNASIUM
VIEWS = GYMNASIUM + "composition-views/"
CANONICAL = GYMNASIUM + "canonical/"
MAPPING = GYMNASIUM + "mapping/"
REVIEWS = "*source_extraction_to_canonical_*.review.json"
NO_TOPIC = "(no topicCode)"
HEURISTIC = ("heuristic for a person, not a decision: goals in topological order of `requires` (ties: order in the "
             "view), blocks of goals with the same direct canonical parent (a block above the bound split evenly in "
             "that order), consecutive blocks packed into groups of at most {bound} goals; no goal comes before the "
             "group that holds one of its prerequisites")


def short(goal_id):
    return goal_id[:8]


# Reading

def source_rows(files, objects, land, landscape_id):
    """Return goal or cluster -> its rows [(row key, topic code)] and the reviews read; (None, []) without a review."""
    rows, reviews = defaultdict(list), []
    for path in sorted(files):
        if not path.startswith(f"{MAPPING}{land}/") or not fnmatchcase(path.rsplit("/", 1)[-1], REVIEWS):
            continue
        review = objects.json(files[path])
        if not isinstance(review, dict) or review.get("targetLandscapeId") != landscape_id:
            continue
        reviews.append(path)
        for index, decision in enumerate(review.get("decisions") or []):
            for goal_id in dict.fromkeys(decision.get("canonicalGoalIds") or []):
                rows[goal_id].append(((path, index), decision.get("topicCode") or NO_TOPIC))
    return (dict(rows), reviews) if reviews else (None, [])


def find_view(files, objects, view_id):
    """Return (path, view) of the view with this `viewId`; only files that mention the ID are parsed."""
    found = []
    for path in sorted(files):
        if path.startswith(VIEWS) and path.endswith(".view.json"):
            data = objects.read(files[path])
            if data and view_id.encode() in data:
                view = json.loads(data)
                if view.get("viewId") == view_id:
                    found.append((path, view))
    if not found:
        raise SystemExit(f"no composition view with viewId {view_id!r} under {VIEWS}")
    if len(found) > 1:
        raise SystemExit(f"viewId {view_id!r} is in several files: {', '.join(path for path, _ in found)}")
    return found[0]


def find_catalog(files, objects, plan, view_path, view):
    """Return (path, document) of the catalog of the view: its subject's catalog first, else the one with its ID."""
    folder = view_path[len(VIEWS):].split("/", 1)[0]
    config = next((c for c in plan["subjects"].values() if c.get("views") == folder), None)
    first = [CANONICAL + f"DE_DEU_S_GYM_CANONICAL_{config['catalog']}.de.json"] if config else []
    others = sorted(p for p in files if p.startswith(CANONICAL) and p.endswith(".json") and p not in first)
    for path in [p for p in first if p in files] + others:
        document = objects.json(files[path])
        if isinstance(document, dict) and (document.get("landscapeId") == view.get("landscapeId")
                                           or not view.get("landscapeId") and path in first):
            return path, document
    raise SystemExit(f"no catalog under {CANONICAL} has the landscapeId {view.get('landscapeId')!r} of the view")


# The catalog's graph

class Graph:
    def __init__(self, goals):
        self.goals = goals
        self.parents = defaultdict(list)  # child -> clusters that contain it, in catalog order
        for goal_id, goal in goals.items():
            for child in goal.get("contains") or []:
                self.parents[child].append(goal_id)
        self.earlier = {}

    def requires(self, goal_id):
        return (self.goals.get(goal_id) or {}).get("requires") or []

    def before(self, goal_id):
        """Every goal that `goal_id` requires, directly or through others."""
        if goal_id not in self.earlier:
            self.earlier[goal_id] = reach([goal_id], self.requires)
        return self.earlier[goal_id]

    def ancestors(self, goal_id):
        """The clusters above a goal, nearest first."""
        found, level = [], [goal_id]
        while level:
            level = [p for g in level for p in self.parents.get(g, []) if p not in found and p != goal_id]
            level = list(dict.fromkeys(level))
            found += level
        return found

    def title(self, goal_id):
        return (self.goals.get(goal_id) or {}).get("title") or goal_id


def reach(starts, edges, inside=None):
    """Return the nodes reachable from `starts` along `edges` (staying in `inside` when given)."""
    seen, stack = set(), list(starts)
    while stack:
        for following in edges(stack.pop()):
            if following not in seen and (inside is None or following in inside):
                seen.add(following)
                stack.append(following)
    return seen


def coverage(goal, goals):
    """Expand clusters in the coverage list to their atomic goals."""
    named = dashboard.task_coverage_ids(goal)
    return {atom for goal_id in named for atom in (dashboard.atoms_below(goal_id, goals) if goal_id in goals
                                                    else [goal_id])}


def layout(view, goals):
    """Return goal -> its first position in the view and goal -> the section ID of its first entry (any role)."""
    order, place = {}, {}

    def visit(nodes, section):
        for node in nodes:
            here = node["id"] if node.get("kind") == "structure" else section
            goal_id = node.get("goalId")
            if node.get("kind") != "structure" and goal_id:
                for atom in dashboard.atoms_below(goal_id, goals) if goal_id in goals else [goal_id]:
                    order.setdefault(atom, len(order))
                    place.setdefault(atom, section)
            visit(node.get("children") or [], here)

    visit(view.get("rootNodes") or [], None)
    return order, place


# The first cut

def first_cut(members, graph, order, bound, tasks, covers):
    """Propose groups of at most `bound` goals for the understanding goals `members` of one section."""
    inside = set(members)
    needs = {g: graph.before(g) & inside for g in members}
    position = {g: order.get(g, len(order)) for g in members}
    waiting, users = {g: len(needs[g]) for g in members}, defaultdict(list)
    for goal_id in members:
        for required in needs[goal_id]:
            users[required].append(goal_id)
    ready = [(position[g], g) for g in members if not waiting[g]]
    heapq.heapify(ready)
    sequence = []
    while ready:
        _, goal_id = heapq.heappop(ready)
        sequence.append(goal_id)
        for user in users[goal_id]:
            waiting[user] -= 1
            if not waiting[user]:
                heapq.heappush(ready, (position[user], user))
    cycle = len(sequence) < len(members)  # the graph validator reports a cycle; the rest keeps the order of the view
    sequence += sorted(inside - set(sequence), key=position.get)
    rank = {g: index for index, g in enumerate(sequence)}

    shared = Counter(p for g in members for p in graph.parents.get(g, []))
    blocks = defaultdict(list)  # the parent that most goals of the section share, on a tie the first in the catalog
    for goal_id in sequence:
        parents = graph.parents.get(goal_id, [])
        blocks[max(parents, key=lambda p: (shared[p], -parents.index(p))) if parents else None].append(goal_id)
    pieces = []
    for parent, block in blocks.items():
        count = -(-len(block) // bound)
        size, extra = divmod(len(block), count)
        start = 0
        for index in range(count):
            end = start + size + (index < extra)
            pieces.append((parent, block[start:end]))
            start = end

    # A piece that holds a goal whose prerequisite lies in a later piece is split before that goal. The tail starts
    # after the piece of the prerequisite, so the loop ends; at worst every goal is a piece of its own.
    while True:
        pieces.sort(key=lambda piece: rank[piece[1][0]])
        where = {g: index for index, (_, piece) in enumerate(pieces) for g in piece}
        split = next(((index, at) for index, (_, piece) in enumerate(pieces) for at, g in enumerate(piece)
                      if any(where[r] > index and rank[r] < rank[g] for r in needs[g])), None)
        if split is None:
            break
        index, at = split
        parent, piece = pieces[index]
        pieces[index:index + 1] = [(parent, piece[:at]), (parent, piece[at:])]

    groups = []
    for parent, piece in pieces:
        if not groups or len(groups[-1]["goals"]) + len(piece) > bound:
            groups.append({"parents": [], "goals": [], "tasks": []})
        if parent not in groups[-1]["parents"]:
            groups[-1]["parents"].append(parent)
        groups[-1]["goals"] += piece
    group_of = {g: index for index, group in enumerate(groups) for g in group["goals"]}
    unassigned = []
    for task in tasks:
        counts = Counter(group_of[g] for g in covers[task] & inside)
        if counts:  # the group with most of its goals; on a tie the later one, where all of them are learned
            groups[max(counts, key=lambda index: (counts[index], index))]["tasks"].append(task)
        else:
            unassigned.append(task)
    for group in groups:
        group["label"] = " / ".join(graph.title(p) if p else "(no canonical parent)" for p in group["parents"])
        group["noTask"] = not group["tasks"]
    holds = all(group_of[r] <= group_of[g] for g in members for r in needs[g])
    return {"note": HEURISTIC.format(bound=bound), "groups": groups, "orderHolds": holds, "cycle": cycle,
            "tasksCoveringNoGoalHere": unassigned}


# The report

def build(view, goals, rows, bound=dashboard.UNIT_SIZE, section=None, units_bound=frozenset(), tasks_follow=True,
          national_targets=()):
    """Return the report of one view as data; `rows` is None when the Land has no source mapping."""
    graph = Graph(goals)
    sections = dashboard.sections_of(view, goals, national_targets=national_targets)
    if tasks_follow:
        dashboard.place_tasks(sections, goals, units_bound)
    order, place = layout(view, goals)
    by_id = {s.id: s for s in sections}

    def path(s):
        chain = []
        while s:
            chain.append(s.label)
            s = s.parent
        return chain[::-1]

    labels = Counter(s.label for s in sections)

    def name(section_id):
        s = by_id.get(section_id)
        if s is None:
            return "(view root)"
        return s.label if labels[s.label] == 1 or s.parent is None else f"{s.parent.label} > {s.label}"

    chosen = sections
    if section is not None:
        matches = [s for s in sections if s.id == section] or [s for s in sections if s.label.startswith(section)]
        if not matches:
            raise SystemExit(f"no section of the view has the ID or a label starting with {section!r}")
        tops = [s for s in matches if not any(a is s for m in matches if m is not s for a in m.tree())]
        inner = {id(s) for top in tops for s in top.tree()}
        chosen = [s for s in sections if id(s) in inner]

    owner = {}
    for s in sections:
        for goal_id in s.own:
            owner.setdefault(goal_id, s)
    targets = set(owner)
    kind = {g: dashboard.kind_of(goals[g]) for g in targets}
    covers = {t: coverage(goals[t], goals) for t in targets if kind[t] == "task"}
    covered = set().union(*covers.values())

    def direct(goal_id):
        return Counter(topic for _, topic in (rows or {}).get(goal_id, []))

    needers = defaultdict(set)  # goal -> the goals of the view with a direct row that need it inside the view
    if rows is not None:
        known = set(order)
        for start in sorted(g for g in targets if kind[g] == "goal" and rows.get(g)):
            for needed in reach([start], graph.requires, known):
                needers[needed].add(start)

    def ordered(ids):
        return sorted(ids, key=lambda g: (order.get(g, len(order)), g))

    def where(required, s):
        entry = {"id": required}
        if required not in goals:
            entry["otherSubject"] = True
        if required in s.own:
            entry["in"] = "section"
        elif required in owner:
            entry.update({"in": "otherSection", "section": owner[required].id, "label": name(owner[required].id)})
        elif required in place and place[required] == s.id:
            entry.update({"in": "section", "preparation": True})
        elif required in place:
            entry.update({"in": "otherSection", "section": place[required], "label": name(place[required]),
                          "preparation": True})
        else:
            entry["in"] = "outside"
        return entry

    reported, totals = [], Counter()
    for s in chosen:
        own = defaultdict(list)
        for goal_id in ordered(s.own):
            own[kind[goal_id]].append(goal_id)
        members = own["goal"]
        if not members:
            continue
        below = {id(c) for c in s.tree() if c is not s}
        witnessed = [g for g in members if direct(g)]
        topics = Counter(topic for g in witnessed for topic in direct(g))
        fields = sorted(t for t, n in topics.items() if n >= max(1, len(witnessed) / 3)) if rows is not None else None
        entries = []
        findings = {"otherField": [] if rows is not None else None,
                    "noDirectRow": {"neededByGoalWithRow": [], "notNeeded": [], "withClusterRow": []}
                    if rows is not None else None,
                    "parentNeedsChild": [], "noTask": []}
        for goal_id in members:
            entry = {"id": goal_id, "title": graph.title(goal_id),
                     "requires": [where(r, s) for r in graph.requires(goal_id)],
                     "tasks": [t for t in own["task"] if goal_id in covers[t]]}
            if rows is not None:
                rows_here, seen = direct(goal_id), {key for key, _ in rows.get(goal_id, [])}
                through = []
                for cluster in graph.ancestors(goal_id):
                    fresh = [(key, topic) for key, topic in rows.get(cluster, []) if key not in seen]
                    seen |= {key for key, _ in fresh}
                    if fresh:
                        through.append({"cluster": cluster, "title": graph.title(cluster),
                                        "rows": dict(sorted(Counter(topic for _, topic in fresh).items()))})
                entry.update({"rows": dict(sorted(rows_here.items())), "rowsThroughCluster": through})
                if not rows_here:
                    if through:
                        findings["noDirectRow"]["withClusterRow"].append(goal_id)
                    if needers.get(goal_id):
                        findings["noDirectRow"]["neededByGoalWithRow"].append(
                            {"goal": goal_id, "by": ordered(needers[goal_id])})
                    else:
                        findings["noDirectRow"]["notNeeded"].append(goal_id)
                elif not set(rows_here) & set(fields):
                    findings["otherField"].append({"goal": goal_id, "rows": entry["rows"]})
            if goal_id not in covered:
                findings["noTask"].append(goal_id)
            entries.append(entry)
        for goal_id in own["opening"] + members:
            deeper = [r for r in graph.requires(goal_id) if r in owner and id(owner[r]) in below]
            if deeper:
                findings["parentNeedsChild"].append({"goal": goal_id, "requires": [
                    {"id": r, "section": owner[r].id, "label": name(owner[r].id)} for r in deeper]})
        above = len(members) > bound
        reported.append({
            "id": s.id, "path": path(s), "aboveBound": above, "topicFields": fields,
            "topicCodes": dict(sorted(topics.items(), key=lambda item: (-item[1], item[0])))
            if rows is not None else None,
            "counts": {"goals": len(members), "tasks": len(own["task"]), "openings": len(own["opening"]),
                       "decks": len(own["deck"])},
            "goals": entries, "findings": findings,
            "firstCut": first_cut(members, graph, order, bound, own["task"], covers) if above else None})
        totals["sections"] += 1
        totals["goals"] += len(members)
        totals["sectionsAboveBound"] += above
        totals["goalsWithoutTask"] += len(findings["noTask"])
        totals["parentNeedsChild"] += len(findings["parentNeedsChild"])
        if rows is not None:
            totals["directRowInItsField"] += len(witnessed) - len(findings["otherField"])
            totals["directRowInAnotherField"] += len(findings["otherField"])
            totals["noDirectRowNeeded"] += len(findings["noDirectRow"]["neededByGoalWithRow"])
            totals["noDirectRowNotNeeded"] += len(findings["noDirectRow"]["notNeeded"])
            totals["noDirectRowWithClusterRow"] += len(findings["noDirectRow"]["withClusterRow"])
    from_rows = ("directRowInItsField", "directRowInAnotherField", "noDirectRowNeeded", "noDirectRowNotNeeded",
                 "noDirectRowWithClusterRow")  # unknown without a source mapping
    names = ("sections", "goals", *from_rows, "sectionsAboveBound", "goalsWithoutTask", "parentNeedsChild")
    sums = {key: None if rows is None and key in from_rows else totals[key] for key in names}
    return {"bound": bound, "tasksFollowTheirGoals": tasks_follow,
            "selection": [s.id for s in chosen if s.parent is None or not any(s.parent is c for c in chosen)]
            if section is not None else None,
            "sections": reported, "totals": sums}


# Output

def ids(goal_ids):
    return ", ".join(f"`{short(g)}`" for g in goal_ids) or "none"


def counted(rows):
    return ", ".join(f"{topic} ×{count}" for topic, count in rows.items())


def markdown(report):
    view, lines = report["view"], []
    lines += [f"# Unit review: {view['viewId']}", "",
              f"- ref `{report['ref']}` = `{report['commit'][:10]}`; view `{view['path']}`; catalog "
              f"`{view['catalog']}`; Land {view['land']}; bound {report['bound']} understanding goals",
              f"- tasks placed by the rule that a task belongs to the unit of what it examines: "
              f"{'yes' if report['tasksFollowTheirGoals'] else 'no (the commit does not carry the rule)'}"]
    if report["sourceMapping"]:
        lines.append(f"- source rows: decisions of {', '.join(f'`{p}`' for p in report['sourceMapping']['reviews'])}")
    for note in report["notes"]:
        lines.append(f"- {note}")
    if report["selection"] is not None:
        lines.append(f"- selection: `{report['section']}` -> "
                     f"{', '.join(f'`{section}`' for section in report['selection'])} and the sections below")
    lines += ["- `rows`: direct official rows (topic code ×count); `via cluster`: rows only through an ancestor "
              "cluster, never counted as direct; `prep`: placed in the view as a preparation only", ""]
    for s in report["sections"]:
        counts = s["counts"]
        bound = (f"**above the bound** ({counts['goals']} > {report['bound']})" if s["aboveBound"]
                 else "within the bound")
        lines += [f"## {' > '.join(s['path'])}", "",
                  f"`{s['id']}` · {counts['goals']} goals, {counts['tasks']} tasks, {counts['openings']} openings, "
                  f"{counts['decks']} decks · {bound}"]
        if s["topicFields"] is not None:
            witnessed = counts["goals"] - len(s["findings"]["noDirectRow"]["neededByGoalWithRow"]) - len(
                s["findings"]["noDirectRow"]["notNeeded"])
            lines.append(f"Topic fields: {', '.join(s['topicFields']) or 'none'} (codes of the {witnessed} goals "
                         f"with a direct row: {counted(s['topicCodes']) or 'none'}; a field carries at least a third)")
        lines.append("")
        for goal in s["goals"]:
            lines.append(f"- `{short(goal['id'])}` {goal['title']}")
            if "rows" in goal:
                parts = [f"rows: {counted(goal['rows']) or 'none'}"]
                parts += [f"via cluster `{short(c['cluster'])}` {c['title']}: {counted(c['rows'])}"
                          for c in goal["rowsThroughCluster"]]
                lines.append("  - " + " · ".join(parts))
            groups = defaultdict(list)
            for r in goal["requires"]:
                notes = [r["label"]] if r["in"] == "otherSection" else []
                notes += ["prep"] * bool(r.get("preparation")) + ["other subject"] * bool(r.get("otherSubject"))
                groups[r["in"]].append(f"`{short(r['id'])}`" + (f" ({', '.join(notes)})" if notes else ""))
            lines.append(f"  - requires: here {', '.join(groups['section']) or '-'} · other sections "
                         f"{', '.join(groups['otherSection']) or '-'} · outside the view "
                         f"{', '.join(groups['outside']) or '-'} · tasks here {ids(goal['tasks'])}")
        found = s["findings"]
        lines += ["", "Findings:"]
        if found["otherField"] is not None:
            lines.append("- other-field: " + ("; ".join(f"`{short(f['goal'])}` ({counted(f['rows'])})"
                                                        for f in found["otherField"]) or "none"))
            cluster = set(found["noDirectRow"]["withClusterRow"])
            lines.append("- no-direct-row, needed by a goal of the view with a direct row (preparation): " + (
                "; ".join(f"`{short(f['goal'])}` (by {ids(f['by'][:3])}{' …' if len(f['by']) > 3 else ''}"
                          f"{'; via cluster' if f['goal'] in cluster else ''})"
                          for f in found["noDirectRow"]["neededByGoalWithRow"]) or "none"))
            lines.append("- no-direct-row, needed by none (candidate for an elective extension): " + (
                ", ".join(f"`{short(g)}`{' (via cluster)' if g in cluster else ''}"
                          for g in found["noDirectRow"]["notNeeded"]) or "none"))
        lines.append("- parent-needs-child: " + ("; ".join(
            f"`{short(f['goal'])}` -> " + ", ".join(f"`{short(r['id'])}` ({r['label']})" for r in f["requires"])
            for f in found["parentNeedsChild"]) or "none"))
        lines.append("- no-task: " + ids(found["noTask"]))
        cut = s["firstCut"]
        if cut:
            lines += ["", f"First cut ({cut['note']}):"]
            for index, group in enumerate(cut["groups"], 1):
                tasks = ids(group["tasks"]) if group["tasks"] else "**no task**"
                lines.append(f"{index}. {group['label']} ({len(group['goals'])} goals): {ids(group['goals'])}; "
                             f"tasks {tasks}")
            if not cut["orderHolds"]:
                lines.append("- the order of the groups does not hold: the requires of these goals run in a cycle")
            if cut["tasksCoveringNoGoalHere"]:
                lines.append(f"- tasks of the section that cover none of its goals: "
                             f"{ids(cut['tasksCoveringNoGoalHere'])}")
        lines.append("")
    t = report["totals"]

    def value(key):
        return "n/a" if t[key] is None else str(t[key])

    lines += ["## Totals for the selection", "",
              "| sections | goals | direct row in its field | in another field | no direct row, needed | "
              "no direct row, needed by none | of these with rows via a cluster | sections above the bound | "
              "goals without task | parent-needs-child |",
              "|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|",
              "| " + " | ".join(value(key) for key in t) + " |", ""]
    return "\n".join(lines)


def output_allowed(target):
    """A report may go outside the repository or under its tmp/ (the checkout's and the main checkout's)."""
    target = Path(target).expanduser().resolve()
    roots = {dashboard.ROOT.resolve()}
    try:
        common = dashboard.git("rev-parse", "--path-format=absolute", "--git-common-dir").decode().strip()
        roots.add(Path(common).resolve().parent)
    except (subprocess.CalledProcessError, OSError):
        pass
    return all(not target.is_relative_to(root) or target.is_relative_to(root / "tmp") for root in roots)


def assemble(files, objects, plan, arguments, commit):
    """Return the whole report from the files of one commit (path -> blob) and a reader of their contents."""
    view_path, view = find_view(files, objects, arguments.view)
    catalog_path, document = find_catalog(files, objects, plan, view_path, view)
    goals = {goal["id"]: goal for goal in document["goals"]}
    land = (view.get("scope") or {}).get("jurisdiction") or "DE"
    rows, reviews = source_rows(files, objects, land, document.get("landscapeId"))
    tasks_follow = (plan.get("taskRule") or {}).get("marker") in files
    units_bound = dashboard.bound_units(files, objects).get(view.get("viewId"), ()) if tasks_follow else ()
    report = build(view, goals, rows, arguments.bound, arguments.section, frozenset(units_bound), tasks_follow,
                   dashboard.national_course_targets(files, objects))
    return {"ref": arguments.ref, "commit": commit, "section": arguments.section,
            "view": {"viewId": view.get("viewId"), "path": view_path, "land": land, "catalog": catalog_path,
                     "landscapeId": document.get("landscapeId")},
            "sourceMapping": {"land": land, "reviews": reviews} if rows is not None else None,
            "notes": [] if rows is not None else [f"no source mapping for {land}"], **report}


def report_for(arguments):
    plan = json.loads(dashboard.PLAN.read_text(encoding="utf-8"))
    markers = tuple(filter(None, ((plan.get(rule) or {}).get("marker") for rule in dashboard.RULES)))
    try:
        commit = dashboard.git("rev-parse", "--verify", "--quiet", f"{arguments.ref}^{{commit}}").decode().strip()
    except subprocess.CalledProcessError:
        raise SystemExit(f"unknown ref {arguments.ref!r}") from None
    objects = dashboard.Objects()
    try:
        return assemble(dashboard.tree(commit, markers), objects, plan, arguments, commit)
    finally:
        objects.close()


def main(argv=None):
    parser = argparse.ArgumentParser(description="Per section of a composition view: goals with their official "
                                                 "source rows, findings and a first cut (read-only).")
    parser.add_argument("--view", required=True, help="viewId of the composition view")
    parser.add_argument("--section", help="ID of a section or the start of its label; its subtree is reported")
    parser.add_argument("--ref", default="HEAD", help="git ref whose files are read (default HEAD)")
    parser.add_argument("--bound", type=int, default=dashboard.UNIT_SIZE, help="understanding goals of one unit")
    parser.add_argument("--json", action="store_true", help="print the data as one JSON document")
    parser.add_argument("--out", help="write to this file (outside the repository, or under tmp/)")
    arguments = parser.parse_args(argv)
    if arguments.bound < 1:
        parser.error("--bound must be at least 1")
    if arguments.out and not output_allowed(arguments.out):
        parser.error("--out must lie outside the repository or under its tmp/")
    report = report_for(arguments)
    text = json.dumps(report, ensure_ascii=False, indent=1) + "\n" if arguments.json else markdown(report)
    if arguments.out:
        Path(arguments.out).expanduser().write_text(text, encoding="utf-8")
        print(f"written: {arguments.out}", file=sys.stderr)
    else:
        sys.stdout.write(text)


if __name__ == "__main__":
    main()
