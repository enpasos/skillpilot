#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Carry reviewed sprint evidence over a change that leaves the reviewed behaviour alone.

Name each changed file whose difference to --base you have read and judged irrelevant for the sprint evidence, such as
a composition view in which one task of another path got a new ID, and in the same way each changed goal, such as the
cluster of retired tasks that received one more. The script replaces the digests of exactly these files and goals in the
receipts of learning-units/applications/ and renews the pins that depend on nothing else. A pin that
changed for any other reason stays as it is, so its check keeps failing until the evidence is reviewed again.

  python3 scripts/renew_sprint_evidence.py --file <changed path>... [--goal <goal ID>...] [--base HEAD] [--write]
"""
import argparse
import hashlib
import json
import subprocess
from pathlib import Path

import progress_sprint_evidence as sprint

ROOT = Path(__file__).resolve().parents[1]


def sha(data):
    return hashlib.sha256(data).hexdigest()


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--file", action="append", required=True)
    parser.add_argument("--goal", action="append", default=[])
    parser.add_argument("--base", default="HEAD")
    parser.add_argument("--write", action="store_true")
    args = parser.parse_args()

    def at_base(path):
        result = subprocess.run(["git", "show", f"{args.base}:{path}"], cwd=ROOT, capture_output=True)
        return result.stdout if result.returncode == 0 else None

    previous = {}
    for path in args.file:
        before, now = at_base(path), (ROOT / path).read_bytes()
        if before is None or before == now:
            raise SystemExit(f"{path} is new or unchanged against {args.base}")
        previous[sha(now)] = sha(before)
    for name in ("MATHEMATIK", "PHYSIK"):
        path = f"{sprint.CATALOG}{name}.de.json"
        before, now = ({goal["id"]: goal for goal in json.loads(data)["goals"]}
                       for data in (at_base(path), (ROOT / path).read_bytes()))
        for key in args.goal:
            if key in before and before[key] != now.get(key):
                previous[sprint.exam_digest(now[key])] = sprint.exam_digest(before[key])
    current = {old: new for new, old in previous.items()}
    changed, cache = {}, {}
    for receipt in sorted((ROOT / sprint.UNITS / "applications").glob("*.actual.json")):
        path = receipt.relative_to(ROOT).as_posix()
        before = after = receipt.read_text(encoding="utf8")
        for old, new in current.items():
            after = after.replace(old, new)
        if after != before:
            changed[path] = after.encode()

    def read(path):
        if path not in cache:
            file = ROOT / path
            # A sparse checkout reads an absent file from the base revision.
            cache[path] = changed.get(path) or (file.read_bytes() if file.is_file() else at_base(path))
        return cache[path]

    pins = sprint.reviewed_applications(read)
    names = {digest: name for name, digest in pins.items()}
    renewed, digest = {}, sprint.review_digest

    def compare(task, review, files):
        now = digest(task, review, files)
        text = json.dumps([task, review, files])
        for new, old in previous.items():
            text = text.replace(new, old)
        before = digest(*json.loads(text))
        if before != now and before in names:
            renewed[names[before]] = now
        return now

    sprint.review_digest = compare
    documents = {}

    def document(path):
        if path not in documents:
            documents[path] = json.loads(read(path) or b"{}")
        return documents[path]

    def failing():
        checks = ((sprint.path_a_checks, (read, document)), (sprint.route_checks, (read, document)),
                  (sprint.shared_motion_checks, (read, document)), (sprint.acceleration_checks, (read, document)))
        return sorted(key for check, inputs in checks for _, key, _, cases in check(*inputs)
                      if not all(ok for _, ok, _ in cases))

    # A renewed pin can reveal a later binding of the same evidence.
    while True:
        known = dict(renewed)
        still = failing()
        if renewed == known:
            break
        pins.update(renewed)
        cache[sprint.REVIEWS] = (json.dumps(pins, ensure_ascii=False, indent=2) + "\n").encode()
    print("receipts", [path.rsplit("/", 1)[-1] for path in changed])
    print("pins", sorted(renewed))
    print("open checks", still)
    if args.write:
        for path, data in changed.items():
            (ROOT / path).write_bytes(data)
        if renewed:
            (ROOT / sprint.REVIEWS).write_bytes(cache[sprint.REVIEWS])


if __name__ == "__main__":
    main()
