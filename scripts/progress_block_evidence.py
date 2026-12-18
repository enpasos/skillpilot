# SPDX-License-Identifier: Apache-2.0
"""Read independent block reviews from main. A path's chat run is separate."""
import hashlib
import json


def inputs_sha256(subject, block):
    """Bind the reviewer to the edition they saw, excluding the review itself."""
    evidence = {k: v for k, v in block["evidence"].items() if k != "review"}
    data = [subject, dict(block, evidence=evidence)]
    return hashlib.sha256(json.dumps(data, sort_keys=True, ensure_ascii=False,
                                     separators=(",", ":")).encode()).hexdigest()


def accepted(subject, block, tasks, read):
    """Never infer acceptance from the inventory of materials or a past course.

    The published list references the independent decision and its report.
    The dashboard checks this binding only. It neither performs nor awards M9.
    """
    evidence = block.get("evidence") or {}
    review = evidence.get("review") or {}
    author = evidence.get("author", "").strip().casefold()
    reviewer = review.get("reviewer", "").strip().casefold()
    task = evidence.get("task") or {}
    if (not author or not reviewer or author == reviewer
            or review.get("outcome") != "passed" or review.get("blockers") != []
            or task.get("id") != block.get("taskId")
            or (task.get("id"), "released") not in tasks
            or review.get("inputsSha256") != inputs_sha256(subject, block)):
        return False
    report = review.get("report") or {}
    path = report.get("path")
    if (not isinstance(path, str) or not path.isprintable() or ":" in path or "\\" in path
            or any(part in {"", ".", ".."} for part in path.split("/"))):
        return False
    content = read(path)
    return bool(content and content.strip() and hashlib.sha256(content).hexdigest() == report.get("sha256"))
