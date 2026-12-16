# SPDX-License-Identifier: Apache-2.0
"""Generate a reverse receipt from two Physics view directories. Write JSON to stdout."""
from difflib import SequenceMatcher
from hashlib import sha256
import json
from pathlib import Path


def encoded(data):
    return (json.dumps(data, ensure_ascii=False, indent=2) + "\n").encode()


def sections(view):
    result = {"$view": {"children": view["rootNodes"]}}

    def index(nodes):
        for node in nodes:
            if node["kind"] == "structure":
                key = node["id"]
                if key in result:
                    raise ValueError(f"Duplicate section {key}")
                result[key] = node
                index(node["children"])

    index(view["rootNodes"])
    return result


def reverse_edits(old, new):
    # Keep section identities. Only moved references need their original text.
    def tokens(rows):
        return [r["id"] if r.get("kind") == "structure" else r for r in rows]

    prior, current = tokens(old), tokens(new)
    matcher = SequenceMatcher(None, list(map(encoded, current)), list(map(encoded, prior)), autojunk=False)
    return [{"start": i, "count": j - i, "previous": prior[k:l]}
            for tag, i, j, k, l in matcher.get_opcodes() if tag != "equal"]


def restore(raw, row):
    """Check both byte boundaries. Only structural edits can be replayed."""
    if sha256(raw).hexdigest() != row["currentSha256"]:
        raise ValueError("Unexpected successor bytes: " + row["viewId"])
    view = json.loads(raw)
    if view["viewId"] != row["viewId"] or encoded(view) != raw:
        raise ValueError("Unexpected view identity or encoding: " + row["viewId"])
    apply_sections(view, row["changedSections"])
    previous = encoded(view)
    if sha256(previous).hexdigest() != row["previousSha256"]:
        raise ValueError("Unreproducible predecessor: " + row["viewId"])
    return previous


def apply_sections(view, changes):
    """Shared with the SN/SL reader after it restores the earlier schema."""
    places = sections(view)
    for key, delta in changes.items():
        node = places[key]
        items = node["children"]
        limit = len(items)
        for edit in reversed(delta.get("reverseChildren", [])):
            i, count = edit["start"], edit["count"]
            if not 0 <= i <= i + count <= limit:
                raise ValueError("Overlapping or invalid section edits: " + key)
            items[i:i + count] = [places[v] if isinstance(v, str) else v for v in edit["previous"]]
            limit = i
        for field, text in delta.get("previousLabels", {}).items():
            if field not in ("label", "labelEn"):
                raise ValueError("Unexpected section label: " + field)
            if text is None:
                del node[field]
            else:
                node[field] = text
        if "previousOrder" in delta:
            if delta["previousOrder"] is None:
                node.pop("childOrder")
            else:
                node["childOrder"] = delta["previousOrder"]


def receipt(previous, current, *, relabel=()):
    old, new = map(json.loads, (previous, current))
    before, after = sections(old), sections(new)
    if previous == current or not before.keys() <= after.keys():
        raise ValueError("No change or lost section: " + old["viewId"])
    changes = {}
    for key, node in before.items():
        other = after[key]
        edits = reverse_edits(node["children"], other["children"])
        delta = {"reverseChildren": edits} if edits else {}
        prior_order, order = node.get("childOrder"), other.get("childOrder")
        if prior_order != order:
            delta["previousOrder"] = prior_order
        # A reviewed heading may change in place without invalidating the
        # section ID. Reject any other presentation drift at byte comparison.
        if key in relabel:
            labels = {field: node.get(field) for field in ("label", "labelEn")
                      if node.get(field) != other.get(field)}
            if not labels:
                raise ValueError("Expected a renamed section: " + key)
            delta["previousLabels"] = labels
        if delta:
            changes[key] = delta
    row = {"viewId": old["viewId"], "previousSha256": sha256(previous).hexdigest(),
           "currentSha256": sha256(current).hexdigest(), "changedSections": changes}
    # Reject all differences outside structural edits and the named headings.
    if restore(current, row) != previous:
        raise ValueError("Different predecessor: " + old["viewId"])
    return row


if __name__ == "__main__":
    import argparse
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("previous", type=Path)
    parser.add_argument("current", type=Path)
    parser.add_argument("names", nargs="*", default=["de-st-gk.view.json", "de-st-lk.view.json", "de-st-seki.view.json"])
    parser.add_argument("--relabel", action="append", default=[], metavar="SECTION_ID")
    args = parser.parse_args()
    records = {name: receipt((args.previous / name).read_bytes(), (args.current / name).read_bytes(),
                             relabel=args.relabel)
               for name in args.names}
    print(encoded(records).decode(), end="")
