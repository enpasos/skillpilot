#!/usr/bin/env bash
# SPDX-License-Identifier: Apache-2.0
# Enters a package of reviewed English goal images and renews what names the new files or the bytes of a catalog:
#   scripts/enter_goal_image_editions.sh <list.json> [<manifest*.json>]
# The list is that of goal_image_editions.mjs add. The script can run again with the same list, for example after a stop.
# It needs the Python packages of scripts/curriculum_package_validation_requirements.txt: Pillow makes the small pictures of
# the learning map, and Mathematics also renews its curriculum package. When the list holds program drawings of Mathematics,
# name the manifest that records them. The whole run takes about ten minutes.
# The way of a package and the special cases stand in docs/qa-ci/goal-image-editions.md. The checks decide, not this script.
set -euo pipefail
LIST="$(realpath "${1:?Name the list of the reviewed images}")"
MANIFEST="${2:-}"
MODEL=""
DRAWINGS=curricula/DE/Gymnasium/quality/goal-visualization-review/math-english-drawings-20261228-renderer-v1
RELEASE_MODEL=tmp/curriculum-release-model/mathematik-v1.5-a
cd "$(dirname "${BASH_SOURCE[0]}")/.."
WORK="$(mktemp -d "${TMPDIR:-/tmp}/goal-image-editions.XXXXXX")"
trap 'if [ -n "${MODEL}" ]; then kill "${MODEL}" 2>/dev/null || true; fi; rm -rf -- "${WORK}"' EXIT
value() { sed -n "s/^$1=\"\(.*\)\"$/\1/p" scripts/run_curriculum_release_model_conformance.sh; }

# The package proves that a program drew some images of Mathematics. Without the same proof for the English edition it would
# refuse them at the very end, so this comes first.
PYTHONPATH=scripts python3 -B - "${LIST}" "${DRAWINGS}" "${MANIFEST}" <<'PYTHON'
import json
from pathlib import Path
import sys
import curriculum_image_renderer_provenance as renderer
import curriculum_package_pillow_provenance as pillow

drawings = {*renderer.load_records(Path.cwd()), *pillow.drawing_rows(Path.cwd())}
translated = {entry["goalId"] for entry in json.loads(Path(sys.argv[1]).read_text()) if entry["edition"] == "translated"}
folder, named = Path(sys.argv[2]), sys.argv[3]
plans = {path.stem for path in folder.glob("*-*-*-*-*.json")}
if missing := sorted(translated & drawings - plans):
    sys.exit("These drawings need a plan for their English edition: " + " ".join(missing))
if not named:
    recorded = {row["ownerGoalId"] for row in renderer.load_records(Path.cwd(), english=True).values()}
    if new := sorted(translated & plans - recorded):
        sys.exit("Name a new manifest for the plans of these drawings: " + " ".join(new))
PYTHON

ENTERED="$(npx --prefix app tsx scripts/goal_image_editions.mjs add "${LIST}")"
echo "${ENTERED}"

if [ -n "${MANIFEST}" ]; then
  python3 -B "${DRAWINGS}/replay.py" --manifest "${MANIFEST}" > /dev/null
  # That program notes CC-BY-4.0 for every drawing. The package wants the licence note which the catalog gives the image.
  entry="$(python3 -B - "${DRAWINGS}/${MANIFEST}" <<'PYTHON'
import hashlib
import json
from pathlib import Path
import sys

path = Path(sys.argv[1])
manifest = json.loads(path.read_bytes())
catalog = json.loads(Path("curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json").read_bytes())
links = {goal["id"]: goal.get("resourceLinks", []) for goal in catalog["goals"]}
for row in manifest["records"]:
    row["declaredLicense"] = links[row["ownerGoalId"]][int(row["resourceId"].split(":")[2])]["license"]
path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
print(f'"{path}": "sha256:{hashlib.sha256(path.read_bytes()).hexdigest()}",')
PYTHON
)"
  sed -i -e "\|^        \"${DRAWINGS}/${MANIFEST}\"|d" \
    -e "/^ENGLISH_MANIFESTS_BY_SUBJECT/,/^}/ s|^    \"mathematik\": {\$|&\n        ${entry}|" scripts/curriculum_image_renderer_provenance.py
fi

# The boxes of the learning map show a small version of every image.
python3 -B scripts/make_map_pictures.py

# The receipt of the Physics arrow check names the bytes of the Physics catalog, and the source inputs of two goal books
# name those of the Chemistry and of the Biology catalog.
(cd app && npx tsx scripts/renewChemistryCourseBindings.ts --write)
for book in chemistry biology; do
  npx --prefix app tsx app/scripts/buildGoalBookSourceAtlasInputs.ts \
    --config "app/scripts/config/goal-books/de-gym-${book}-national-atlas.inputs.json"
done

# The inventory also reads the copies that the backend serves. They are generated and lie outside Git.
(cd app && npx tsx ../scripts/deploy_goal_visualizations.ts)
mkdir -p backend/src/main/resources/static/audio
cp -u app/public/audio/* backend/src/main/resources/static/audio/
node scripts/check_ai_transparency_inventory.mjs --emit-layer-a-patch | sed -n 's/^+//p' > "${WORK}/inventory.json"
if [ -s "${WORK}/inventory.json" ]; then cp "${WORK}/inventory.json" docs/legal/ai-transparency-inventory.json; fi

# The model of the package takes about five minutes and is built beside the reports.
if grep -q '^mathematik:' <<< "${ENTERED}"; then
  python3 -B scripts/generate_curriculum_package_v13_contracts.py
  python3 -B scripts/generate_curriculum_package_v15_contracts.py
  bash scripts/provision_pinned_fwu_ontology.sh
  mkdir -p "$(dirname "${RELEASE_MODEL}")"
  python3 -B scripts/compile_curriculum_release_model.py --profile "$(value PROFILE)" --output "${RELEASE_MODEL}" > "${WORK}/model.log" 2>&1 &
  MODEL=$!
fi

cd app
npx tsx scripts/generateLearningUnitQualityStatus.ts --write
npx tsx scripts/generateBuildingBlockQualityStatus.ts --write
npx tsx scripts/generateSchoolBuildingBlockStatus.ts --write
npx tsx scripts/generateCurriculumQualityStatus.ts
cd ..

if [ -n "${MODEL}" ]; then
  wait "${MODEL}" || { MODEL=""; cat "${WORK}/model.log"; exit 1; }
  MODEL=""
  scripts/renew_math_package_digest.sh --built
  python3 -B scripts/generate_curriculum_package_redistribution_review.py --runtime-v15-candidate --generate \
    --ledger "$(value REDISTRIBUTION_LEDGER)" --release-root "${RELEASE_MODEL}"
fi
