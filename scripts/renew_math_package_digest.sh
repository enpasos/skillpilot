#!/usr/bin/env bash
# SPDX-License-Identifier: Apache-2.0
# Renews the content digest of the Mathematics curriculum package after a reviewed catalog edit that touches no image,
# license or package contract: compiles the release model, writes its three digests into the active redistribution
# ledger and the content digest into the two checks that pin it. Every decision in the ledger stays as it is.
# This proves nothing: run_curriculum_release_model_conformance.sh (required in CI) checks the ledger against a fresh
# build and replays the program drawings, and refuses a change this script does not cover.
# Run app/scripts/renewMathCourseBindings.ts first. The build takes about four minutes.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."
CONFORMANCE="scripts/run_curriculum_release_model_conformance.sh"
JAVA_TEST="backend/src/test/java/com/skillpilot/backend/curriculumpackage/ProvisionedCurriculumPackageConformanceTest.java"
value() { sed -n "s/^$1=\"\(.*\)\"$/\1/p" "$CONFORMANCE"; }
OUT="tmp/curriculum-release-model/mathematik-v1.5-a"
if [ "${1:-}" != "--built" ]; then
  mkdir -p "$(dirname "$OUT")"
  python3 -B scripts/compile_curriculum_release_model.py --profile "$(value PROFILE)" --output "$OUT"
fi
python3 -B - "$OUT" "$(value REDISTRIBUTION_LEDGER)" "$CONFORMANCE" "$JAVA_TEST" <<'PY'
import hashlib
import json
import re
import sys
from pathlib import Path

out, ledger_path, *pinned = map(Path, sys.argv[1:])
raw = ledger_path.read_text(encoding="utf8")
ledger = json.loads(raw)
source = ledger["sourceReleaseModel"]


def digest(name):
    return "sha256:" + hashlib.sha256((out / name).read_bytes()).hexdigest()


new = json.loads((out / "metadata/semantic-content-index.json").read_text(encoding="utf8"))["contentDigest"]
if not re.fullmatch(r"sha256:[0-9a-f]{64}", new):
    raise SystemExit("The release model names no content digest")
old = ledger["contentDigest"]
changes = {old: new, source["buildInputsSha256"]: digest(source["buildInputsPath"]),
           source["resourceIndexSha256"]: digest(source["resourceIndexPath"])}
texts = {ledger_path: raw, **{path: path.read_text(encoding="utf8") for path in pinned}}
for path, text in texts.items():
    for before, after in changes.items() if path == ledger_path else [(old, new)]:
        if text.count(before) != 1:
            raise SystemExit(f"Expected {before} once in {path}")
        text = text.replace(before, after)
    texts[path] = text
for path, text in texts.items():
    path.write_text(text, encoding="utf8")
print("Package digest", new)
PY
