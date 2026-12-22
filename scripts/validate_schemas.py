import copy
from bisect import bisect_left
from graphlib import CycleError, TopologicalSorter
import hashlib
import json
import jsonschema
import os
from pathlib import Path, PureWindowsPath
import subprocess
import sys

# Configuration
CURRICULA_DIR = "curricula"
SCHEMA_PATH = "docs/landscape-runtime.schema.json"
UNIT_MATERIAL_SCHEMA_PATH = "contracts/unit-learning-material/v1/material.schema.json"
UNIT_MATERIAL_V2_SCHEMA_PATH = "contracts/unit-learning-material/v2/material.schema.json"
UNIT_MATERIAL_V3_SCHEMA_PATH = "contracts/unit-learning-material/v3/material.schema.json"
UNIT_MATERIAL_V4_SCHEMA_PATH = "contracts/unit-learning-material/v4/material.schema.json"
COMPILED_SCHEMA_PATH = "contracts/curriculum-package/v1/compiled-landscape.schema.json"
MEMORY_DECK_SCHEMA_PATH = "contracts/memory-deck/v2/memory-deck.schema.json"
MEMORY_DECK_DIR = "curricula/DE/Gymnasium/memory-decks"
LEGACY_ORIGIN_GOAL_TAG_PREFIX = "goal:"

# Released tasks and their review history refer to these original source bundles.
# Each bundle keeps its own file identity and uses the runtime schema for its goals.
MATH_ASSESSMENT_DIR = "curricula/DE/Gymnasium/assessments/mathematik/"
RETAINED_AUTHORED_SOURCES = {
    MATH_ASSESSMENT_DIR + "stage-plan-direct-evidence-20261115-v7/reviewed-assessments.json":
        "6dee2b982037800fd21344087d936de27699458b5da38fdcd0aa7b52ab8f47c2",
    MATH_ASSESSMENT_DIR + "plane-vector-ladder-20261128-v1/author-assessments.json":
        "5c58bae353b6bd92e72a4d3e0876bc03706614d376467f56ef75e8ea575a68ad",
    MATH_ASSESSMENT_DIR + "plane-vector-ladder-20261128-v2/author-assessments.json":
        "39cfd3b4e0c14851badffb83aa6872c3245d842565b324bfee32b378f1995f10",
    MATH_ASSESSMENT_DIR + "plane-vector-ladder-20261128-v3/author-assessments.json":
        "eed21c7938895e013cbe01f11cb18eef094539eb9ef95dbaf8f8cd11afcc2675",
    MATH_ASSESSMENT_DIR + "plane-vector-ladder-20261128-typesetting-v1/author-assessments.json":
        "f75944909cc148da075ac8ce030c94c0c9d59d51bfd7dafe6b28510a656b6c96",
}


def validate_retained_authored_source(file_path, raw):
    relative = os.path.relpath(file_path, Path(__file__).resolve().parents[1])
    expected = RETAINED_AUTHORED_SOURCES.get(Path(relative).as_posix())
    if expected is None:
        return None
    return hashlib.sha256(raw).hexdigest() == expected


def curriculum_symlink_errors(repo_root="."):
    """Check committable curriculum links without following ignored scratch trees."""
    repo_root = Path(repo_root).resolve()
    try:
        result = subprocess.run(
            ["git", "ls-files", "--cached", "--others", "--exclude-standard",
             "-z", "--"],
            cwd=repo_root, check=True, capture_output=True,
        )
    except (OSError, subprocess.CalledProcessError) as exc:
        return [f"Cannot discover committable curriculum symlinks: {exc}"]

    errors = []
    committable = sorted(set(os.fsdecode(path) for path in result.stdout.split(b"\0") if path))
    committable_set = set(committable)
    candidates = [path for path in committable if path.startswith(CURRICULA_DIR + "/")]
    for relative_path in candidates:
        link = repo_root / relative_path
        if not link.is_symlink():
            continue
        target = os.readlink(link)
        if os.path.isabs(target) or PureWindowsPath(target).is_absolute():
            errors.append(f"{relative_path}: absolute symlink target {target!r}")
            continue
        try:
            resolved = link.resolve(strict=True)
        except (OSError, RuntimeError) as exc:
            errors.append(f"{relative_path}: dangling or cyclic symlink {target!r}: {exc}")
            continue
        if not resolved.is_relative_to(repo_root):
            errors.append(f"{relative_path}: symlink target escapes repository: {target!r}")
            continue
        resolved_path = resolved.relative_to(repo_root).as_posix()
        if resolved.is_file():
            target_committable = resolved_path in committable_set
        else:
            prefix = "" if resolved == repo_root else resolved_path + "/"
            position = bisect_left(committable, prefix)
            target_committable = False
            while position < len(committable) and committable[position].startswith(prefix):
                if (repo_root / committable[position]).is_file():
                    target_committable = True
                    break
                position += 1
        if not target_committable:
            errors.append(f"{relative_path}: symlink target has no committable file: {target!r}")
    return errors


def validate_personalization_flow_contract(schema_path, schema):
    """Exercise the provider-neutral personalization-flow schema fragment."""
    fragment = {
        "$schema": schema.get("$schema", "https://json-schema.org/draft/2020-12/schema"),
        "$defs": schema.get("$defs", {}),
        "$ref": "#/$defs/personalizationFlow",
    }
    try:
        jsonschema.Draft202012Validator.check_schema(fragment)
        validator = jsonschema.Draft202012Validator(fragment)
    except Exception as exc:
        print(f"❌ {schema_path}: Invalid personalizationFlow schema fragment: {exc}")
        return False

    valid_flow = {
        "version": "1",
        "stages": [
            {
                "id": "scope",
                "order": 10,
                "label": "Choose scope",
                "groups": [
                    {
                        "id": "scope-options",
                        "order": 10,
                        "label": "Which scopes apply?",
                        "minSelections": 1,
                        "maxSelections": 2,
                        "source": {
                            "kind": "landscapes",
                            "landscapeIds": ["scope-a", "scope-b"],
                        },
                    }
                ],
            },
            {
                "id": "profile",
                "order": 20,
                "label": "Choose profile",
                "groups": [
                    {
                        "id": "profile-options",
                        "order": 10,
                        "label": "Which profile applies?",
                        "minSelections": 0,
                        "maxSelections": 1,
                        "source": {
                            "kind": "filtersForSelectedLandscapes",
                            "selectedLandscapesFromGroupId": "scope-options",
                            "filterIds": ["profile-a", "profile-b"],
                        },
                    }
                ],
            }
        ],
    }
    if list(validator.iter_errors(valid_flow)):
        print(f"❌ {schema_path}: Neutral valid personalizationFlow was rejected")
        return False

    invalid_flows = {}

    empty_stages = copy.deepcopy(valid_flow)
    empty_stages["stages"] = []
    invalid_flows["empty stages"] = empty_stages

    missing_stage_label = copy.deepcopy(valid_flow)
    del missing_stage_label["stages"][0]["label"]
    invalid_flows["missing stage label"] = missing_stage_label

    blank_stage_label = copy.deepcopy(valid_flow)
    blank_stage_label["stages"][0]["label"] = " \t"
    invalid_flows["blank stage label"] = blank_stage_label

    blank_stage_label_en = copy.deepcopy(valid_flow)
    blank_stage_label_en["stages"][0]["labelEn"] = " \t"
    invalid_flows["blank stage labelEn"] = blank_stage_label_en

    missing_group_label = copy.deepcopy(valid_flow)
    del missing_group_label["stages"][0]["groups"][0]["label"]
    invalid_flows["missing group label"] = missing_group_label

    blank_group_label = copy.deepcopy(valid_flow)
    blank_group_label["stages"][0]["groups"][0]["label"] = "\n "
    invalid_flows["blank group label"] = blank_group_label

    blank_group_label_en = copy.deepcopy(valid_flow)
    blank_group_label_en["stages"][0]["groups"][0]["labelEn"] = "\n "
    invalid_flows["blank group labelEn"] = blank_group_label_en

    duplicate_filter_ids = copy.deepcopy(valid_flow)
    duplicate_filter_ids["stages"][1]["groups"][0]["source"]["filterIds"] = [
        "mode-a",
        "mode-a",
    ]
    invalid_flows["duplicate filterIds"] = duplicate_filter_ids

    duplicate_landscape_ids = copy.deepcopy(valid_flow)
    duplicate_landscape_ids["stages"][0]["groups"][0]["source"] = {
        "kind": "landscapes",
        "landscapeIds": ["landscape-neutral", "landscape-neutral"],
    }
    invalid_flows["duplicate landscapeIds"] = duplicate_landscape_ids

    landscape_filters_missing_landscape = copy.deepcopy(valid_flow)
    landscape_filters_missing_landscape["stages"][0]["groups"][0]["source"] = {
        "kind": "landscapeFilters",
        "filterIds": ["profile-a"],
    }
    invalid_flows["landscapeFilters without landscapeId"] = (
        landscape_filters_missing_landscape
    )

    landscape_filters_with_foreign_field = copy.deepcopy(valid_flow)
    landscape_filters_with_foreign_field["stages"][0]["groups"][0]["source"] = {
        "kind": "landscapeFilters",
        "landscapeId": "scope-a",
        "landscapeIds": ["scope-a"],
    }
    invalid_flows["landscapeFilters with landscapeIds"] = (
        landscape_filters_with_foreign_field
    )

    landscapes_with_filter_ids = copy.deepcopy(valid_flow)
    landscapes_with_filter_ids["stages"][0]["groups"][0]["source"]["filterIds"] = [
        "profile-a"
    ]
    invalid_flows["landscapes with filterIds"] = landscapes_with_filter_ids

    dynamic_filters_missing_reference = copy.deepcopy(valid_flow)
    dynamic_filters_missing_reference["stages"][1]["groups"][0]["source"] = {
        "kind": "filtersForSelectedLandscapes",
        "filterIds": ["profile-a"],
    }
    invalid_flows["filtersForSelectedLandscapes without reference"] = (
        dynamic_filters_missing_reference
    )

    dynamic_filters_with_foreign_field = copy.deepcopy(valid_flow)
    dynamic_filters_with_foreign_field["stages"][1]["groups"][0]["source"][
        "landscapeId"
    ] = "scope-a"
    invalid_flows["filtersForSelectedLandscapes with landscapeId"] = (
        dynamic_filters_with_foreign_field
    )

    unknown_source_kind = copy.deepcopy(valid_flow)
    unknown_source_kind["stages"][0]["groups"][0]["source"] = {
        "kind": "externalCatalog",
        "landscapeIds": ["scope-a"],
    }
    invalid_flows["unknown source kind"] = unknown_source_kind

    # The scopeValues source kind is authored per schema. Only schemas that
    # declare the variant are held to its contract; the runtime schema declares
    # it, the compiled-package schema does not yet.
    source_variants = (
        schema.get("$defs", {}).get("personalizationOptionSource", {}).get("oneOf", [])
    )
    declares_scope_values = any(
        variant.get("properties", {}).get("kind", {}).get("const") == "scopeValues"
        for variant in source_variants
    )

    valid_scope_values_source = {
        "kind": "scopeValues",
        "landscapeId": "landscape-neutral",
        "scopeKey": "durationModel",
        "values": [
            {"value": "value-a", "label": "Wert A", "labelEn": "Value A"},
            {"value": "value-b", "label": "Wert B"},
        ],
    }
    if declares_scope_values:
        valid_scope_values = copy.deepcopy(valid_flow)
        valid_scope_values["stages"][0]["groups"][0]["source"] = copy.deepcopy(
            valid_scope_values_source
        )
        if list(validator.iter_errors(valid_scope_values)):
            print(
                f"❌ {schema_path}: personalizationFlow rejected a valid scopeValues source"
            )
            return False

    def scope_values_case(mutate) -> dict:
        flow = copy.deepcopy(valid_flow)
        source = copy.deepcopy(valid_scope_values_source)
        mutate(source)
        flow["stages"][0]["groups"][0]["source"] = source
        return flow

    def _drop_scope_key(source: dict) -> None:
        del source["scopeKey"]

    def _blank_scope_key(source: dict) -> None:
        source["scopeKey"] = " \t"

    def _empty_values(source: dict) -> None:
        source["values"] = []

    def _drop_label(source: dict) -> None:
        del source["values"][0]["label"]

    def _blank_label_en(source: dict) -> None:
        source["values"][0]["labelEn"] = " "

    def _foreign_filter_ids(source: dict) -> None:
        source["filterIds"] = ["profile-a"]

    def _foreign_landscape_ids(source: dict) -> None:
        source["landscapeIds"] = ["landscape-neutral"]

    if declares_scope_values:
        invalid_flows["scopeValues without scopeKey"] = scope_values_case(_drop_scope_key)
        invalid_flows["scopeValues with blank scopeKey"] = scope_values_case(_blank_scope_key)
        invalid_flows["scopeValues without values"] = scope_values_case(_empty_values)
        invalid_flows["scopeValues value without label"] = scope_values_case(_drop_label)
        invalid_flows["scopeValues value with blank labelEn"] = scope_values_case(
            _blank_label_en
        )
        invalid_flows["scopeValues with filterIds"] = scope_values_case(_foreign_filter_ids)
        invalid_flows["scopeValues with landscapeIds"] = scope_values_case(
            _foreign_landscape_ids
        )

    for label, invalid_flow in invalid_flows.items():
        if not list(validator.iter_errors(invalid_flow)):
            print(f"❌ {schema_path}: personalizationFlow accepted {label}")
            return False

    filter_ids_schema = schema.get("$defs", {}).get("personalizationFilterIds", {})
    if filter_ids_schema.get("x-skillpilot-caseInsensitiveUniqueItems") is not True:
        print(
            f"❌ {schema_path}: filterIds lacks the case-insensitive uniqueness contract"
        )
        return False
    filter_ids_description = filter_ids_schema.get("description", "")
    if (
        "version 1" not in filter_ids_description
        or "every landscape" not in filter_ids_description
        or "omit filterIds" not in filter_ids_description
    ):
        print(
            f"❌ {schema_path}: filterIds does not document the shared-vocabulary v1 limit"
        )
        return False

    return True


def personalization_flow_semantic_errors(flow):
    """Return provider-neutral invariants intentionally kept out of JSON Schema."""
    errors = []
    if not isinstance(flow, dict):
        return ["personalizationFlow must be an object"]

    stages = flow.get("stages")
    if not isinstance(stages, list):
        return ["personalizationFlow.stages must be an array"]

    def normalized_id(value):
        return value.strip().casefold() if isinstance(value, str) else ""

    stage_ids = set()
    stage_orders = set()
    group_ids = set()
    ordered_stages = sorted(
        stages,
        key=lambda stage: (
            stage.get("order", 0),
            normalized_id(stage.get("id")),
        ),
    )
    earlier_groups = {}

    for stage in ordered_stages:
        stage_id = normalized_id(stage.get("id"))
        stage_order = stage.get("order")
        if stage_id in stage_ids:
            errors.append(
                f"stage id is not case-insensitively unique: {stage.get('id')!r}"
            )
        stage_ids.add(stage_id)
        if stage_order in stage_orders:
            errors.append(f"stage order is not unique: {stage_order!r}")
        stage_orders.add(stage_order)

        groups = stage.get("groups", [])
        group_orders = set()
        ordered_groups = sorted(
            groups,
            key=lambda group: (
                group.get("order", 0),
                normalized_id(group.get("id")),
            ),
        )
        for group in ordered_groups:
            group_id = normalized_id(group.get("id"))
            group_order = group.get("order")
            if group_id in group_ids:
                errors.append(
                    f"group id is not case-insensitively unique: {group.get('id')!r}"
                )
            group_ids.add(group_id)
            if group_order in group_orders:
                errors.append(
                    f"group order is not unique within stage {stage.get('id')!r}: "
                    f"{group_order!r}"
                )
            group_orders.add(group_order)

            minimum = group.get("minSelections")
            maximum = group.get("maxSelections")
            if (
                isinstance(minimum, int)
                and isinstance(maximum, int)
                and minimum > maximum
            ):
                errors.append(
                    f"group {group.get('id')!r} has minSelections > maxSelections"
                )

            source = group.get("source", {})
            filter_ids = source.get("filterIds")
            if isinstance(filter_ids, list):
                normalized_filter_ids = [normalized_id(value) for value in filter_ids]
                if len(normalized_filter_ids) != len(set(normalized_filter_ids)):
                    errors.append(
                        f"group {group.get('id')!r} has case-insensitively "
                        "duplicate filterIds"
                    )

            landscape_ids = source.get("landscapeIds")
            if isinstance(landscape_ids, list):
                normalized_landscape_ids = [
                    normalized_id(value) for value in landscape_ids
                ]
                if len(normalized_landscape_ids) != len(
                    set(normalized_landscape_ids)
                ):
                    errors.append(
                        f"group {group.get('id')!r} has case-insensitively "
                        "duplicate landscapeIds"
                    )

            if source.get("kind") == "filtersForSelectedLandscapes":
                reference = normalized_id(
                    source.get("selectedLandscapesFromGroupId")
                )
                if earlier_groups.get(reference) != "landscapes":
                    errors.append(
                        f"group {group.get('id')!r} must reference an earlier "
                        "group whose source kind is landscapes"
                    )

            earlier_groups[group_id] = source.get("kind")

    return errors


def validate_personalization_flow_semantic_contract():
    """Prove that malformed but schema-shaped flows fail semantic validation."""
    valid_flow = {
        "version": "1",
        "stages": [
            {
                "id": "scope",
                "order": 10,
                "label": "Choose scope",
                "groups": [
                    {
                        "id": "scope-options",
                        "order": 10,
                        "label": "Which scopes apply?",
                        "minSelections": 1,
                        "maxSelections": 2,
                        "source": {
                            "kind": "landscapes",
                            "landscapeIds": ["scope-a", "scope-b"],
                        },
                    }
                ],
            },
            {
                "id": "profile",
                "order": 20,
                "label": "Choose profile",
                "groups": [
                    {
                        "id": "profile-options",
                        "order": 10,
                        "label": "Which profile applies?",
                        "minSelections": 0,
                        "maxSelections": 1,
                        "source": {
                            "kind": "filtersForSelectedLandscapes",
                            "selectedLandscapesFromGroupId": "scope-options",
                            "filterIds": ["profile-a", "profile-b"],
                        },
                    }
                ],
            },
        ],
    }
    if personalization_flow_semantic_errors(valid_flow):
        print("❌ Semantic personalizationFlow self-test rejected a valid flow")
        return False

    invalid_flows = {}

    duplicate_stage_id = copy.deepcopy(valid_flow)
    duplicate_stage_id["stages"][1]["id"] = "SCOPE"
    invalid_flows["case-insensitive duplicate stage id"] = duplicate_stage_id

    duplicate_stage_order = copy.deepcopy(valid_flow)
    duplicate_stage_order["stages"][1]["order"] = 10
    invalid_flows["duplicate stage order"] = duplicate_stage_order

    duplicate_group_id = copy.deepcopy(valid_flow)
    duplicate_group_id["stages"][1]["groups"][0]["id"] = "SCOPE-OPTIONS"
    invalid_flows["case-insensitive duplicate group id"] = duplicate_group_id

    duplicate_group_order = copy.deepcopy(valid_flow)
    second_group = copy.deepcopy(valid_flow["stages"][0]["groups"][0])
    second_group["id"] = "scope-options-secondary"
    valid_group_order = valid_flow["stages"][0]["groups"][0]["order"]
    second_group["order"] = valid_group_order
    duplicate_group_order["stages"][0]["groups"].append(second_group)
    invalid_flows["duplicate group order within stage"] = duplicate_group_order

    reversed_cardinality = copy.deepcopy(valid_flow)
    reversed_cardinality["stages"][0]["groups"][0]["minSelections"] = 3
    invalid_flows["minSelections greater than maxSelections"] = reversed_cardinality

    duplicate_filter_ids = copy.deepcopy(valid_flow)
    duplicate_filter_ids["stages"][1]["groups"][0]["source"]["filterIds"] = [
        "profile-a",
        "PROFILE-A",
    ]
    invalid_flows["case-insensitive duplicate filterIds"] = duplicate_filter_ids

    duplicate_landscape_ids = copy.deepcopy(valid_flow)
    duplicate_landscape_ids["stages"][0]["groups"][0]["source"]["landscapeIds"] = [
        "scope-a",
        "SCOPE-A",
    ]
    invalid_flows["case-insensitive duplicate landscapeIds"] = (
        duplicate_landscape_ids
    )

    forward_reference = copy.deepcopy(valid_flow)
    forward_reference["stages"][0]["groups"][0]["source"] = {
        "kind": "filtersForSelectedLandscapes",
        "selectedLandscapesFromGroupId": "profile-options",
    }
    forward_reference["stages"][1]["groups"][0]["source"] = {
        "kind": "landscapes",
        "landscapeIds": ["scope-a"],
    }
    invalid_flows["reference to later landscapes group"] = forward_reference

    non_landscape_reference = copy.deepcopy(valid_flow)
    non_landscape_reference["stages"][0]["groups"][0]["source"] = {
        "kind": "landscapeFilters",
        "landscapeId": "scope-a",
    }
    invalid_flows["reference to earlier non-landscapes group"] = (
        non_landscape_reference
    )

    for label, invalid_flow in invalid_flows.items():
        if not personalization_flow_semantic_errors(invalid_flow):
            print(f"❌ Semantic personalizationFlow self-test accepted {label}")
            return False
    return True

def looks_like_runtime_landscape(file_path, data):
    """Use the same quality-directory boundary as runtime graph discovery."""
    # Quality directories contain review inputs, receipts and candidate snapshots,
    # including partial or complete goal collections with landscape references.
    # They are excluded by validateGraph.ts and compute_curriculum_revision.mjs.
    # validate_file still parses every JSON artifact before reaching this boundary.
    if "quality" in os.path.normpath(file_path).split(os.sep):
        return False
    return isinstance(data, dict) and "goals" in data


def validate_landscape_discovery_contract():
    root = Path(__file__).resolve().parents[1]
    for relative_path in RETAINED_AUTHORED_SOURCES:
        retained_path = root / relative_path
        retained_raw = retained_path.read_bytes()
        if (validate_retained_authored_source(retained_path, retained_raw) is not True
                or validate_retained_authored_source(retained_path, retained_raw + b" ") is not False
                or validate_retained_authored_source(retained_path.with_name("other.json"), retained_raw) is not None):
            print(f"❌ Retained authored-source binding self-test failed for {relative_path}")
            return False
    cases = [
        ("curricula/example.json", {"landscapeId": "current", "goals": []}, True),
        ("curricula/legacy.json", {"id": "legacy", "goals": []}, True),
        ("curricula/broken.json", {"landscapeId": None, "goals": []}, True),
        ("curricula/broken.json", {"landscapeId": "broken", "goals": None}, True),
        ("curricula/missing-id.json", {"goals": []}, True),
        ("curricula/view.json", {"landscapeId": "view", "goalEntries": []}, False),
        ("curricula/list.json", [], False),
    ]
    # Discovery follows directory ownership, irrespective of receipt names,
    # dates, authorities or the presence of current/legacy landscape IDs.
    for review_dir in ("goal-evidence", "goal-description-review", "goal-visualization-review"):
        review_path = os.path.join("curricula", "DE", "Gymnasium", "quality", review_dir, "input.json")
        for data in (
            {"goals": []},
            {"landscapeId": "reviewed-landscape", "goals": []},
            {"id": "legacy-snapshot", "goals": [{"goalId": "reviewed-goal"}]},
            {"landscapeId": "reviewed-landscape", "title": "Snapshot", "goals": None},
        ):
            cases.append((review_path, data, False))
    # Similar names outside the quality directory must not bypass the schema.
    for path in (
        "curricula/DE/Gymnasium/quality-backup/receipt.json",
        "curricula/DE/Gymnasium/canonical/quality.snapshot.json",
        "curricula/DE/Gymnasium/canonical/goal-evidence/input.json",
    ):
        cases.append((path, {"goals": []}, True))

    for file_path, data, expected in cases:
        if looks_like_runtime_landscape(file_path, data) is not expected:
            print(
                "❌ Landscape discovery self-test failed for "
                f"{file_path}: {data!r}"
            )
            return False
    return True


def validate_file(file_path, schema):
    try:
        raw = Path(file_path).read_bytes()
        data = json.loads(raw.decode('utf-8'))
    except Exception as e:
        print(f"❌ skipping {file_path}: Failed to load JSON: {e}")
        return False

    retained_binding = validate_retained_authored_source(file_path, raw)
    if retained_binding is False:
        print(f"❌ {file_path}: retained authored-source bytes changed")
        return False
    if retained_binding is True:
        schema = {
            "$schema": schema["$schema"],
            "$defs": schema["$defs"],
            "type": "object",
            "required": ["status", "goals"],
            "additionalProperties": False,
            "properties": {"status": {"type": "string"}, "goals": schema["properties"]["goals"]},
        }
    elif not looks_like_runtime_landscape(file_path, data):
        # Quality artifacts remain JSON-checked. Other goal collections reach the
        # full landscape schema even if their landscape ID is missing.
        return True

    try:
        jsonschema.validate(instance=data, schema=schema)
    except jsonschema.exceptions.ValidationError as e:
        print(f"❌ {file_path}: Validation failed!")
        print(f"  Message: {e.message}")
        print(f"  Path: {e.path}")
        return False
    except Exception as e:
        print(f"❌ {file_path}: Unexpected error: {e}")
        return False

    personalization_flow = data.get("personalizationFlow")
    if personalization_flow is not None:
        semantic_errors = personalization_flow_semantic_errors(personalization_flow)
        if semantic_errors:
            print(f"❌ {file_path}: Invalid personalizationFlow semantics!")
            for error in semantic_errors:
                print(f"  - {error}")
            return False
    return True

def study_recommendation_errors(path, recommendations):
    sorter = TopologicalSorter()
    pairs = set()
    errors = []
    for index, recommendation in enumerate(recommendations):
        before = recommendation["beforeGoalId"].lower()
        after = recommendation["afterGoalId"].lower()
        if before == after:
            errors.append(f"{path} $.studyRecommendations[{index}]: a goal cannot be recommended before itself")
        elif (before, after) in pairs:
            errors.append(f"{path} $.studyRecommendations[{index}]: duplicate goal pair")
        else:
            pairs.add((before, after))
            sorter.add(after, before)
    try:
        sorter.prepare()
    except CycleError as error:
        cycle = " -> ".join(error.args[1])
        errors.append(f"{path} $.studyRecommendations: recommendation cycle {cycle}")
    return errors


def validate_unit_learning_materials(curricula_dir, schema_path=UNIT_MATERIAL_SCHEMA_PATH):
    """Check every file declared by the same inventory used by the map and backend."""
    root = Path(curricula_dir).resolve()
    catalog = root / "unit-learning-materials.json"
    try:
        validators = {}
        schema_paths = (
            (1, schema_path),
            (2, UNIT_MATERIAL_V2_SCHEMA_PATH),
            (3, UNIT_MATERIAL_V3_SCHEMA_PATH),
            (4, UNIT_MATERIAL_V4_SCHEMA_PATH),
        )
        for version, path in schema_paths:
            schema = json.loads(Path(path).read_text(encoding="utf-8"))
            jsonschema.Draft202012Validator.check_schema(schema)
            validators[version] = jsonschema.Draft202012Validator(schema)
        # Shared practice reuses the bilingual v1 exercise contract. It cannot
        # declare an opening, an assessment, a planning credit or a course role.
        base = validators[1].schema
        shared = jsonschema.Draft202012Validator({
            "$defs": base["$defs"], "type": "object", "additionalProperties": False,
            "required": ["schemaVersion", "landscapeId", "exercises"],
            "properties": {"schemaVersion": {"const": 1}, "landscapeId": {"$ref": "#/$defs/text"},
                           "exercises": {**base["properties"]["exercises"], "minItems": 1}},
        })
        inventory = json.loads(catalog.read_text(encoding="utf-8"))
        paths = inventory.get("materials") if isinstance(inventory, dict) else None
        if not isinstance(paths, list) or type(inventory.get("schemaVersion")) is not int or inventory["schemaVersion"] != 1:
            return [f"{catalog}: unsupported unit learning material inventory"]
        shared_paths = inventory.get("goalExercises", [])
        if not isinstance(shared_paths, list):
            return [f"{catalog}: expected an array of goal exercise paths"]
        lesson_paths = inventory.get("goalLessons", [])
        if not isinstance(lesson_paths, list):
            return [f"{catalog}: expected an array of goal lesson paths"]
        lessons = jsonschema.Draft202012Validator({
            "$defs": base["$defs"], "type": "object", "additionalProperties": False,
            "required": ["schemaVersion", "landscapeId", "lessons"],
            "properties": {
                "schemaVersion": {"const": 1}, "landscapeId": {"$ref": "#/$defs/text"},
                "lessons": {"type": "array", "minItems": 1, "items": {
                    "type": "object", "additionalProperties": False, "required": ["goalId", "de", "en"],
                    "properties": {key: {"$ref": "#/$defs/text"} for key in ("goalId", "de", "en")}}}},
        })
        releases = inventory.get("sharedUnitExercises", [])
        if not isinstance(releases, list):
            return [f"{catalog}: sharedUnitExercises must be an array"]
    except (OSError, ValueError, jsonschema.SchemaError) as error:
        return [str(error)]

    errors = []
    goal_keys = set()
    lesson_goals = set()
    # A release selects exercises from a registered unit. It never opens another file.
    shared_units = {}
    for i, release in enumerate(releases):
        location = f"{catalog} $.sharedUnitExercises[{i}]"
        if not isinstance(release, dict) or set(release) != {"material", "goalIds"}:
            errors.append(f"{location}: expected exactly material and goalIds")
            continue
        source, ids = release["material"], release["goalIds"]
        if not isinstance(source, str) or not source.strip() or paths.count(source) != 1 or source in shared_units:
            errors.append(f"{location}: expected a unique registered material")
            continue
        if (not isinstance(ids, list) or not ids or not all(isinstance(g, str) and g.strip() for g in ids)
                or len(set(ids)) != len(ids)):
            errors.append(f"{location}: expected unique nonempty goalIds")
            continue
        shared_units[source] = set(ids)

    for i, entry in enumerate(paths + shared_paths + lesson_paths):
        is_lesson = i >= len(paths) + len(shared_paths)
        is_shared = i >= len(paths) and not is_lesson
        if not isinstance(entry, str) or not entry.strip() or Path(entry).is_absolute() or PureWindowsPath(entry).drive:
            errors.append(f"{catalog}: invalid relative material path {entry!r}")
            continue
        path = (root / entry).resolve()
        if not path.is_relative_to(root):
            errors.append(f"{catalog}: material outside curriculum: {entry}")
            continue
        try:
            material = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError) as error:
            errors.append(f"{path}: {error}")
            continue
        version = material.get("schemaVersion") if isinstance(material, dict) else None
        selected = validators.get(version, validators[1]) if type(version) is int else validators[1]
        if is_shared:
            selected = shared
        elif is_lesson:
            selected = lessons
        file_errors = list(selected.iter_errors(material))
        for error in file_errors:
            errors.append(f"{path} {error.json_path}: {error.message}")
        if file_errors:
            continue
        if is_lesson:
            for row in material["lessons"]:
                if row["goalId"] in lesson_goals:
                    errors.append(f"{path}: duplicate goal lesson {row['goalId']}")
                lesson_goals.add(row["goalId"])
            continue
        if is_shared or entry in shared_units:
            landscape = material["landscapeId"] if is_shared else material["unit"]["landscapeId"]
            selected_ids = None if is_shared else shared_units[entry]
            exercises = material.get("exercises", [])
            if selected_ids is not None:
                for missing in sorted(selected_ids.difference(row["goalId"] for row in exercises)):
                    errors.append(f"{path}: missing unit exercise for {missing}")
            for row in exercises:
                if selected_ids is not None and row["goalId"] not in selected_ids:
                    continue
                key = landscape, row["goalId"]
                if row.get("requiredForRegularLearning"):
                    errors.append(f"{path}: cannot share required exercise {key}")
                if key in goal_keys:
                    errors.append(f"{path}: duplicate goal exercise {key}")
                goal_keys.add(key)
        if is_shared:
            continue
        if version in (3, 4) and "guidedStudyOrder" in material:
            order = material["guidedStudyOrder"]
            if material["unit"]["orientationGoalId"] in order or order[-1] != material["unit"].get("assessmentGoalId"):
                errors.append(f"{path} $.guidedStudyOrder: start after the opening and end with the linked assessment")
        if version == 4:
            errors.extend(study_recommendation_errors(path, material.get("studyRecommendations", [])))
    if not errors:
        print(f"Validated {len(paths)} unit material file(s) and {len(goal_keys)} shared goal exercise(s) and "
              f"{len(lesson_goals)} goal lesson(s).")
    return errors


def _legacy_origin_goal_tag_ids(card):
    tags = card.get("tags") if isinstance(card.get("tags"), list) else []
    return [tag[len(LEGACY_ORIGIN_GOAL_TAG_PREFIX):] for tag in tags
            if isinstance(tag, str) and tag.startswith(LEGACY_ORIGIN_GOAL_TAG_PREFIX)]


def validate_memory_decks(deck_dir=MEMORY_DECK_DIR, schema_path=MEMORY_DECK_SCHEMA_PATH):
    """Every canonical deck is format 2; retired goal: tags only mirror originGoalIds."""
    root = Path(deck_dir)
    try:
        schema = json.loads(Path(schema_path).read_text(encoding="utf-8"))
        jsonschema.Draft202012Validator.check_schema(schema)
        validator = jsonschema.Draft202012Validator(schema)
    except (OSError, ValueError, jsonschema.SchemaError) as error:
        return [f"{schema_path}: {error}"]
    if not root.is_dir():
        return [f"{root}: memory deck directory missing"]

    errors = []
    decks = {}
    paths = sorted(root.glob("*.json"))
    for path in paths:
        try:
            deck = json.loads(path.read_text(encoding="utf-8"))
        except (OSError, ValueError) as error:
            errors.append(f"{path}: {error}")
            continue
        file_errors = list(validator.iter_errors(deck))
        errors.extend(f"{path} {error.json_path}: {error.message}" for error in file_errors)
        if file_errors:
            continue
        decks[path.name] = deck
        card_ids = [card["id"] for card in deck["cards"]]
        for card_id in sorted({card_id for card_id in card_ids if card_ids.count(card_id) > 1}):
            errors.append(f"{path}: duplicate card id {card_id}")
        for index, card in enumerate(deck["cards"]):
            tag_ids = _legacy_origin_goal_tag_ids(card)
            if tag_ids and set(tag_ids) != set(card.get("originGoalIds", [])):
                errors.append(
                    f"{path} $.cards[{index}]: goal: tags must repeat exactly the card's originGoalIds"
                )

    # A language variant keeps the German deck's identity, cards and origins.
    for name, variant in sorted(decks.items()):
        if not name.endswith(".en.json"):
            continue
        primary = decks.get(name[: -len(".en.json")] + ".de.json")
        if primary is None:
            errors.append(f"{root / name}: language variant without a German deck")
            continue
        if variant["deckId"] != primary["deckId"]:
            errors.append(f"{root / name}: deckId differs from its German deck")
        primary_origins = [(card["id"], set(card.get("originGoalIds", []))) for card in primary["cards"]]
        variant_origins = [(card["id"], set(card.get("originGoalIds", []))) for card in variant["cards"]]
        if variant_origins != primary_origins:
            errors.append(f"{root / name}: cards or originGoalIds differ from its German deck")
    if not errors:
        print(f"Validated {len(paths)} memory deck file(s) against {schema_path}.")
    return errors


def main():
    if not os.path.exists(SCHEMA_PATH):
        print(f"Schema not found: {SCHEMA_PATH}")
        sys.exit(1)

    with open(SCHEMA_PATH, 'r', encoding='utf-8') as f:
        schema = json.load(f)

    if not os.path.exists(COMPILED_SCHEMA_PATH):
        print(f"Schema not found: {COMPILED_SCHEMA_PATH}")
        sys.exit(1)
    with open(COMPILED_SCHEMA_PATH, 'r', encoding='utf-8') as f:
        compiled_schema = json.load(f)

    if not validate_personalization_flow_contract(SCHEMA_PATH, schema):
        sys.exit(1)
    if not validate_personalization_flow_contract(COMPILED_SCHEMA_PATH, compiled_schema):
        sys.exit(1)
    if not validate_personalization_flow_semantic_contract():
        sys.exit(1)
    if not validate_landscape_discovery_contract():
        sys.exit(1)

    if not os.path.exists(CURRICULA_DIR):
        print(f"Directory not found: {CURRICULA_DIR}")
        sys.exit(1)

    schema_input_errors = (curriculum_symlink_errors() + validate_unit_learning_materials(CURRICULA_DIR)
                           + validate_memory_decks())
    if schema_input_errors:
        for error in schema_input_errors:
            print(f"❌ {error}")
        sys.exit(1)

    total_files = 0
    failed_files = 0

    print(f"Validating schemas in {CURRICULA_DIR} against {SCHEMA_PATH}...")

    for root, dirs, files in os.walk(CURRICULA_DIR):
        for file in files:
            if file.endswith(".json"):
                total_files += 1
                full_path = os.path.join(root, file)
                if not validate_file(full_path, schema):
                    failed_files += 1

    print("-" * 40)
    print(f"Checked {total_files} files.")
    if failed_files == 0:
        print("✅ All files passed schema validation.")
        sys.exit(0)
    else:
        print(f"❌ {failed_files} files failed validation.")
        sys.exit(1)

if __name__ == "__main__":
    main()
