#!/usr/bin/env python3
"""Derive the unpublished common 1.3 contracts without changing older bytes."""
from __future__ import annotations

import argparse
import copy
import hashlib
import json
from pathlib import Path

import curriculum_learning_units as learning_units
import curriculum_package_pillow_provenance as pillow
import curriculum_package_v13_contracts as contracts
import generate_curriculum_source_verification_review as source_verification

ROOT = Path(__file__).resolve().parents[1]
BASE = ROOT / "contracts/curriculum-package/v1"
UNITS = BASE.parent / "v1.2"
LEARNING_UNITS_PROFILE = UNITS / "profiles/de-gymnasium-mathematik-learning-units-release-model-v1.profile.json"
OUTPUT = BASE.parent / "v1.3"
PUBLICATION_PROFILE_ID = source_verification.V13_CANDIDATE.profile_id
PUBLICATION_PROFILE_VERSION = "1.3.17"
PUBLICATION_PROFILE = ROOT / source_verification.V13_CANDIDATE.profile_path
PUBLICATION_PROFILE_PREDECESSOR = ROOT / source_verification.V13_CANDIDATE_PREDECESSOR.profile_path
PUBLICATION_PROFILE_20261202 = ROOT / source_verification.V13_CANDIDATE_20261202.profile_path
PUBLICATION_PROFILE_20261203 = ROOT / source_verification.V13_CANDIDATE_20261203.profile_path
PUBLICATION_PROFILE_20261204 = ROOT / source_verification.V13_CANDIDATE_20261204.profile_path
PUBLICATION_PROFILE_20261204_H3 = ROOT / source_verification.V13_CANDIDATE_20261204_H3.profile_path
PUBLICATION_PROFILE_20261204_H5 = ROOT / source_verification.V13_CANDIDATE_20261204_H5.profile_path
PUBLICATION_PROFILE_20261204_H6 = ROOT / source_verification.V13_CANDIDATE_20261204_H6.profile_path
PUBLICATION_PROFILE_20261208_CASE9 = ROOT / source_verification.V13_CANDIDATE_20261208_CASE9.profile_path
PUBLICATION_PROFILE_20261209_EXTREMUM = ROOT / source_verification.V13_CANDIDATE_20261209_EXTREMUM.profile_path
PUBLICATION_PROFILE_20261211_DERIVATIVE = ROOT / source_verification.V13_CANDIDATE_20261211_DERIVATIVE.profile_path
PUBLICATION_PROFILE_20261212_TANGENT = ROOT / source_verification.V13_CANDIDATE_20261212_TANGENT.profile_path
PUBLICATION_PROFILE_20261212_COMPLEX = ROOT / source_verification.V13_CANDIDATE_20261212_COMPLEX.profile_path
PUBLICATION_PROFILE_20261213_CISTERN = ROOT / source_verification.V13_CANDIDATE_20261213_CISTERN.profile_path
PUBLICATION_PROFILE_20261214_MATRIX = ROOT / source_verification.V13_CANDIDATE_20261214_MATRIX.profile_path
PUBLICATION_PROFILE_20261216_PATH_A = ROOT / source_verification.V13_CANDIDATE_20261216_PATH_A.profile_path
PUBLICATION_PROFILE_20261217_COURSE_MAP = ROOT / source_verification.V13_CANDIDATE_20261217_COURSE_MAP.profile_path
PUBLICATION_PROFILE_20261218_PATH_B = ROOT / source_verification.V13_CANDIDATE_20261218_PATH_B.profile_path
# The ledgers of the school course, renewed with each package until a further generation replaces this one.
SCHOOL_COURSE = ROOT / "curricula/DE/Gymnasium/quality/learning-units/school-course-cards-20261223-v1"
# Pictures of the school course that replaced one a person had approved. The new picture has no approval by a person.
LAPSED_APPROVALS = SCHOOL_COURSE / "human-approval-lapsed.actual.json"
PUBLICATION_20261202_EVIDENCE = (
    ROOT / "curricula/DE/Gymnasium/quality/goal-evidence/2026-12-02/"
    "math-publication-evidence-candidate-20261202-v1/human-approval-lapsed.actual.json"
)
PUBLICATION_SUCCESSOR_EVIDENCE = ROOT / "curricula/DE/Gymnasium/quality/goal-evidence/2026-12-03/math-publication-evidence-candidate-20261203-v1/human-approval-lapsed.actual.json"
PUBLICATION_COUNT_EVIDENCE = (
    ROOT / "curricula/DE/Gymnasium/quality/learning-units/math-planar-vector-ladder-20261128-v1"
    / "round-0336/package-publication-quality-counts.actual.json"
)
V2_ASSESSMENT_SOURCES = (
    "data/assessment-sources/extremum-second-derivative-20261209-v1/author-assessments.json",
    "data/assessment-sources/complex-translation-20261212-v1/author-assessments.json",
    "data/assessment-sources/roots-of-unity-20261212-v1/author-assessments.json",
    "data/assessment-sources/cistern-20261213-v1/author-assessment.json",
    "data/assessment-sources/complex-core-20261214-v1/author-assessment.json",
    "data/assessment-sources/complex-matrix-20261214-v1/author-assessment.json",
    "data/assessment-sources/bright-pulse-20261216-v1/author-assessment.json",
    "data/assessment-sources/fading-glow-20261216-v1/author-assessment.json",
    "data/assessment-sources/fountain-20261216-v1/author-assessment.json",
    "data/assessment-sources/mill-20261216-v1/author-assessment.json",
    "data/assessment-sources/pellet-store-20261216-v1/author-assessment.json",
    "data/assessment-sources/polynomial-rules-20261216-v1/author-assessment.json",
    "data/assessment-sources/print-head-20261216-v3/author-assessment.json",
    "data/assessment-sources/slope-graphs-20261216-v1/author-assessment.json",
    "data/assessment-sources/tank-rate-20261216-v1/author-assessment.json",
    "data/assessment-sources/weighing-20261216-v1/author-assessment.json",
    "data/assessment-sources/harmonic-steps-20261217-v1/author-assessment.json",
    "data/assessment-sources/colour-patterns-20261218-v5/author-assessment.json",
    "data/assessment-sources/game-spread-20261218-v9/author-assessment.json",
    "data/assessment-sources/harbour-raffle-20261218-v5/author-assessment.json",
    "data/assessment-sources/late-packets-20261218-v7/author-assessment.json",
    "data/assessment-sources/seedling-trays-20261218-v7/author-assessment.json",
    "data/assessment-sources/harbour-raffle-20261222-v6/author-assessment.json",
    "data/assessment-sources/late-packets-20261226-v8/author-assessment.json",
    *(f"data/assessment-sources/{task['source']}/author-assessment.json" for task in json.loads(
        (ROOT / "scripts/config/mathematics-course-tasks.json").read_text(encoding="utf8"))["tasks"]),
)
PUBLICATION_EXTREMUM_SUCCESSIONS = (
    ROOT / "curricula/DE/Gymnasium/quality/goal-evidence/2026-12-09/math-extremum-p1-AM/successions.actual.json"
)
PUBLICATION_EXTREMUM_COUNT_EVIDENCE = (
    ROOT / "curricula/DE/Gymnasium/quality/goal-evidence/2026-12-09/math-extremum-p1-package"
    / "package-publication-quality-counts.actual.json"
)


def load(path: Path):
    return json.loads(path.read_text(encoding="utf-8"))


def raw(value: object) -> bytes:
    return (json.dumps(value, ensure_ascii=False, indent=2) + "\n").encode()


def resource_schema() -> dict:
    schema = copy.deepcopy(load(BASE / "resource-index.schema.json"))
    schema["$id"] = contracts.RESOURCE_SCHEMA_ID
    schema["properties"]["$schema"]["const"] = contracts.RESOURCE_SCHEMA_ID
    schema["properties"]["indexFormatVersion"]["const"] = "1.3"
    schema["title"] = "SkillPilot required curriculum resources v1.3"
    schema["description"] = "Closed embedded visualizations and exact assessment stimuli, plus optional external tools."
    image = schema["$defs"]["embeddedImageResource"]
    image["properties"]["publicUrl"]["pattern"] = image["properties"]["publicUrl"]["pattern"].replace("(?:jpg|png)", "(?:jpe?g|png)")
    material = copy.deepcopy(image)
    for field in ("role", "altText", "reviewStatus"):
        material["required"].remove(field)
        material["properties"].pop(field)
    material["properties"]["resourceKind"] = {"const": "assessment-material"}
    material["properties"]["mediaType"] = {"enum": ["image/svg+xml", "image/png"]}
    material["properties"]["publicUrl"]["pattern"] = (
        r"^(?!.*\\)(?!.*(?:^|/)\.\.?(?:/|$))(?!.*//)/assets/assessment-materials/[A-Za-z0-9._/-]+\.(?:svg|png)$")
    material["allOf"] = [{"if": {"properties": {"mediaType": {"const": "image/svg+xml"}}},
                          "then": {"properties": {"bytes": {"maximum": 4 * 1024 * 1024}}}}]
    material["properties"]["description"] = {"anyOf": [{"$ref": "#/$defs/nonBlankText"}, {"type": "null"}]}
    schema["$defs"]["embeddedAssessmentMaterial"] = material
    schema["$defs"]["resource"]["oneOf"].append({"$ref": "#/$defs/embeddedAssessmentMaterial"})
    return schema


def catalog_schema() -> dict:
    schema = copy.deepcopy(load(UNITS / "runtime-catalog.schema.json"))
    base = load(BASE / "runtime-catalog.schema.json")
    schema["$id"] = contracts.CATALOG_SCHEMA_ID
    schema["title"] = "Common runtime catalog 1.3 with learning units and exact assessment media"
    for field, value in (("$schema", contracts.CATALOG_SCHEMA_ID), ("catalogVersion", "1.3"), ("runtimeContractVersion", "1.3")):
        schema["properties"][field] = {"const": value}
    caps = schema["properties"]["capabilities"]
    caps["items"]["enum"].append(contracts.CAPABILITY)
    caps["maxItems"] = len(caps["items"]["enum"])
    caps["allOf"] = [{"contains": {"const": contracts.CAPABILITY}}]
    schema["$defs"] = base["$defs"]
    resource = schema["$defs"]["resource"]
    resource["properties"]["resourceKind"]["enum"].append("assessment-material")
    resource["allOf"].append({
        "if": {"properties": {"resourceKind": {"const": "assessment-material"}}, "required": ["resourceKind"]},
        "then": {"properties": {"delivery": {"const": "embedded"}, "runtimeRequired": {"const": True},
                                "mediaType": {"enum": ["image/svg+xml", "image/png"]},
                                "artifactPath": {"pattern": r"^assets/assessment-materials/[A-Za-z0-9._/-]+\.(?:svg|png)$"}}},
    })
    schema["properties"]["resources"] = copy.deepcopy(base["properties"]["resources"])
    return schema


def build_profile_schema() -> dict:
    schema = copy.deepcopy(load(UNITS / "release-model-build-profile.schema.json"))
    schema["$id"] = contracts.BUILD_PROFILE_SCHEMA_ID
    schema["properties"]["$schema"] = {"const": contracts.BUILD_PROFILE_SCHEMA_ID}
    schema["title"] = "Common 1.3 release model with required assessment material"
    views = schema["properties"]["compositionViews"]
    views["required"].append("publicationBaseViewCount")
    views["properties"]["publicationBaseViewCount"] = {
        "const": load(LEARNING_UNITS_PROFILE)["expectedCounts"]["views"],
        "description": "Immutable historical publication inventory; current view count is bound separately in expectedCounts.views.",
    }
    schema["properties"]["resources"]["required"].append("assessmentMaterialOutputPrefix")
    schema["properties"]["resources"]["properties"]["assessmentMaterialOutputPrefix"] = {"const": "assets/assessment-materials"}
    fields = {name: {"type": "string", "minLength": 1} for name in (
        "url", "resourceId", "ownerGoalId", "title", "provider", "language", "license", "sourceArtifactPath", "sourceArtifactSha256", "sha256", "mediaType")}
    fields.update({"description": {"type": ["string", "null"]}, "order": {"type": "integer", "minimum": 0},
                   "bytes": {"type": "integer", "minimum": 1}})
    schema["properties"]["resources"]["required"].append("assessmentMaterials")
    schema["properties"]["resources"]["properties"]["assessmentMaterials"] = {
        "type": "array", "maxItems": 100000, "items": {"type": "object", "additionalProperties": False,
        "required": list(fields), "properties": fields}}
    return schema


def runtime_view_schema() -> dict:
    schema = copy.deepcopy(load(BASE / "composition-view.schema.json"))
    source = load(ROOT / contracts.SOURCE_VIEW_SCHEMA_PATH)
    schema["$id"] = contracts.VIEW_SCHEMA_ID
    schema["title"] = "Common 1.3 runtime composition view with explicit partial child order"
    schema["properties"]["$schema"] = {"const": contracts.VIEW_SCHEMA_ID}
    schema["properties"]["viewFormatVersion"] = {"const": "1.2"}
    schema["$defs"]["childOrder"] = copy.deepcopy(source["$defs"]["childOrder"])
    schema["$defs"]["structureNode"]["properties"]["childOrder"] = {"$ref": "#/$defs/childOrder"}
    goal_entry = schema["$defs"]["goalEntryNode"]
    goal_entry["properties"]["acquisitionPlacement"] = {"const": True}
    goal_entry["dependentSchemas"] = {"acquisitionPlacement": {
        "required": ["projectionRole"], "properties": {"projectionRole": {"const": "prerequisiteOnly"}},
    }}
    return schema


def field_registry() -> dict:
    registry = copy.deepcopy(load(UNITS / "profiles/skillpilot-fwu-field-semantics-learning-units-v1.registry.json"))
    registry["registryId"] = contracts.REGISTRY_ID
    registry["version"] = "1.3.0"
    registry["description"] = "Unpublished common 1.3 extension: unchanged learning-unit semantics plus explicit local composition-child partial order. Missing and empty declarations differ; after edges are a set, not display order or goal prerequisites."
    entries = {entry["entryId"]: entry for entry in registry["entries"]}
    container = copy.deepcopy(entries["goal.dimension-tags"])
    container.update({"entryId": "view.child-order", "artifactRole": "composition-view",
                      "pathPattern": "/rootNodes/**/childOrder", "cardinality": {"presence": "optional"},
                      "dynamicMapKeys": {"policy": "enumerated", "allowedKeys": ["after"], "keyNormalization": "unicode-code-point-order"}})
    container["rdfMapping"]["canonicalJsonLiteral"].update({"predicate": "sp:compositionChildOrderJson",
        "coreGap": "Explicit partial planning order of local composition children is distinct from atomic prerequisite demand.",
        "subtreeProjection": "exclude-more-specific-descendants"})
    container["reverseMapping"]["onMissing"] = "preserve-missing"
    container["reverseMapping"]["mergePolicy"] = "merge-more-specific-descendants-reject-conflicts"
    edges = copy.deepcopy(entries["goal.tags"])
    edges.update({"entryId": "view.child-order-after", "artifactRole": "composition-view",
                  "pathPattern": "/rootNodes/**/childOrder/after", "cardinality": {"presence": "required", "minItems": 0, "maxItems": 100000},
                  "dataType": {"jsonTypes": ["array"], "itemJsonTypes": ["object"], "format": "none"}})
    edges["rdfMapping"] = {"strategy": "registered-canonical-json-literal", "canonicalJsonLiteral": {
        "predicate": "sp:compositionChildAfterJson", "datatype": "xsd:string", "coreGap": "Local composition order pairs have no atomic-prerequisite meaning.",
        "maxBytes": 1048576, "granularity": "single-field-value", "subtreeProjection": "complete-value"}}
    edges["reverseMapping"] = {"mode": "canonical-json-parse", "roundtrip": "exact", "onMissing": "error", "onAmbiguous": "error"}
    registry["entries"].extend([container, edges])
    for name in ("unit", "after"):
        endpoint = copy.deepcopy(entries["view.node-id"])
        endpoint.update({"entryId": f"view.child-order-endpoint-{name}",
                         "pathPattern": f"/rootNodes/**/childOrder/after/*/{name}", "cardinality": {"presence": "required"}})
        endpoint["rdfMapping"]["construction"]["predicate"] = "sp:compositionChildOrder" + name.title()
        endpoint["reverseMapping"]["onMissing"] = "error"
        registry["entries"].append(endpoint)
    acquisition = copy.deepcopy(entries["goal.core"])
    acquisition.update({"entryId": "view.node-acquisition-placement", "artifactRole": "composition-view",
                        "pathPattern": "/rootNodes/**/acquisitionPlacement"})
    acquisition["rdfMapping"]["construction"]["predicate"] = "sp:viewNodeAcquisitionPlacement"
    registry["entries"].append(acquisition)
    return registry


def material_bindings(source: dict, value: dict) -> list[dict]:
    by_id = {goal["id"]: goal for goal in source["goals"]}
    uses = contracts.task_material_uses(source["goals"])
    grouped = {}
    declared = {}
    for goal in source["goals"]:
        for order, link in enumerate(goal.get("resourceLinks", [])):
            if link.get("type") == "assessment-material":
                declared.setdefault(link["url"], []).append((goal["id"], order, link))
    for use in uses:
        grouped.setdefault(use["url"], []).append(use)
    result = []
    next_order = {goal["id"]: len(goal.get("resourceLinks", [])) for goal in source["goals"]}
    for url, references in sorted(grouped.items()):
        if url in declared:
            owner_id, order, link = sorted(declared[url], key=lambda item: (item[0], item[1]))[0]
            assert owner_id in {use["goalId"] for use in references}
            resource_id = f"goal-resource:{owner_id}:{order}"
        else:
            owner_id = min(use["goalId"] for use in references)
            order = next_order[owner_id]
            next_order[owner_id] += 1
            link = {}
            resource_id = "task-material:" + hashlib.sha256(url.encode()).hexdigest()
        source_path = by_id[owner_id]["examData"]["sourceArtifactPath"]
        source_bytes = (ROOT / source_path).read_bytes()
        asset = ROOT / value["resources"]["publicAssetRoot"] / url.lstrip("/")
        payload = asset.read_bytes()
        languages = {field for use in references for field in use["taskFields"]}
        result.append({"url": url, "resourceId": resource_id, "ownerGoalId": owner_id, "order": order,
                       "title": link.get("title", by_id[owner_id]["title"]), "provider": link.get("provider", "SkillPilot"),
                       "description": link.get("description"), "language": link.get("lang", "mul" if len(languages) > 1 else "en" if "taskContentEn" in languages else "de"),
                       "license": link.get("license", "CC-BY-4.0"), "sourceArtifactPath": source_path,
                       "sourceArtifactSha256": hashlib.sha256(source_bytes).hexdigest(),
                       "bytes": len(payload), "sha256": hashlib.sha256(payload).hexdigest(),
                       "mediaType": "image/svg+xml" if url.endswith(".svg") else "image/png"})
    assert set(declared).issubset(grouped), "A declared task stimulus has no task-body use"
    return result


def publication_evidence_predecessor_profile() -> dict:
    evidence = load(PUBLICATION_COUNT_EVIDENCE)
    historical = evidence["historicalProfile"]
    previous = BASE / "profiles/de-gymnasium-mathematik-publication-evidence-v1.profile.json"
    source = previous.read_bytes()
    if (
        historical["path"] != previous.relative_to(ROOT).as_posix()
        or historical["sha256"] != hashlib.sha256(source).hexdigest()
    ):
        raise ValueError("Publication count evidence does not bind the historical projection profile")

    profile = json.loads(source)
    profile["profileId"] = source_verification.V13_CANDIDATE_PREDECESSOR.profile_id
    profile["version"] = "1.3.0"
    counts = profile["expectedCounts"]["quality"]
    for name, change in evidence["changedQualityCounts"].items():
        if counts.get(name) != change["before"]:
            raise ValueError(f"Publication count predecessor changed for {name}")
        counts[name] = change["after"]
    return profile


def check_lapsed_approvals(approvals: list[dict]) -> None:
    """Every named approval belonged to a picture that a later one replaced without a new approval by a person."""
    assert len(approvals) == len({row["goalId"] for row in approvals})
    qa_path = ROOT / "curricula/DE/Gymnasium/quality/goal-visualization-qa/mathematik.qa.json"
    catalog_path = ROOT / "curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json"
    qa = {row["goalId"]: row for row in load(qa_path)["records"] if not row.get("language")}
    goals = {row["id"]: row for row in load(catalog_path)["goals"]}
    history = {row["path"]: row for row in load(ROOT / "scripts/config/historical-goal-visualization-assets.json")["assets"]}
    for row in approvals:
        goal = goals[row["goalId"]]
        current = qa[row["goalId"]]
        assert goal["title"] == row["title"]
        assert row["historicalHumanReviewer"] and row["historicalHumanReviewedAt"]
        assert current["humanApproved"] == row["currentHumanApproved"] == "no"
        assert not current["humanReviewer"] and current["humanReviewedAt"] is None
        old = row["oldImageUrl"].removeprefix("/assets/goal-visualizations/")
        new = row["newImageUrl"].removeprefix("/assets/goal-visualizations/")
        assert old != new and row["oldImageSha256"] != row["newImageSha256"]
        assert history[old]["sha256"] == row["oldImageSha256"] and history[old]["supersededBy"] == new
        # A later picture leaves the approval lapsed. The register of replaced pictures must lead to it without a gap.
        images = [(old, row["oldImageSha256"]), (new, row["newImageSha256"])]
        while (latest := images[-1][0]) in history:
            assert history[latest]["sha256"] == images[-1][1]
            successor = history[latest]["supersededBy"]
            assert successor not in dict(images)
            following = history[successor]["sha256"] if successor in history else current["assetSha256"].removeprefix("sha256:")
            images.append((successor, following))
        assert current["imageUrl"] == "/assets/goal-visualizations/" + images[-1][0]
        assert current["assetSha256"] == current["aiApprovedAssetSha256"] == "sha256:" + images[-1][1]
        for path, digest in images:
            for mirror in ("app/public/assets/goal-visualizations/", "curricula/DE/Gymnasium/visualizations/"):
                assert hashlib.sha256((ROOT / (mirror + path)).read_bytes()).hexdigest() == digest


def lapse_publication_profile(predecessor_path: Path, predecessor_profile: dict, evidence_path: Path,
                              successor_path: Path, successor_id: str, successor_version: str,
                              approval_count: int) -> dict:
    evidence = load(evidence_path)
    predecessor = predecessor_path.read_bytes()
    assert predecessor == raw(predecessor_profile)
    profile = json.loads(predecessor)
    assert evidence["predecessorProfile"] == {
        "path": predecessor_path.relative_to(ROOT).as_posix(),
        "profileId": profile["profileId"], "version": profile["version"],
        "sha256": hashlib.sha256(predecessor).hexdigest(),
    }
    approvals = evidence["humanApprovalLapsed"]
    assert len(approvals) == approval_count
    check_lapsed_approvals(approvals)
    counts = profile["expectedCounts"]["quality"]
    changes = evidence["changedQualityCounts"]
    assert changes == {
        "humanApprovedVisualizations": {"before": counts["humanApprovedVisualizations"], "after": counts["humanApprovedVisualizations"] - len(approvals)},
        "openVisualizations": {"before": counts["openVisualizations"], "after": counts["openVisualizations"] + len(approvals)},
    }
    assert counts["publishedQualityDecisions"] == evidence["qualityDecisionCountUnchanged"]
    for name, change in changes.items():
        counts[name] = change["after"]
    profile["profileId"] = successor_id
    profile["version"] = evidence["successorProfile"]["version"]
    assert evidence["successorProfile"] == {
        "path": successor_path.relative_to(ROOT).as_posix(),
        "profileId": profile["profileId"], "version": successor_version,
        "sha256": hashlib.sha256(raw(profile)).hexdigest(),
    }
    return profile



def publication_evidence_20261202_profile() -> dict:
    return lapse_publication_profile(
        PUBLICATION_PROFILE_PREDECESSOR, publication_evidence_predecessor_profile(),
        PUBLICATION_20261202_EVIDENCE, PUBLICATION_PROFILE_20261202,
        source_verification.V13_CANDIDATE_20261202.profile_id, "1.3.1", 4,
    )


def publication_evidence_20261203_profile() -> dict:
    return lapse_publication_profile(
        PUBLICATION_PROFILE_20261202, publication_evidence_20261202_profile(),
        PUBLICATION_SUCCESSOR_EVIDENCE, PUBLICATION_PROFILE_20261203,
        source_verification.V13_CANDIDATE_20261203.profile_id, "1.3.2", 3,
    )


def apply_review_successions(profile: dict, evidence_path: Path, profile_id: str, version: str,
                             *, advance_cards: bool = False) -> dict:
    profile = copy.deepcopy(profile)
    profile["profileId"] = profile_id
    profile["version"] = version
    evidence = load(evidence_path)
    reviews = {row["category"]: row for row in evidence["reviews"]}
    if len(reviews) != len(evidence["reviews"]) or set(reviews) != {"A", "M"}:
        raise ValueError("The publication profile requires distinct reviewed A and M successions")
    for lane, category in (("semanticAtomicity", "A"), ("memoryCards", "M")):
        binding = profile["qualitySources"][lane]
        record = reviews[category]
        fields = ["Config", "Review"]
        if advance_cards and category == "M":
            fields.append("CardReview")
        for field in fields:
            key = field[0].lower() + field[1:] + "Path"
            if binding[key] != record["old" + field + "Path"]:
                raise ValueError(f"{lane} predecessor {key} differs from its reviewed succession")
            for generation in ("old", "next"):
                path = record[generation + field + "Path"]
                if "sha256:" + hashlib.sha256((ROOT / path).read_bytes()).hexdigest() != record[generation + field + "Sha256"]:
                    raise ValueError(f"{lane} {generation} {key} differs from its reviewed bytes")
            binding[key] = record["next" + field + "Path"]
        if advance_cards and category == "M":
            if load(ROOT / binding["configPath"])["cardReviewPath"] != binding["cardReviewPath"]:
                raise ValueError("The successor memory config binds a different card review")
    return profile


def publication_evidence_20261204_profile() -> dict:
    return apply_review_successions(
        publication_evidence_20261203_profile(),
        ROOT / "curricula/DE/Gymnasium/quality/goal-evidence/2026-12-04"
             / "he-math-seki-h2-counterexample-AM/successions.actual.json",
        source_verification.V13_CANDIDATE_20261204.profile_id, "1.3.3",
    )


def publication_evidence_20261204_h3_profile() -> dict:
    predecessor = publication_evidence_20261204_profile()
    if PUBLICATION_PROFILE_20261204.read_bytes() != raw(predecessor):
        raise ValueError("Immutable 4 December H2 publication profile differs from its derivation")
    return apply_review_successions(
        predecessor,
        ROOT / "curricula/DE/Gymnasium/quality/goal-evidence/2026-12-04"
             / "he-math-seki-h3-tool-settings-AM/successions.actual.json",
        source_verification.V13_CANDIDATE_20261204_H3.profile_id, "1.3.4",
    )


def publication_evidence_20261204_h5_profile() -> dict:
    predecessor = publication_evidence_20261204_h3_profile()
    if PUBLICATION_PROFILE_20261204_H3.read_bytes() != raw(predecessor):
        raise ValueError("Immutable 4 December H3 publication profile differs from its derivation")
    return apply_review_successions(
        predecessor,
        ROOT / "curricula/DE/Gymnasium/quality/goal-evidence/2026-12-04"
             / "he-math-zugaenge-h5-AM/successions.actual.json",
        source_verification.V13_CANDIDATE_20261204_H5.profile_id, "1.3.5",
    )


def publication_evidence_20261204_h6_profile() -> dict:
    predecessor = publication_evidence_20261204_h5_profile()
    if PUBLICATION_PROFILE_20261204_H5.read_bytes() != raw(predecessor):
        raise ValueError("Immutable 4 December H5 publication profile differs from its derivation")
    return apply_review_successions(
        predecessor,
        ROOT / "curricula/DE/Gymnasium/quality/goal-evidence/2026-12-04"
             / "he-math-bildbefund-h6-AM/successions.actual.json",
        source_verification.V13_CANDIDATE_20261204_H6.profile_id, "1.3.6",
    )


def publication_evidence_20261208_case9_profile() -> dict:
    predecessor = publication_evidence_20261204_h6_profile()
    if PUBLICATION_PROFILE_20261204_H6.read_bytes() != raw(predecessor):
        raise ValueError("Immutable 4 December H6 publication profile differs from its derivation")
    return apply_review_successions(
        predecessor,
        ROOT / "curricula/DE/Gymnasium/quality/goal-evidence/2026-12-08"
             / "math-normalenform-fall9-AM/successions.actual.json",
        source_verification.V13_CANDIDATE_20261208_CASE9.profile_id, "1.3.7",
    )


def apply_quality_count_record(profile: dict, predecessor_path: Path, successions_path: Path,
                               evidence_path: Path, successor_path: Path) -> dict:
    """Move the quality counts of a profile by one reviewed record of measured changes."""
    profile = copy.deepcopy(profile)
    evidence = load(evidence_path)
    predecessor_bytes = predecessor_path.read_bytes()
    predecessor = json.loads(predecessor_bytes)
    if evidence["predecessorProfile"] != {
        "path": predecessor_path.relative_to(ROOT).as_posix(),
        "profileId": predecessor["profileId"], "version": predecessor["version"],
        "sha256": hashlib.sha256(predecessor_bytes).hexdigest(),
    }:
        raise ValueError("Quality count record does not bind the immutable predecessor profile")
    if evidence["reviewSuccessions"] != {
        "path": successions_path.relative_to(ROOT).as_posix(),
        "sha256": hashlib.sha256(successions_path.read_bytes()).hexdigest(),
    }:
        raise ValueError("Quality count record does not bind the reviewed A/M successions")
    counts = profile["expectedCounts"]["quality"]
    changes = evidence["changedQualityCounts"]
    unchanged = evidence["unchangedQualityCounts"]
    if set(changes) & set(unchanged) or set(changes) | set(unchanged) != set(counts):
        raise ValueError("Quality count record must name every quality count exactly once")
    for name, value in unchanged.items():
        if counts[name] != value:
            raise ValueError(f"Quality count {name} changed without a reviewed record")
    for name, change in changes.items():
        if counts[name] != change["before"] or change["after"] == change["before"]:
            raise ValueError(f"Quality count predecessor changed for {name}")
        if not isinstance(change.get("reason"), str) or not change["reason"].strip():
            raise ValueError(f"Quality count change {name} has no reason")
        counts[name] = change["after"]
    if counts["publishedQualityDecisions"] != (
        counts["semanticAtomicityDecisions"] + counts["memoryGoalDecisions"]
        + counts["activeKeptCardDecisions"] + counts["visualizationDecisions"]
    ):
        raise ValueError("Published quality decisions differ from the sum of their lanes")
    if evidence["successorProfile"] != {
        "path": successor_path.relative_to(ROOT).as_posix(),
        "profileId": profile["profileId"], "version": profile["version"],
        "sha256": hashlib.sha256(raw(profile)).hexdigest(),
    }:
        raise ValueError("Quality count record does not bind its successor profile")
    return profile


def publication_evidence_20261209_extremum_profile() -> dict:
    predecessor = publication_evidence_20261208_case9_profile()
    if PUBLICATION_PROFILE_20261208_CASE9.read_bytes() != raw(predecessor):
        raise ValueError("Immutable 8 December case-9 publication profile differs from its derivation")
    return apply_quality_count_record(
        apply_review_successions(predecessor, PUBLICATION_EXTREMUM_SUCCESSIONS, source_verification.V13_CANDIDATE_20261209_EXTREMUM.profile_id, "1.3.8"),
        PUBLICATION_PROFILE_20261208_CASE9, PUBLICATION_EXTREMUM_SUCCESSIONS,
        PUBLICATION_EXTREMUM_COUNT_EVIDENCE, PUBLICATION_PROFILE_20261209_EXTREMUM,
    )


def publication_evidence_20261211_derivative_profile() -> dict:
    predecessor = publication_evidence_20261209_extremum_profile()
    if PUBLICATION_PROFILE_20261209_EXTREMUM.read_bytes() != raw(predecessor):
        raise ValueError("Immutable 9 December extremum publication profile differs from its derivation")
    return apply_review_successions(
        predecessor,
        ROOT / "curricula/DE/Gymnasium/quality/goal-evidence/2026-12-11"
             / "math-derivative-function-20261211-AM/successions.actual.json",
        source_verification.V13_CANDIDATE_20261211_DERIVATIVE.profile_id, "1.3.9",
    )


def publication_evidence_20261212_tangent_profile() -> dict:
    predecessor = publication_evidence_20261211_derivative_profile()
    if PUBLICATION_PROFILE_20261211_DERIVATIVE.read_bytes() != raw(predecessor):
        raise ValueError("Immutable 11 December derivative publication profile differs from its derivation")
    return apply_review_successions(
        predecessor,
        ROOT / "curricula/DE/Gymnasium/quality/goal-evidence/2026-12-12"
             / "math-tangent-slope-20261212-AM/successions.actual.json",
        source_verification.V13_CANDIDATE_20261212_TANGENT.profile_id, "1.3.10",
    )


def publication_evidence_20261212_complex_profile() -> dict:
    predecessor = publication_evidence_20261212_tangent_profile()
    if PUBLICATION_PROFILE_20261212_TANGENT.read_bytes() != raw(predecessor):
        raise ValueError("Immutable 12 December tangent publication profile differs from its derivation")
    folder = ROOT / "curricula/DE/Gymnasium/quality/goal-evidence/2026-12-12/math-complex-current-20261212-AM"
    successions = folder / "successions.actual.json"
    successor = apply_review_successions(
        predecessor, successions, source_verification.V13_CANDIDATE_20261212_COMPLEX.profile_id, "1.3.11", advance_cards=True,
    )
    # Bavaria reassigns existing edges. Hesse adds three reviewed edges whose
    # individual match types come from the corresponding raw mappings.
    successor["expectedCounts"]["mappings"].update(
        decisionEdges=32951, rawMappingEdges=32903, decisionMatchTypesDerivedFromRawMappings=2254,
    )
    return apply_quality_count_record(
        successor, PUBLICATION_PROFILE_20261212_TANGENT, successions,
        folder / "package-publication-quality-counts.actual.json", PUBLICATION_PROFILE_20261212_COMPLEX,
    )


def publication_evidence_20261213_cistern_profile() -> dict:
    predecessor = publication_evidence_20261212_complex_profile()
    if PUBLICATION_PROFILE_20261212_COMPLEX.read_bytes() != raw(predecessor):
        raise ValueError("Immutable 12 December complex number publication profile differs from its derivation")
    folder = ROOT / "curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261213-cistern-v1/recall"
    successions = folder / "successions.actual.json"
    successor = apply_review_successions(
        predecessor, successions, source_verification.V13_CANDIDATE_20261213_CISTERN.profile_id, "1.3.12", advance_cards=True,
    )
    return apply_quality_count_record(
        successor, PUBLICATION_PROFILE_20261212_COMPLEX, successions,
        folder / "package-publication-quality-counts.actual.json", PUBLICATION_PROFILE_20261213_CISTERN,
    )


def publication_evidence_20261214_matrix_profile() -> dict:
    predecessor = publication_evidence_20261213_cistern_profile()
    if PUBLICATION_PROFILE_20261213_CISTERN.read_bytes() != raw(predecessor):
        raise ValueError("Immutable 13 December cistern publication profile differs from its derivation")
    folder = ROOT / "curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261214-complex-v1/recall-and-atomicity"
    successions = folder / "successions.actual.json"
    successor = apply_review_successions(
        predecessor, successions, source_verification.V13_CANDIDATE_20261214_MATRIX.profile_id, "1.3.13", advance_cards=True,
    )
    return apply_quality_count_record(
        successor, PUBLICATION_PROFILE_20261213_CISTERN, successions,
        folder / "package-publication-quality-counts.actual.json", PUBLICATION_PROFILE_20261214_MATRIX,
    )


def publication_evidence_20261216_path_a_profile() -> dict:
    predecessor = publication_evidence_20261214_matrix_profile()
    if PUBLICATION_PROFILE_20261214_MATRIX.read_bytes() != raw(predecessor):
        raise ValueError("Immutable 14 December matrix publication profile differs from its derivation")
    folder = ROOT / "curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261216-path-a-v1/recall-and-atomicity/math"
    return apply_review_successions(
        predecessor, folder / "successions.actual.json", source_verification.V13_CANDIDATE_20261216_PATH_A.profile_id, "1.3.14", advance_cards=True,
    )


def publication_evidence_20261217_course_map_profile() -> dict:
    predecessor = publication_evidence_20261216_path_a_profile()
    if PUBLICATION_PROFILE_20261216_PATH_A.read_bytes() != raw(predecessor):
        raise ValueError("Immutable 16 December path A publication profile differs from its derivation")
    folder = ROOT / "curricula/DE/Gymnasium/quality/learning-units/kanonischer-kurs-20261217-v1/voraussetzungen/mathematik/recall-and-atomicity"
    return apply_review_successions(
        predecessor, folder / "successions.actual.json", source_verification.V13_CANDIDATE_20261217_COURSE_MAP.profile_id, "1.3.15",
    )


def publication_evidence_20261218_path_b_profile() -> dict:
    predecessor = publication_evidence_20261217_course_map_profile()
    if PUBLICATION_PROFILE_20261217_COURSE_MAP.read_bytes() != raw(predecessor):
        raise ValueError("Immutable 17 December course map publication profile differs from its derivation")
    folder = ROOT / "curricula/DE/Gymnasium/quality/learning-units/math-physics-learning-flow-20261218-path-b-v1/recall-and-atomicity"
    successions = folder / "successions.actual.json"
    successor = apply_review_successions(
        predecessor, successions, source_verification.V13_CANDIDATE_20261218_PATH_B.profile_id, "1.3.16", advance_cards=True,
    )
    return apply_quality_count_record(
        successor, PUBLICATION_PROFILE_20261217_COURSE_MAP, successions,
        folder / "package-publication-quality-counts.actual.json", PUBLICATION_PROFILE_20261218_PATH_B,
    )


def card_decks() -> list[dict]:
    """Both editions of every deck in the catalog, so a deck that joined it later is packaged like the earlier ones."""
    source = load(ROOT / load(LEARNING_UNITS_PROFILE)["canonicalLandscape"]["sourcePath"])
    names = [(Path(goal["extendedData"][field]).name, locale) for goal in source["goals"] if goal.get("nodeKind") == "memory"
             for field, locale in (("vocabularySource", "de-DE"), ("vocabularySourceEn", "en"))]
    return [{"sourcePath": "curricula/DE/Gymnasium/memory-decks/" + name, "outputPath": "data/cards/" + name, "locale": locale}
            for name, locale in sorted(names)]


def school_course_profile(predecessor: dict, successions: Path) -> dict:
    """The current generation before its quality counts are moved: its ledgers and the deck editions it packages."""
    profile = apply_review_successions(predecessor, successions, PUBLICATION_PROFILE_ID, PUBLICATION_PROFILE_VERSION, advance_cards=True)
    # Each deck edition is one logical artifact. The earlier generations count the decks of the 1.2 package.
    profile["expectedCounts"]["contentIndex"]["totalLogicalArtifacts"] += len(card_decks()) - len(load(LEARNING_UNITS_PROFILE)["cardDecks"])
    return profile


def publication_evidence_profile() -> dict:
    """The current generation. scripts/renew_course_card_review.py writes both records it reads."""
    predecessor = publication_evidence_20261218_path_b_profile()
    if PUBLICATION_PROFILE_20261218_PATH_B.read_bytes() != raw(predecessor):
        raise ValueError("Immutable 18 December path B publication profile differs from its derivation")
    successions = SCHOOL_COURSE / "successions.actual.json"
    check_lapsed_approvals(load(LAPSED_APPROVALS)["humanApprovalLapsed"])
    return apply_quality_count_record(
        school_course_profile(predecessor, successions), PUBLICATION_PROFILE_20261218_PATH_B, successions,
        SCHOOL_COURSE / "package-publication-quality-counts.actual.json", PUBLICATION_PROFILE,
    )


def build_profile() -> dict:
    value = copy.deepcopy(load(LEARNING_UNITS_PROFILE))
    value["$schema"] = contracts.BUILD_PROFILE_SCHEMA_ID
    value["profileId"] = contracts.BUILD_PROFILE_ID
    value["contracts"]["fieldSemanticsRegistryPath"] = "contracts/curriculum-package/v1.3/profiles/" + contracts.FIELD_REGISTRY_NAME
    value["contracts"]["publicationEvidenceProfilePath"] = PUBLICATION_PROFILE.relative_to(ROOT).as_posix()
    value["contracts"]["publicationEvidenceProfileSha256"] = hashlib.sha256(raw(publication_evidence_profile())).hexdigest()
    value["package"]["packageVersion"] = "0.1.0-runtime.1"
    value["package"]["releaseId"] = value["package"]["packageId"] + "@" + value["package"]["packageVersion"]
    value["resources"]["assessmentMaterialOutputPrefix"] = "assets/assessment-materials"
    value["compositionViews"]["publicationBaseViewCount"] = value["expectedCounts"]["views"]
    source = load(ROOT / value["canonicalLandscape"]["sourcePath"])
    value["cardDecks"] = card_decks()
    materials = material_bindings(source, value)
    value["resources"]["assessmentMaterials"] = materials
    base = learning_units.project_out_learning_units(source)
    links = [link for goal in source["goals"] for link in goal.get("resourceLinks", [])]
    visualizations = [link for link in links if link["type"] == "goal-visualization"]
    external = [link for link in links if link["type"] not in {"goal-visualization", "assessment-material"}]
    value["learningUnits"]["expectedCounts"] = learning_units.learning_unit_counts(source)
    value["expectedCounts"] = {
        "landscapes": 1, "goals": len(source["goals"]), "programUnits": len(base.get("programUnits", [])),
        "goalPlacements": len(base.get("goalPlacements", [])), "competencyEntries": len(source.get("competencyCatalog", [])),
        "views": len(list((ROOT / value["compositionViews"]["sourceDirectory"]).glob("*.view.json"))),
        "decks": len(value["cardDecks"]), "cards": sum(len(load(ROOT / deck["sourcePath"])["cards"]) for deck in value["cardDecks"]),
        "resourceLinks": len(visualizations) + len(materials) + len(external), "embeddedImages": len(visualizations) + len(materials), "externalResources": len(external),
        "embeddedImageBytes": sum((ROOT / value["resources"]["publicAssetRoot"] / link["url"].lstrip("/")).stat().st_size for link in visualizations) + sum(item["bytes"] for item in materials),
        "externalRuntimeDependencies": 0,
    }
    return value


def renderer_review_schema(previous: dict) -> dict:
    """Version the redistribution document independently of the 1.3 runtime."""
    schema = copy.deepcopy(previous)
    schema["$id"] = previous["$id"].replace(".schema.json", "-v2.schema.json")
    schema["title"] = "SkillPilot curriculum package redistribution review v2"
    schema["properties"]["$schema"] = {"const": schema["$id"]}
    schema["properties"]["schemaVersion"] = {"type": "integer", "const": 2}
    schema["required"].append("schemaVersion")

    decision = copy.deepcopy(schema["$defs"]["programDrawingDecision"])
    fields = decision["allOf"][1]["properties"]
    fields["provider"] = {"$ref": "#/$defs/nonBlankText"}
    fields["provenanceSource"] = {"const": "hash-bound-renderer-manifest"}
    fields["legacyLicenseNote"] = {"enum": ["AI-generated, SkillPilot-curated", "CC-BY-4.0"]}
    evidence = {
        "manifestPath": {"$ref": "#/$defs/repositoryPath"},
        "manifestSha256": {"$ref": "#/$defs/sha256Digest"},
        "programPath": {"$ref": "#/$defs/repositoryPath"},
        "programSha256": {"$ref": "#/$defs/sha256Digest"},
        "command": {"type": "array", "minItems": 1, "items": {"$ref": "#/$defs/nonBlankText"}},
        "outputPath": {"$ref": "#/$defs/repositoryPath"},
        "outputSha256": {"$ref": "#/$defs/sha256Digest"},
        "reproduction": {"const": "byte-identical"},
    }
    fields["programDrawingEvidence"] = {
        "type": "object", "additionalProperties": False,
        "required": list(evidence), "properties": evidence,
    }
    schema["$defs"]["rendererManifestDecision"] = decision
    schema["$defs"]["assetDecision"]["oneOf"].append({"$ref": "#/$defs/rendererManifestDecision"})
    # Extend only review format 2. Format 1 keeps its exact source list.
    overrides = schema["$defs"]["pathClassificationOverride"]["oneOf"]
    structured_source = overrides[-1]
    for path in V2_ASSESSMENT_SOURCES:
        override = copy.deepcopy(structured_source)
        override["properties"]["pathPrefix"] = {"const": path}
        overrides.append(override)
    schema["properties"]["pathClassificationOverrides"]["maxItems"] = len(overrides)
    return schema


def generated() -> dict[Path, bytes]:
    schemas = {"resource-index.schema.json": resource_schema(), "runtime-catalog.schema.json": catalog_schema(),
               "release-model-build-profile.schema.json": build_profile_schema(),
               "runtime-composition-view.schema.json": runtime_view_schema()}
    profile = copy.deepcopy(load(UNITS / "profiles/full-standalone-learning-units-v1.profile.json"))
    profile["profileId"] = contracts.PROFILE_ID
    profile["description"] = "Unpublished common 1.3 runtime: pinned learning-unit definitions and required, byte-exact assessment stimuli; stage-plan activation remains separately gated."
    profile["compatibility"]["runtimeContractVersion"] = "1.3"
    for name in ("resource-index.schema.json", "runtime-catalog.schema.json", "runtime-composition-view.schema.json"):
        profile["trustedContractSchemas"].append({"id": schemas[name]["$id"], "sha256": hashlib.sha256(raw(schemas[name])).hexdigest()})
    for role in profile["roles"]:
        if role["role"] == "runtime-catalog": role["validationSchemaIds"] = [contracts.CATALOG_SCHEMA_ID]
        if role["role"] == "resource-index": role["validationSchemaIds"] = [contracts.RESOURCE_SCHEMA_ID]
        if role["role"] == "composition-view": role["validationSchemaIds"].append(contracts.VIEW_SCHEMA_ID)
        if role["role"] == "binary-asset": role["mediaTypes"].append("image/svg+xml")
    review = copy.deepcopy(load(UNITS / "package-redistribution-review.schema.json"))
    review = json.loads(json.dumps(review).replace("https://skillpilot.com/schemas/curriculum-package/v1.2/package-redistribution-review.schema.json", contracts.REVIEW_SCHEMA_ID)
                        .replace("full-standalone-learning-units-v1", contracts.PROFILE_ID)
                        .replace("de-gymnasium-mathematik-learning-units-release-model-v1", contracts.BUILD_PROFILE_ID)
                        .replace("de-gymnasium-mathematik-learning-units-v1", "de-gymnasium-mathematik-v1.3")
                        .replace("contracts/curriculum-package/v1.2/profiles/" + contracts.PROFILE_ID, "contracts/curriculum-package/v1.3/profiles/" + contracts.PROFILE_ID))
    # The historical JSON task source is provenance content, never software.
    # Its exact file path is a separate, current-contract-only classification.
    original_override = copy.deepcopy(review["$defs"]["pathClassificationOverride"])
    structured_override = copy.deepcopy(original_override)
    structured_override["properties"]["role"] = {"const": "provenance-report"}
    structured_override["properties"]["pathPrefix"] = {
        "const": "data/assessment-sources/stage-plan-direct-evidence-20261115-v7/reviewed-assessments.json"}
    task64_override = copy.deepcopy(structured_override)
    task64_override["properties"]["pathPrefix"] = {
        "const": "data/assessment-sources/task64-digital-correction-20261115-v1/reviewed-assessment.json"}
    vector_override = copy.deepcopy(structured_override)
    vector_override["properties"]["pathPrefix"] = {"const": "data/assessment-sources/plane-vector-ladder-20261128-typesetting-v1/author-assessments.json"}
    review["$defs"]["pathClassificationOverride"] = {"oneOf": [original_override, structured_override, task64_override, vector_override]}
    # Existing image classes retain their exact prompt/render evidence gates.
    # Assessment materials have real task sources, never fabricated prompts.
    image_decision = review["$defs"]["assetDecision"]
    material_decision = copy.deepcopy(image_decision)
    material_decision["allOf"] = material_decision["allOf"][:2]
    material_fields = material_decision["allOf"][1]
    for name in ("promptPath", "promptSha256"):
        material_fields["required"].remove(name)
    for name in ("promptPath", "promptSha256", "deterministicRenderEvidence", "userProvidedImportEvidence"):
        material_fields["properties"].pop(name, None)
    material_fields["required"].append("assessmentMaterialEvidence")
    material_fields["properties"].update({
        "provenanceClass": {"const": "skillpilot-authored-assessment-material"},
        "provenanceSource": {"const": "hash-bound-assessment-source"}, "userProvided": {"const": False},
        "mediaType": {"enum": ["image/svg+xml", "image/png"]},
        "assessmentMaterialEvidence": {"type": "object", "additionalProperties": False,
            "required": ["declarationPath", "declarationSha256", "sources", "useGoalIds"],
            "properties": {
                "declarationPath": {"$ref": "#/$defs/repositoryPath"},
                "declarationSha256": {"$ref": "#/$defs/sha256Digest"},
                "sources": {"type": "array", "minItems": 1, "maxItems": 1000, "uniqueItems": True,
                    "items": {"type": "object", "additionalProperties": False, "required": ["path", "sha256"],
                        "properties": {"path": {"$ref": "#/$defs/repositoryPath"}, "sha256": {"$ref": "#/$defs/sha256Digest"}}}},
                "useGoalIds": {"type": "array", "minItems": 1, "maxItems": 1000, "uniqueItems": True,
                               "items": {"$ref": "#/$defs/goalId"}},
            }},
    })
    # Provenance of the four explicitly reviewed drawings confers no rights.
    program_decision = copy.deepcopy(image_decision)
    program_decision["allOf"] = program_decision["allOf"][:2]
    program_fields = program_decision["allOf"][1]
    program_fields["required"].append("programDrawingEvidence")
    for name in ("deterministicRenderEvidence", "userProvidedImportEvidence"):
        del program_fields["properties"][name]
    for name, value in {
        "provenanceClass": pillow.PROVENANCE_CLASS, "provenanceSource": pillow.SOURCE,
        "provider": pillow.PROVIDER, "mediaType": "image/png", "userProvided": False,
        "legacyLicenseNote": "CC-BY-4.0", "decisionStatus": "pending-human-review",
        "redistributionStatus": "review-required", "licenseExpression": None,
        "reviewer": None, "reviewedAt": None, "reviewEvidence": [],
    }.items():
        program_fields["properties"][name] = {"const": value}
    program_fields["properties"]["programDrawingEvidence"] = {
        "type": "object", "additionalProperties": False,
        "required": ["manifestPath", "manifestSha256", "rendererOutput"],
        "properties": {"manifestPath": {"const": pillow.MANIFEST_PATH},
                       "manifestSha256": {"const": pillow.MANIFEST_SHA256},
                       "rendererOutput": {"enum": ["1.png", "2.png", "3.png", "4.png"]}},
    }
    review["$defs"]["programDrawingDecision"] = program_decision
    review["$defs"]["imageAssetDecision"] = image_decision
    review["$defs"]["assessmentMaterialDecision"] = material_decision
    review["$defs"]["assetDecision"] = {"oneOf": [{"$ref": "#/$defs/imageAssetDecision"}, {"$ref": "#/$defs/assessmentMaterialDecision"}, {"$ref": "#/$defs/programDrawingDecision"}]}
    result = {OUTPUT / name: raw(value) for name, value in schemas.items()}
    result[OUTPUT / "profiles" / f"{contracts.PROFILE_ID}.profile.json"] = raw(profile)
    result[OUTPUT / "profiles" / f"{contracts.BUILD_PROFILE_ID}.profile.json"] = raw(build_profile())
    result[PUBLICATION_PROFILE_PREDECESSOR] = raw(publication_evidence_predecessor_profile())
    result[PUBLICATION_PROFILE_20261202] = raw(publication_evidence_20261202_profile())
    result[PUBLICATION_PROFILE_20261203] = raw(publication_evidence_20261203_profile())
    result[PUBLICATION_PROFILE_20261204] = raw(publication_evidence_20261204_profile())
    result[PUBLICATION_PROFILE_20261204_H3] = raw(publication_evidence_20261204_h3_profile())
    result[PUBLICATION_PROFILE_20261204_H5] = raw(publication_evidence_20261204_h5_profile())
    result[PUBLICATION_PROFILE_20261204_H6] = raw(publication_evidence_20261204_h6_profile())
    result[PUBLICATION_PROFILE_20261208_CASE9] = raw(publication_evidence_20261208_case9_profile())
    result[PUBLICATION_PROFILE_20261209_EXTREMUM] = raw(publication_evidence_20261209_extremum_profile())
    result[PUBLICATION_PROFILE_20261211_DERIVATIVE] = raw(publication_evidence_20261211_derivative_profile())
    result[PUBLICATION_PROFILE_20261212_TANGENT] = raw(publication_evidence_20261212_tangent_profile())
    result[PUBLICATION_PROFILE_20261212_COMPLEX] = raw(publication_evidence_20261212_complex_profile())
    result[PUBLICATION_PROFILE_20261213_CISTERN] = raw(publication_evidence_20261213_cistern_profile())
    result[PUBLICATION_PROFILE_20261214_MATRIX] = raw(publication_evidence_20261214_matrix_profile())
    result[PUBLICATION_PROFILE_20261216_PATH_A] = raw(publication_evidence_20261216_path_a_profile())
    result[PUBLICATION_PROFILE_20261217_COURSE_MAP] = raw(publication_evidence_20261217_course_map_profile())
    result[PUBLICATION_PROFILE_20261218_PATH_B] = raw(publication_evidence_20261218_path_b_profile())
    result[PUBLICATION_PROFILE] = raw(publication_evidence_profile())
    result[source_verification.V13_CANDIDATE_PREDECESSOR.schema_path] = raw(source_verification.candidate_schema(source_verification.V13_CANDIDATE_PREDECESSOR))
    result[source_verification.V13_CANDIDATE_20261202.schema_path] = raw(source_verification.candidate_schema(source_verification.V13_CANDIDATE_20261202))
    result[source_verification.V13_CANDIDATE_20261203.schema_path] = raw(source_verification.candidate_schema(source_verification.V13_CANDIDATE_20261203))
    result[source_verification.V13_CANDIDATE_20261204.schema_path] = raw(source_verification.candidate_schema(source_verification.V13_CANDIDATE_20261204))
    result[source_verification.V13_CANDIDATE_20261204_H3.schema_path] = raw(source_verification.candidate_schema(source_verification.V13_CANDIDATE_20261204_H3))
    result[source_verification.V13_CANDIDATE_20261204_H5.schema_path] = raw(source_verification.candidate_schema(source_verification.V13_CANDIDATE_20261204_H5))
    result[source_verification.V13_CANDIDATE_20261204_H6.schema_path] = raw(source_verification.candidate_schema(source_verification.V13_CANDIDATE_20261204_H6))
    result[source_verification.V13_CANDIDATE_20261208_CASE9.schema_path] = raw(source_verification.candidate_schema(source_verification.V13_CANDIDATE_20261208_CASE9))
    result[source_verification.V13_CANDIDATE_20261209_EXTREMUM.schema_path] = raw(source_verification.candidate_schema(source_verification.V13_CANDIDATE_20261209_EXTREMUM))
    result[source_verification.V13_CANDIDATE_20261211_DERIVATIVE.schema_path] = raw(source_verification.candidate_schema(source_verification.V13_CANDIDATE_20261211_DERIVATIVE))
    result[source_verification.V13_CANDIDATE_20261212_TANGENT.schema_path] = raw(source_verification.candidate_schema(source_verification.V13_CANDIDATE_20261212_TANGENT))
    result[source_verification.V13_CANDIDATE_20261212_COMPLEX.schema_path] = raw(source_verification.candidate_schema(source_verification.V13_CANDIDATE_20261212_COMPLEX))
    result[source_verification.V13_CANDIDATE_20261213_CISTERN.schema_path] = raw(source_verification.candidate_schema(source_verification.V13_CANDIDATE_20261213_CISTERN))
    result[source_verification.V13_CANDIDATE_20261214_MATRIX.schema_path] = raw(source_verification.candidate_schema(source_verification.V13_CANDIDATE_20261214_MATRIX))
    result[source_verification.V13_CANDIDATE_20261216_PATH_A.schema_path] = raw(source_verification.candidate_schema(source_verification.V13_CANDIDATE_20261216_PATH_A))
    result[source_verification.V13_CANDIDATE_20261217_COURSE_MAP.schema_path] = raw(source_verification.candidate_schema(source_verification.V13_CANDIDATE_20261217_COURSE_MAP))
    result[source_verification.V13_CANDIDATE_20261218_PATH_B.schema_path] = raw(source_verification.candidate_schema(source_verification.V13_CANDIDATE_20261218_PATH_B))
    result[source_verification.V13_CANDIDATE.schema_path] = raw(source_verification.candidate_schema())
    result[OUTPUT / "profiles" / contracts.FIELD_REGISTRY_NAME] = raw(field_registry())
    result[OUTPUT / "package-redistribution-review.schema.json"] = raw(review)
    result[OUTPUT / "package-redistribution-review-v2.schema.json"] = raw(renderer_review_schema(review))
    return result


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    errors = []
    for path, content in generated().items():
        if args.check:
            if not path.is_file() or path.read_bytes() != content: errors.append(str(path.relative_to(ROOT)))
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(content)
    if errors: raise SystemExit("Stale 1.3 contracts: " + ", ".join(errors))
    print("Common 1.3 contract derivation verified." if args.check else "Generated common 1.3 contract candidate.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
