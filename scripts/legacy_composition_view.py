"""Recognize source composition declarations that published package profiles cannot transport."""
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
