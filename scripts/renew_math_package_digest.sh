#!/usr/bin/env bash
# SPDX-License-Identifier: Apache-2.0
# Renews the content digest of the Mathematics curriculum package after a reviewed catalog edit that touches no image,
# license or package contract: compiles the release model, writes its three digests into the active redistribution
# ledger and the content digest into the two checks that pin it. The counts of these two checks (package files, goals,
# definitions, decks, cards, resources, images and their bytes) follow the compiled model. A new task source named in
# generate_curriculum_package_redistribution_review.py is added to the ledger's list, and task drawings without a
# decision are bound to the profile that declares them. Every decision stays as it is.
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
conformance, java_test = pinned
images = json.loads((out / "metadata/build-inputs.json").read_text(encoding="utf8"))["binaryResources"]
suffixes = [Path(row["artifactPath"]).suffix.lower() for row in images]
model = json.loads((out / "metadata/release-model-conformance.json").read_text(encoding="utf8"))["counts"]
closure = json.loads((out / "data/runtime/dependency-closure.json").read_text(encoding="utf8"))
resources = json.loads((out / "data/resources/resource-index.json").read_text(encoding="utf8"))["resources"]
# Besides the model and the images the package holds 44 contracts, licenses and reports, the ZIP also manifest and checksums.
files = sum(path.is_file() for path in out.rglob("*")) + len(images) + 44
for path, pattern, value in (
        (conformance, r"--expect-entry-count (\d+)", files + 2),
        (conformance, r"--expect-manifest-file-count (\d+)", files),
        (conformance, r"--expect-binary-asset-count (\d+)", len(images)),
        (java_test, r"artifactsByKey\(\)\)\.hasSize\((\d+)\)", files),
        (java_test, r"landscapeIdByGoalId\(\)\)\.hasSize\((\d+)\)", model["goals"]),
        (java_test, r"decksByKey\(\)\)\.hasSize\((\d+)\)", model["decks"]),
        (java_test, r"deckHrefs\(\)\)\.hasSize\((\d+)\)", model["decks"]),
        (java_test, r"assertThat\(cardCount\)\.isEqualTo\((\d+)\)", model["cards"]),
        (java_test, r"definitionCount\(\)\)\.isEqualTo\((\d+)\)", len(closure["definitions"])),
        (java_test, r"resourcesById\(\)\)\.hasSize\((\d+)\)", len(resources)),
        (java_test, r"resourceHrefs\(\)\)\.hasSize\((\d+)\)", len(resources)),
        (java_test, r"resourcesByPublicUrl\(\)\)\.hasSize\((\d+)\)", len({row["publicUrl"] for row in resources if row.get("publicUrl")})),
        (java_test, r'"embedded"\)\)\s+\.hasSize\((\d+)\)', len(images)),
        (java_test, r"isEqualTo\(([\d_]+)L\)", f"{sum(row['bytes'] for row in images):_}"),
        (java_test, r'"image/jpeg"\)\)\s+\.count\(\)\)\s+\.isEqualTo\((\d+)\)', sum(s in {".jpg", ".jpeg"} for s in suffixes)),
        (java_test, r'"image/png"\)\)\s+\.count\(\)\)\s+\.isEqualTo\((\d+)\)', suffixes.count(".png"))):
    found = list(re.finditer(pattern, texts[path]))
    if len(found) != 1:
        raise SystemExit(f"Expected {pattern} once in {path}")
    start, end = found[0].span(1)
    texts[path] = texts[path][:start] + str(value) + texts[path][end:]
sys.path.insert(0, "scripts")
import generate_curriculum_package_redistribution_review as review

review.select_runtime_v15_candidate()

ledger = json.loads(texts[ledger_path])
rows = ledger["pathClassificationOverrides"]
listed = {row["pathPrefix"] for row in rows}
rows += [{**rows[-1], "pathPrefix": path} for _, path in review.STRUCTURED_ASSESSMENT_SOURCES if path not in listed]
# The ledger lists the sources in the order of the generator.
order = [row["pathPrefix"] for row in review.PATH_CLASSIFICATION_OVERRIDES]
rows.sort(key=lambda row: order.index(row["pathPrefix"]))

# Task drawings name the profile that declared them (the generator decides which edition) and their task sources. A decision already taken needs a new review instead.
declared = review.assessment_declaration_digests(json.loads(Path(review.ASSESSMENT_MATERIAL_PROFILE_PATH).read_bytes()))
for asset in ledger["assetDecisions"]:
    evidence = asset.get("assessmentMaterialEvidence")
    if evidence is None:
        continue
    file_digest = lambda path: "sha256:" + hashlib.sha256(Path(path).read_bytes()).hexdigest()
    current = {**evidence, "declarationSha256": declared[asset["resourceId"]],
               "sources": [{**row, "sha256": file_digest(row["path"])} for row in evidence["sources"]]}
    if current == evidence:
        continue
    if asset["decisionStatus"] != "pending-human-review":
        raise SystemExit(f"Review the changed evidence of {asset['resourceId']}")
    asset["assessmentMaterialEvidence"] = current
    asset["provenanceFingerprint"] = review.digest(
        {key: value for key, value in asset.items() if key not in {*review.DECISION_FIELDS, "provenanceFingerprint"}})
ledger["assetSetSha256"] = review.digest([
    {key: asset[key] for key in ("resourceId", "assetSha256", "provenanceFingerprint")} for asset in ledger["assetDecisions"]])
texts[ledger_path] = json.dumps(ledger, ensure_ascii=False, indent=2) + "\n"
for path, text in texts.items():
    path.write_text(text, encoding="utf8")
print("Package digest", new)
PY
