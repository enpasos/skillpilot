#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
PROFILE="contracts/curriculum-package/v1.5/profiles/de-gymnasium-mathematik-release-model-v1.5.profile.json"
PACKAGE_PROFILE="contracts/curriculum-package/v1.5/profiles/full-standalone-v1.5.profile.json"
CONTRACTS_DIR="contracts/curriculum-package/v1.5"
REDISTRIBUTION_LEDGER="curricula/DE/Gymnasium/quality/package-redistribution/de-gymnasium-mathematik-v1.5-cistern-coverage-20261213.review.json"
OUTPUT_BASE="tmp/curriculum-release-model"
OUTPUT_A="${OUTPUT_BASE}/mathematik-v1.5-a"
OUTPUT_B="${OUTPUT_BASE}/mathematik-v1.5-b"
PACKAGE_OUTPUT="${OUTPUT_BASE}/full-standalone-package"
PACKAGE_ARCHIVE_ROOT="skillpilot-curriculum-de-gymnasium-mathematik-0.1.0-runtime.1.json"
PACKAGE_ZIP="${PACKAGE_OUTPUT}/${PACKAGE_ARCHIVE_ROOT}.zip"
# Keep the shell-owned stdout target outside the Builder's atomically replaced
# output directory. Otherwise the open report file can be renamed into and
# removed with the Builder backup during promotion.
PACKAGE_BUILD_REPORT="${OUTPUT_BASE}/full-standalone-package-build-summary.json"
PACKAGE_VALIDATION_REPORT="${PACKAGE_OUTPUT}/full-package-validation-report.json"
PACKAGE_READINESS_REPORT="${PACKAGE_OUTPUT}/readiness-report.json"
PACKAGE_CONSUMER_SMOKE_REPORT="${PACKAGE_OUTPUT}/package-consumer-smoke-report.json"
PACKAGE_CONSUMER_SMOKE_WORK="${OUTPUT_BASE}/package-consumer-smoke"
PACKAGE_STORE="${OUTPUT_BASE}/provisioned-store"
PACKAGE_INSTALL_REPORT="${PACKAGE_OUTPUT}/provision-install.json"
PACKAGE_VERIFY_REPORT="${PACKAGE_OUTPUT}/provision-verify.json"
PACKAGE_ACTIVATE_REPORT="${PACKAGE_OUTPUT}/provision-activate.json"
PACKAGE_STATUS_REPORT="${PACKAGE_OUTPUT}/provision-status.json"
EXPECTED_CONTENT_DIGEST="sha256:86dbb555d023deb2d46dd786c30567d38a90ac50a5f479a90abae476ed5fd7a2"
cd "${ROOT_DIR}"

SOURCE_PDF_MODE="${SKILLPILOT_SOURCE_PDF_MODE:-strict}"
SOURCE_VERIFICATION_ARGS=()
case "${SOURCE_PDF_MODE}" in
  strict)
    ;;
  committed-bindings)
    SOURCE_VERIFICATION_ARGS+=(--allow-missing-source-pdfs)
    ;;
  *)
    echo "Unsupported SKILLPILOT_SOURCE_PDF_MODE: ${SOURCE_PDF_MODE}" >&2
    echo "Expected one of: strict, committed-bindings" >&2
    exit 2
    ;;
esac

# The normative JSON release model records the exact FWU Core provenance used
# by the optional ontology projection. Verify that small trust binding here;
# RDF generation, ROBOT, OWL validation, reasoning, and roundtrips remain in
# the optional OWL suite.
bash scripts/provision_pinned_fwu_ontology.sh

python3 -B scripts/validate_curriculum_release_model_fixtures.py
# Keep the predecessor contracts sealed. The current Mathematics rubric
# includes English step descriptions, which require the 1.5 language edition.
python3 -B scripts/generate_curriculum_package_v13_contracts.py --check
python3 -B scripts/generate_curriculum_package_v15_contracts.py --check
python3 -B scripts/test_package_language_fields.py
python3 -B scripts/test_package_card_origins.py
python3 -B scripts/test_curriculum_package_language_editions.py
python3 -B scripts/test_package_language_reader_v15.py
python3 -B scripts/test_curriculum_renderer_editions.py
python3 -B scripts/generate_curriculum_package_v13_readiness.py --check
node scripts/v1.3/package_consumer_browser_smoke.cjs --self-test
python3 -B scripts/test_assessment_material_package_v13.py
python3 -B scripts/test_program_drawing_package_v13.py
python3 -B scripts/test_package_readiness_v13.py
python3 -B scripts/validate_curriculum_package_contracts.py --contracts-dir contracts/curriculum-package/v1.3
python3 -B scripts/validate_full_standalone_curriculum_package.py --self-test --contracts-dir contracts/curriculum-package/v1.3
python3 -B scripts/validate_curriculum_package_contracts.py --contracts-dir "${CONTRACTS_DIR}"
python3 -B scripts/validate_full_standalone_curriculum_package.py --self-test --contracts-dir "${CONTRACTS_DIR}"
python3 -B scripts/test_prerequisite_reduction_semantic_kind.py
python3 -B scripts/compile_curriculum_release_model.py \
  --self-test-dependency-emission

OUTPUT_SAFETY_ROOT="$(mktemp -d "${ROOT_DIR}/tmp/curriculum-release-model-output-safety.XXXXXX")"
cleanup_output_safety_root() {
  rm -rf -- "${OUTPUT_SAFETY_ROOT}"
}
trap cleanup_output_safety_root EXIT

mkdir -p "${OUTPUT_SAFETY_ROOT}/victim" "${OUTPUT_SAFETY_ROOT}/nested-victim"
printf 'must-survive\n' > "${OUTPUT_SAFETY_ROOT}/victim/sentinel"
printf 'must-survive\n' > "${OUTPUT_SAFETY_ROOT}/nested-victim/sentinel"
ln -s "victim" "${OUTPUT_SAFETY_ROOT}/output-link"
ln -s "nested-victim" "${OUTPUT_SAFETY_ROOT}/parent-link"

if python3 -B scripts/compile_curriculum_release_model.py \
  --profile "${PROFILE}" \
  --output "${OUTPUT_SAFETY_ROOT}/output-link" \
  >/dev/null 2>"${OUTPUT_SAFETY_ROOT}/output-link.stderr"; then
  echo "Release-model compiler accepted a symlink output path." >&2
  exit 1
fi
grep -Fq "Symlink component is forbidden" "${OUTPUT_SAFETY_ROOT}/output-link.stderr"
if python3 -B scripts/compile_curriculum_release_model.py \
  --profile "${PROFILE}" \
  --output "${OUTPUT_SAFETY_ROOT}/parent-link/model" \
  >/dev/null 2>"${OUTPUT_SAFETY_ROOT}/parent-link.stderr"; then
  echo "Release-model compiler accepted a symlink output parent." >&2
  exit 1
fi
grep -Fq "Symlink component is forbidden" "${OUTPUT_SAFETY_ROOT}/parent-link.stderr"
test -f "${OUTPUT_SAFETY_ROOT}/victim/sentinel"
test -f "${OUTPUT_SAFETY_ROOT}/nested-victim/sentinel"
echo "Release-model output safety passed: symlink target and parent rejected without victim deletion."

python3 -B scripts/compile_curriculum_release_model.py \
  --profile "${PROFILE}" \
  --output "${OUTPUT_A}"

python3 -B scripts/validate_curriculum_release_model.py \
  --profile "${PROFILE}" \
  --release-root "${OUTPUT_A}"

# The independent validator performs negative mutations and restores the model.
# Finish that process before any second build or consumer reads its directory.
python3 -B scripts/compile_curriculum_release_model.py \
  --profile "${PROFILE}" \
  --output "${OUTPUT_B}"

diff -qr "${OUTPUT_A}" "${OUTPUT_B}"

python3 -B scripts/generate_curriculum_package_redistribution_review.py \
  --runtime-v15-candidate --ledger "${REDISTRIBUTION_LEDGER}" \
  --check \
  --release-root "${OUTPUT_A}"
python3 -B scripts/generate_curriculum_package_redistribution_review.py \
  --runtime-v15-candidate --ledger "${REDISTRIBUTION_LEDGER}" \
  --self-test \
  --release-root "${OUTPUT_A}"
python3 -B scripts/generate_curriculum_source_verification_review.py \
  --publication-candidate-v13 \
  --check \
  "${SOURCE_VERIFICATION_ARGS[@]}"
python3 -B scripts/generate_curriculum_source_verification_review.py \
  --publication-candidate-v13 \
  --self-test \
  "${SOURCE_VERIFICATION_ARGS[@]}"

if [[ "${SKILLPILOT_FULL_PACKAGE_CONFORMANCE:-false}" != "true" ]]; then
  echo "Curriculum release-model conformance passed: independent model validation, current review bindings, and byte-identical model builds."
  exit 0
fi

app/node_modules/.bin/tsx app/scripts/testPackageCardSelection.ts "${PROFILE}" "${OUTPUT_A}"

python3 -B - "${PACKAGE_STORE}" <<'PY'
import sys
from pathlib import Path

sys.path.insert(0, "scripts")
import provision_curriculum_package as provisioner

provisioner.remove_private_tree(Path(sys.argv[1]))
PY
rm -rf -- "${PACKAGE_OUTPUT}"
mkdir -p "${PACKAGE_OUTPUT}"
npm --prefix app run --silent export:full-standalone-package -- \
  --release-root "${OUTPUT_A}" \
  --package-profile "${PACKAGE_PROFILE}" \
  --redistribution-review "${REDISTRIBUTION_LEDGER}" \
  --output-dir "${PACKAGE_OUTPUT}" \
  --archive-root "${PACKAGE_ARCHIVE_ROOT}" \
  --supported-skillpilot-software ">=0.1.0 <1.0.0" \
  --zip \
  --expect-entry-count 1137 \
  --expect-manifest-file-count 1135 \
  --expect-binary-asset-count 872 \
  --expect-content-digest "${EXPECTED_CONTENT_DIGEST}" \
  > "${PACKAGE_BUILD_REPORT}"

python3 -B scripts/validate_full_standalone_curriculum_package.py \
  --contracts-dir "${CONTRACTS_DIR}" \
  --zip "${PACKAGE_ZIP}" \
  --report "${PACKAGE_VALIDATION_REPORT}"

python3 -B - "${PACKAGE_ZIP}" "${PACKAGE_VALIDATION_REPORT}" <<'PY'
import hashlib
import json
import sys
import zipfile
from pathlib import Path

zip_path = Path(sys.argv[1])
report = json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))
with zipfile.ZipFile(zip_path) as archive:
    root = report["package"]["archiveRoot"]
    manifest_bytes = archive.read(f"{root}/metadata/manifest.json")
    manifest = json.loads(manifest_bytes)
    closure_records = [
        record for record in manifest["files"]
        if record.get("role") == "dependency-closure"
    ]
    if len(closure_records) != 1:
        raise SystemExit("real package has no exact dependency-closure record")
    closure = json.loads(archive.read(f"{root}/{closure_records[0]['path']}"))

expected = {
    "manifestSha256": hashlib.sha256(manifest_bytes).hexdigest(),
    "closureDigest": closure["closureDigest"],
    "definitionIndexDigest": closure["definitionIndexDigest"],
}
actual = {key: report["package"].get(key) for key in expected}
if report.get("reportFormatVersion") != 2:
    raise SystemExit("real package validator report is not protocol v2")
if report.get("validatorId") != "skillpilot-full-standalone-package-validator-v2":
    raise SystemExit("real package validator identity is not v2")
if manifest.get("supportedSkillpilotSoftware") != ">=0.1.0 <1.0.0":
    raise SystemExit("real package does not accept curriculum-consumer API version 0.1.0")
if actual != expected:
    raise SystemExit(f"real package validator binding mismatch: {actual!r} != {expected!r}")
if any(gate.get("status") != "passed" for gate in report.get("gates", {}).values()):
    raise SystemExit("real package validator report does not pass every gate")
PY

python3 -B scripts/provision_curriculum_package.py install \
  --contracts-dir "${CONTRACTS_DIR}" \
  --store "${PACKAGE_STORE}" \
  --zip "${PACKAGE_ZIP}" \
  > "${PACKAGE_INSTALL_REPORT}"

PACKAGE_OUTER_SHA256="$(python3 -B - "${PACKAGE_INSTALL_REPORT}" <<'PY'
import json
import sys

print(json.load(open(sys.argv[1], encoding="utf-8"))["outerZipSha256"])
PY
)"

python3 -B scripts/provision_curriculum_package.py verify \
  --store "${PACKAGE_STORE}" \
  --outer-sha256 "${PACKAGE_OUTER_SHA256}" \
  > "${PACKAGE_VERIFY_REPORT}"

python3 -B scripts/provision_curriculum_package.py activate \
  --store "${PACKAGE_STORE}" \
  --outer-sha256 "${PACKAGE_OUTER_SHA256}" \
  --expected-active-sha256 none \
  --consumer-version 0.1.0 \
  > "${PACKAGE_ACTIVATE_REPORT}"

python3 -B scripts/provision_curriculum_package.py status \
  --store "${PACKAGE_STORE}" \
  > "${PACKAGE_STATUS_REPORT}"

python3 -B - \
  "${PACKAGE_BUILD_REPORT}" \
  "${PACKAGE_INSTALL_REPORT}" \
  "${PACKAGE_VERIFY_REPORT}" \
  "${PACKAGE_ACTIVATE_REPORT}" \
  "${PACKAGE_STATUS_REPORT}" <<'PY'
import json
import sys

build, install, verify, activate, status = [
    json.load(open(path, encoding="utf-8")) for path in sys.argv[1:]
]
if install.get("outerZipSha256") != build.get("zipSha256"):
    raise SystemExit("provisioner outer ZIP identity differs from builder")
if install.get("contentDigest") != build.get("contentDigest"):
    raise SystemExit("provisioner contentDigest differs from builder")
if verify.get("outerZipSha256") != install.get("outerZipSha256"):
    raise SystemExit("provisioner verify identity differs from install")
if verify.get("manifestFiles") != build.get("manifestFileCount"):
    raise SystemExit("provisioner verify manifest count differs from builder")
active_sha = activate.get("activeLockSha256")
if not isinstance(active_sha, str) or status.get("activeLockSha256") != active_sha:
    raise SystemExit("provisioner activation/status lock binding differs")
packages = (status.get("active") or {}).get("packages") or []
if len(packages) != 1 or packages[0].get("outerZipSha256") != build.get("zipSha256"):
    raise SystemExit("provisioner active lock does not select the built ZIP")
PY

bash scripts/check_provisioned_curriculum_package_backend.sh \
  "${PACKAGE_STORE}" "${PACKAGE_OUTPUT}/backend-package-load-report.json" "${PACKAGE_OUTER_SHA256}"

python3 -B scripts/evaluate_curriculum_package_readiness.py \
  --contracts-dir "${CONTRACTS_DIR}" \
  --zip "${PACKAGE_ZIP}" \
  --consumer-smoke-store "${PACKAGE_STORE}" \
  --consumer-smoke-work-dir "${PACKAGE_CONSUMER_SMOKE_WORK}" \
  --consumer-smoke-report "${PACKAGE_CONSUMER_SMOKE_REPORT}" \
  --report "${PACKAGE_READINESS_REPORT}" \
  --expect-status not-ready-incomplete \
  --compact \
  >/dev/null

python3 -B - "${PACKAGE_CONSUMER_SMOKE_REPORT}" "${PACKAGE_READINESS_REPORT}" "${PACKAGE_CONSUMER_SMOKE_WORK}" <<'PY'
import json
import sys
from pathlib import Path

readiness = json.loads(Path(sys.argv[2]).read_bytes())
checks = {check["id"]: check for check in readiness.get("checks", [])}
consumer = checks.get("consumer.hermetic-package-only") or {}
if consumer.get("result") != "pass":
    diagnostic = Path(sys.argv[3]) / "consumer-runner-failure.log"
    raise SystemExit(
        f"Package-only consumer gate {consumer.get('result')}: {consumer.get('message')}."
        + (f" Runner diagnostics: {diagnostic}" if diagnostic.is_file() else "")
    )
smoke = json.loads(Path(sys.argv[1]).read_bytes())
if smoke.get("status") != "passed" or smoke.get("summary") != {
    "required": 15,
    "passed": 15,
    "failed": 0,
    "notRun": 0,
}:
    raise SystemExit("real package consumer smoke did not pass its closed 15-check set")
consumer_evidence = readiness.get("consumerEvidence") or {}
if consumer_evidence.get("status") != "accepted":
    raise SystemExit("readiness report did not bind the consumer-smoke evidence")
if consumer_evidence.get("provenance") != "self-executed" or not consumer_evidence.get("freshReport"):
    raise SystemExit("readiness report did not self-execute fresh consumer evidence")
if not readiness.get("evaluator", {}).get("completeForPolicy"):
    raise SystemExit("readiness evaluator did not complete the full policy")
if consumer_evidence.get("assemblySha256") != smoke.get("application", {}).get("assemblySha256"):
    raise SystemExit("readiness report assembly binding differs from consumer report")
if consumer_evidence.get("evidenceBundleSha256") != smoke.get("evidenceBundle", {}).get("sha256"):
    raise SystemExit("readiness report evidence-tree binding differs from consumer report")
decision = readiness.get("decision") or {}
if decision.get("status") != "not-ready-incomplete" or decision.get("standaloneProfileReady") is not False:
    raise SystemExit("open human publication gates were incorrectly overridden by consumer operability")
PY

echo "Curriculum release-model conformance passed: independent model validation, byte-identical model build, reproducible real ZIP, independent full-package validation, secure provisioning/activation, hermetic package-only SkillPilot consumer, and honest human-gated readiness."
