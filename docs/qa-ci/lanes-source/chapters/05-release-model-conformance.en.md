## Curriculum Release Model Conformance {#sec:qal-release-model}

The compiler turns the Mathematics catalog into an unpacked release model. The package builder uses that model to produce a standalone JSON archive (@ref{sec:qal-package-readiness}). The English scoring steps for the introductory year require [package format 1.5](repo:contracts/curriculum-package/v1.5/README.md). Earlier formats through 1.3 reject such inputs. Historical evidence from `DPK-004` through `DPK-008d` remains bound to the original artifacts.

### Overview and trusted inputs {#sec:qal-release-inputs}

[run_curriculum_release_model_conformance.sh](repo:scripts/run_curriculum_release_model_conformance.sh) selects the [1.5 build profile](repo:contracts/curriculum-package/v1.5/profiles/de-gymnasium-mathematik-release-model-v1.5.profile.json). On 12 December 2026 it requires one landscape with **1,324 goals**, 16 program units, 334 placements, six competency axis entries, **100 views** and twelve deck files with 140 card rows. The 948 resource links comprise 872 embedded files totaling 1,550,054,128 bytes and 76 external resources. The learning unit inventory calls for two units, nine own placements and three coverage reviews.

Four inputs determine what the compiler produces.

1. The build profile pins source paths, output, package identity, resources, path relocations and exact counts.
2. The ontology profile binds the FWU Core repository, commit, file, IRI and digest.
3. The [semantic kind ledger](repo:curricula/DE/Gymnasium/quality/release-model/mathematik.semantic-kinds.json) assigns a kind to every goal. It records 814 `curricularAtomic`, 241 `curricularArea`, 242 `practiceAssessment`, seven `programStructure`, six `memory`, eleven `runtimeSupport` and three `orientation`.
4. The field registry, normalization profile and closed schemas define the fields. `field-coverage.json` distinguishes fields present in the model from those available only in the schema.

### Generated model, digests and evidence {#sec:qal-release-structure}

The compiler builds the model in a temporary directory under `tmp/` and promotes it as a whole. It contains the catalog, views, cards, resource index, runtime catalog, transitive dependencies, migration aliases, source and mapping evidence, quality reports and build reports. The runtime declares `learningUnitsV1`, `assessmentMaterialsV1` and the new `localizedResourceLinksAndRubricsV1`. Each English scoring step retains its ID, order and points. The local partial order `childOrder.after`, learning unit reviews and exact assessment media bytes are preserved.

`semantic-content-index.json` identifies model content independently of local paths. Changes to goals, tasks, views or media require us to review affected evidence and bind the new content. The optional package run expects **1,136 ZIP entries with 1,134 manifest file records**. Three additional schemas describe the landscape, resource index and runtime catalog in version 1.5. An OWL round trip requires separate evidence.

Mappings, the official source index, source goal references and quality evidence remain distinct. `requires` identifies preparation. Coverage depends on the task, scoring rubric and `examData.coveredGoalIds`. Source and rights clearance and trials with learners each require separate review.

### Verification commands and CI handling of PDFs {#sec:qal-release-commands}

```bash
PROFILE=contracts/curriculum-package/v1.5/profiles/de-gymnasium-mathematik-release-model-v1.5.profile.json
python3 -B scripts/compile_curriculum_release_model.py \
  --profile "$PROFILE" --output tmp/curriculum-release-model/mathematik-v1.5-a
python3 -B scripts/validate_curriculum_release_model.py \
  --profile "$PROFILE" --release-root tmp/curriculum-release-model/mathematik-v1.5-a
bash scripts/run_curriculum_release_model_conformance.sh
```

The regular run checks the model independently, verifies evidence and compares two model builds byte for byte. With `SKILLPILOT_FULL_PACKAGE_CONFORMANCE=true`, it additionally validates the full ZIP using `--contracts-dir contracts/curriculum-package/v1.5`, installs it in an isolated store and tests the application using only the package.

For local source PDFs the run checks the file type and digest. Symbolic links are rejected. On CI systems without the ignored PDFs, `SKILLPILOT_SOURCE_PDF_MODE=committed-bindings` allows committed lengths and digests only for missing files. An existing modified file fails the check.
