# Curriculum package runtime 1.5

The JSON archive keeps the 1.0 envelope. A 1.5 archive declares
`runtimeContractVersion = "1.5"` and `releaseProfile = "full-standalone-v1.5"`.
The archive profile pins 31 schema components. Its runtime catalog declares
`localizedResourceLinksAndRubricsV1`. Formats 1.0 through 1.3 retain their
original schema bytes and refuse a source containing a link or rubric
translation. Version 1.4 was withdrawn.

## Authored editions

| Source | 1.5 data |
| --- | --- |
| Goal resource link | Optional `titleEn`, `descriptionEn` and `altTextEn`, each independent. Source presence, including an authored empty string, survives export. |
| Scoring step | Optional `descriptionEn` on that individual step. Order, step ID, points and the main description are preserved. |
| Image file | A different `urlEn` paired with its own `reviewStatusEn`. The two fields apply to an image. An external image stays an external reference. An assessment stimulus must be independently present in the pinned assessment-material inventory. |
| Embedded goal image | The primary resource records the authored fields and `englishResourceId`. A second embedded resource has that ID, the same owner and order, `edition = "en"`, its own URL, review status, length, media type and SHA-256. The catalog identifies the edition. A hard reference from the primary resource retains the payload in the closure. |

The authoring asset contract places the English goal image beside the primary
file as `<goal-id>.en.png`, `.jpg` or `.jpeg`. When the English source QA row is available and matches the current goal, URL
and bytes, the edition carries `goalBookQa`. This record binds those coordinates,
its own human approval and issue flags and the canonical SHA-256 of the entire
source row. A missing row or a replaced image provides no current book evidence.
The goal book binds the English
edition to its own goal, language, URL and asset digest. Coach and Cockpit
choose the English file only with its own curated status. With a pending
English file they keep the approved primary file and use any available
English link text. A missing or blank translation displays the main field.
Redistribution evidence concerns the individual resource and its bytes.
Editorial image status gives no redistribution permission.

An external English image uses a lowercase `https://` address, a host without
user information, and optionally a decimal port in the range 0–65535. An
explicit colon introduces a nonempty port. The catalog exposes the authored
spelling, including Unicode in the path, so the localized link resolves to
the same alias in the Cockpit.

For a goal whose primary drawing has registered renderer or historical Pillow
provenance, an English drawing has a separate registered renderer manifest.
The program-drawing evidence variant accepts PNG output, as does the historical
Pillow variant. Other licensed image origins retain the formats of their
resource contract. The English renderer record names the exact resource ID
`goal-resource:<goal-id>:<link-order>:en`, the English prompt, public and
canonical asset paths, source metadata, reviewed program
and both output measurements. The reviewed entry point is called with
`--goal <goal-id> --edition en --output <file>`. The rights generator replays it
and compares the output bytes. A course adds the reviewed manifest digest to
`ENGLISH_MANIFESTS_BY_SUBJECT` in the renderer verifier. The existing
primary manifest stays intact. If an English program drawing lacks this
authority, the rights and archive checks report a missing edition binding.

## Image quality and archive readiness

The image lane in `metadata/quality/release-quality-evidence.json` counts one
primary visualization per curricular atomic goal. Its `approvedCount`,
`openCount` and `missingGoalCount` refer to those primary images. The
document's `publicationStatus` combines this lane with atomicity and memory.
For a separate English file, consumers read that resource's own editorial
review status. The goal book additionally checks its edition-specific
`goalBookQa` against the goal, language, URL and asset digest. An English
edition can therefore still have an open review when the primary image lane
reports zero open decisions.

The archive readiness report applies the separate package policy, including
the verified asset bytes, the isolated consumer and redistribution decisions
for the individual resources in the archive. A passing technical check or a
primary-image quality decision gives no new editorial or redistribution
approval to another edition.

## Number of provenance reports

Each closing task of the Mathematics course has an author source of its own
under `data/assessment-sources/`, carried in the role `provenance-report`. The
1.5 profile therefore allows 1,000 files in this role; the sealed profiles 1.0
through 1.3 keep their limit of 100. The limits of the whole archive are the
same in every profile.

## Reproduce the language example

The example has one task, two scoring steps, an external link and two
different eight-pixel-square PNGs. Its English image has status `pending`.
It can be exported into an empty directory under `tmp/` from the repository root.

```sh
python3 scripts/generate_curriculum_package_v15_contracts.py --check
python3 scripts/test_package_language_fields.py
python3 scripts/test_curriculum_package_language_editions.py
python3 scripts/test_curriculum_renderer_editions.py
python3 scripts/test_curriculum_package_language_editions.py --output tmp/language-example
(cd app && node --import tsx scripts/testPackageLanguageEditionPresentation.ts ../tmp/language-example)
```

The example output includes the complete small compiled landscape and resource
index plus both verified local binaries. The full Mathematik build profile
points to the published course's original source-verification profile. Its
separate redistribution report binds the new runtime and content digest and
preserves the source decisions.

```sh
python3 scripts/compile_curriculum_release_model.py \
  --profile contracts/curriculum-package/v1.5/profiles/de-gymnasium-mathematik-release-model-v1.5.profile.json \
  --output tmp/language-release
python3 scripts/generate_curriculum_package_redistribution_review.py \
  --check --runtime-v15-candidate --release-root tmp/language-release
```
