# SPDX-License-Identifier: Apache-2.0
"""Read independent block reviews from main. A path's chat run is separate."""
import hashlib
import json


def digest(data):
    return hashlib.sha256(json.dumps(data, sort_keys=True, ensure_ascii=False,
                                     separators=(",", ":")).encode()).hexdigest()


def inputs_sha256(subject, block):
    """Bind the reviewer to the edition they saw, excluding the review itself."""
    evidence = {k: v for k, v in block["evidence"].items() if k != "review"}
    return digest([subject, dict(block, evidence=evidence)])


def observed_sha256(block, goals, exercises, decks, origins):
    """Reconstruct what the reviewer saw, including the transitive preparation.

    Use the original learning order for goals and exercises. Evidence itself
    never forms part of the teaching material. Missing or ambiguous inputs
    cannot establish that the reviewed edition is still in use.
    """
    ids = block["goalIds"]
    task_id = block["taskId"]
    seen = set()
    todo = [*ids, task_id]
    while todo:
        key = todo.pop()
        if key in seen:
            continue
        if key not in goals:
            return None
        seen.add(key)
        todo.extend(goals[key].get("requires", []))
    if any(len(exercises.get(key, ())) != 1 or not exercises[key][0] for key in ids):
        return None
    cards = {}
    for deck_id, lang, deck in decks:
        for card in deck.get("cards", []):
            if not set(ids).intersection(card.get("originGoalIds") or ()):
                continue
            if not card.get("id"):
                return None
            pair = cards.setdefault(card["id"], {})
            if lang in pair:
                return None
            pair[lang] = dict(deck=deck_id, card=card)
    # The inventory includes all German cards, even in an unreferenced file.
    # An acceptance needs the same set of cards from the actual decks.
    if len(cards) != origins or any("de" not in pair for pair in cards.values()):
        return None
    return digest(dict(block={k: v for k, v in block.items() if k != "evidence"},
                       goals=[goals[key] for key in ids], exam=goals[task_id],
                       practice=[exercises[key][0] for key in ids], cards=cards,
                       prior={key: goals[key] for key in seen.difference(ids, [task_id])}))


def accepted(subject, block, tasks, read, *, observed=None):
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
    if "withPriorSha256" in evidence:
        if not observed or not evidence["withPriorSha256"] or observed() != evidence["withPriorSha256"]:
            return False
    report = review.get("report") or {}
    path = report.get("path")
    if (not isinstance(path, str) or not path.isprintable() or ":" in path or "\\" in path
            or any(part in {"", ".", ".."} for part in path.split("/"))):
        return False
    content = read(path)
    return bool(content and content.strip() and hashlib.sha256(content).hexdigest() == report.get("sha256"))
