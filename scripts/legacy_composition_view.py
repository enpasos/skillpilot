"""Recognize source declarations that published package profiles cannot transport: composition views of
formats 1.3 and 1.4, and learning units declared on catalog clusters."""
from collections.abc import Mapping


EXTENSION_VIEW_SCHEMA = "https://skillpilot.com/schemas/composition-view/v1.3/composition-view.schema.json"
UNITS_VIEW_SCHEMA = "https://skillpilot.com/schemas/composition-view/v1.4/composition-view.schema.json"


def _nodes_carry(view, field):
    pending = [view.get("rootNodes")]
    while pending:
        nodes = pending.pop()
        if isinstance(nodes, list):
            for node in nodes:
                if isinstance(node, Mapping):
                    if field in node:
                        return True
                    pending.append(node.get("children"))
    return False


def unsupported_view_format(view):
    """The source view format a package profile refuses: "1.4" for learning units declared on view
    nodes, "1.3" for elective extensions, None otherwise. Any field counts, also under a relabelled header."""
    if not isinstance(view, Mapping):
        return None
    if (view.get("viewFormatVersion") == "1.4"
            or view.get("$schema") == UNITS_VIEW_SCHEMA
            or "learningUnitCoverage" in view
            or _nodes_carry(view, "learningUnit")):
        return "1.4"
    if (view.get("viewFormatVersion") == "1.3"
            or view.get("$schema") == EXTENSION_VIEW_SCHEMA
            or "electionGroups" in view
            or "historicalAssessmentPlacements" in view
            or _nodes_carry(view, "extension")):
        return "1.3"
    return None


def has_extension_declarations(view):
    return unsupported_view_format(view) is not None


def catalog_learning_unit_goal_ids(landscape):
    """Goals that declare a learning unit on their cluster (``learningUnit``, Product Owner, 1 December 2026;
    docs/dev/course-units-on-clusters-concept-2026-12-01.md). No curriculum package format carries the field
    yet, so every package path refuses it by name, with its goal and landscape."""
    if not isinstance(landscape, Mapping):
        return []
    goals = landscape.get("goals")
    return [str(goal.get("id")) for goal in goals if isinstance(goal, Mapping) and goal.get("learningUnit") is not None] \
        if isinstance(goals, list) else []


def catalog_learning_unit_refusal(landscape):
    """The refusal message for the first goal that declares ``learningUnit``, or None."""
    goal_ids = catalog_learning_unit_goal_ids(landscape)
    if not goal_ids:
        return None
    return (f"goal {goal_ids[0]} of landscape {landscape.get('landscapeId')} declares learningUnit on its cluster; "
            "this curriculum package format cannot carry a unit declared on a catalog cluster. "
            "The lossless package successor must carry it first.")
