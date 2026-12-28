#!/usr/bin/env python3
"""Build the closed JSON runtime 1.5 components from immutable predecessors."""
from argparse import ArgumentParser
from copy import deepcopy
from hashlib import sha256
import json
from pathlib import Path

import curriculum_package_v15_contracts as language

ROOT = Path(__file__).resolve().parents[1]
CONTRACTS = ROOT / "contracts/curriculum-package"
DESTINATION = CONTRACTS / "v1.5"
MAX_PROVENANCE_REPORTS = 1000


def load(version, name):
    return json.loads((CONTRACTS / version / name).read_bytes())


def encode(value):
    return (json.dumps(value, ensure_ascii=False, indent=2) + "\n").encode()


def successor(version, filename, version_field=None):
    value = load(version, filename)
    identity = language.SCHEMA_PREFIX + filename
    value["$id"] = identity
    value["properties"]["$schema"] = {"const": identity}
    if version_field:
        value["properties"][version_field] = {"const": language.RUNTIME_CONTRACT_VERSION}
    return value


def language_text():
    # Missing and authored empty strings both display the fallback but differ on the wire.
    return {"type": "string"}


def add_link_fields(link, *, image):
    link["properties"].update({field + "En": language_text() for field in language.TEXT_FIELDS})
    if image:
        link["properties"]["urlEn"] = {"type": "string", "minLength": 1, "maxLength": 2000}
        link["properties"]["reviewStatusEn"] = {"$ref": "#/$defs/id"}
        link["dependentRequired"] = {"urlEn": ["reviewStatusEn"], "reviewStatusEn": ["urlEn"]}
        link.setdefault("allOf", []).append({
            "if": {"required": ["urlEn"]},
            "then": {"required": ["resourceType"], "properties": {"resourceType": {"const": "image"}}},
        })


def runtime_components():
    landscape = successor("v1.2", "compiled-landscape.schema.json", "landscapeFormatVersion")
    landscape["title"] = "Compiled skill landscape with lossless language editions"
    add_link_fields(landscape["$defs"]["resourceLink"], image=True)
    landscape["$defs"]["scoringStep"]["properties"]["descriptionEn"] = language_text()

    index = successor("v1.3", "resource-index.schema.json", "indexFormatVersion")
    index["title"] = "Curriculum resources with independently bound English image files"
    for name in ("embeddedImageResource", "embeddedAssessmentMaterial", "externalToolResource"):
        add_link_fields(index["$defs"][name], image=True)
    image = index["$defs"]["embeddedImageResource"]
    image["properties"]["edition"] = {"const": "en"}
    image["properties"]["englishResourceId"] = {"$ref": "#/$defs/id"}
    image["dependentRequired"]["urlEn"].append("englishResourceId")
    image["dependentRequired"]["englishResourceId"] = ["urlEn"]
    book_fields = {"landscapeId": {"$ref": "#/$defs/id"}, "goalId": {"$ref": "#/$defs/id"},
                   "language": {"const": "en"}, "imageUrl": deepcopy(image["properties"]["publicUrl"]),
                   "assetSha256": {"type": "string", "pattern": "^sha256:[a-f0-9]{64}$"},
                   "sourceRecordSha256": {"type": "string", "pattern": "^sha256:[a-f0-9]{64}$"},
                   "humanApproved": {"enum": ["yes", "no"]}, "humanIssueIdentified": {"enum": ["yes", "no"]}}
    image["properties"]["goalBookQa"] = {"type": "object", "additionalProperties": False,
                                         "properties": book_fields, "required": list(book_fields)}
    image["dependentRequired"]["goalBookQa"] = ["edition"]
    image["allOf"].append({"if": {"required": ["edition"]}, "then": {
        "properties": {"language": {"const": "en"}, "resourceId": {"pattern": ":en$"}},
        "not": {"anyOf": [{"required": [field]} for field in language.LINK_LANGUAGE_FIELDS]},
    }})

    catalog = successor("v1.3", "runtime-catalog.schema.json", "runtimeContractVersion")
    catalog["title"] = "Curriculum runtime 1.5 with independent language editions"
    catalog["properties"]["catalogVersion"] = {"const": "1.5"}
    capabilities = catalog["properties"]["capabilities"]
    capabilities["items"]["enum"].append(language.CAPABILITY)
    capabilities["maxItems"] = len(capabilities["items"]["enum"])
    capabilities["allOf"].append({"contains": {"const": language.CAPABILITY}})
    resource = catalog["$defs"]["resource"]
    resource["properties"]["edition"] = {"const": "en"}
    resource["allOf"].append({"if": {"required": ["edition"]}, "then": {"properties": {
        "resourceKind": {"const": "goal-visualization"}, "resourceId": {"pattern": ":en$"}}}})
    return {value["$id"].rsplit("/", 1)[1]: value for value in (landscape, index, catalog)}


def semantics():
    value = load("v1.3", "profiles/" + language.predecessor.FIELD_REGISTRY_NAME)
    value["registryId"] = language.REGISTRY_ID
    value["version"] = "1.5.0"
    value["description"] = "Independently authored link and rubric translations and byte-bound image editions."
    entries = {item["entryId"]: item for item in value["entries"]}

    def add(source, identifier, key, predicate):
        item = deepcopy(entries[source])
        item.update(entryId=identifier, pathPattern=item["pathPattern"].rsplit("/", 1)[0] + "/" + key)
        item["cardinality"] = {"presence": "optional"}
        item["presenceSemantics"]["missing"] = "distinct"
        item["reverseMapping"]["onMissing"] = "preserve-missing"
        item["rdfMapping"]["construction"]["predicate"] = "sp:" + predicate
        value["entries"].append(item)
        return item

    for prefix in ("goal.resource-", "resource."):
        for member, slug in (("title", "title"), ("description", "description"), ("altText", "alt-text"),
                             ("url", "url"), ("reviewStatus", "review-status")):
            key = member + "En"
            source = prefix + slug
            if source == "resource.url":
                source = "resource.title"
            predicate = ("goalResource" if prefix.startswith("goal") else "resource") + key[0].upper() + key[1:]
            add(source, prefix + slug + "-en", key, predicate)
    add("goal.scoring-step-description", "goal.scoring-step-description-en", "descriptionEn", "goalScoringStepDescriptionEn")
    edge = add("resource.owner-goal-id", "resource.english-resource-id", "englishResourceId", "englishImageResource")
    edge["dependencySemantics"]["targetKind"] = "resource"
    add("resource.language", "resource.edition", "edition", "resourceLanguageEdition")
    add("runtime.resource-resource-kind", "runtime.resource-edition", "edition", "runtimeResourceLanguageEdition")
    review = deepcopy(entries["view.child-order"])
    review.update(entryId="resource.goal-book-qa", artifactRole="resource-index", pathPattern="/resources/*/goalBookQa")
    review["dynamicMapKeys"]["allowedKeys"] = ["landscapeId", "goalId", "language", "imageUrl", "assetSha256",
                                               "sourceRecordSha256", "humanApproved", "humanIssueIdentified"]
    review["rdfMapping"]["canonicalJsonLiteral"].update(
        predicate="sp:englishGoalBookImageQa", subtreeProjection="complete-value",
        coreGap="The separately reviewed English image used by a public goal book.")
    review["reverseMapping"].pop("mergePolicy", None)
    value["entries"].append(review)
    return value


def add_english_images(build):
    """Count the English image files, which the 1.3 predecessor does not know. Each is an embedded resource of its own."""
    catalog = json.loads((ROOT / build["canonicalLandscape"]["sourcePath"]).read_bytes())
    urls = [language.english_image_edition(goal["id"], link) for goal in catalog["goals"]
            for link in goal.get("resourceLinks", []) if link["type"] == "goal-visualization"]
    files = [ROOT / build["resources"]["publicAssetRoot"] / url.lstrip("/") for url in urls if url]
    counts = build["expectedCounts"]
    counts["resourceLinks"] += len(files)
    counts["embeddedImages"] += len(files)
    counts["embeddedImageBytes"] += sum(file.stat().st_size for file in files)


def generated():
    schemas = runtime_components()
    profile = load("v1.3", "profiles/" + language.predecessor.PROFILE_ID + ".profile.json")
    profile["profileId"] = language.PROFILE_ID
    profile["description"] = "Self-contained JSON runtime 1.5 with lossless language editions."
    profile["compatibility"]["runtimeContractVersion"] = "1.5"
    for identifier in language.SCHEMA_IDS:
        value = schemas[identifier.rsplit("/", 1)[1]]
        profile["trustedContractSchemas"].append({"id": identifier, "sha256": sha256(encode(value)).hexdigest()})
    for role in profile["roles"]:
        schema = {"runtime-catalog": language.CATALOG_SCHEMA_ID, "resource-index": language.RESOURCE_SCHEMA_ID,
                  "canonical-landscape": language.LANDSCAPE_SCHEMA_ID}.get(role["role"])
        if schema:
            role["validationSchemaIds"] = [schema]
        if role["role"] == "provenance-report":
            # Every closing task keeps its own author source, so the reports grow with the course.
            role["maximum"] = MAX_PROVENANCE_REPORTS
    build_schema = successor("v1.3", "release-model-build-profile.schema.json")
    build_schema["title"] = "Release-model build inputs for runtime 1.5"
    build_schema["properties"]["profileId"] = {"const": language.BUILD_PROFILE_ID}
    build = load("v1.3", "profiles/" + language.predecessor.BUILD_PROFILE_ID + ".profile.json")
    build.update({"$schema": language.BUILD_PROFILE_SCHEMA_ID, "profileId": language.BUILD_PROFILE_ID})
    add_english_images(build)
    build["contracts"]["fieldSemanticsRegistryPath"] = str(
        (DESTINATION / "profiles" / language.FIELD_REGISTRY_NAME).relative_to(ROOT))
    rights = successor("v1.3", "package-redistribution-review-v2.schema.json")
    fields = rights["properties"]
    fields["reviewId"] = {"const": "de-gymnasium-mathematik-v1.5"}
    fields["sourceReleaseModel"]["properties"]["profileId"] = {"const": language.BUILD_PROFILE_ID}
    fields["targetReleaseProfile"]["properties"].update({
        "profileId": {"const": language.PROFILE_ID},
        "path": {"const": "contracts/curriculum-package/v1.5/profiles/full-standalone-v1.5.profile.json"},
    })
    report_name = "package-readiness-report.schema.json"
    previous_policy = "profiles/" + language.predecessor.PROFILE_ID + ".readiness-policy.json"
    policy_name = "profiles/" + language.PROFILE_ID + ".readiness-policy.json"
    policy = load("v1.3", previous_policy)
    policy["policyId"] = language.PROFILE_ID + "-readiness-v1"
    policy["scope"] = "json-" + language.PROFILE_ID
    policy["target"].update(runtimeContractVersion=language.RUNTIME_CONTRACT_VERSION, releaseProfile=language.PROFILE_ID,
                            releaseProfileContract={"id": language.PROFILE_ID, "sha256": sha256(encode(profile)).hexdigest()})
    report = successor("v1.3", report_name)
    report["title"] = "SkillPilot JSON curriculum package readiness report for runtime 1.5"
    report["description"] = "Readiness evidence for the 1.5 runtime, with the established isolated consumer and human redistribution checks."
    report["properties"]["scope"]["const"] = policy["scope"]
    report["properties"]["policy"]["properties"]["id"]["const"] = policy["policyId"]
    policy["reportSchema"] = {"id": report["$id"], "sha256": sha256(encode(report)).hexdigest()}
    return {**schemas, report_name: report, policy_name: policy, "release-model-build-profile.schema.json": build_schema,
            "package-redistribution-review-v2.schema.json": rights,
            "profiles/" + language.FIELD_REGISTRY_NAME: semantics(),
            "profiles/" + language.BUILD_PROFILE_ID + ".profile.json": build,
            "profiles/" + language.PROFILE_ID + ".profile.json": profile}


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    for name, value in generated().items():
        path = DESTINATION / name
        payload = encode(value)
        if args.check:
            if not path.is_file() or path.read_bytes() != payload:
                parser.exit(1, f"Version 1.5 contract differs: {name}\n")
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(payload)


if __name__ == "__main__":
    main()
