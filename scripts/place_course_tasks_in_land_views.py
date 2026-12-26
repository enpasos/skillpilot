#!/usr/bin/env python3
"""Place the closing tasks of a school course in the views of the Länder.

usage: place_course_tasks_in_land_views.py <subject> [--write]

A closing task belongs to a Land view when the view requires every goal the task examines. It is placed in the
section that holds the last of these goals in course order, or at the end when no section holds one. A task the view already holds stays where it is. A revised task
has a new ID, and a Land keeps the edition it already has: a second closing task for the same goals is not added. No goal, section or task is removed, so the program
can run again after the goals of a view have changed.
"""
import json
import sys
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GYMNASIUM = ROOT / "curricula/DE/Gymnasium"


def descendants(goals, goal_id):
    found, stack = set(), [goal_id]
    while stack:
        for child in goals[stack.pop()]["contains"]:
            child = child.split(":")[-1]
            if child in goals and child not in found:
                found.add(child)
                stack.append(child)
    return found


def delivered(view, goals):
    """Role and section of every goal of a view. An explicit entry wins over a subtree, a target over a preparation."""
    entries, subtrees = {}, {}

    def put(table, goal_id, role, section):
        if goal_id not in table or (role == "target" and table[goal_id][0] != "target"):
            table[goal_id] = (role, section)

    def walk(node, section):
        if node["kind"] == "structure":
            for child in node["children"]:
                walk(child, node)
            return
        role = node.get("projectionRole", "target")
        if node["kind"] == "goalEntry":
            put(entries, node["goalId"], role, section)
        elif node["goalId"] in goals:
            for goal_id in {node["goalId"]} | descendants(goals, node["goalId"]):
                put(subtrees, goal_id, role, section)

    for root in view["rootNodes"]:
        walk(root, None)
    return {**subtrees, **entries}


def applies(goal, scope):
    lands = (goal.get("applicability") or {}).get("jurisdiction") or []
    course = scope.get("courseProfile")
    return scope["jurisdiction"] in lands and (course not in ("GK", "LK") or course in goal["tags"])


def examined(task):
    return frozenset(task["examData"].get("coveredGoalIds") or task["requires"])


def holds_earlier_edition(task_id, state, goals):
    """A closing task of a course follows its goals into the Länder. One that examines the same goals is an earlier edition."""
    return any(other != task_id and other in goals and goals[other].get("examData")
               and goals[other].get("extendedData", {}).get("applicabilityFromRequires")
               and examined(goals[other]) == examined(goals[task_id]) for other in state)


def place(view, goals, blocks):
    """Add the missing tasks to the view. Returns the blocks that got a task."""
    scope, state, placed = view["scope"], delivered(view, goals), []
    whole = next(root for root in view["rootNodes"] if root["kind"] == "structure")

    def target(goal_id):
        return goal_id in state and state[goal_id][0] == "target" and applies(goals[goal_id], scope)

    for block in blocks:
        task = block.get("taskId")
        if not task or not applies(goals[task], scope) or not all(map(target, block["goalIds"])):
            continue
        if task in state or holds_earlier_edition(task, state, goals):
            continue
        sections = [state[goal_id][1] for goal_id in block["goalIds"] if state[goal_id][1] is not None]
        (sections or [whole])[-1]["children"].append({"kind": "goalEntry", "goalId": task, "projectionRole": "target"})
        placed.append(block)
    return placed


def main(subject, write):
    catalog = GYMNASIUM / f"canonical/DE_DEU_S_GYM_CANONICAL_{subject.upper()}.de.json"
    goals = {goal["id"]: goal for goal in json.loads(catalog.read_text())["goals"]}
    blocks = json.loads((ROOT / f"scripts/config/canonical-course-{subject}.json").read_text())["blocks"]
    total = Counter()
    for path in sorted((GYMNASIUM / f"composition-views/{subject}").glob("de-*.view.json")):
        text = path.read_text()
        view = json.loads(text)
        if view["scope"].get("jurisdiction", "DE") in ("DE", "DE-DE") or path.name.startswith("de-de-"):
            continue
        placed = place(view, goals, blocks)
        total.update(views=1, tasks=len(placed))
        print(f"{path.name}: {len(placed)} tasks added")
        if write and placed:
            indent = 2 if text.startswith('{\n  "') else 1
            path.write_text(json.dumps(view, ensure_ascii=False, indent=indent) + ("\n" if text.endswith("\n") else ""))
    print(dict(total), "written" if write else "dry run")


if __name__ == "__main__":
    main(sys.argv[1], "--write" in sys.argv[2:])
