#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Source, scope and partial-order regressions over the real Physics views."""
import copy
from contextlib import contextmanager
import hashlib
import gzip
import collections
import functools
import io
import json
import tarfile
import unittest
from unittest.mock import patch

import generate_laender_physics_stage_views as authoring
from canonical_school_course import card_origins
from generate_physics_circuit_places import physics_view_before_physics_course
from math_course_predecessor import Q3_ASSESSMENT_EDITIONS
from physics_view_delta import apply_sections, encoded, restore, sections as view_sections
from generate_physics_partial_orders import acquisition_placements, partial_order, course_seeds, contextual_targets

QUALITY_LEARNING_UNITS = authoring.ROOT / "curricula/DE/Gymnasium/quality/learning-units"
W1_ROUTES = QUALITY_LEARNING_UNITS / "physics-e2-forces-20261126-w1/source-roles/active-bg-v5"
V1_PLACEMENTS = QUALITY_LEARNING_UNITS / "physics-planar-vector-acquisition-20261128-v1/reference-place-successor.actual.json"
# Successor of V1 for the Hessian pilot E.1 to E.3 (1 December 2026): current view bytes, added unit goals, moves.
HE_P1_PLACEMENTS = QUALITY_LEARNING_UNITS / "physics-he-e1-e3-units-20261201-v1/integration/reference-place-successor.actual.json"
H1_PLACEMENTS = QUALITY_LEARNING_UNITS / "physics-he-h1-task-places-20261203-v1/reference-place-successor.actual.json"
H2_PLACEMENTS = QUALITY_LEARNING_UNITS / "physics-he-h2-math-preparation-20261204-v1/reference-place-successor.actual.json"
Q1_PLACEMENTS = authoring.ROOT / "curricula/DE/Gymnasium/quality/learning-units/physics-he-q1-child-structures-2026-12-04/reference-place-successor.actual.json"
Q4_PLACEMENTS = authoring.ROOT / "curricula/DE/Gymnasium/quality/learning-units/physics-he-q4-child-structures-2026-12-04/reference-place-successor.actual.json"
PE_PLACEMENTS = authoring.ROOT / "curricula/DE/Gymnasium/quality/learning-units/physics-he-e5-e7-child-structures-2026-12-05/reference-place-successor.actual.json"
PS_PLACEMENTS = authoring.ROOT / "curricula/DE/Gymnasium/quality/learning-units/physics-he-seki-child-structures-2026-12-05/reference-place-successor.actual.json"
# Package PS changes the two Hessian cross-stage views of each duration and the lower-stage G9 view.
PS_VIEWS = {f"curricula/DE/Gymnasium/composition-views/physik/de-he-{name}.view.json" for name in ("gk", "lk", "gk-g9", "lk-g9", "seki-g9")}
HE_SEKI_G9 = "curricula/DE/Gymnasium/composition-views/physik/de-he-seki-g9.view.json"
# Package KK, case 4 (7 December 2026): the star goal 6f896466 requires qualitative fusion and the solar system instead
# of the Leistungskurs HR diagram. Both generators rewrite 15 views: places and orders only, every raw atom stays.
KK_PLACEMENTS = authoring.ROOT / "curricula/DE/Gymnasium/quality/learning-units/physics-course-boundary-core-2026-12-06/reference-place-successor.actual.json"
KK_VIEWS = {f"curricula/DE/Gymnasium/composition-views/physik/{name}.view.json" for name in (
    "de-bw-sekii-lk", "de-de-gym-sekii-physics-gk", "de-de-gym-sekii-physics-lk", "de-he-gk-g8", "de-he-gk-g9",
    "de-he-gk", "de-he-sekii-gk", "de-he-sekii-lk", "de-nw-sekii-gk", "de-st-gk", "de-st-lk", "de-st-sekii-gk",
    "de-st-sekii-lk", "de-th-sekii-gk", "de-th-sekii-lk")}
# Package "Diodenaufgaben" (6 December 2026, corrected the same day, re-chained on case 6 on 8 December 2026) moves the
# two semiconductor tasks into "Dioden" and gives each of the two preparations they examine one place, its learning
# place in the semiconductor section, in the eight Hessian views with the upper stage. Case 6 changed four of them last,
# KK the Leistungskurs view of the upper stage, PS two and PE one of the other three.
DIODE_TASK_PLACEMENTS = QUALITY_LEARNING_UNITS / "physics-he-diode-tasks-2026-12-06/reference-place-successor.actual.json"
DIODE_TASK_VIEWS = {f"curricula/DE/Gymnasium/composition-views/physik/de-he-{name}.view.json"
                    for name in ("gk", "lk", "gk-g8", "lk-g8", "gk-g9", "lk-g9", "sekii-gk", "sekii-lk")}
Q3_PLACEMENTS = authoring.ROOT / "curricula/DE/Gymnasium/quality/learning-units/physics-he-q3-child-structures-2026-12-04/reference-place-successor.actual.json"
# Task-edge correction of #428 (8 December 2026): 18 task edges that no subtask examines leave nine Hessian Physics
# tasks. The Laender generator rewrites 22 views: places and orders only, every raw atom stays. The Hessian views
# keep their bytes.
K428_PLACEMENTS = QUALITY_LEARNING_UNITS / "physics-he-task-edges-428-2026-12-08/reference-place-successor.actual.json"
K428_VIEWS = {f"curricula/DE/Gymnasium/composition-views/physik/{name}.view.json" for name in (
    "de-hb-gk", "de-hb-sekii-gk", "de-mv-gk", "de-mv-sekii-gk", "de-ni-gk", "de-ni-sekii-gk",
    "de-nw-gk", "de-nw-sekii-gk", "de-rp-gk", "de-rp-lk", "de-rp-seki", "de-rp-sekii-gk",
    "de-rp-sekii-lk", "de-sh-gk", "de-sh-sekii-gk", "de-sl-gk", "de-sl-lk", "de-sl-seki",
    "de-sl-sekii-gk", "de-sl-sekii-lk", "de-sn-gk", "de-sn-sekii-gk")}
# Course-boundary package KK3 (a) (9 December 2026): 2c6af966, 4245c54f and e296aba6 require the double slit 6270e558
# instead of the Leistungskurs goal c71315c1, and the own Leistungskurs task 28c24066 examines c71315c1. Both generators
# rewrite 56 views: places and orders, and in the 36 Leistungskurs views where c71315c1 is a target the new task as a
# target (`REVIEWED_OWN_TASK_ADMISSIONS`, named per view in `admittedTargetGoalIds`). Every other raw atom stays.
CASE7_PLACEMENTS = QUALITY_LEARNING_UNITS / "physics-course-boundary-case-7-2026-12-10/reference-place-successor.actual.json"
CASE7_VIEWS = {
    f"curricula/DE/Gymnasium/composition-views/physik/de-{land}{stage}-{course}.view.json"
    for course, lands in (("gk", "bb be hb hh mv ni nw rp sh sl st th"), ("lk", "hh mv sh"))
    for land in lands.split() for stage in ("", "-sekii")
}
BELL_REVIEW = QUALITY_LEARNING_UNITS / "physics-quantenlokalitaet-k428b-2026-12-10"
BELL_PLACEMENTS = BELL_REVIEW / "reference-place-successor.actual.json"
C2_PLACEMENTS = QUALITY_LEARNING_UNITS / "math-physics-learning-flow-20261212-physics-v1/c2/reference-place-successor.actual.json"
C2_VIEWS = {f"curricula/DE/Gymnasium/composition-views/physik/de-{land}-{profile}.view.json"
            for land in ("mv", "st") for profile in ("gk", "lk", "seki")}
C14_PLACEMENTS = QUALITY_LEARNING_UNITS / "math-physics-learning-flow-20261212-current-force-v1/c14/reference-place-successor.actual.json"
SINGLE_SLIT_PLACEMENTS = QUALITY_LEARNING_UNITS / "math-physics-single-slit-232-20261212-v1/reference-place-successor.actual.json"
C14_VIEWS = {f"curricula/DE/Gymnasium/composition-views/physik/de-{scope}-{course}.view.json"
             for scope in ("de-gym-sekii-physics", "sn", "sn-sekii") for course in ("gk", "lk")}
BELL_TASK = "528c6dca-bf5f-51c5-990e-ed3cd2c7d446"
MV_TASK = "82f9324b-dc65-5623-b7e7-828a1f91d4bc"
MV_GOAL = "dd725435-fcd1-5649-b1b2-ab93f23e032f"
MV_DECK = "39eb74b9-41fa-5980-87d9-aaf819d9fc8b"
KK3A_PLACEMENTS = QUALITY_LEARNING_UNITS / "physics-course-boundary-kk3a-2026-12-09/reference-place-successor.actual.json"
KK3A_ADMITTED_TASKS = frozenset({"28c24066-77e9-5e41-8aee-5b6d4b67cb05"})
KK3A_VIEWS = {f"curricula/DE/Gymnasium/composition-views/physik/{name}.view.json" for name in (
    "de-bb-gk", "de-bb-lk", "de-bb-sekii-gk", "de-bb-sekii-lk", "de-be-gk", "de-be-lk", "de-be-sekii-gk",
    "de-be-sekii-lk", "de-bw-gk", "de-bw-lk", "de-bw-seki", "de-bw-sekii-gk", "de-bw-sekii-lk", "de-by-lk",
    "de-by-sekii-lk", "de-de-gym-physics-lk", "de-de-gym-sekii-physics-lk", "de-hb-lk", "de-hb-sekii-lk",
    "de-he-lk", "de-he-lk-g8", "de-he-lk-g9", "de-he-sekii-lk", "de-hh-lk", "de-hh-sekii-lk", "de-mv-gk",
    "de-mv-lk", "de-mv-sekii-gk", "de-mv-sekii-lk", "de-ni-lk", "de-ni-sekii-lk", "de-nw-gk", "de-nw-lk",
    "de-nw-sekii-gk", "de-nw-sekii-lk", "de-rp-gk", "de-rp-lk", "de-rp-sekii-gk", "de-rp-sekii-lk", "de-sh-gk",
    "de-sh-lk", "de-sh-sekii-gk", "de-sh-sekii-lk", "de-sl-gk", "de-sl-lk", "de-sl-seki", "de-sl-sekii-gk",
    "de-sl-sekii-lk", "de-sn-lk", "de-sn-sekii-lk", "de-st-lk", "de-st-sekii-lk", "de-th-gk", "de-th-lk",
    "de-th-sekii-gk", "de-th-sekii-lk")}
# Course-boundary case 6 (7 December 2026): the AC circuit goal ef0f2391 drops its three Leistungskurs prerequisites.
# Both generators rewrite 63 views: places and orders only, every raw atom stays. These 27 views keep their bytes.
K6_PLACEMENTS = authoring.ROOT / "curricula/DE/Gymnasium/quality/learning-units/physics-course-boundary-case-6-2026-12-07/reference-place-successor.actual.json"
K6_UNCHANGED = {f"curricula/DE/Gymnasium/composition-views/physik/{name}.view.json" for name in (
    "de-bw-gk", "de-bw-lk", "de-bw-seki", "de-bw-sekii-gk", "de-bw-sekii-lk", "de-by-gk", "de-by-seki",
    "de-by-sekii-gk", "de-de-gym-physics-lk", "de-de-gym-seki-physics", "de-de-gym-sekii-physics-lk", "de-he-lk",
    "de-he-lk-g8", "de-he-lk-g9", "de-he-seki-g8", "de-he-seki-g9", "de-he-sekii-lk", "de-hh-lk", "de-hh-sekii-lk",
    "de-ni-lk", "de-ni-sekii-lk", "de-nw-lk", "de-nw-sekii-lk", "de-sl-lk", "de-sl-sekii-lk", "de-th-lk",
    "de-th-sekii-lk",)}
Q2_PLACEMENTS = authoring.ROOT / "curricula/DE/Gymnasium/quality/learning-units/physics-he-q2-child-structures-2026-12-04/reference-place-successor.actual.json"
V1_VECTOR_GOALS = {
    "06194412-59dc-5768-96e0-71ca206b473c",
    "bffb05f4-9887-54d8-99f0-5ec670e8e04c",
    "3b6fa042-af1e-5c48-a9d0-798a2ab876d0",
    "b954088f-edef-5009-b82e-02a2f05d3bc8",
}


@functools.cache
def retained_w1_views():
    """Read the sealed W1 view bytes without extracting into the worktree."""
    manifest = json.loads((W1_ROUTES / "current-authoring-inputs.actual.json").read_text())
    archive = (W1_ROUTES / manifest["archive"]).read_bytes()
    if hashlib.sha256(archive).hexdigest() != manifest["archiveSha256"]:
        raise AssertionError("Changed sealed W1 authoring inputs")
    views = {}
    with tarfile.open(fileobj=io.BytesIO(archive)) as tar:
        for row in manifest["inputs"]:
            path = row["path"]
            if not path.startswith("curricula/DE/Gymnasium/composition-views/physik/"):
                continue
            raw = tar.extractfile(path).read()
            if hashlib.sha256(raw).hexdigest() != row["sha256"]:
                raise AssertionError("Changed sealed W1 view: " + path)
            views[path] = raw
    return views


def ordered_reference_places(view):
    def visit(nodes, trail=()):
        for node in nodes:
            if node["kind"] == "structure":
                yield from visit(node["children"], (*trail, node["id"]))
            else:
                yield {"path": trail, "reference": node}
    return list(visit(view["rootNodes"]))


def replay_hessen_relocation(receipt_path, predecessor_path, current_bytes, expected=None, untouched=None, admitted=frozenset()):
    """Exact relocation replay, without relaxing any previous byte pins.

    By default a record changes the eight Hessian views of its predecessor. A record with another set names it in
    `expected`; a view its predecessor did not change is pinned by `untouched` with the bytes an older record bound.
    Bytes of later records that this record does not replay are passed through to the older records. A record whose
    rows name `admittedTargetGoalIds` adds exactly those targets, and only those in `admitted`; all other roles stay."""
    receipt = json.loads(receipt_path.read_text())
    assert receipt["predecessorPath"] == str(predecessor_path.relative_to(authoring.ROOT))
    assert receipt["predecessorSha256"] == hashlib.sha256(predecessor_path.read_bytes()).hexdigest()
    prior = {row["path"]: row["currentSha256"] for row in json.loads(predecessor_path.read_text())["views"]}
    if expected is None:
        expected = {path for path in prior if path.rsplit("/", 1)[-1].startswith("de-he-")}
        assert len(expected) == 8
    for path, digest in (untouched or {}).items():
        assert path not in prior, path
        prior[path] = digest
    assert len(receipt["views"]) == len(expected)
    assert {row["path"] for row in receipt["views"]} == expected
    reconstructed = dict(current_bytes)
    def encode(ref):
        return json.dumps(ref, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    for row in receipt["views"]:
        path = row["path"]
        raw = current_bytes[path] if path in current_bytes else view_at_c14(path)
        assert hashlib.sha256(raw).hexdigest() == row["currentSha256"], path
        assert row["previousSha256"] == prior[path], path
        lines = raw.decode().splitlines(keepends=True)
        for hunk in reversed(row["reverseLineHunks"]):
            start, length = hunk["newStart"], len(hunk["newLines"])
            assert lines[start:start+length] == hunk["newLines"], path
            lines[start:start+length] = hunk["oldLines"]
        old_raw = "".join(lines).encode()
        assert hashlib.sha256(old_raw).hexdigest() == row["previousSha256"], path
        before, after = map(json.loads, (old_raw, raw))
        assert before["viewId"] == after["viewId"] == row["viewId"], path
        assert before["scope"] == after["scope"], path
        roles_before, roles_after = authoring.graph.role_atoms(before), authoring.graph.role_atoms(after)
        added_targets = set(row.get("admittedTargetGoalIds", []))
        assert added_targets <= admitted and not added_targets & roles_before["target"], path
        assert roles_after == {"target": roles_before["target"] | added_targets,
                               "prerequisiteOnly": roles_before["prerequisiteOnly"]}, path
        old_refs, new_refs = (collections.Counter(map(encode, ordered_reference_places(view))) for view in (before, after))
        assert new_refs - old_refs == collections.Counter(map(encode, row["addedExactReferences"])), path
        assert old_refs - new_refs == collections.Counter(map(encode, row["removedExactReferences"])), path
        reconstructed[path] = old_raw
    return reconstructed


# Older tasks and sections of the introductory phase that left the course without a Land.
WITHDRAWN = {identifier for rows in json.loads((authoring.ROOT / (
    "backend/src/main/resources/curriculum-compatibility/withdrawn-national-tasks-20261225.json"
)).read_text()).values() for identifier in rows}
MOTION_TASKS = {
    "971beafa-6ba5-4c82-ac8b-7ebf66eec3dd": "74cc92a7-129c-5ba0-a4cc-96d89b68b458",
    "1e459a1b-4159-5049-84eb-9928129c1610": "092df3f3-a556-547b-a9cc-3c50e9bbedc2",
    "bf8517a9-142b-5789-826a-767f3b277998": "235a6d5f-efc1-5c67-8cf4-c7301c82f6de",
}
MOTION_REVIEW = QUALITY_LEARNING_UNITS / "math-physics-learning-flow-20261213-motion-v1/projections"


CART_INTRODUCTION_VIEWS = {
    "de-be-gym-physics-gk", "de-be-gym-physics-lk", "de-be-gym-sekii-physics-gk", "de-be-gym-sekii-physics-lk",
    "de-by-gym-physics-gk", "de-by-gym-physics-lk", "de-by-gym-seki-physics",
}


EARLY_MEASUREMENT_VIEWS = {
    "de-sl-gym-seki-physics", "de-sl-gym-physics-gk", "de-sl-gym-physics-lk",
    "de-sn-gym-seki-physics", "de-sn-gym-physics-gk", "de-sn-gym-physics-lk",
    "de-st-gym-seki-physics", "de-st-gym-physics-gk", "de-st-gym-physics-lk",
}
# Independent of the author's placement table. The deck has one owner even when
# the first measurement and the later diagram lesson belong to different years.
EARLY_TOPICS = {
    "DE-SL": ("physics-sl-j7-topic-30ba574e8f63", "physics-sl-e-motion", "physics-sl-unit-j7-practice"),
    "DE-SN": ("physics-sn-j6-topic-68bc216f3e39", "physics-sn-j9-topic-52c60cfb944b", "physics-sn-unit-j9-practice"),
    "DE-ST": ("physics-st-j6-topic-dc91c82d464d", "physics-st-j9-topic-c3f9e8323c3a", "physics-st-unit-j9-practice"),
}
SPLIT_CART_VIEWS = EARLY_MEASUREMENT_VIEWS - {"de-sl-gym-seki-physics"}
# Original course sections for the motion experiment and the mechanics deck.
UPPER_CART_HOSTS = {
    "bb": ("physics-bb-q-supplements-d145ce4f", "physics-bb-q-supplements-d145ce4f"),
    "st": ("physics-acquisition-ea2d5085-4ec1-5e33-87e0-15edcad635bf", "physics-st-e10-supplements-d145ce4f"),
    "hb": ("physics-hb-e-topic-39a31692360d", "physics-hb-e-supplements-d145ce4f"),
    "ni": ("physics-ni-e-topic-21d60c22e6a5", "physics-ni-e-supplements-d145ce4f"),
    "nw": ("physics-nw-e-topic-1115347b608c", "physics-nw-e-supplements-d145ce4f"),
    "hh": ("physics-hh-studienstufe-supplements-d145ce4f", "physics-hh-studienstufe-supplements-d145ce4f"),
    "mv": ("physics-mv-e10-topic-07f03e73c3c8", "physics-mv-e10-supplements-d145ce4f"),
    "rp": ("physics-rp-e-supplements", "physics-rp-e-supplements-d145ce4f"),
    "sh": ("physics-sh-e-topic-050e9dacf9ec", "physics-sh-e-supplements-d145ce4f"),
    "sl": ("physics-sl-unit-e", "physics-sl-e-supplements-d145ce4f"),
    "sn": ("physics-sn-unit-q11", "physics-sn-q11-supplements-d145ce4f"),
    "th": ("physics-th-e10-topic-7dc2a3e41860", "physics-th-q11-12-supplements-d145ce4f"),
}
CROSS_STAGE_CART_FILES = {
    f"de-{state}-{course}.view.json": f"de-{state}-gym-physics-{course}"
    for state in ("bb", "hb", "ni", "nw") for course in ("gk", "lk")
}
UPPER_CART_FILES = CROSS_STAGE_CART_FILES | {
    f"de-{state}-{course}.view.json": f"de-{state}-gym-physics-{course}"
    for state in ("hh", "mv", "rp", "sh", "th") for course in ("gk", "lk")
} | {
    f"de-de-gym-{stage}physics-{course}.view.json": f"de-de-gym-{stage}physics-{course}"
    for stage in ("", "sekii-") for course in ("gk", "lk")
} | {
    f"de-{state}-sekii-{course}.view.json": f"de-{state}-gym-sekii-physics-{course}"
    for state in UPPER_CART_HOSTS for course in ("gk", "lk")
}
# Expected additions are independent of the generator and the catalog's applicability.
PREDICTION = "physics-motion-prediction"
LIMITS = "physics-motion-limits"
ROUNDING = "b615830a-e8b0-5754-81e0-99da98343a8d"
EXTENSION_MEMBERS = {
    PREDICTION: ("ec183d9d-9d14-534c-a106-b788f3c8844a", "c1812ded-4ed2-50af-80ae-7f3e52af9b1a",
                 "13f07a51-71a4-5d5e-aa41-f50efa800590"),
    LIMITS: ("fb45c7a0-61e2-553b-aeac-5c815b1870b7", "3bf7cf08-daa9-556b-9f02-7c83914be8f6",
             "7837d03e-8ab8-5b59-bb0b-db4eb3f83e91"),
}
EXTENSION_VIEWS = {
    f"de-{state}-gym-{stage}physics-{course}": (PREDICTION, LIMITS) if state == "hb" else (PREDICTION,)
    for state in ("hb", "ni", "nw") for stage in ("", "sekii-") for course in ("gk", "lk")
}
BW_CART = {"de-bw-gym-seki-physics", "de-bw-gym-physics-gk", "de-bw-gym-physics-lk"}
CART_INTRODUCTION_VIEWS |= SPLIT_CART_VIEWS | set(UPPER_CART_FILES.values()) | BW_CART
CART_OPENING = "d848a3f7-b4a8-51f4-8488-709ed645a82e"
EARLY_OPENING = "156708d0-605f-5f94-8996-8ffa96e3ad13"
EARLY_MEASUREMENT = "ce431132-dfc4-42c2-aff6-bd72035190f8"
MEASUREMENT_TASK = "cd182a3c-be23-5f5a-87f6-0898ea16cb74"


def extension_targets(units):
    return {goal for unit in units for goal in EXTENSION_MEMBERS[unit]}


def motion_placement_delta(view):
    key = view["viewId"]
    if key in BW_CART:
        return {CART_OPENING, "9f2f5ab8-0ae4-5792-b831-82a05af5895c"}
    if key in UPPER_CART_FILES.values():
        return {CART_OPENING} | extension_targets(EXTENSION_VIEWS.get(key, ()))
    if key not in EARLY_MEASUREMENT_VIEWS:
        return set()
    added = {EARLY_OPENING}
    if key in SPLIT_CART_VIEWS:
        added.add(CART_OPENING)
    if view["scope"]["stage"] == "SekI":
        added.update({EARLY_MEASUREMENT, MEASUREMENT_TASK, "9f2f5ab8-0ae4-5792-b831-82a05af5895c"})
        if key in SPLIT_CART_VIEWS:
            added.add("971beafa-6ba5-4c82-ac8b-7ebf66eec3dd")
    return added


ST_FILES = {"de-st-gk.view.json", "de-st-lk.view.json", "de-st-seki.view.json"}


MEAN = "19872eeb-cfb0-5251-9a54-faaccb780fe1"
MEAN_CARD = "327d1635-b6fe-546d-a779-3c82b57b6f62"
FILM = "3c5bfda6-7bce-5857-ba47-51e2f367a034"
PRACTICAL = "677a192d-8bbe-57fc-bb7a-1c1ed5fba32b"
STOPPING = "4a2bf015-052b-4af0-aed7-324259fa1a8a"
MODEL = "e4b38061-1f28-43ad-8371-a3e7c0e81856"
LAW = "262f807a-30d0-503e-986f-856cbd048e8e"
HANDOVER = "627f0953-1c61-5215-922e-158b39b78428"
PROTOCOL = "a8dc0290-9f80-5763-8943-e16b8d2aa860"
HE_FOLLOW = "235a6d5f-efc1-5c67-8cf4-c7301c82f6de"
MOTION_CLOSING = "eb19a416-1df6-5016-b7ef-1f0b99d42c46"
MECHANICS_DECK = "9f2f5ab8-0ae4-5792-b831-82a05af5895c"


CIRCUITS = authoring.graph.CircuitProjection(authoring.graph.GOALS, authoring.graph.role_atoms)


@functools.cache
def preceding_circuit_bytes(path):
    raw = (authoring.ROOT / path).read_bytes()
    view = json.loads(raw)
    if raw != encoded(view):
        raise AssertionError("Unexpected view encoding: " + path)
    return encoded(CIRCUITS.source(view))


def preceding_source_plan(test):
    """Test the established source planner on its exact inputs, before the final circuit delta."""
    @functools.wraps(test)
    def replay(self, *args, **kwargs):
        self.views = self.plans
        with CIRCUITS.source_graph(authoring.graph.GOALS, authoring.graph.prerequisites):
            return test(self, *args, **kwargs)
    return replay


@contextmanager
def force_replay_graph():
    """Give the historical C2 and C14 inputs their original prerequisites and placements."""
    raw = (authoring.ROOT / "scripts/test_generate_laender_physics_stage_views.acceleration-graph.json").read_bytes()
    if hashlib.sha256(raw).hexdigest() != "f64c3704ef9d1acf82d1d9b5464af979d3783adc36befbba63c6b9460249f3b0":
        raise AssertionError("Changed prerequisites of the cart predecessor")
    delta = json.loads(raw)
    goals = authoring.graph.GOALS
    added = set(delta["addedGoalIds"])
    if MEAN not in added or not added <= goals.keys():
        raise AssertionError("Missing acceleration edition")
    prior = json.loads((SINGLE_SLIT_PLACEMENTS.parent / "tasks/catalog-delta.actual.json").read_text())
    requirements = delta["previousRequires"]
    requirements["f6a3a602-1e45-5018-b0ff-3d49933cf634"] = prior["previousRequires"]
    restored = {key: dict(goals[key], requires=needs) for key, needs in requirements.items()}
    for key, goal in goals.items():
        if added.intersection(goal.get("contains", [])):
            restored[key] = dict(restored.get(key, goal), contains=[i for i in goal["contains"] if i not in added])
    with patch.dict(goals, restored):
        for key in added:
            del goals[key]
        authoring.graph.prerequisites.cache_clear()
        try:
            yield
        finally:
            authoring.graph.prerequisites.cache_clear()


@functools.cache
def acceleration_records():
    prior = (QUALITY_LEARNING_UNITS / "math-physics-learning-flow-20261216-motion-v1"
             / "k4-current-offer.successor.actual.json").read_bytes()
    if hashlib.sha256(prior).hexdigest() != "1790db8bd2ec7cd4da25af8b1896f6fb5e6fd1fe21bdff596ea33642e5687aea":
        raise AssertionError("Changed S1.06 authority")
    pins = {r["path"]: r["sha256"] for r in json.loads(prior)["viewBindings"]}
    raw = (authoring.ROOT / "scripts/test_generate_laender_physics_stage_views.acceleration.json").read_bytes()
    if hashlib.sha256(raw).hexdigest() != "13288ac471a7d46bcd4a3971e1bc615375df157650c06067778cf6e69d0259d7":
        raise AssertionError("Changed acceleration predecessor receipt")
    records = json.loads(raw)
    if {str(p.relative_to(authoring.ROOT)) for p in authoring.DIRECTORY.glob("*.view.json")} != pins.keys():
        raise AssertionError("Changed set of Physics views")
    if not records.keys() <= {p.rsplit("/", 1)[-1] for p in pins}:
        raise AssertionError("Unknown acceleration view")
    return pins, records


@functools.cache
def acceleration_prior_bytes(path):
    """Feed the complete S1.06 suite its actual release, including unchanged files."""
    pins, records = acceleration_records()
    name = path.rsplit("/", 1)[-1]
    raw = preceding_circuit_bytes(path)
    if MOTION_CLOSING.encode() in raw:
        view = json.loads(raw)
        if encoded(view) != raw:
            raise AssertionError("Unexpected view encoding: " + name)
        raw = encoded(authoring.graph.without_motion_closing(view))
    if name in records:
        raw = restore(raw, records[name])
    if hashlib.sha256(raw).hexdigest() != pins[path]:
        raise AssertionError("Changed cart predecessor: " + name)
    return raw


def acceleration_delta(view, roles):
    scope = view["scope"]
    added = {HANDOVER} if LAW in roles["target"] else set()
    if scope.get("jurisdiction", "DE") in ("DE-BY", "DE") and PRACTICAL in roles["target"]:
        added.update((MEAN, MEAN_CARD, FILM))
    if view["viewId"] == "de-st-gym-seki-physics":
        added.add(MODEL)
    return added


@functools.cache
def st_records():
    raw = (authoring.ROOT / "scripts/test_generate_laender_physics_stage_views.st-measurement.json").read_bytes()
    if hashlib.sha256(raw).hexdigest() != "004912cec1d2dab5150f8f54d17ecb02e16c505ff7d4b2e25af69e050d5d4db5":
        raise AssertionError("Changed ST measurement predecessor receipt")
    records = json.loads(raw)
    if set(records) != ST_FILES:
        raise AssertionError("Changed ST measurement scope")
    return records


@functools.cache
def upper_cart_prior_bytes(path):
    """Recover only the pre-cart references bound by the ST release."""
    raw = acceleration_prior_bytes(path)
    name = path.rsplit("/", 1)[-1]
    if name.startswith(("de-bw-", "de-by-", "de-be-")):
        graph = authoring.graph
        view = json.loads(raw)
        prior = graph.cart_with_acceleration(view, restore=True)
        if prior != view:
            if encoded(graph.cart_with_acceleration(copy.deepcopy(prior))) != raw:
                raise AssertionError("Changed speed transfer in " + name)
            return encoded(graph.bw_cart(prior, restore=True))
    if name == "de-de-gym-seki-physics.view.json":
        previous = encoded(authoring.graph.author_motion_assessments(json.loads(raw)))
        if hashlib.sha256(previous).hexdigest() != "435feb9e3e84fc27d87804d559e8727fd940fbf852725da7338dcc54fd21dd28":
            raise AssertionError("Changed national lower-stage measurement predecessor")
        return previous
    if name in {f"de-{state}-{level}.view.json" for state in ("sl", "sn", "st") for level in ("gk", "lk")}:
        # Keep the byte-pinned prior course. Only the new container and the location
        # of its existing speed assessment may differ from the earlier measurement.
        view = json.loads(raw)
        graph = authoring.graph
        if encoded(graph.author_cart_tasks(view)) != raw:
            raise AssertionError("Changed second visit: " + name)
        previous = graph.author_motion_assessments(view)
        graph.author_measurement_sections(previous, graph.motion_tasks(), join_speed=False)
        return encoded(previous)
    if name not in UPPER_CART_FILES:
        return raw
    receipt = (QUALITY_LEARNING_UNITS / "math-physics-learning-flow-20261214-st-motion-v1"
               / "k4-current-offer.successor.actual.json").read_bytes()
    if hashlib.sha256(receipt).hexdigest() != "a4185a612212bf6122d26174fbf42913d963ab9dd2bb34769ff60f2c27963b8c":
        raise AssertionError("Changed ST predecessor binding")
    pin, = [r["sha256"] for r in json.loads(receipt)["viewBindings"] if r["path"] == path]
    view = json.loads(raw)
    previous = encoded(authoring.graph.author_motion_assessments(view))
    if view["viewId"] != UPPER_CART_FILES[name] or hashlib.sha256(previous).hexdigest() != pin:
        raise AssertionError("Changed upper motion predecessor: " + name)
    return previous


@functools.cache
def st_prior_bytes(path):
    raw = upper_cart_prior_bytes(path)
    name = path.rsplit("/", 1)[-1]
    if name not in ST_FILES:
        return raw
    if path != "curricula/DE/Gymnasium/composition-views/physik/" + name:
        raise AssertionError(path)
    return restore(raw, st_records()[name])


@functools.cache
def early_records():
    raw = (authoring.ROOT / "scripts/test_generate_laender_physics_stage_views.early-measurement.json").read_bytes()
    if hashlib.sha256(raw).hexdigest() != "15d1aea5ed5c22bec6f75013c2dfbd0f76b04a162891907030d3b99d98f383e0":
        raise AssertionError("Changed early measurement predecessor receipt")
    records = json.loads(raw)
    assert len(records) == 8
    return records


@functools.cache
def published_measurement_bytes(path):
    """Prove that the six current sections have the exact children and order published in 1.4."""
    raw = st_prior_bytes(path)
    row = early_records().get(path.split("/")[-1])
    if not row:
        return raw
    if row["viewId"] in EARLY_MEASUREMENT_VIEWS:
        view = json.loads(raw)
        assert raw == (json.dumps(view, ensure_ascii=False, indent=2) + "\n").encode()
        assert view["$schema"] == authoring.graph.PARTIAL_ORDER_SCHEMA and view["viewFormatVersion"] == "1.2"
        assert "learningUnitCoverage" not in view and "electionGroups" not in view
        nodes = list(authoring.graph.walk(view["rootNodes"]))
        assert not any("learningUnit" in node for node in nodes)
        view["$schema"] = "https://skillpilot.com/schemas/composition-view/v1.4/composition-view.schema.json"
        view["viewFormatVersion"] = "1.4"
        view["learningUnitCoverage"] = "partial"
        view["electionGroups"] = []
        if row["viewId"] in SPLIT_CART_VIEWS:
            cart, = [node for node in nodes if node.get("id") == "physics-motion-cart"]
            cart["learningUnit"] = {
                "promise": "Du prüfst, ob der Wagen gleichförmig fährt. Du erklärst am Geschwindigkeitsdiagramm, wo der Wagen nach einer Umkehr ankommt und wie weit er gefahren ist.",
                "promiseEn": "You check whether the cart moves uniformly. You use a velocity–time graph to explain where the cart ends up after reversing direction and how far it travels.",
                "revision": "2026-12-13-v1",
            }
        raw = (json.dumps(view, ensure_ascii=False, indent=2) + "\n").encode()
    assert hashlib.sha256(raw).hexdigest() == row["currentSha256"], path
    return raw


@functools.cache
def early_prior_bytes(path):
    """Replay only the eight child-list deltas. Both byte boundaries are pinned."""
    raw = published_measurement_bytes(path)
    row = early_records().get(path.split("/")[-1])
    if not row:
        return raw
    view = json.loads(raw)
    assert view["viewId"] == row["viewId"]
    if view["viewId"] in EARLY_MEASUREMENT_VIEWS:
        assert view.pop("learningUnitCoverage") == "partial" and view.pop("electionGroups") == []
        view["$schema"] = authoring.graph.PARTIAL_ORDER_SCHEMA
        view["viewFormatVersion"] = "1.2"
    apply_sections(view, row["changedSections"])
    prior = (json.dumps(view, ensure_ascii=False, indent=2) + "\n").encode()
    assert hashlib.sha256(prior).hexdigest() == row["previousSha256"], path
    return prior


def motion_delta(view, roles):
    expected = {task for goal, task in MOTION_TASKS.items() if goal in roles["target"]}
    own = set(MOTION_TASKS.values())
    if roles["target"] & own != expected or roles["prerequisiteOnly"] & own:
        raise AssertionError("Wrong S1.06 task or preparation role: " + view["viewId"])
    if view["scope"].get("jurisdiction") in ("DE-BY", "DE-BE"):
        intro = "d848a3f7-b4a8-51f4-8488-709ed645a82e"
        offer = "1e459a1b-4159-5049-84eb-9928129c1610" in roles["target"]
        if offer != (view["viewId"] in CART_INTRODUCTION_VIEWS):
            raise AssertionError("Unexpected local motion scope: " + view["viewId"])
        if (intro in roles["target"]) != offer or intro in roles["prerequisiteOnly"]:
            raise AssertionError("Unexpected local motion introduction: " + view["viewId"])
        if view["scope"]["jurisdiction"] == "DE-BY":
            deck = "9f2f5ab8-0ae4-5792-b831-82a05af5895c"
            if (deck in roles["target"]) != offer or deck in roles["prerequisiteOnly"]:
                raise AssertionError("Unexpected Bavarian motion deck: " + view["viewId"])
            if offer:
                expected.add(deck)
        if offer:
            expected.add(intro)
    return expected


@functools.cache
def motion_prior_bytes(path):
    """Reconstruct the original placements before the three tasks and local motion opening."""
    raw = early_prior_bytes(path)
    view = json.loads(raw)
    expected = motion_delta(view, authoring.graph.role_atoms(view))
    if not expected:
        return raw
    encode = lambda v: (json.dumps(v, ensure_ascii=False, indent=2) + "\n").encode()
    prior = authoring.graph.motion_generation_input(view)
    references = [n for n in authoring.graph.walk(view["rootNodes"]) if n.get("goalId") in expected]
    assert len(references) == len(expected) and all(n == {"kind": "goalEntry", "goalId": n["goalId"]} for n in references), path
    assert raw == encode(authoring.graph.author_motion_assessments(prior)), path
    return encode(prior)


@functools.cache
def single_slit_prior_view_bytes():
    # Bell seals the complete inventory. C2 and C14 are exact placement-only successors.
    base = "curricula/DE/Gymnasium/composition-views/physik/"
    pins = {base + row["filename"]: row["viewSha256"]
            for row in json.loads((BELL_REVIEW / "kursangebot-und-bestand.actual.json").read_text())["views"]}
    pins.update({row["path"]: row["currentSha256"] for row in json.loads(C2_PLACEMENTS.read_text())["views"]})
    paths = {path for path in pins if "-seki." not in path and "-seki-" not in path
             and path.rsplit("/", 1)[-1] not in {"de-bw-gk.view.json", "de-bw-sekii-gk.view.json"}}
    # Lower-stage excerpts inherit lookup references from the cross-stage GK.
    paths.update(base + f"de-{state}-seki.view.json" for state in ("bb", "be", "by", "hh", "rp", "sn", "th"))
    assert len(pins) == 90 and len(paths) == 77
    live = {path: motion_prior_bytes(path) for path in paths}
    return replay_hessen_relocation(SINGLE_SLIT_PLACEMENTS, C14_PLACEMENTS, live, paths,
                                    {path: pins[path] for path in paths - C14_VIEWS})


def view_at_c14(path):
    previous = single_slit_prior_view_bytes()
    return previous[path] if path in previous else motion_prior_bytes(path)


@functools.cache
def kk3a_prior_view_bytes():
    # A view KK3 (a) changed and #428 did not is pinned by the latest older record that changed it: the diode package,
    # case 6, KK, PS, PE, Q1 to Q4, H2 or H1, and else the Hessian pilot P1, which bound the bytes of all 90 views.
    pins = {row["path"]: row["currentSourceSha256"] for row in json.loads(HE_P1_PLACEMENTS.read_text())["views"]}
    for record in (H1_PLACEMENTS, H2_PLACEMENTS, Q1_PLACEMENTS, Q2_PLACEMENTS, Q3_PLACEMENTS, Q4_PLACEMENTS, PE_PLACEMENTS,
                   PS_PLACEMENTS, KK_PLACEMENTS, K6_PLACEMENTS, DIODE_TASK_PLACEMENTS):
        pins.update({row["path"]: row["currentSha256"] for row in json.loads(record.read_text())["views"]})
    pins_before_case7 = dict(pins)
    pins_before_case7.update({row["path"]: row["currentSha256"] for row in json.loads(K428_PLACEMENTS.read_text())["views"]})
    pins_before_bell = dict(pins_before_case7)
    pins_before_bell.update({r["path"]: r["currentSha256"] for r in json.loads(KK3A_PLACEMENTS.read_text())["views"]})
    pins_before_bell.update({r["path"]: r["currentSha256"] for r in json.loads(CASE7_PLACEMENTS.read_text())["views"]})
    # C2 reorders two existing targets. Bell last touched the four CrossStage views.
    # The two Sek I files must replay against the last earlier record that bound them.
    bell_paths = {row["path"] for row in json.loads(BELL_PLACEMENTS.read_text())["views"]}
    # C14 moves current before conductor force in Q1 and Saxony year 11.
    # Replay every predecessor against the exact bytes that it sealed.
    pins_before_c2 = dict(pins_before_bell)
    pins_before_c2.update({row["path"]: row["currentSha256"] for row in json.loads(BELL_PLACEMENTS.read_text())["views"]})
    before_c14 = replay_hessen_relocation(
        C14_PLACEMENTS, C2_PLACEMENTS, {}, C14_VIEWS,
        {path: pins_before_c2[path] for path in C14_VIEWS - C2_VIEWS})
    before_c2 = replay_hessen_relocation(
        C2_PLACEMENTS, BELL_PLACEMENTS, before_c14, C2_VIEWS,
        {path: pins_before_bell[path] for path in C2_VIEWS - bell_paths})
    changed = {path for path, digest in pins_before_bell.items()
               if hashlib.sha256(before_c2.get(path, view_at_c14(path))).hexdigest() != digest}
    assert len(pins_before_bell) == 90 and len(changed) == 62
    before_bell = replay_hessen_relocation(
        BELL_PLACEMENTS, CASE7_PLACEMENTS, before_c2, changed,
        {path: pins_before_bell[path] for path in changed - CASE7_VIEWS}, {BELL_TASK, MV_GOAL, MV_TASK, MV_DECK})
    before_case7 = replay_hessen_relocation(
        CASE7_PLACEMENTS, KK3A_PLACEMENTS, before_bell, CASE7_VIEWS,
        {path: pins_before_case7[path] for path in CASE7_VIEWS - KK3A_VIEWS})
    return replay_hessen_relocation(KK3A_PLACEMENTS, K428_PLACEMENTS, before_case7, KK3A_VIEWS,
                                    {path: pins[path] for path in sorted(KK3A_VIEWS - K428_VIEWS)}, KK3A_ADMITTED_TASKS)


@functools.cache
def k428_prior_view_bytes():
    # A view #428 changed is pinned by the latest older record that changed it: case 6 for 20 of them, else PS, PE,
    # KK, H2 or H1, and else the Hessian pilot P1, which bound the bytes of all 90 views.
    pins = {row["path"]: row["currentSourceSha256"] for row in json.loads(HE_P1_PLACEMENTS.read_text())["views"]}
    for record in (H1_PLACEMENTS, H2_PLACEMENTS, Q1_PLACEMENTS, Q2_PLACEMENTS, Q3_PLACEMENTS, Q4_PLACEMENTS, PE_PLACEMENTS,
                   PS_PLACEMENTS, KK_PLACEMENTS, K6_PLACEMENTS):
        pins.update({row["path"]: row["currentSha256"] for row in json.loads(record.read_text())["views"]})
    # The 56 views KK3 (a) changed last pass on with the bytes KK3 (a) replayed.
    return replay_hessen_relocation(K428_PLACEMENTS, DIODE_TASK_PLACEMENTS, kk3a_prior_view_bytes(), K428_VIEWS,
                                    {path: pins[path] for path in sorted(K428_VIEWS)})


@functools.cache
def diode_task_prior_view_bytes():
    # A view case 6 did not change is pinned by the latest older record that did: KK for the upper-stage Leistungskurs
    # view, PS or PE for the three cross-stage Leistungskurs views.
    pins = {}
    for record in (PE_PLACEMENTS, PS_PLACEMENTS, KK_PLACEMENTS):
        pins.update({row["path"]: row["currentSha256"] for row in json.loads(record.read_text())["views"]})
    k6 = {row["path"] for row in json.loads(K6_PLACEMENTS.read_text())["views"]}
    # The 22 views #428 changed last pass on with the bytes #428 replayed.
    return replay_hessen_relocation(DIODE_TASK_PLACEMENTS, K6_PLACEMENTS, k428_prior_view_bytes(), DIODE_TASK_VIEWS,
                                    {path: pins[path] for path in sorted(DIODE_TASK_VIEWS - k6)})


@functools.cache
def k6_prior_view_bytes():
    # A view KK did not change is pinned by the latest older record that did: PS or PE for the Hessian views, H2 or
    # H1, and else the Hessian pilot P1, which bound the bytes of all 90 views.
    expected = {str(path.relative_to(authoring.ROOT)) for path in authoring.DIRECTORY.glob("*.view.json")} - K6_UNCHANGED
    assert len(expected) == 63
    pins = {row["path"]: row["currentSourceSha256"] for row in json.loads(HE_P1_PLACEMENTS.read_text())["views"]}
    for record in (H1_PLACEMENTS, H2_PLACEMENTS, Q1_PLACEMENTS, Q2_PLACEMENTS, Q3_PLACEMENTS, Q4_PLACEMENTS, PE_PLACEMENTS,
                   PS_PLACEMENTS):
        pins.update({row["path"]: row["currentSha256"] for row in json.loads(record.read_text())["views"]})
    # Case 6 replays its views from the bytes the diode package left; the four diode views it did not change pass on.
    return replay_hessen_relocation(K6_PLACEMENTS, KK_PLACEMENTS, diode_task_prior_view_bytes(), expected,
                                    {path: pins[path] for path in expected - KK_VIEWS})


@functools.cache
def kk_prior_view_bytes():
    # A view PS did not change is pinned by the latest older record that did: PE for the Hessian views, H2 or H1,
    # and else the Hessian pilot P1, which bound the bytes of all 90 views.
    pins = {row["path"]: row["currentSourceSha256"] for row in json.loads(HE_P1_PLACEMENTS.read_text())["views"]}
    for record in (H1_PLACEMENTS, H2_PLACEMENTS, Q1_PLACEMENTS, Q2_PLACEMENTS, Q3_PLACEMENTS, Q4_PLACEMENTS, PE_PLACEMENTS):
        pins.update({row["path"]: row["currentSha256"] for row in json.loads(record.read_text())["views"]})
    return replay_hessen_relocation(KK_PLACEMENTS, PS_PLACEMENTS, k6_prior_view_bytes(), KK_VIEWS,
                                    {path: pins[path] for path in KK_VIEWS - PS_VIEWS})


@functools.cache
def ps_prior_view_bytes():
    # The lower-stage G9 view was last changed before the Hessian pilot P1 bound its bytes.
    pilot = {row["path"]: row["currentSourceSha256"] for row in json.loads(HE_P1_PLACEMENTS.read_text())["views"]}
    return replay_hessen_relocation(PS_PLACEMENTS, PE_PLACEMENTS, kk_prior_view_bytes(), PS_VIEWS, {HE_SEKI_G9: pilot[HE_SEKI_G9]})


@functools.cache
def pe_prior_view_bytes():
    return replay_hessen_relocation(PE_PLACEMENTS, Q4_PLACEMENTS, ps_prior_view_bytes())


@functools.cache
def q4_prior_view_bytes():
    return replay_hessen_relocation(Q4_PLACEMENTS, Q3_PLACEMENTS, pe_prior_view_bytes())


@functools.cache
def q3_prior_view_bytes():
    return replay_hessen_relocation(Q3_PLACEMENTS, Q2_PLACEMENTS, q4_prior_view_bytes())


@functools.cache
def q2_prior_view_bytes():
    return replay_hessen_relocation(Q2_PLACEMENTS, Q1_PLACEMENTS, q3_prior_view_bytes())


@functools.cache
def q1_prior_view_bytes():
    return replay_hessen_relocation(Q1_PLACEMENTS, H2_PLACEMENTS, q2_prior_view_bytes())


@functools.cache
def h2_prior_view_bytes():
    """Replay exact H2 line deltas to preserve historic H1/P1 source byte pins."""
    receipt = json.loads(H2_PLACEMENTS.read_text())
    assert receipt["predecessorPath"] == str(H1_PLACEMENTS.relative_to(authoring.ROOT))
    assert receipt["predecessorSha256"] == hashlib.sha256(H1_PLACEMENTS.read_bytes()).hexdigest()
    prior = {row["path"]: row["currentSourceSha256"]
             for row in json.loads(HE_P1_PLACEMENTS.read_text())["views"]}
    prior.update({row["path"]: row["currentSha256"] for row in json.loads(H1_PLACEMENTS.read_text())["views"]})
    unchanged = {"de-bw-gk.view.json", "de-bw-seki.view.json", "de-bw-sekii-gk.view.json", "de-de-gym-seki-physics.view.json",
                 "de-he-seki-g8.view.json", "de-he-seki-g9.view.json"}
    expected = {str(path.relative_to(authoring.ROOT)) for path in authoring.DIRECTORY.glob("*.view.json") if path.name not in unchanged}
    assert len(receipt["views"]) == len(expected) == 84
    assert {row["path"] for row in receipt["views"]} == expected
    # The views H2 did not change keep the bytes the later records restored (the lower-stage G9 view from PS).
    reconstructed = {path: raw for path, raw in q1_prior_view_bytes().items() if path not in expected}
    marked = unmarked = 0
    def encode(ref):
        return json.dumps(ref, ensure_ascii=False, sort_keys=True, separators=(",", ":"))
    for row in receipt["views"]:
        path = row["path"]
        raw = q1_prior_view_bytes().get(path, preceding_circuit_bytes(path))
        assert hashlib.sha256(raw).hexdigest() == row["currentSha256"], path
        assert row["previousSha256"] == prior[path], path
        lines = raw.decode().splitlines(keepends=True)
        for hunk in reversed(row["reverseLineHunks"]):
            start, length = hunk["newStart"], len(hunk["newLines"])
            assert lines[start:start+length] == hunk["newLines"], path
            lines[start:start+length] = hunk["oldLines"]
        old_raw = "".join(lines).encode()
        assert hashlib.sha256(old_raw).hexdigest() == row["previousSha256"], path
        before, after = map(json.loads, (old_raw, raw))
        assert before["viewId"] == after["viewId"] == row["viewId"]
        assert before["scope"] == after["scope"], path
        assert row["removedExactReferences"] == []
        for item in row["addedExactReferences"]:
            reference = item["reference"]
            expected_ref = {"kind": "goalEntry", "goalId": "7dea79d2-67f2-4d92-b6cc-ad1b953dca3d", "projectionRole": "prerequisiteOnly"}
            if reference.get("acquisitionPlacement") is True:
                expected_ref["acquisitionPlacement"] = True
                marked += 1
            else:
                unmarked += 1
            assert reference == expected_ref, path
        a, b = map(ordered_reference_places, (before, after))
        old_refs, new_refs = map(lambda refs: collections.Counter(map(encode, refs)), (a, b))
        assert new_refs - old_refs == collections.Counter(map(encode, row["addedExactReferences"])), path
        assert not old_refs - new_refs, path
        regular = lambda refs: [ref for ref in refs if ref["reference"].get("projectionRole") != "prerequisiteOnly"]
        assert regular(a) == regular(b), path
        assert authoring.graph.role_atoms(before) == authoring.graph.role_atoms(after), path
        reconstructed[path] = old_raw
    assert (marked, unmarked) == (70, 90)
    return reconstructed


REVIEWED_LOWER_ASSESSMENTS = {
    "BW": {"b50e9903-58b3-520d-96bf-d5bc1fe51ebf"},
    "MV": {"3b7b2b62-e39c-5936-b0d8-5406206e57b6", "e6a89922-75ce-53dd-9e7b-3a683398431c"},
    "HH": {"d8fc6295-d0db-59e5-bd90-080bbc508c3a", "797f5e93-b5fd-5ee3-9fb2-fcc9e1d12a00", "884bd99b-2373-5174-af7c-c6813b91bd93"},
    "SL": {"ef2bb474-89e1-5deb-81c4-c6b05d174bbd", "44ada28b-8635-5481-8d09-2d91686d352b", "11c964ff-be82-5d02-8cd7-ccb41cda8f4f", "e0932fef-9e1c-5c95-b00c-7589e76d0e83", "3b7b2b62-e39c-5936-b0d8-5406206e57b6", "bff1d8b0-fe2e-52e6-a467-dd0b6a1a4a04", "f602680f-ea75-5bed-ae87-72f6be34a99b"},
    "SN": {"11c964ff-be82-5d02-8cd7-ccb41cda8f4f", "e0932fef-9e1c-5c95-b00c-7589e76d0e83", "f41e4e30-794e-5ce4-ba5e-cc72712cd691", "7cfaf48e-e420-5c09-8ec2-932f0dba4d08", "57a03b38-5ec5-5e4f-b71a-4024bab1584c", "bff1d8b0-fe2e-52e6-a467-dd0b6a1a4a04", "f602680f-ea75-5bed-ae87-72f6be34a99b", "a8dc0290-9f80-5763-8943-e16b8d2aa860"},
    "ST": {"a8dc0290-9f80-5763-8943-e16b8d2aa860", "ef2bb474-89e1-5deb-81c4-c6b05d174bbd", "44ada28b-8635-5481-8d09-2d91686d352b", "7cfaf48e-e420-5c09-8ec2-932f0dba4d08"},
    "TH": {"d8fc6295-d0db-59e5-bd90-080bbc508c3a", "14cc61c4-4909-5671-b1ee-930a02cb9f51", "7cfaf48e-e420-5c09-8ec2-932f0dba4d08"},
}
NEW_TASK_OFFERS = {
    "d8fc6295-d0db-59e5-bd90-080bbc508c3a": {"DE-HH", "DE-TH"},
    "b50e9903-58b3-520d-96bf-d5bc1fe51ebf": {"DE-BW"},
    "3b7b2b62-e39c-5936-b0d8-5406206e57b6": {"DE-MV", "DE-SL"},
    "e6a89922-75ce-53dd-9e7b-3a683398431c": {"DE-MV"},
    # Since the E.1 cut (23 Nov 2026) the two-series free-fall task also closes Hessian E.1 child unit 2.
    "f41e4e30-794e-5ce4-ba5e-cc72712cd691": {"DE-HE", "DE-SN"},
    "7cfaf48e-e420-5c09-8ec2-932f0dba4d08": {"DE-SN", "DE-ST", "DE-TH"},
    "57a03b38-5ec5-5e4f-b71a-4024bab1584c": {"DE-SN"},
    "797f5e93-b5fd-5ee3-9fb2-fcc9e1d12a00": {"DE-HH"},
    "884bd99b-2373-5174-af7c-c6813b91bd93": {"DE-HH"},
    "bff1d8b0-fe2e-52e6-a467-dd0b6a1a4a04": {"DE-SL", "DE-SN"},
    "f602680f-ea75-5bed-ae87-72f6be34a99b": {"DE-SL", "DE-SN"},
}
LK_ONLY_NEW_TASKS = {"797f5e93-b5fd-5ee3-9fb2-fcc9e1d12a00", "884bd99b-2373-5174-af7c-c6813b91bd93"}
# The reviewed 22 November guided-entry pilot adds exactly these two own
# openings. Keep the historical source-seed authority unchanged beneath them.
HESSEN_GUIDED_OPENINGS = {
    "a4d4efe1-7d30-526b-ac9c-806113da4363",
    "b4e95dce-8537-5e38-8aa6-0d9cfaa2b19e",
}
HESSEN_GUIDED_OPENING_VIEWS = {
    "de-he-gym-physics-gk", "de-he-gym-physics-lk",
    "de-he-gym-physics-gk-g8", "de-he-gym-physics-gk-g9",
    "de-he-gym-physics-lk-g8", "de-he-gym-physics-lk-g9",
    "de-he-gym-sekii-physics-gk", "de-he-gym-sekii-physics-lk",
}
# The 23 November pilot adds an own measurement competency and its separate
# individual assessment. They are an exact delta over the retained source
# authority, not a new claim about official source-seed membership.
HESSEN_MEASUREMENT_GOALS = {
    "e0004439-ed34-5caf-858a-6107918224eb",
    "c6e2942d-1ff4-5e86-a52a-4ca4c8568291",
}
HESSEN_MEASUREMENT_VIEWS = {
    "de-he-gym-physics-gk", "de-he-gym-physics-lk",
    "de-he-gym-physics-gk-g8", "de-he-gym-physics-gk-g9",
    "de-he-gym-physics-lk-g8", "de-he-gym-physics-lk-g9",
    "de-he-gym-sekii-physics-gk", "de-he-gym-sekii-physics-lk",
}

NEW_EYE_ASSESSMENT_ID = "3b7b2b62-e39c-5936-b0d8-5406206e57b6"
REVIEWED_NEW_LOWER_EXCLUSIONS = {
    "MV": {"1e459a1b-4159-5049-84eb-9928129c1610", "09029573-864f-40ca-bf8a-cee7bf6dcb73", "156edddc-ce8d-580d-8d17-d9376d59e60e", "bf8517a9-142b-5789-826a-767f3b277998", "e4b38061-1f28-43ad-8371-a3e7c0e81856", "e918b31f-6f39-5dee-ade6-3617080fb24f", "ec7a0a68-730b-5c94-ac72-a937508f8303"},
    "SL": {"09029573-864f-40ca-bf8a-cee7bf6dcb73", "156edddc-ce8d-580d-8d17-d9376d59e60e", "2b700858-bc2e-5ddf-a791-b14d44160480", "bf8517a9-142b-5789-826a-767f3b277998", "e4b38061-1f28-43ad-8371-a3e7c0e81856", "e6a50c74-c922-508c-aa27-07bac2566955", "e918b31f-6f39-5dee-ade6-3617080fb24f", "eb30189c-27c6-510b-b235-6543afa18b90", "ec7a0a68-730b-5c94-ac72-a937508f8303"},
    "SN": {"156edddc-ce8d-580d-8d17-d9376d59e60e", "84ddb244-e560-592f-9d43-e84c801fe5b4", "8ac61062-f63e-5935-96ae-84014906c368", "bf8517a9-142b-5789-826a-767f3b277998", "bfea7a23-1ce1-4a42-badd-1fc9bf30124a", "e6a50c74-c922-508c-aa27-07bac2566955", "e918b31f-6f39-5dee-ade6-3617080fb24f", "eb30189c-27c6-510b-b235-6543afa18b90", "ec7a0a68-730b-5c94-ac72-a937508f8303"},
    "ST": {"bf8517a9-142b-5789-826a-767f3b277998"},
    "TH": {"262f807a-30d0-503e-986f-856cbd048e8e", "37013646-f13a-5faf-954c-940f2fd7502f"},
}


def ancestors(unit, pairs):
    found, pending = set(), [a for u, a in pairs if u == unit]
    while pending:
        previous = pending.pop()
        if previous not in found:
            found.add(previous)
            pending.extend(a for u, a in pairs if u == previous)
    return found


# E.1 cut accepted by the Product Owner on 23 Nov 2026: each new goal is a target
# only where a goal it was split from is a target; support roles are derived.
E1_CUT_ORIGINS = {
    "1e459a1b-4159-5049-84eb-9928129c1610": {"ce431132-dfc4-42c2-aff6-bd72035190f8", "e4b38061-1f28-43ad-8371-a3e7c0e81856"},
    "262f807a-30d0-503e-986f-856cbd048e8e": {"d6dc0e02-831d-4894-a61a-852bcc74f147", "e4b38061-1f28-43ad-8371-a3e7c0e81856"},
    "d9a6ea85-f7e8-5cbd-afe9-62596e22040d": {"d6dc0e02-831d-4894-a61a-852bcc74f147", "09029573-864f-40ca-bf8a-cee7bf6dcb73"},
    "0fee53f2-1c02-5b12-9b6c-aa9fa462d921": {"89a8cf15-7ba4-46c1-b1dc-fd161b20d9c2", "68c90ba6-c438-463c-9a53-cf61062d416a"},
    # The velocity-vector assessment stands beside the throw/brake assessment of the lower stage.
    "4ea1b93f-2dba-59ac-87ab-29af6c55cc37": {"0fee53f2-1c02-5b12-9b6c-aa9fa462d921", "dfd2628f-b44e-51b3-86e8-99158861be8c"},
}


def e1_cut_delta(roles):
    added = roles["target"] & set(E1_CUT_ORIGINS)
    for goal in added:
        if not E1_CUT_ORIGINS[goal] & roles["target"]:
            raise AssertionError("A new E.1 goal became a target without the goal it was split from")
    return added


def measurement_delta(view, roles):
    expected = HESSEN_MEASUREMENT_GOALS if view["viewId"] in HESSEN_MEASUREMENT_VIEWS else set()
    if roles["target"] & HESSEN_MEASUREMENT_GOALS != expected:
        raise AssertionError("Changed reviewed measurement target delta")
    if roles["prerequisiteOnly"] & HESSEN_MEASUREMENT_GOALS:
        raise AssertionError("Measurement delta entered a support role")
    return expected


RETIRED_MULTIPHASE_ID = "2b9e565f-d9b4-5e23-b5b7-b7977cecff06"
RETIRED_MULTIPHASE_OFFER_VIEWS = frozenset(json.loads((
    authoring.ROOT / "curricula/DE/Gymnasium/quality/assessment-review/physik/e1-multiphase-disposition-20261124/old-offer-views.actual.json"
).read_text())["previousTargetViewIds"])
HISTORICAL_TWO_MOTIONS_ID = "6ea3fb3c-abdc-568f-ab13-97c36dc274e4"
CURRENT_TWO_MOTIONS_ID = "bcc56921-7107-5f5f-b721-3d5e0d7e1cd9"
_two_motions_scope_bytes = (
    authoring.ROOT / "curricula/DE/Gymnasium/quality/assessment-review/physik/"
    "e1-current-assessments-20261124-v1/zb-identity-successor-20261124/native-current-identity.actual.json"
).read_bytes()
if hashlib.sha256(_two_motions_scope_bytes).hexdigest() != "f5bdfc1e4923c79e32113e064ff13e08d2cb2782565c42a007e2b8abdf0f9106":
    raise AssertionError("Changed independently verified two-motions identity scope")
_two_motions_scope = json.loads(_two_motions_scope_bytes)
TWO_MOTIONS_SUCCESSOR_VIEWS = frozenset(
    row["viewId"] for row in _two_motions_scope["viewBindings"] if row["successorVisible"]
)
if len(TWO_MOTIONS_SUCCESSOR_VIEWS) != 64:
    raise AssertionError("Changed reviewed two-motions identity view set")
# The mixed E.1 exam "Bewegungsanalyse und freier Fall" is retired for all Länder (25 Nov 2026).
# Its record lists the views in which it was an atomic target before.
RETIRED_MIXED_MOTION_ID = "a9562b05-c54d-5635-9244-3f7dd24a8642"
_mixed_motion_retirement = json.loads((
    authoring.ROOT / "curricula/DE/Gymnasium/quality/assessment-review/physik/"
    "e1-mixed-exam-retirement-20261125-v1/retirement.actual.json"
).read_text())
if _mixed_motion_retirement["goalId"] != RETIRED_MIXED_MOTION_ID:
    raise AssertionError("The retirement record names another goal")
RETIRED_MIXED_MOTION_OFFER_VIEWS = frozenset(_mixed_motion_retirement["views"]["previousTargetViewIds"])
if len(RETIRED_MIXED_MOTION_OFFER_VIEWS) != 64:
    raise AssertionError("Changed reviewed view set of the retired mixed E.1 assessment")



MOMENTUM_IDS = {"53afbda1-5776-502b-8867-471975d7b766", "ecbaa101-cb10-5da3-9368-ae40ff587d74", "059c1adc-e4d2-5222-a923-15abc417d59f"}
ENERGY_DERIVATION_IDS = {"2d3f849e-20b1-5b3e-90d0-63d98c6b2b1b", "e0085acf-af64-5c73-8abf-85a5bbfbdaa6"}


def energy_derivation_delta(view, roles):
    scope = view["scope"]
    admitted = scope["stage"] in ("CrossStage", "SekII") and (
        scope.get("jurisdiction") in ("DE-HE", "DE-SL") or
        scope.get("jurisdiction") == "DE-SN" and scope.get("courseProfile") == "LK")
    expected = ENERGY_DERIVATION_IDS if admitted else set()
    if (roles["target"] | roles["prerequisiteOnly"]) & ENERGY_DERIVATION_IDS != expected:
        raise AssertionError("Energy derivation or K3 left its 14 reviewed views: " + view["viewId"])
    if roles["target"] & ENERGY_DERIVATION_IDS != expected:
        raise AssertionError("Energy derivation or K3 has the wrong role: " + view["viewId"])
    return expected

def own_task_delta(view, roles):
    """KK3 (a): the own Leistungskurs task on interference patterns is a target exactly in the Leistungskurs views in
    which the goal it examines, c71315c1, is a target; nowhere else and in no support role."""
    expected = set(KK3A_ADMITTED_TASKS) if (view["scope"].get("courseProfile") == "LK"
                                             and "c71315c1-f329-4289-a145-d99819da7bad" in roles["target"]) else set()
    if (roles["target"] | roles["prerequisiteOnly"]) & KK3A_ADMITTED_TASKS != expected or roles["target"] & KK3A_ADMITTED_TASKS != expected:
        raise AssertionError("The KK3 (a) task left its reviewed views or role: " + view["viewId"])
    return expected

@functools.cache
def bell_course_admissions():
    rows = json.loads((BELL_REVIEW / "kursangebot-und-bestand.actual.json").read_bytes())["views"]
    return {row["viewId"]: row for row in rows}


def quantum_pairs_delta(view, roles):
    # The authoring graph expands raw subtrees. In the two upper-only Hessian views
    # the runtime jurisdiction filter removes the regional task before planning.
    scope = view["scope"]
    runtime = bell_course_admissions()[view["viewId"]]
    expected = {BELL_TASK} if runtime["jointAssessment"] else set()
    regional = scope.get("jurisdiction") == "DE-MV" and scope.get("courseProfile") == "LK"
    assert runtime["mvGoalTaskAndDeck"] == regional
    if regional:
        expected.update((MV_GOAL, MV_TASK, MV_DECK))
    if scope.get("jurisdiction") == "DE-HE" and scope["stage"] == "SekII":
        expected.add(MV_TASK)
    ids = {BELL_TASK, MV_GOAL, MV_TASK, MV_DECK}
    if roles["target"] & ids != expected or roles["prerequisiteOnly"] & ids:
        raise AssertionError("Unexpected quantum-pair target or support role: " + view["viewId"])
    return expected


def momentum_delta(view, roles):
    """Independent expected full-competence routes, not the authoring policy."""
    state, stage = view["scope"].get("jurisdiction", "DE"), view["scope"]["stage"]
    profile = view["scope"].get("courseProfile")
    imp, mean, instant = "53afbda1-5776-502b-8867-471975d7b766", "ecbaa101-cb10-5da3-9368-ae40ff587d74", "059c1adc-e4d2-5222-a923-15abc417d59f"
    lower = {"DE-BW", "DE-BY", "DE-HH", "DE-TH"}
    upper = {"DE-HB", "DE-HE", "DE-MV", "DE-NW", "DE-RP", "DE-SH", "DE-SL"}
    expected = set()
    if (state in lower and stage in ("CrossStage", "SekI")) or (state in upper and stage in ("CrossStage", "SekII")):
        expected.add(imp)
    if state == "DE-BW" and stage in ("CrossStage", "SekI"):
        expected.add(mean)
    if state in ("DE-SN", "DE-ST") and profile == "LK" and stage in ("CrossStage", "SekII"):
        expected.add(imp)
        if state == "DE-SN":
            expected.update((mean, instant))
    if roles["target"] & MOMENTUM_IDS != expected:
        raise AssertionError("Changed reviewed momentum target delta: " + view["viewId"])
    return expected

def arrow_delta(view, roles):
    expected = (view['scope']['stage'] in ('CrossStage', 'SekI') and
                view['scope'].get('jurisdiction', 'DE') not in ('DE-HE', 'DE-BW'))
    identifiers = {'b77a7e93-22f9-5722-a4cc-f18a149ab030', '2569d84a-5bf1-542b-bc43-6ade1df971c4'}
    if roles['target'] & identifiers != (identifiers if expected else set()):
        raise AssertionError('Arrow/K4 escaped its reviewed target scope: ' + view['viewId'])
    return identifiers if expected else set()


def force_balance_delta(view, roles):
    """The W1 target additions must match the accepted whole-view roles exactly."""
    path = (authoring.ROOT / "curricula/DE/Gymnasium/quality/learning-units/"
            "physics-e2-forces-20261126-w1/source-roles/active-bg-v5/source-decisions.actual.json")
    decision = json.loads(path.read_text())
    if set(decision["goalIds"]) != {"B", "G"} or set(decision["assessmentGoalIds"]) != {"B", "G"}:
        raise AssertionError("W1 activated a held voluntary goal or assessment")
    row = next(item for item in decision["views"] if item["viewId"] == view["viewId"])
    identifiers = set(decision["goalIds"].values()) | set(decision["assessmentGoalIds"].values())
    expected = set()
    for placement in row["placements"]:
        if placement["projectionRole"] == "target":
            expected.add(placement["goalId"])
            if placement["assessmentOffered"]:
                expected.add(placement["assessmentGoalId"])
    if roles["target"] & identifiers != expected:
        raise AssertionError("W1 target/check escaped its accepted source scope: " + view["viewId"])
    return expected


def hesse_unit_delta(view, roles):
    """Pilot E.1 to E.3 (integration of 1 December 2026): openings and closing tasks of the Hessian units.

    They are reviewed additions of the eight Hessian E-phase views only (N14 where its
    Leistungskurs goal is a target), a closing task only once released. Only the reviewed
    local cart introduction is shared with the specified non-Hessian views.
    """
    goals = authoring.graph.placed_unit_goals()
    if (set(authoring.graph.HESSEN_UNIT_GOALS) - goals) & (roles["target"] | roles["prerequisiteOnly"]):
        raise AssertionError("An unreleased Hessian closing task is offered: " + view["viewId"])
    stage = view["scope"]["stage"]
    if view["scope"].get("jurisdiction") != "DE-HE" or stage not in ("CrossStage", "SekII"):
        shared = {CART_OPENING} if view["viewId"] in CART_INTRODUCTION_VIEWS else set()
        if goals & roles["target"] != shared or goals & roles["prerequisiteOnly"]:
            raise AssertionError("A Hessian unit opening or closing task left Hesse: " + view["viewId"])
        return set()
    expected = {goal for goal in goals
                if authoring.graph.HESSEN_UNIT_GOAL_CONDITIONS.get(goal, goal) in roles["target"] | goals}
    if roles["target"] & goals != expected or goals & roles["prerequisiteOnly"]:
        raise AssertionError("Changed Hessian unit openings or closing tasks: " + view["viewId"])
    return expected


def h1_promoted_goals(view):
    """Only the source-backed Q1.1 role correction in upper-only HE views."""
    if view["scope"].get("jurisdiction") == "DE-HE" and view["scope"]["stage"] == "SekII":
        return {authoring.graph.H1_CHARGE_PAIR[0]}
    return set()


# The Physics views import the maths catalog as possible preparation. Only the
# historical comparison replays its former Q4 assessment. Neither successor is
# a Physics target or an alias for an earlier learner result.
FORMER_COMPLEX_EXAM = "a8525adc-fad3-53f5-953f-213bd37b09e8"
COMPLEX_EXAMS = {"95445a98-d6c5-53e5-b4d9-b11e8a0ea962", "29a3514b-f2fa-577f-8888-f0bd6f408194"}


def retained_authority_seeds(view, roles, baseline):
    """Remove only explicit reviewed additions, then enforce the old authority."""
    allowed_new_task = set()
    stage = view["scope"]["stage"]
    state = view["scope"].get("jurisdiction", "DE")
    if stage == "CrossStage":
        allowed_new_task = (set(NEW_TASK_OFFERS) - {NEW_EYE_ASSESSMENT_ID, "b50e9903-58b3-520d-96bf-d5bc1fe51ebf", "d8fc6295-d0db-59e5-bd90-080bbc508c3a"} if state == "DE" else
            {task for task, states in NEW_TASK_OFFERS.items() if state in states})
        if view["scope"]["courseProfile"] == "GK":
            allowed_new_task -= LK_ONLY_NEW_TASKS
        if state in ("DE-SL", "DE-ST"):
            allowed_new_task |= {"ef2bb474-89e1-5deb-81c4-c6b05d174bbd", "44ada28b-8635-5481-8d09-2d91686d352b"}
    if state == "DE-HE" and stage in ("CrossStage", "SekII"):
        allowed_new_task.update(authoring.graph.HESSEN_E1_ASSESSMENTS)
        allowed_new_task.add(authoring.graph.HESSEN_E1_FREE_FALL_ASSESSMENT)
    allowed_new_task.update(e1_cut_delta(roles))
    if view["viewId"] in HESSEN_GUIDED_OPENING_VIEWS:
        allowed_new_task.update(HESSEN_GUIDED_OPENINGS)
    allowed_new_task.update(measurement_delta(view, roles))
    allowed_new_task.update(momentum_delta(view, roles))
    allowed_new_task.update(energy_derivation_delta(view, roles))
    allowed_new_task.update(own_task_delta(view, roles))
    allowed_new_task.update(motion_delta(view, roles))
    allowed_new_task.update(motion_placement_delta(view))
    allowed_new_task.update(acceleration_delta(view, roles))
    if {EARLY_MEASUREMENT, *MOTION_TASKS} <= roles["target"]:
        allowed_new_task.add(MOTION_CLOSING)
    allowed_new_task.update(quantum_pairs_delta(view, roles))
    allowed_new_task.update(arrow_delta(view, roles))
    allowed_new_task.update(force_balance_delta(view, roles))
    allowed_new_task.update(hesse_unit_delta(view, roles))
    allowed_new_task.update(h1_promoted_goals(view))
    if not allowed_new_task <= roles["target"]:
        raise AssertionError("A reviewed addition is missing")
    retained = roles["target"] - allowed_new_task
    variants = authoring.graph.HESSEN_E1_CHILD_ASSESSMENT_VARIANTS
    if state == "DE-HE" and stage in ("CrossStage", "SekII"):
        if not set(variants.values()) <= retained:
            raise AssertionError("A reviewed child assessment is missing")
        if not set(variants).isdisjoint(retained):
            raise AssertionError("Historical and current child variants overlap")
        retained = (retained - set(variants.values())) | set(variants)
    else:
        if not set(variants.values()).isdisjoint(roles["target"] | roles["prerequisiteOnly"]):
            raise AssertionError("A child assessment variant left its reviewed scope")
    if RETIRED_MULTIPHASE_ID in roles["target"] | roles["prerequisiteOnly"]:
        raise AssertionError("A historical multiphase assessment is offered again")
    if view["viewId"] in RETIRED_MULTIPHASE_OFFER_VIEWS:
        retained = retained | {RETIRED_MULTIPHASE_ID}
    # Same comparison for the mixed E.1 exam: it left exactly the views that offered it, and the
    # frozen authority is compared with its seed restored. No other seed may change with it.
    if RETIRED_MIXED_MOTION_ID in roles["target"] | roles["prerequisiteOnly"]:
        raise AssertionError("The retired mixed E.1 assessment is offered again")
    if view["viewId"] in RETIRED_MIXED_MOTION_OFFER_VIEWS:
        retained = retained | {RETIRED_MIXED_MOTION_ID}
    # Comparison with the frozen source authority only: the independently
    # verified successor replaces one identity in exactly these 64 view slots.
    # Runtime identities and learner results remain distinct; no alias is made.
    if HISTORICAL_TWO_MOTIONS_ID in roles["target"] | roles["prerequisiteOnly"]:
        raise AssertionError("A historical two-motions assessment is offered again")
    if CURRENT_TWO_MOTIONS_ID in roles["prerequisiteOnly"]:
        raise AssertionError("The reviewed two-motions successor entered a support role")
    expected_successor = view["viewId"] in TWO_MOTIONS_SUCCESSOR_VIEWS
    if (CURRENT_TWO_MOTIONS_ID in roles["target"]) != expected_successor:
        raise AssertionError("Changed reviewed two-motions successor view set")
    if expected_successor:
        if CURRENT_TWO_MOTIONS_ID not in retained:
            raise AssertionError("The two-motions identity delta was counted as a new source addition")
        retained = (retained - {CURRENT_TWO_MOTIONS_ID}) | {HISTORICAL_TWO_MOTIONS_ID}
    digest = hashlib.sha256(("\n".join(sorted(retained)) + "\n").encode()).hexdigest()
    if digest != baseline["selectedAtomicSha256"]:
        raise AssertionError("Retained source-seed fingerprint changed")
    if len(retained) != baseline["selectedAtomicCount"]:
        raise AssertionError("Retained source-seed count changed")
    verify_retained_support(view, roles, baseline, source_plan=True)
    return retained


def verify_retained_support(view, roles, baseline, *, source_plan=False):
    original = set(baseline["prerequisiteOnlyAtomicGoalIds"])
    support = roles["prerequisiteOnly"]
    if FORMER_COMPLEX_EXAM not in original or original & COMPLEX_EXAMS:
        raise AssertionError("Unexpected historical Q4 support")
    if FORMER_COMPLEX_EXAM in support or not COMPLEX_EXAMS <= support:
        raise AssertionError("Changed split Q4 support")
    # The source plan still reads the former Q3 pair. Replay the live editions
    # only after checking that both tasks are exclusively preparations.
    former, current = set(Q3_ASSESSMENT_EDITIONS), set(Q3_ASSESSMENT_EDITIONS.values())
    if not former <= original or original & current:
        raise AssertionError("Unexpected historical Q3 support")
    expected = former if source_plan else current
    if support & (former | current) != expected or roles["target"] & (former | current):
        raise AssertionError("Changed Q3 support")
    replayed = (support - COMPLEX_EXAMS - expected) | {FORMER_COMPLEX_EXAM} | former
    if not original <= replayed | h1_promoted_goals(view):
        raise AssertionError("Historical support role lost")


class PhysicsStageAuthoring(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.views = {path.name: json.loads(path.read_text()) for path in authoring.DIRECTORY.glob("*.view.json")}
        # Assertions about an earlier national section, a reviewed set of
        # Land offers or a historical negative control use the section tree
        # that was in force then. Land offerings are always read live.
        cls.before_national_course = {
            name: view if view["scope"].get("jurisdiction") else physics_view_before_physics_course(view)
            for name, view in cls.views.items()
        }
        cls.plans = {name: json.loads(preceding_circuit_bytes(
            "curricula/DE/Gymnasium/composition-views/physik/" + name)) for name in cls.views}
        cls.cart_views = {name: json.loads(acceleration_prior_bytes(
            "curricula/DE/Gymnasium/composition-views/physik/" + name)) for name in cls.views}
        cls.authorities = json.loads((authoring.ROOT / "scripts/generate_laender_physics_stage_views.memberships.json").read_text())["authorities"]

    def test_national_course_has_exactly_one_place_per_goal_and_only_needed_preparations(self):
        course = json.loads((authoring.ROOT / "scripts/config/canonical-course-physik.json").read_text())
        self.assertEqual(course["subject"], "physik")
        by_profile = {"seki": "I", "gk": "IEG", "lk": "IEGLX", "sekii-gk": "EG", "sekii-lk": "EGLX"}
        seen = set()
        for filename, view in self.views.items():
            scope = view["scope"]
            if scope.get("jurisdiction"):
                continue
            profile = {"CrossStage": "", "SekII": "sekii-", "SekI": "seki"}[scope["stage"]] + scope.get("courseProfile", "").lower()
            with self.subTest(profile=profile):
                self.assertNotIn(profile, seen)
                seen.add(profile)
                stages = [stage for stage in ("SekI", "SekII") if scope["stage"] in ("CrossStage", stage)]
                expected = {course["openingIds"][stage] for stage in stages} | set(course["decks"][profile])
                origins = {deck: card_origins(authoring.graph.GOALS[deck]) for deck in course["decks"][profile]}
                sections = view_sections(view)
                for block in course["blocks"]:
                    ids = set(block["goalIds"]) - set(block.get("plannedGoalIds", ()))
                    if block["level"] not in by_profile[profile] or not ids:
                        self.assertNotIn(block["id"], sections)
                        continue
                    ids.update(block.get("practiceIds", []))
                    if "taskId" in block:
                        ids.add(block["taskId"])
                    # Only a complete set of regular origins makes a deck local to this block.
                    ids |= {deck for deck, goals in origins.items() if goals and goals <= ids}
                    expected.update(ids)
                    node = sections[block["id"]]
                    self.assertCountEqual([row["goalId"] for row in node["children"]
                                           if row.get("projectionRole") != "prerequisiteOnly"], ids, block["id"])
                    term = block["term"]
                    self.assertNotEqual(term, "Q4")
                    key = "extensions" if term == "frei" else "j" + term if term.isdigit() else term.lower()
                    self.assertIn(node, list(authoring.graph.walk(sections["physics-" + key]["children"])))
                for stage in stages:
                    group = "seki" if stage == "SekI" else scope["courseProfile"].lower()
                    for folder in course["folders"][group]:
                        for key in ("openingId", "closingTaskId"):
                            if key in folder:
                                expected.add(folder[key])
                for practice in course["practice"]:
                    if profile in practice["profiles"]:
                        expected.update(practice["taskIds"])
                refs = [row for row in authoring.graph.walk(view["rootNodes"]) if "goalId" in row]
                regular = [row["goalId"] for row in refs if row.get("projectionRole") != "prerequisiteOnly"]
                self.assertCountEqual(regular, expected)
                needed = {p for goal in expected for p in authoring.graph.prerequisites(goal)} - expected
                self.assertCountEqual([row["goalId"] for row in refs if row.get("acquisitionPlacement")], needed)
                self.assertEqual(authoring.graph.role_atoms(view)["target"], expected)
                self.assertEqual(MOTION_CLOSING in expected, {EARLY_MEASUREMENT, *MOTION_TASKS} <= expected)
                if MOTION_CLOSING in expected:
                    cart = sections["physics-motion-cart"]["children"]
                    self.assertEqual([n.get("id", n.get("goalId"))[:8] for n in cart
                                      if n.get("projectionRole") != "prerequisiteOnly"],
                                     ["d848a3f7", "71774e62", "8eafd1ce", "f8e48cda", MOTION_CLOSING[:8]])
                    for goal in {EARLY_MEASUREMENT, *MOTION_TASKS}:
                        self.assertLess(regular.index(goal), regular.index(MOTION_CLOSING))
                # A changed target, even on a view with an authentic archived
                # predecessor, must not pass the live inverse.
                broken = copy.deepcopy(view)
                first = next(n for n in authoring.graph.walk(broken["rootNodes"]) if n.get("goalId") in expected)
                first["projectionRole"] = "prerequisiteOnly"
                with self.assertRaises(ValueError):
                    CIRCUITS.source(broken)
        self.assertEqual(seen, by_profile.keys())

    def test_math_course_cannot_restore_an_unneeded_or_remove_a_needed_preparation(self):
        # A reference that no goal of the lower course needs is no learning place.
        # Natural powers still have a consumer in the full course.
        def unneeded(view):
            entries = [node for node in authoring.graph.walk(view["rootNodes"])
                       if node.get("projectionRole") == "prerequisiteOnly"]
            return min({node["goalId"] for node in entries} - authoring.graph.role_atoms(view)["target"]
                       - {node["goalId"] for node in entries if node.get("acquisitionPlacement")})

        for filename, goal, retired in (("de-by-seki.view.json", unneeded(self.views["de-by-seki.view.json"]), True),
                                        ("de-by-gk.view.json", "d658e26a", False)):
            with self.subTest(view=filename, goal=goal):
                altered = copy.deepcopy(self.views[filename])
                rows = [node for node in authoring.graph.walk(altered["rootNodes"])
                        if node.get("goalId", "").startswith(goal)]
                self.assertEqual(rows[0]["projectionRole"], "prerequisiteOnly")
                if retired:
                    self.assertFalse(any("acquisitionPlacement" in row for row in rows))
                    rows[0]["acquisitionPlacement"] = True
                else:
                    acquired, = [row for row in rows if row.get("acquisitionPlacement")]
                    del acquired["acquisitionPlacement"]
                with self.assertRaises(ValueError):
                    CIRCUITS.source(altered)

    def test_circuit_lessons_keep_each_learning_place_and_course_boundary(self):
        from generate_physics_circuit_places import (
            AFTER, CAPACITOR, EQUATION, ESSENTIALS, FLASH, FLASH_SECTION, NEW_IDS, PREPARATION, RESISTANCE, VOLTAGE)
        graph = authoring.graph
        counts = collections.Counter()
        for filename, live in self.views.items():
            previous = self.plans[filename]
            current = self.before_national_course[filename]
            with self.subTest(view=live["viewId"]):
                roles, now = map(graph.role_atoms, (previous, current))
                # The essentials deck joined the Land courses later and has its own test.
                now["target"].discard(ESSENTIALS)
                # Bavaria prepares nerve signals with Chemistry goals. The earlier edition called these places targets.
                chemistry = {row["goalId"] for row in graph.walk(current["rootNodes"])
                             if row.get("placementEvidence", {}).get("role") == "reviewedPreparation"}
                self.assertEqual(len(chemistry), 7 if current["scope"].get("jurisdiction") == "DE-BY"
                                 and current["scope"]["stage"] != "SekI" else 0)
                self.assertTrue(chemistry <= roles["target"] and chemistry <= now["prerequisiteOnly"])
                roles["target"] -= chemistry
                seeds = course_seeds(roles["target"], graph.GOALS, current["scope"])
                expected = {key for source, keys in AFTER.items() if source in seeds for key in keys}
                if CAPACITOR in seeds:
                    expected.add(FLASH)
                    section = view_sections(current)[FLASH_SECTION]
                    self.assertEqual([x.get("goalId") for x in section["children"]
                                      if x.get("projectionRole") != "prerequisiteOnly"], [FLASH])
                    if "jurisdiction" not in current["scope"]:
                        self.assertEqual(view_sections(current)["physics-q4"]["children"][-1]["id"], FLASH_SECTION)
                self.assertEqual(now["target"], roles["target"] | expected)
                self.assertTrue(roles["prerequisiteOnly"] <= now["prerequisiteOnly"])
                self.assertEqual(course_seeds(now["target"], graph.GOALS, current["scope"]), seeds | expected)
                added = {FLASH_SECTION} if FLASH in expected else set()
                if FLASH in expected and not current["scope"].get("jurisdiction"):
                    added.add(PREPARATION)
                    q3 = view_sections(current)["physics-q3"]
                    self.assertEqual(q3["children"][-1]["id"], PREPARATION)
                    q4 = view_sections(current)["physics-q4"]
                    self.assertFalse({x["goalId"] for x in graph.walk(q4["children"])
                                      if x.get("acquisitionPlacement")} & CIRCUITS.requires(FLASH))
                self.assertEqual(set(view_sections(previous)) | added, set(view_sections(current)))
                self.assertEqual(CIRCUITS.author(previous), live)
                self.assertEqual(encoded(live), (authoring.DIRECTORY / filename).read_bytes())
                references = [n for n in graph.walk(current["rootNodes"]) if n.get("goalId") in NEW_IDS]
                self.assertCountEqual([n["goalId"] for n in references if n.get("projectionRole") != "prerequisiteOnly"], expected)
                self.assertEqual({n["goalId"] for n in references if n.get("acquisitionPlacement")},
                                 {RESISTANCE} if CAPACITOR in seeds and VOLTAGE not in seeds else set())
                self.assertEqual(EQUATION in seeds, current["scope"].get("courseProfile") == "LK")
                for anchor, group in AFTER.items():
                    if anchor in seeds:
                        counts[anchor] += 1
                        section, = [s for s in view_sections(current).values() if any(
                            c.get("goalId") == anchor and c.get("projectionRole") != "prerequisiteOnly"
                            for c in s["children"])]
                        keys = [c.get("goalId") for c in section["children"] if c.get("projectionRole") != "prerequisiteOnly"]
                        at = keys.index(anchor) + 1
                        self.assertEqual(tuple(keys[at:at+len(group)]), group)
                invalid = copy.deepcopy(live)
                altered = next(n for n in graph.walk(invalid["rootNodes"]) if n.get("goalId") in expected
                               and n.get("projectionRole") != "prerequisiteOnly")
                altered["projectionRole"] = "prerequisiteOnly"
                with self.assertRaises(ValueError):
                    CIRCUITS.source(invalid)
        self.assertEqual(counts, {VOLTAGE: 56, CAPACITOR: 72, EQUATION: 36})


    def test_bavarian_resistance_calculation_keeps_the_units_reference(self):
        from generate_physics_circuit_places import RESISTANCE
        source = authoring.load_pinned(authoring.BY_EXTRACTION)
        row, = [g for g in source["sourceGoals"] if g["sourceSpan"] == "Ph8.1.3"]
        self.assertIn("Definitionsgleichung des elektrischen Widerstands", row["sourceText"])
        base = authoring.load_pinned(authoring.BY_MAPPING)
        self.assertEqual([m["canonicalGoalId"] for m in base["mappings"] if m["legacyGoalId"] == row["id"]],
                         ["3ed3279e-c524-5230-a277-dda89493df6d"])
        path = authoring.BY_MAPPING.replace(".review.json", ".resistance-pairs-20261216-v1.review.json")
        supplement = json.loads((authoring.ROOT / path).read_bytes())
        binding = supplement["supplementalSourceBinding"]
        self.assertEqual(binding["baseReview"], {"path": authoring.BY_MAPPING, "sha256": authoring.SOURCE_PINS[authoring.BY_MAPPING]})
        self.assertEqual(binding["sourceExtractionSha256"], authoring.SOURCE_PINS[authoring.BY_EXTRACTION])
        self.assertEqual(binding["sourceOriginalDenominatorUnchanged"], len(source["sourceGoals"]))
        self.assertEqual(supplement["sourceExtractionPath"], authoring.BY_EXTRACTION)
        self.assertEqual(supplement["mappings"], [{"legacyGoalId": row["id"], "canonicalGoalId": RESISTANCE,
                                                   "matchType": "partial", "reviewDecisionId": row["id"]}])
        section = view_sections(self.views["de-by-seki.view.json"])["physics-by-ph8-1"]
        self.assertEqual([c.get("goalId") for c in section["children"]
                          if c.get("goalId") == RESISTANCE and c.get("projectionRole") != "prerequisiteOnly"], [RESISTANCE])

    def test_bavarian_measurement_and_calculation_share_one_source(self):
        source = authoring.load_pinned(authoring.BY_EXTRACTION)
        base = authoring.load_pinned(authoring.BY_MAPPING)
        row, = [g for g in source["sourceGoals"] if g["sourceSpan"] == "Ph8.3.6"]
        self.assertIn("Bestimmung der Beschleunigungen", row["sourceText"])
        self.assertIn("auswerten", row["sourceText"])
        path = authoring.BY_MAPPING.replace(".review.json", ".mean-acceleration-20261216-v1.review.json")
        supplement = json.loads((authoring.ROOT / path).read_bytes())
        binding = supplement["supplementalSourceBinding"]
        self.assertEqual(binding["baseReview"], {"path": authoring.BY_MAPPING, "sha256": authoring.SOURCE_PINS[authoring.BY_MAPPING]})
        self.assertEqual(binding["sourceExtractionSha256"], authoring.SOURCE_PINS[authoring.BY_EXTRACTION])
        self.assertEqual(supplement["sourceExtractionPath"], authoring.BY_EXTRACTION)
        self.assertEqual(binding["sourceOriginalDenominatorUnchanged"], len(source["sourceGoals"]))
        self.assertEqual([m["canonicalGoalId"] for m in base["mappings"] if m["legacyGoalId"] == row["id"]], [PRACTICAL])
        self.assertEqual(supplement["mappings"], [{"legacyGoalId": row["id"], "canonicalGoalId": MEAN,
                                                   "matchType": "partial", "reviewDecisionId": row["id"]}])
        self.assertEqual(authoring.graph.GOALS[FILM]["examData"]["coveredGoalIds"], [MEAN])

    def test_one_cart_closing_after_all_four_regular_targets(self):
        graph = authoring.graph
        counts = collections.Counter()
        for filename, view in self.before_national_course.items():
            with self.subTest(view=filename):
                entries = [n for n in graph.walk(view["rootNodes"]) if "goalId" in n]
                roles = graph.role_atoms(view)
                required = {EARLY_MEASUREMENT, *MOTION_TASKS}
                expected = required <= roles["target"]
                actual = [n for n in entries if n["goalId"] == MOTION_CLOSING]
                self.assertEqual(actual, [{"kind": "goalEntry", "goalId": MOTION_CLOSING}] if expected else [])
                self.assertEqual(MOTION_CLOSING in roles["target"], expected)
                self.assertNotIn(MOTION_CLOSING, roles["prerequisiteOnly"])
                if not expected:
                    continue
                section, = [s for s in view_sections(view).values() if actual[0] in s["children"]]
                counts[section["id"]] += 1
                ids = [r.get("goalId", r.get("id")) for r in section["children"]]
                if section["id"] == "physics-motion-and-acceleration":
                    self.assertEqual(ids[-2:], ["physics-motion-speed", MOTION_CLOSING])
                    speed = section["children"][-2]
                    self.assertEqual([r["goalId"] for r in speed["children"]], [graph.MOTION_TANGENT, HE_FOLLOW])
                else:
                    self.assertEqual(section["id"], "physics-e-phase")
                    self.assertEqual(ids.index(MOTION_CLOSING), ids.index(HE_FOLLOW) + 1)
                regular = [n["goalId"] for n in entries if n.get("projectionRole") != "prerequisiteOnly"]
                for goal in required:
                    self.assertLess(regular.index(goal), regular.index(MOTION_CLOSING))
        self.assertEqual(counts, {"physics-motion-and-acceleration": 24, "physics-e-phase": 8})

    def test_joint_cart_rejects_repeated_moved_or_unearned_reference(self):
        for change in ("duplicate", "moved", "inside speed", "role", "preparation"):
            with self.subTest(change=change):
                view = copy.deepcopy(self.before_national_course["de-de-gym-physics-gk.view.json"])
                sections = view_sections(view)
                rows = sections["physics-motion-and-acceleration"]["children"]
                speed = sections["physics-motion-speed"]["children"]
                self.assertEqual(rows[-1], {"kind": "goalEntry", "goalId": MOTION_CLOSING})
                if change == "duplicate":
                    rows.append(copy.deepcopy(rows[-1]))
                elif change == "moved":
                    rows[-2], rows[-1] = rows[-1], rows[-2]
                elif change == "inside speed":
                    speed.append(rows.pop())
                elif change == "role":
                    rows[-1]["projectionRole"] = "prerequisiteOnly"
                else:
                    speed[0]["projectionRole"] = "prerequisiteOnly"
                with self.assertRaises(ValueError):
                    authoring.graph.motion_generation_input(view)

    @preceding_source_plan
    def test_acceleration_keeps_cart_roles_and_places(self):
        graph = authoring.graph
        for filename, before in self.cart_views.items():
            view = graph.without_motion_closing(self.views[filename])
            with self.subTest(view=filename):
                roles = graph.role_atoms(before)
                added = acceleration_delta(before, roles)
                support = roles["prerequisiteOnly"] - added
                # A Sek I excerpt also carries the full course's unmarked support
                # inventory. Only actual demand creates a learning place.
                if MEAN not in added and MODEL in (roles["target"] | roles["prerequisiteOnly"]):
                    support.add(MEAN)
                needs_mean = MEAN in support and (MODEL in roles["target"] or LAW in support or MODEL in added)
                markers = [n for n in graph.walk(view["rootNodes"])
                           if n.get("goalId") == MEAN and n.get("acquisitionPlacement")]
                self.assertEqual(len(markers), int(needs_mean))
                if MEAN in support and not needs_mean:
                    places = [r["path"] for r in ordered_reference_places(view) if r["reference"]["goalId"] == MEAN]
                    self.assertEqual(set(places), {("physics-root",)})
                self.assertEqual(graph.role_atoms(view), {"target": roles["target"] | added,
                                                           "prerequisiteOnly": support})
                self.assert_acceleration_places(before, view, added)
                self.assertEqual(encoded(CIRCUITS.author(graph.author_motion_tasks(graph.motion_generation_input(view)))),
                                 (authoring.DIRECTORY / filename).read_bytes())

    def assert_acceleration_places(self, before, view, added):
        old, new = map(view_sections, (before, view))
        scope = before["scope"]
        state = scope.get("jurisdiction", "DE")
        early = state in ("DE-BW", "DE-BY") and scope["stage"] != "SekII"
        by = state == "DE-BY"
        lesson = "physics-motion-mean-acceleration" if by else "physics-motion-stopping"
        extra = {lesson} if early else set()
        if state == "DE" and scope["stage"] == "CrossStage":
            functions = ("physics-canonical-board-topic-physics-required-preparation-physics-e-phase-"
                         "c9d92f32-167a-4006-a940-b8063a6ed434")
            extra.update({functions, "physics-acquisition-" + PRACTICAL})
            self.assertEqual(new[functions]["children"], [
                {"kind": "goalEntry", "goalId": goal, "projectionRole": "prerequisiteOnly", "acquisitionPlacement": True}
                for goal in ("09f47964-2cd0-410e-93ee-9632b582fc91", "c65ecabf-d00b-4e2d-99ae-b64692325ffb",
                             "a8c42ee9-2898-4247-819f-c235032ac78a")])
        self.assertEqual(new.keys(), old.keys() | extra)
        for key in old:
            if key.startswith("physics-motion-") and not (early and key == "physics-motion-and-acceleration"):
                self.assertEqual(new[key], old[key], key)
        moved = set(added)
        if view["viewId"] == "de-st-gym-physics-lk":
            # An upper-stage LK still offers the pair, but its full course and
            # the GK teach both the drawing and its assessment in grade 9.
            drawing = "77b44d13-4368-5950-a943-decb377c7302"
            task = "4af06e7e-c566-566d-bc99-53ada98fbf0e"
            lower = "physics-st-j9-topic-c3f9e8323c3a"
            upper = "physics-st-q11-12-topic-b2729ac19bc5"
            pair = old[upper]["children"][-2:]
            self.assertEqual([entry["goalId"] for entry in pair], [drawing, task])
            self.assertEqual(new[lower]["children"][-2:], pair)
            self.assertEqual(view_sections(self.views["de-st-gk.view.json"])[lower]["children"][-2:], pair)
            self.assertEqual(view_sections(self.views["de-st-sekii-lk.view.json"])[upper]["children"][-2:], pair)
            moved.update((drawing, task))
        if early:
            group = new["physics-motion-and-acceleration"]
            self.assertEqual([n["id"] for n in group["children"]], ["physics-motion-cart", lesson])
            self.assertEqual(group["childOrder"], {"after": [{"after": "physics-motion-cart", "unit": lesson}]})
            later = "physics-by-ph10-3" if by else "physics-bw-j9-10-topic-050e9dacf9ec"
            ids = [row.get("id", row.get("goalId")) for row in new[later]["children"]]
            self.assertEqual(ids[ids.index("physics-motion-speed") + 1], LAW)
            host = "physics-by-ph8-3" if by else "physics-bw-j7-8-topic-050e9dacf9ec"
            application = PRACTICAL if by else STOPPING
            original, = [r for r in old[host]["children"] if r.get("goalId") == application]
            rows = [{"kind": "goalEntry", "goalId": g} for g in (MEAN, MEAN_CARD, FILM)] if by else []
            self.assertEqual(new[lesson]["children"], [*rows, original])
            moved.add(application)
            if by:
                end = "10" if scope["stage"] == "SekI" else "13"
                self.assertEqual(new["physics-by-practice-" + end]["children"][-1],
                                 {"kind": "goalEntry", "goalId": MECHANICS_DECK})
                moved.add(MECHANICS_DECK)
        if by and scope["stage"] != "SekI":
            pendulum = ["d03f1cb6-c224-53db-ad91-76cc7827978d", "fcf8580c-ecfd-58ea-bbf5-a1b29c9ecf8e"]
            rows = new["physics-by-ph11-2"]["children"]
            ids = [r.get("goalId") for r in rows]
            at = ids.index("78cf6eff-b3bc-5444-9ef8-5d39dae8d17d")
            self.assertEqual(ids[at-2:at], pendulum)
            wave = rows[ids.index("bf559969-a05c-58b5-82c5-3d719d96555d") - 1]
            self.assertEqual(wave["goalId"], "cb0ced6d-b7c1-5b7d-9922-8c394f6030e8")
            self.assertIs(wave["acquisitionPlacement"], True)
            moved.update(pendulum)
        # On the upper-stage excerpt these preparations advance intact to
        # the first problem requiring them. Their former owners keep no copy.
        if scope["stage"] == "SekII" and state in {"DE", "DE-HH", "DE-NW", "DE-RP", "DE-SN", "DE-ST"}:
            preparation, user = (
                ("9c328f68-41ed-55dd-9e02-34414a6246f2", "12260012-cf04-5409-b57d-f5b3a46d9126")
                if state == "DE-HH" else
                ("b77a7e93-22f9-5722-a4cc-f18a149ab030", "e918b31f-6f39-5dee-ade6-3617080fb24f"))
            prior, = [r for r in ordered_reference_places(before)
                      if r["reference"].get("goalId") == preparation and r["reference"].get("acquisitionPlacement")]
            actual, = [r for r in ordered_reference_places(view)
                       if r["reference"].get("goalId") == preparation and r["reference"].get("acquisitionPlacement")]
            self.assertEqual(actual["reference"], prior["reference"])
            self.assertNotEqual(actual["path"], prior["path"])
            rows = new[actual["path"][-1]]["children"]
            at = rows.index(actual["reference"])
            self.assertEqual(rows[at + 1].get("goalId"), user)
        if state == "DE" and MEAN in added:
            rows, = [s["children"] for s in new.values()
                     if any(r.get("goalId") == PRACTICAL for r in s["children"])]
            at = [r.get("goalId") for r in rows].index(PRACTICAL)
            self.assertEqual(rows[at-3:at], [{"kind": "goalEntry", "goalId": g} for g in (MEAN, MEAN_CARD, FILM)])
            code = "physics-acquisition-" + PRACTICAL
            self.assertEqual(new[code]["label"], "Wie ändert sich die Geschwindigkeit?")
            self.assertEqual(new[code]["labelEn"], "How does velocity change?")
            self.assertEqual(new[code]["children"], rows)
            parent = "physics-seki-mechanics" if scope["stage"] == "CrossStage" else code
            original = old[parent]["children"]
            at = [r.get("goalId") for r in original].index(PRACTICAL)
            self.assertEqual(rows[3:], [original[at]])
            if parent != code:
                self.assertEqual(new[parent]["children"][at], new[code])
                moved.add(PRACTICAL)
        if HANDOVER in added:
            anchor = HE_FOLLOW if state == "DE-HE" else PROTOCOL
            key, = [k for k, s in old.items() if any(r.get("goalId") == anchor and
                    r.get("projectionRole") != "prerequisiteOnly" for r in s["children"])]
            rows = new[key]["children"]
            ids = [r.get("goalId") for r in rows]
            self.assertEqual(ids.index(HANDOVER), ids.index(anchor) + (1 if state == "DE-HE" else -1))
        if MODEL in added:
            row = new["physics-st-j9-topic-c3f9e8323c3a"]["children"]
            self.assertEqual(row[2], {"kind": "goalEntry", "goalId": MODEL, "projectionRole": "target"})

        # Every regular reference stays in its own section and relative order except
        # the named changes above. A second copy must fail even with identical roles.
        def retained(places):
            def keep(row):
                if "goalId" in row:
                    return row.get("projectionRole") != "prerequisiteOnly" and row["goalId"] not in moved
                return row["id"].startswith("physics-motion-") and not (
                    early and row["id"] in (lesson, "physics-motion-speed"))

            return {key: [r.get("id", r) for r in places[key]["children"] if keep(r)] for key in old}

        self.assertEqual(retained(old), retained(new))
        entries = [n.get("goalId") for n in authoring.graph.walk(view["rootNodes"])
                   if n.get("projectionRole") != "prerequisiteOnly"]
        for goal in moved:
            self.assertEqual(entries.count(goal), 1, goal)

    def test_acceleration_rejects_bad_order_role_or_deck(self):
        for name, section, change in (
                ("by-seki", "physics-motion-mean-acceleration", "swap"),
                ("bw-seki", "physics-bw-j9-10-topic-050e9dacf9ec", "law"),
                ("by-gk", "physics-by-practice-13", "deck"),
                ("by-seki", "physics-motion-and-acceleration", "order"),
                ("st-seki", "physics-st-j9-topic-c3f9e8323c3a", "support"),
                ("he-gk", "physics-e-phase", "task")):
            filename = f"de-{name}.view.json"
            with self.subTest(view=filename, change=change):
                view = copy.deepcopy(authoring.graph.without_motion_closing(self.views[filename]))
                node = view_sections(view)[section]
                rows = node["children"]
                if change == "support":
                    rows[2].update(projectionRole="prerequisiteOnly", acquisitionPlacement=True)
                elif change == "order":
                    node["childOrder"]["after"].clear()
                elif change == "deck":
                    view_sections(view)["physics-by-practice-8"]["children"].append(rows.pop())
                else:
                    selected = {"task": HANDOVER, "law": LAW, "swap": MEAN_CARD}[change]
                    at = next(i for i, n in enumerate(rows) if n.get("goalId") == selected)
                    rows[at-1], rows[at] = rows[at], rows[at-1]
                with self.assertRaises(ValueError):
                    authoring.graph.motion_generation_input(copy.deepcopy(view))
                before = self.cart_views[filename]
                with self.assertRaises(AssertionError):
                    self.assert_acceleration_places(before, view, acceleration_delta(before, authoring.graph.role_atoms(before)))

    @preceding_source_plan
    def test_shared_cart_replays_each_published_offer_byte_for_byte(self):
        graph = authoring.graph
        expected = CART_INTRODUCTION_VIEWS | EARLY_MEASUREMENT_VIEWS
        offers = {name: v for name, v in self.views.items() if v["viewId"] in expected}
        self.assertCountEqual([v["viewId"] for v in offers.values()], expected)
        for filename, view in offers.items():
            with self.subTest(view=view["viewId"]):
                actual = graph.author_motion_tasks(view)
                self.assertEqual(encoded(CIRCUITS.author(actual)), (authoring.DIRECTORY / filename).read_bytes())

    def test_return_to_the_cart_rejects_moved_or_unearned_speed_assessment(self):
        for state in ("sl", "sn", "st"):
            for change in ("order", "preparation", "assessment"):
                with self.subTest(state=state, change=change):
                    view = copy.deepcopy(authoring.graph.without_motion_closing(self.views[f"de-{state}-gk.view.json"]))
                    sections = view_sections(view)
                    speed = sections["physics-motion-speed"]["children"]
                    if change == "order":
                        sections["physics-motion-and-acceleration"]["childOrder"]["after"].clear()
                    elif change == "preparation":
                        speed[0]["projectionRole"] = "prerequisiteOnly"
                    else:
                        speed[1]["goalId"] = MEASUREMENT_TASK
                    with self.assertRaisesRegex(ValueError, "Unexpected second visit"):
                        authoring.graph.motion_generation_input(view)

    def test_early_speed_transfer_preserves_every_original_entry_and_order(self):
        graph = authoring.graph
        cases = {"by": ("gk", "lk", "seki"), "bw": ("gk", "lk", "seki"),
                 "be": ("gk", "lk", "sekii-gk", "sekii-lk")}
        for state, levels in cases.items():
            for level in levels:
                name = f"de-{state}-{level}.view.json"
                with self.subTest(view=name):
                    view = self.cart_views[name]
                    original = graph.cart_with_acceleration(view, restore=True)
                    self.assertNotEqual(view, original)
                    self.assertEqual(graph.role_atoms(view), graph.role_atoms(original))
                    if name == "de-by-seki.view.json":
                        host, = (n for n in graph.walk(original["rootNodes"]) if n.get("id") == "physics-by-ph8-3")
                        self.assertEqual(host["childOrder"], {"after": [
                            {"unit": "physics-required-preparation-physics-by-ph8-3", "after": "physics-motion-cart"}]})
                    self.assertEqual(encoded(graph.cart_with_acceleration(original)), encoded(view))
                    changed = copy.deepcopy(view)
                    speed, = (n for n in graph.walk(changed["rootNodes"]) if n.get("id") == "physics-motion-speed")
                    speed["children"].reverse()
                    with self.assertRaises(ValueError):
                        graph.motion_generation_input(changed)

    def test_bw_cart_replays_its_three_source_orders(self):
        graph = authoring.graph
        for level, digest in {
            "seki": "946e4eb1938c23de087ecf38cdb8b1c8bc617545f991848c493db3990527e092",
            "gk": "4891bc9b1c68d0a1e56641657d8dbaf4af4db2466d236f2c332a74435e89065a",
            "lk": "f8f6a57a35e0844b1590708aef3c828cc6dda1cf026b9630082af9d54c547a0b",
        }.items():
            with self.subTest(level=level):
                view = self.cart_views[f"de-bw-{level}.view.json"]
                before = graph.bw_cart(graph.cart_with_acceleration(view, restore=True), restore=True)
                self.assertEqual(hashlib.sha256(encoded(before)).hexdigest(), digest)
                self.assertEqual(encoded(graph.author_motion_assessments(view)), encoded(before))
                self.assertEqual(encoded(graph.author_cart_tasks(before)), encoded(view))
                prior = graph.role_atoms(before)
                self.assertEqual(graph.role_atoms(view), {
                    "target": prior["target"] | motion_placement_delta(view),
                    "prerequisiteOnly": prior["prerequisiteOnly"]})
        for level in ("gk", "lk"):
            view = self.views[f"de-bw-sekii-{level}.view.json"]
            self.assertEqual(encoded(graph.author_motion_tasks(view)), encoded(view))

    def test_cart_never_promotes_a_preparation(self):
        graph = authoring.graph
        for filename in ("de-by-seki.view.json", "de-bw-seki.view.json", "de-st-seki.view.json",
                         "de-ni-sekii-gk.view.json", "de-ni-gk.view.json"):
            for prefix in ("971beafa", "74cc92a7"):
                with self.subTest(filename=filename, prefix=prefix):
                    view = copy.deepcopy(self.views[filename])
                    entry, = (n for n in graph.walk(view["rootNodes"]) if n.get("goalId", "").startswith(prefix))
                    entry["projectionRole"] = "prerequisiteOnly"
                    with self.assertRaisesRegex(ValueError, "S1.06 needs regular references"):
                        graph.author_motion_tasks(view)

    def test_motion_tasks_match_regular_goals_without_new_source_claims(self):
        self.assertEqual(authoring.graph.motion_tasks(), MOTION_TASKS)
        counts = collections.Counter()
        for filename, view in self.views.items():
            path = "curricula/DE/Gymnasium/composition-views/physik/" + filename
            with self.subTest(view=view["viewId"]):
                prior = json.loads(motion_prior_bytes(path))
                view = json.loads(early_prior_bytes(path))
                before, after = map(authoring.graph.role_atoms, (prior, view))
                added = motion_delta(view, after)
                self.assertEqual(before["prerequisiteOnly"], after["prerequisiteOnly"])
                self.assertEqual(before["target"] | added, after["target"])
                self.assertFalse(before["target"] & set(MOTION_TASKS.values()))
                self.assertEqual(authoring.graph.author_motion_assessments(prior), view)
                self.assertEqual(authoring.graph.author_motion_assessments(view), view)
                counts.update(added)
        self.assertEqual(list(map(counts.get, MOTION_TASKS.values())), [70, 72, 32])

    def test_early_measurement_preserves_targets_and_source_plan(self):
        material = json.loads((authoring.ROOT / "curricula/DE/Gymnasium/materials/physics/motion-measurement.json").read_text())
        self.assertEqual(set(material["unit"]["viewIds"]), EARLY_MEASUREMENT_VIEWS)
        self.assertEqual(material["unit"]["orientationGoalId"], EARLY_OPENING)
        self.assertEqual([x["goalId"] for x in material["exercises"]], [EARLY_MEASUREMENT])
        counts = collections.Counter()
        for filename, view in self.cart_views.items():
            with self.subTest(view=filename):
                path = "curricula/DE/Gymnasium/composition-views/physik/" + filename
                old = json.loads(early_prior_bytes(path))
                before, after = map(authoring.graph.role_atoms, (old, view))
                tasks = motion_delta(view, after)
                counts.update(tasks)
                added = motion_placement_delta(view)
                self.assertEqual(after["target"], before["target"] | added | tasks)
                self.assertFalse(before["target"] & added)
                if filename == "de-st-seki.view.json":
                    # Exactly these two former preparations now have their own lessons and tasks.
                    self.assertEqual(added & before["prerequisiteOnly"],
                                     {EARLY_MEASUREMENT, "971beafa-6ba5-4c82-ac8b-7ebf66eec3dd"})
                removed = added.copy()
                if filename == "de-rp-seki.view.json":
                    removed.update({"d03f1cb6-c224-53db-ad91-76cc7827978d", "fcf8580c-ecfd-58ea-bbf5-a1b29c9ecf8e",
                                    "cb0ced6d-b7c1-5b7d-9922-8c394f6030e8"})
                self.assertEqual(before["prerequisiteOnly"] - removed, after["prerequisiteOnly"])
                old_ids = {n["id"] for n in authoring.graph.walk(old["rootNodes"]) if "id" in n}
                sections = {n["id"]: n for n in authoring.graph.walk(view["rootNodes"]) if "id" in n}
                self.assertTrue(old_ids <= sections.keys())
                clean = authoring.graph.motion_generation_input(view)
                self.assertEqual(authoring.graph.motion_generation_input(clean), clean)
                self.assertEqual(authoring.graph.author_cart_tasks(clean), view)
                self.assertEqual(authoring.graph.author_cart_tasks(view), view)
                first = sections.get("physics-motion-measurement")
                self.assertEqual(first is not None, view["viewId"] in EARLY_MEASUREMENT_VIEWS)
                self.assertEqual(EARLY_OPENING in after["target"], first is not None)
                self.assertNotIn(EARLY_OPENING, after["prerequisiteOnly"])
                if first:
                    state = view["scope"]["jurisdiction"]
                    parent, _, deck_parent = EARLY_TOPICS[state]
                    self.assertIn(first, sections[parent]["children"])
                    if view["scope"]["stage"] == "SekI":
                        self.assertIn({"kind": "goalEntry", "goalId": authoring.graph.MOTION_DECK},
                                      sections[deck_parent]["children"])
                    if state in ("DE-SN", "DE-ST"):
                        year = sections["physics-" + state[-2:].lower() + "-unit-j6"]
                        self.assertIn(sections[parent], year["children"])
                        self.assertNotIn(authoring.graph.MOTION_DECK, {
                            n.get("goalId") for n in authoring.graph.walk([year])})
                    self.assertEqual([n["goalId"] for n in first["children"]], [EARLY_OPENING, EARLY_MEASUREMENT, MEASUREMENT_TASK])
                    self.assertTrue(all(c["goalId"] in after["target"] for c in first["children"]))
                    self.assertFalse({EARLY_OPENING, authoring.graph.MOTION_OPENING} & authoring.graph.role_atoms(clean)["target"])
                    self.assertEqual(authoring.graph.MOTION_DECK in authoring.graph.role_atoms(clean)["target"],
                                     view["scope"]["stage"] != "SekI")
        self.assertEqual(list(map(counts.get, MOTION_TASKS.values())), [72, 72, 32])

    @preceding_source_plan
    def test_repair_steps_keep_the_published_measurement_format_and_order(self):
        for filename in sorted(early_records().keys() | st_records().keys()):
            view = self.views[filename]
            with self.subTest(view=filename):
                self.assertEqual(authoring.apply_arrow_places(copy.deepcopy(view), authoring.graph.GOALS), view)
                force = authoring.complete_force_authoring(copy.deepcopy(view), authoring.graph.GOALS)
                if filename in ST_FILES:
                    # Only the final authoring pass places SI units before mass in ST.
                    # Undo this single intermediate move before comparing the entire view.
                    group, = [n for n in authoring.graph.walk(force["rootNodes"])
                              if n.get("id") == "physics-st-j6-supplements-d145ce4f"]
                    rows = group["children"]
                    units, = [n for n in rows if n.get("goalId") == "3ed3279e-c524-5230-a277-dda89493df6d"]
                    mass, = [n for n in rows if n.get("goalId") == "af0e2efb-f634-5f2d-abea-b2e1a67a2894"]
                    if rows.index(units) > rows.index(mass):
                        rows.remove(units)
                        rows.insert(rows.index(mass), units)
                self.assertEqual(force, view)
                self.assertEqual(authoring.complete_authoring(copy.deepcopy(view)), view)

    def test_early_measurement_never_discards_view_declarations(self):
        for field, value in (("learningUnitCoverage", "partial"), ("learningUnit", {}),
                             ("viewFormatVersion", "1.4"), ("electionGroups", [])):
            view = copy.deepcopy(self.views["de-sn-seki.view.json"])
            target = view
            if field == "learningUnit":
                target, = [n for n in authoring.graph.walk(view["rootNodes"]) if n.get("id") == "physics-motion-cart"]
            target[field] = value
            with self.subTest(field=field), self.assertRaisesRegex(ValueError, "Review motion view scope"):
                authoring.graph.motion_generation_input(view)

    def test_early_measurement_rejects_a_missing_task_or_a_regular_tangent(self):
        for state in ("DE-SN", "DE-ST"):
            view = self.views[state.lower() + "-seki.view.json"]
            for key in ("physics-motion-measurement", "physics-motion-cart",
                        "physics-required-preparation-" + EARLY_TOPICS[state][1]):
                changed = copy.deepcopy(view)
                section, = [n for n in authoring.graph.walk(changed["rootNodes"]) if n.get("id") == key]
                if key.startswith("physics-required"):
                    section["children"][0].pop("projectionRole")
                else:
                    section["children"].pop()
                with self.subTest(state=state, section=key), self.assertRaises(ValueError):
                    authoring.graph.motion_generation_input(changed)

    def test_falling_bodies_stays_a_preparation_before_idealisation(self):
        # The source planner places the comparison immediately before idealisation.
        # Grade 10 teaches it in the preparation shared by the year's topics.
        saved = self.views["de-by-seki.view.json"]
        generated = copy.deepcopy(saved)
        sections = view_sections(generated)
        basis = sections["physics-required-preparation-physics-by-year-10"]["children"]
        lesson = sections["physics-by-ph10-3"]["children"]
        fall = basis.pop(0)
        self.assertEqual(fall, {"kind": "goalEntry", "goalId": "d9a6ea85-f7e8-5cbd-afe9-62596e22040d",
                                "projectionRole": "prerequisiteOnly", "acquisitionPlacement": True})
        position = authoring.graph.index(lesson, "d6dc0e02-831d-4894-a61a-852bcc74f147")
        lesson.insert(position, fall)
        self.assertEqual(authoring.reviewed_spectrum_layout(generated, saved), saved)
        lesson.insert(position + 1, lesson.pop(position))
        with self.assertRaisesRegex(ValueError, "spectrum placement"):
            authoring.reviewed_spectrum_layout(generated, saved)

    def test_spectrum_layout_cannot_mask_an_altered_reference_or_an_extra_order(self):
        for views, next_unit in ((self.cart_views, "physics-motion-speed"), (self.views, "physics-motion-mean-acceleration")):
            with self.subTest(next_unit=next_unit):
                self.assert_spectrum_mutations(views["de-by-seki.view.json"], next_unit)

    def assert_spectrum_mutations(self, view, next_unit):
        for mutation in ("marker", "order", "extra"):
            corrupted = copy.deepcopy(view)
            sections = view_sections(corrupted)
            if mutation == "marker":
                entry, = sections["physics-required-preparation-physics-by-ph8-3"]["children"]
                entry.pop("acquisitionPlacement")
            elif mutation == "order":
                order = sections["physics-motion-and-acceleration"]["childOrder"]["after"]
                self.assertEqual(order, [{"unit": next_unit, "after": "physics-motion-cart"}])
                order.clear()
            else:
                sections["physics-by-ph8-3"]["childOrder"] = {"after": [
                    {"unit": "physics-required-preparation-physics-by-ph8-3", "after": "physics-motion-cart"}
                ]}
            with self.subTest(mutation=mutation), self.assertRaisesRegex(ValueError, "spectrum placement"):
                authoring.reviewed_spectrum_layout(corrupted, view)

    def test_national_lower_measurements_before_mechanics(self):
        name = "de-de-gym-seki-physics.view.json"
        current = self.cart_views[name]
        graph = authoring.graph
        before = json.loads(upper_cart_prior_bytes("curricula/DE/Gymnasium/composition-views/physik/" + name))
        self.assertEqual(graph.role_atoms(current), graph.role_atoms(before))
        self.assertEqual(encoded(current), encoded(graph.author_cart_tasks(before)))
        self.assertEqual(encoded(current), encoded(graph.author_cart_tasks(current)))
        sections = view_sections(current)
        data = sections["physics-seki-measurement-foundations"]
        self.assertTrue(data["children"][1]["goalId"].startswith("13b338eb"))
        self.assertEqual(data["children"][1]["projectionRole"], "prerequisiteOnly")
        self.assertTrue(data["children"][1]["acquisitionPlacement"])
        order = sections["physics-seki"]["childOrder"]["after"]
        self.assertEqual([link["after"] for link in order if link["unit"].startswith("physics-canonical-lower-topic-9645f0d8")],
                         [data["id"]])

    def test_shared_experiment_methods_come_before_both_applications_in_the_national_course(self):
        for level in ("gk", "lk"):
            view = self.before_national_course[f"de-de-gym-physics-{level}.view.json"]
            sections = view_sections(view)
            methods = sections["physics-seki-methods"]
            opening = sections["physics-seki"]["children"][0]
            self.assertEqual(opening["goalId"], "5c44b9ba-9b05-4774-95d5-073230d3fc4f")
            self.assertNotIn(opening, methods["children"])
            lab = sections["physics-required-preparation-physics-seki-voltage-circuits-safety-batch-011"]
            data = sections["physics-seki-measurement-foundations"]
            self.assertIn(lab, methods["children"])
            self.assertIn(data, methods["children"])
            rows = [*lab["children"], data["children"][1]]
            self.assertEqual([n["goalId"][:8] for n in rows], ["da26294f", "d3c153b9", "13b338eb"])
            for row in rows:
                self.assertEqual(row["projectionRole"], "prerequisiteOnly")
                self.assertTrue(row["acquisitionPlacement"])
            order = sections["physics-seki"]["childOrder"]["after"]
            for unit in ["physics-seki-mechanics", "physics-canonical-lower-electrical"]:
                self.assertEqual([e["after"] for e in order if e["unit"] == unit], [methods["id"]])
            electricity = "physics-canonical-lower-electrical"
            self.assertIn({"unit": "physics-seki-energy", "after": electricity}, order)
            pairs = {(edge["unit"], edge["after"]) for edge in order}
            self.assertIn(electricity, ancestors("physics-seki-practice-assessments", pairs))

    def test_upper_cart_keeps_all_old_sections_roles_and_references(self):
        new_sections = {"physics-motion-and-acceleration", "physics-motion-cart", "physics-motion-speed"}
        for filename, key in UPPER_CART_FILES.items():
            with self.subTest(view=key):
                path = "curricula/DE/Gymnasium/composition-views/physik/" + filename
                before = json.loads(upper_cart_prior_bytes(path))
                after = self.cart_views[filename]
                previous = view_sections(before).keys()
                added_sections = new_sections | set(EXTENSION_VIEWS.get(key, ()))
                self.assertTrue(added_sections.isdisjoint(previous))
                self.assertEqual(view_sections(after).keys(), previous | added_sections)
                roles = authoring.graph.role_atoms(before)
                added = motion_placement_delta(after)
                self.assertTrue(added.isdisjoint(roles["target"] | roles["prerequisiteOnly"]))
                self.assertEqual(authoring.graph.role_atoms(after), {
                    "target": roles["target"] | added, "prerequisiteOnly": roles["prerequisiteOnly"]})
                old, new = (collections.Counter(encoded(r["reference"]) for r in ordered_reference_places(v))
                            for v in (before, after))
                old.update(encoded({"kind": "goalEntry", "goalId": goal}) for goal in added)
                self.assertEqual(new, old)
                self.assertEqual(encoded(authoring.graph.author_cart_tasks(before)), acceleration_prior_bytes(path))

    @preceding_source_plan
    def test_cross_stage_cart_matches_the_upper_course_and_keeps_earlier_learning(self):
        graph = authoring.graph
        methods = "0521c3ce-999b-5b35-bb3c-7042f24a30ce"
        for filename, key in CROSS_STAGE_CART_FILES.items():
            with self.subTest(view=key):
                path = "curricula/DE/Gymnasium/composition-views/physik/" + filename
                before = json.loads(upper_cart_prior_bytes(path))
                after = self.cart_views[filename]
                state, course = filename.removesuffix(".view.json").split("-")[1:]
                upper = self.cart_views[f"de-{state}-sekii-{course}.view.json"]
                self.assertEqual(after["scope"]["stage"], "CrossStage")
                self.assertEqual(after["viewId"], key)
                roles = graph.role_atoms(after)
                live = self.views[filename]
                retained_authority_seeds(live, graph.role_atoms(live), self.authorities[key])
                self.assertTrue(motion_placement_delta(after) <= course_seeds(roles["target"], graph.GOALS, after["scope"]))
                self.assertEqual(graph.motion_generation_input(after), graph.motion_generation_input(before))
                self.assertEqual(encoded(graph.author_cart_tasks(after)), encoded(after))
                old, new = map(view_sections, (before, after))
                self.assertEqual(encoded(new["physics-seki"]), encoded(old["physics-seki"]))
                group = "physics-motion-and-acceleration"
                self.assertEqual(encoded(new[group]), encoded(view_sections(upper)[group]))
                for section, node in old.items():
                    self.assertTrue(new[section]["children"], section)
                    self.assertEqual(dict(node, children=[]), dict(new[section], children=[]), section)

                def location(view, goal):
                    place, = (r["path"] for r in ordered_reference_places(view) if r["reference"].get("goalId") == goal)
                    return place

                self.assertEqual(location(before, methods), location(after, methods))
                self.assertIn(ROUNDING, graph.GOALS[methods]["requires"])
                self.assertEqual(location(after, MEASUREMENT_TASK)[-1], "physics-motion-cart")
                if state == "ni":
                    self.assertIn("physics-ni-unit-q", location(before, ROUNDING))
                    self.assertIn("physics-ni-unit-e", location(after, ROUNDING))
                    self.assertIn("physics-ni-unit-q", location(after, methods))

    def test_measurement_extensions_follow_the_reviewed_courses_in_both_stages(self):
        all_targets = extension_targets(EXTENSION_MEMBERS)
        self.assertTrue(EXTENSION_VIEWS.keys() <= {v["viewId"] for v in self.before_national_course.values()})
        for view in self.before_national_course.values():
            with self.subTest(view=view["viewId"]):
                units = EXTENSION_VIEWS.get(view["viewId"], ())
                self.assertEqual(view_sections(view).keys() & EXTENSION_MEMBERS.keys(), set(units))
                roles = authoring.graph.role_atoms(view)
                self.assertFalse(roles["prerequisiteOnly"] & all_targets)
                self.assertEqual(roles["target"] & all_targets, extension_targets(units))
                seeds = course_seeds(roles["target"], authoring.graph.GOALS, view["scope"])
                self.assertEqual(seeds & all_targets, extension_targets(units))
                unavailable = all_targets - extension_targets(units)
                for goal in seeds | roles["prerequisiteOnly"]:
                    self.assertFalse(authoring.graph.prerequisites(goal) & unavailable, goal)

    @preceding_source_plan
    def test_measurement_extensions_replay_the_pinned_cart_and_each_subset(self):
        receipt = (QUALITY_LEARNING_UNITS / "math-physics-learning-flow-20261215-measurement-uncertainty-v1"
                   / "k4-current-offer.successor.actual.json").read_bytes()
        self.assertEqual(hashlib.sha256(receipt).hexdigest(),
                         "934ac9df9bdf5bf5ff7094b254782f1e01bb61515edd85b1fa7f4bdf4ec00b95")
        graph = authoring.graph

        def without(units):
            disabled = {graph.MEASUREMENT_EXTENSIONS[unit] for unit in units} | extension_targets(units)
            return patch.dict(graph.GOALS, {goal: dict(graph.GOALS[goal], applicability={"jurisdiction": []})
                                           for goal in disabled})

        for filename, key in UPPER_CART_FILES.items():
            if key not in EXTENSION_VIEWS:
                continue
            path = "curricula/DE/Gymnasium/composition-views/physik/" + filename
            pin, = [r["sha256"] for r in json.loads(receipt)["viewBindings"] if r["path"] == path]
            before = json.loads(upper_cart_prior_bytes(path))
            units = EXTENSION_VIEWS[key]
            with without(units):
                cart = graph.author_cart_tasks(before)
            # At this release only SekII had the cart. The full course still
            # had the original references, before both the cart and additions.
            historical = before if filename in CROSS_STAGE_CART_FILES else cart
            self.assertEqual(hashlib.sha256(encoded(historical)).hexdigest(), pin, key)
            old = graph.role_atoms(cart)
            # Change only the jurisdiction selection. Exercise the real projector even
            # when Bremen keeps just the limits task and rounding stays in methods.
            for mask in range(1 << len(units)):
                active = [unit for i, unit in enumerate(units) if mask & (1 << i)]
                omitted = set(units) - set(active)
                with self.subTest(view=key, active=active), without(omitted):
                    result = graph.author_cart_tasks(copy.deepcopy(cart))
                    self.assertEqual(encoded(graph.author_cart_tasks(copy.deepcopy(result))), encoded(result))
                    self.assertEqual(encoded(graph.author_motion_assessments(result)), encoded(before))
                    if not omitted:
                        self.assertEqual(encoded(result), acceleration_prior_bytes(path))
                        expected = copy.deepcopy(result)
                        # S1.07 advances just the two-vector preparation in NW Sek II.
                        if filename.startswith("de-nw-sekii-"):
                            places = view_sections(expected)
                            arrow = places["physics-nw-e-supplements-d145ce4f"]["children"].pop(0)
                            self.assertEqual(arrow["goalId"], "b77a7e93-22f9-5722-a4cc-f18a149ab030")
                            self.assertIs(arrow["acquisitionPlacement"], True)
                            dest = places["physics-nw-e-topic-1115347b608c"]["children"]
                            at = [r.get("goalId") for r in dest].index("e918b31f-6f39-5dee-ade6-3617080fb24f")
                            dest.insert(at, arrow)
                        self.assertEqual(authoring.complete_authoring(copy.deepcopy(result)), expected)
                        live = self.views[filename]
                        self.assertEqual(authoring.complete_authoring(copy.deepcopy(live)), live)
                    roles = graph.role_atoms(result)
                    self.assertEqual(roles, {"target": old["target"] | extension_targets(active),
                                             "prerequisiteOnly": old["prerequisiteOnly"]})
                    for goal in roles["target"] | roles["prerequisiteOnly"]:
                        self.assertFalse(graph.prerequisites(goal) & extension_targets(omitted), goal)

                    # Build the only allowed delta on the pinned cart. Everything else,
                    # including the previous deck, methods test and all orders, stays byte-exact.
                    expected = copy.deepcopy(cart)
                    group = view_sections(expected)["physics-motion-and-acceleration"]
                    for unit in active:
                        rows = [{"kind": "goalEntry", "goalId": goal} for goal in EXTENSION_MEMBERS[unit]]
                        if unit == PREDICTION:
                            digits = {"kind": "canonicalSubtree", "goalId": ROUNDING}
                            host, = [s for s in view_sections(expected).values() if digits in s["children"]]
                            host["children"].remove(digits)
                            rows.insert(0, digits)
                        cluster = graph.GOALS[graph.MEASUREMENT_EXTENSIONS[unit]]
                        group["children"].insert(-1, {"kind": "structure", "id": unit, "label": cluster["title"],
                                                      "children": rows, "labelEn": cluster["titleEn"]})
                    order = ["physics-motion-cart", *active, "physics-motion-speed"]
                    group["childOrder"] = {"after": [{"unit": b, "after": a} for a, b in zip(order, order[1:])]}
                    self.assertEqual(encoded(result), encoded(expected))

    def test_measurement_extensions_reject_a_changed_role_foreign_card_or_broken_order(self):
        for change in ("role", "deck", "partial", "order"):
            with self.subTest(change=change):
                view = copy.deepcopy(self.views["de-hb-sekii-gk.view.json"])
                sections = view_sections(view)
                if change == "role":
                    sections[LIMITS]["children"][0]["projectionRole"] = "prerequisiteOnly"
                elif change == "deck":
                    sections[PREDICTION]["children"][2]["goalId"] = EXTENSION_MEMBERS[LIMITS][1]
                elif change == "partial":
                    sections["physics-motion-and-acceleration"]["children"].remove(sections[LIMITS])
                else:
                    sections["physics-motion-and-acceleration"]["childOrder"]["after"].pop()
                with self.assertRaisesRegex(ValueError, "Unexpected (measurement extensions|upper motion section)"):
                    authoring.graph.motion_generation_input(view)

    def test_upper_cart_replay_rejects_replaced_or_swapped_tasks(self):
        # The two tasks are direct children in the old cart. In the national course
        # two separate blocks under that folder close with tasks of their own.
        old = [MOTION_TASKS[goal] for goal in authoring.graph.MOTION_CORE[1:]]
        course = json.loads((authoring.ROOT / "scripts/config/canonical-course-physik.json").read_text())
        closings = [row["taskId"] for goal in authoring.graph.MOTION_CORE[1:] for row in course["blocks"] if goal in row["goalIds"]]
        self.assertEqual(len(set(closings)), 2)
        self.assertLessEqual(set(old), WITHDRAWN)

        def altered(original, change, task_ids):
            view = copy.deepcopy(original)
            cart = view_sections(view)["physics-motion-cart"]
            tasks = [node for node in authoring.graph.walk(cart["children"]) if node.get("goalId") in task_ids]
            self.assertEqual([node["goalId"] for node in tasks], task_ids)
            first, second = tasks
            if change == "replace":
                first["goalId"] = MEASUREMENT_TASK
            else:
                first["goalId"], second["goalId"] = second["goalId"], first["goalId"]
            return view

        for filename in UPPER_CART_FILES:
            live = self.views[filename]
            # The motion replay reads the published course, before a corrected prerequisite adds a preparation.
            published = physics_view_before_physics_course(live)
            for change in ("replace", "swap"):
                with self.subTest(view=filename, change=change, replay="motion"):
                    view = altered(published, change, old)
                    with self.assertRaisesRegex(ValueError, "Unexpected upper motion section"):
                        authoring.graph.motion_generation_input(view)
                if not live["scope"].get("jurisdiction"):
                    with self.subTest(view=filename, change=change, replay="national"):
                        view = altered(live, change, closings)
                        with self.assertRaisesRegex(ValueError, "Invalid circuit edition in " + live["viewId"]):
                            CIRCUITS.source(view)

    def test_a_corrected_goal_title_renames_its_preparation_and_nothing_else(self):
        # A goal without a section of its own has no label that repeats its title.
        named = {goal: next(((view, key) for view in self.views.values() if view["scope"].get("jurisdiction")
                             for key in view_sections(view) if key.endswith(goal)), None) for goal in CIRCUITS.titles}
        self.assertTrue(any(named.values()))
        for goal, (former, title) in CIRCUITS.titles.items():
            if not named[goal]:
                continue
            live, identifier = named[goal]
            with self.subTest(view=live["viewId"], section=identifier):
                self.assertTrue(view_sections(live)[identifier]["label"].endswith(": " + title))
                published = CIRCUITS.source(live)
                self.assertTrue(view_sections(published)[identifier]["label"].endswith(": " + former))
                self.assertEqual(CIRCUITS.author(published), live)
                other = copy.deepcopy(live)
                view_sections(other)["physics-root"]["label"] += " (neu)"
                with self.assertRaisesRegex(ValueError, "Invalid circuit edition in " + live["viewId"]):
                    CIRCUITS.source(other)

    def test_the_essentials_deck_closes_the_first_stage_that_teaches_one_of_its_goals(self):
        from generate_physics_circuit_places import ESSENTIALS
        origins = card_origins(authoring.graph.GOALS[ESSENTIALS])
        for name, view in self.views.items():
            with self.subTest(view=name):
                target = authoring.graph.role_atoms(view)["target"]
                seeds = course_seeds(target, authoring.graph.GOALS, view["scope"])
                places = [(stage, child) for root in view["rootNodes"] for stage in root.get("children", ())
                          for child in authoring.graph.walk(stage.get("children", ()))
                          if child.get("goalId") == ESSENTIALS]
                if not origins & seeds:
                    self.assertEqual(places, [])
                    continue
                (stage, entry), = places
                self.assertEqual(entry, {"kind": "goalEntry", "goalId": ESSENTIALS})
                self.assertIs(stage["children"][-1], entry)
                first = next(stage for root in view["rootNodes"] for stage in root.get("children", ())
                             if stage["kind"] == "structure"
                             and authoring.graph.role_atoms({"rootNodes": [stage]})["target"] & origins & seeds)
                self.assertIs(stage, first)
                if view["scope"].get("jurisdiction"):
                    # Without the deck the published course comes back. It adds no preparation.
                    published = CIRCUITS.source(view)
                    self.assertNotIn(ESSENTIALS, authoring.graph.role_atoms(published)["target"])

    def test_a_corrected_prerequisite_has_one_checked_receipt_per_land_view(self):
        from generate_physics_circuit_places import fingerprint, revisions, settle_revisions, undo
        receipts = revisions()
        views = {view["viewId"]: view for view in self.views.values()}
        self.assertTrue(receipts)
        self.assertTrue(all(views[key]["scope"].get("jurisdiction") for key in receipts))
        for key, receipt in receipts.items():
            with self.subTest(view=key):
                view = views[key]
                published = undo(view, receipt)
                self.assertEqual(fingerprint(published), receipt["beforeSha256"])
                # Only preparations and their order may differ. The targets of the course stay.
                targets = [authoring.graph.role_atoms(v)["target"] - {"d01eab0c-35d5-5b3f-b683-4e591dc19b00"}
                           for v in (view, published)]
                self.assertEqual(*targets)
        key, receipt = next((k, r) for k, r in receipts.items() if r["inserted"])
        view = views[key]
        with self.assertRaisesRegex(ValueError, "Invalid circuit edition in " + key):
            undo(view, dict(receipt, inserted=receipt["inserted"][1:]))
        with self.assertRaisesRegex(ValueError, "Invalid circuit places in " + key):
            undo(view, dict(receipt, inserted=[*receipt["inserted"], 10 ** 6]))
        settle_revisions({key: receipt})
        for stale in (None, dict(receipt, inserted=receipt["inserted"][1:])):
            with self.assertRaisesRegex(ValueError, "Stale receipts of corrected Physics prerequisites"):
                settle_revisions({key: stale})
        self.assertEqual(revisions(), receipts)

    def test_rolling_cart_opens_only_the_local_motion_core(self):
        intro = CART_OPENING
        tangent = "bf8517a9-142b-5789-826a-767f3b277998"
        own = [intro, "ce431132-dfc4-42c2-aff6-bd72035190f8", "cd182a3c-be23-5f5a-87f6-0898ea16cb74", "971beafa-6ba5-4c82-ac8b-7ebf66eec3dd",
               "74cc92a7-129c-5ba0-a4cc-96d89b68b458", "1e459a1b-4159-5049-84eb-9928129c1610", "092df3f3-a556-547b-a9cc-3c50e9bbedc2"]
        offered = set()
        for filename, view in self.cart_views.items():
            current = list(authoring.graph.walk(view["rootNodes"]))
            groups = [n for n in current if n.get("id") == "physics-motion-cart"]
            if not groups:
                if filename.startswith(("de-by-", "de-be-", "de-st-", "de-bb-", "de-hb-", "de-ni-", "de-nw-")):
                    self.assertFalse(any(c.get("goalId") == intro for c in current))
                continue
            with self.subTest(view=filename):
                group, = groups
                split = view["viewId"] in SPLIT_CART_VIEWS
                self.assertEqual([c["goalId"] for c in group["children"]], [intro, *own[3:]] if split else own)
                self.assertTrue(all(c.get("projectionRole") != "prerequisiteOnly" for c in group["children"]))
                self.assertEqual(sum(c.get("goalId") == intro for c in current), 1)
                for goal in own:
                    self.assertNotIn(tangent, authoring.graph.prerequisites(goal))
                parent, = [n for n in current if group in n.get("children", [])]
                children = parent["children"]
                upper = filename in UPPER_CART_FILES
                tangent_exam = upper and filename.split("-")[1] in {"st", "de", "sl", "sn", "sh", "mv"}
                if upper:
                    state = filename.split("-")[1]
                    if state == "de":
                        expected_parent = ("physics-acquisition-cb0e05ff-e47d-55e7-bd5b-f8d78f2cb91f"
                                           if view["scope"]["stage"] == "SekII" else
                                           "physics-canonical-board-topic-physics-canonical-additional-26c1e946-"
                                           "e858-57ef-a19b-d6bb295c76f4-65ddd780-0323-45d1-8f94-5e31bf28da23")
                        expected_deck = "physics-acquisition-9f2f5ab8-0ae4-5792-b831-82a05af5895c"
                    else:
                        expected_parent, expected_deck = UPPER_CART_HOSTS[state]
                    container, = [n for n in current if parent in n.get("children", [])]
                    self.assertEqual(container["id"], expected_parent)
                    self.assertEqual(parent["id"], "physics-motion-and-acceleration")
                    order = ["physics-motion-cart", *EXTENSION_VIEWS.get(view["viewId"], ()), "physics-motion-speed"]
                    self.assertEqual([n["id"] for n in children], order)
                    self.assertIs(children[0], group)
                    self.assertEqual(parent["childOrder"], {"after": [
                        {"unit": unit, "after": previous} for previous, unit in zip(order, order[1:])]})
                    speed = children[-1]
                    next_entry, following = speed["children"]
                    self.assertEqual(following["goalId"], MOTION_TASKS[tangent] if tangent_exam
                                     else "e4b38061-1f28-43ad-8371-a3e7c0e81856")
                    if not tangent_exam:
                        self.assertIs(next_entry["acquisitionPlacement"], True)
                elif filename.startswith(("de-be-", "de-bw-", "de-by-")):
                    self.assertEqual(parent["id"], "physics-motion-and-acceleration")
                    self.assertEqual([n["id"] for n in children], [group["id"], "physics-motion-speed"])
                    self.assertEqual(parent["childOrder"], {"after": [
                        {"unit": "physics-motion-speed", "after": group["id"]}]})
                    next_entry, following = children[1]["children"]
                    self.assertEqual(following["goalId"], "e4b38061-1f28-43ad-8371-a3e7c0e81856")
                    if filename == "de-by-seki.view.json":
                        self.assertEqual(next_entry["id"], "physics-required-preparation-physics-by-ph8-3")
                        next_entry, = next_entry["children"]
                    self.assertIs(next_entry["acquisitionPlacement"], True)
                elif split and view["scope"]["stage"] == "CrossStage":
                    self.assertEqual(parent["id"], "physics-motion-and-acceleration")
                    self.assertEqual([n["id"] for n in children], [group["id"], "physics-motion-speed"])
                    self.assertEqual(parent["childOrder"], {"after": [
                        {"unit": "physics-motion-speed", "after": group["id"]}]})
                    next_entry, following = children[1]["children"]
                    self.assertEqual(following, {"kind": "goalEntry", "goalId": MOTION_TASKS[tangent]})
                    parent, = [n for n in current if parent in n.get("children", [])]
                    children = parent["children"]
                    index, = [i for i, n in enumerate(children) if n.get("id") == "physics-motion-and-acceleration"]
                    acceleration = children[index + 1]
                else:
                    next_entry = children[children.index(group) + 1]
                    if split:
                        acceleration = children[children.index(group) + 2]
                if split:
                    self.assertEqual(parent["id"], EARLY_TOPICS[view["scope"]["jurisdiction"]][1])
                    self.assertEqual(acceleration["goalId"], "e4b38061-1f28-43ad-8371-a3e7c0e81856")
                    if filename == "de-st-seki.view.json":
                        self.assertEqual(acceleration.get("projectionRole"), "prerequisiteOnly")
                        self.assertIs(acceleration.get("acquisitionPlacement"), True)
                if filename in {"de-sn-seki.view.json", "de-st-seki.view.json"}:
                    self.assertEqual(next_entry["id"], "physics-required-preparation-" + parent["id"])
                    self.assertEqual(parent["childOrder"]["after"], [{"unit": next_entry["id"], "after": group["id"]}])
                    next_entry, = next_entry["children"]
                    self.assertIs(next_entry["acquisitionPlacement"], True)
                self.assertEqual(next_entry.get("goalId"), tangent)
                regular = tangent_exam or (split and view["scope"]["stage"] == "CrossStage")
                self.assertEqual(next_entry.get("projectionRole", "target"), "target" if regular else "prerequisiteOnly")
                entry = "9f2f5ab8-0ae4-5792-b831-82a05af5895c"
                owner, = [p for p in current if any(c.get("goalId") == entry for c in p.get("children", []))]
                if upper:
                    self.assertEqual(owner["id"], expected_deck)
                elif view["scope"].get("jurisdiction") == "DE-ST":
                    year, = [n for n in current if n.get("id") == "physics-st-unit-j9"]
                    self.assertIn(parent, year["children"])
                    self.assertEqual(owner["id"], "physics-st-e10-supplements-d145ce4f" if regular
                                     else "physics-st-unit-j9-practice")
                elif view["viewId"] in BW_CART:
                    self.assertEqual(owner["id"], "physics-bw-unit-j7-8-practice")
                elif not split:
                    self.assertEqual(owner["id"], "physics-by-practice-8" if filename.startswith("de-by-")
                                     else "physics-be-q-supplements-d145ce4f")
                offered.add(view["viewId"])
        material = json.loads((authoring.ROOT / "curricula/DE/Gymnasium/materials/physics/motion-cart.json").read_text())
        self.assertEqual(offered, CART_INTRODUCTION_VIEWS)
        opening = authoring.graph.GOALS[intro]
        # The catalogue field is derived. Keep its explicit didactic scope in sync
        # with the actual courses, including the Hessian opening outside these views.
        expected = {"DE-HE"} | {v["scope"]["jurisdiction"] for v in self.cart_views.values() if v["viewId"] in offered and "jurisdiction" in v["scope"]}
        self.assertEqual(set(opening["extendedData"]["applicabilityOverrides"]["jurisdiction"]), expected)
        self.assertEqual(opening["applicability"], opening["extendedData"]["applicabilityOverrides"])
        self.assertEqual(set(material["unit"]["viewIds"]), offered)
        self.assertEqual(material["unit"]["orientationGoalId"], intro)
        self.assertEqual([e["goalId"] for e in material["exercises"]], own[1::2])
        self.assertFalse(any(e.get("requiredForRegularLearning") for e in material["exercises"]))

    @preceding_source_plan
    def test_c14_replays_six_local_changes_without_changing_their_scope_or_orders(self):
        def orders(view):
            return {node["id"]: node.get("childOrder") for node in authoring.graph.walk(view["rootNodes"])
                    if node["kind"] == "structure"}

        record = json.loads(C14_PLACEMENTS.read_text())
        self.assertEqual({row["path"] for row in record["views"]}, C14_VIEWS)
        previous = kk3a_prior_view_bytes()  # Check the whole earlier receipt chain as well.
        self.assertTrue(C14_VIEWS <= previous.keys())
        for row in record["views"]:
            with self.subTest(view=row["viewId"]):
                path = authoring.ROOT / row["path"]
                raw = view_at_c14(row["path"])
                lines = raw.decode().splitlines(keepends=True)
                for hunk in reversed(row["reverseLineHunks"]):
                    start = hunk["newStart"]
                    lines[start:start + len(hunk["newLines"])] = hunk["oldLines"]
                old = json.loads("".join(lines))
                new = json.loads(raw)
                self.assertEqual(orders(old), orders(new))
                self.assertEqual(authoring.graph.role_atoms(old), authoring.graph.role_atoms(new))
                # C14 predates the narrower single-slit prerequisites. Reproduce its order
                # with its own inputs, then independently check the live result and ordering.
                with force_replay_graph():
                    self.assertEqual(authoring.complete_authoring(old), new)
                    self.assertEqual(authoring.complete_authoring(copy.deepcopy(new)), new)
                live = self.views[path.name]
                self.assertEqual(authoring.complete_authoring(copy.deepcopy(live)), live)
                ids = [n["goalId"][:8] for n in authoring.graph.walk(self.views[path.name]["rootNodes"]) if n.get("goalId")
                       and n.get("projectionRole") != "prerequisiteOnly"]
                self.assertLess(ids.index("bbee4c52"), ids.index("106417ed"))
                self.assertLess(ids.index("106417ed"), ids.index("c6355a22"))

    @preceding_source_plan
    def test_c2_restores_only_the_units_target_immediately_before_the_balance(self):
        record = json.loads(C2_PLACEMENTS.read_text())
        self.assertEqual({row["path"] for row in record["views"]}, C2_VIEWS)
        for row in record["views"]:
            with self.subTest(view=row["viewId"]):
                # C14 did not touch these six C2 views. Undo later changes before
                # checking C2's exact predecessor hash and its original placement.
                view = json.loads(view_at_c14(row["path"]))
                previous = copy.deepcopy(view)
                group, = (n for n in authoring.graph.walk(previous["rootNodes"]) if n.get("id") == row["parentId"])
                children = group["children"]
                index = row["currentIndex"]
                self.assertEqual(children[index]["goalId"], record["unitsGoalId"])
                self.assertEqual(children[index + 1]["goalId"], record["massGoalId"])
                self.assertLess(index, row["previousIndex"])
                children.insert(row["previousIndex"], children.pop(index))
                raw = (json.dumps(previous, ensure_ascii=False, indent=2) + "\n").encode()
                self.assertEqual(hashlib.sha256(raw).hexdigest(), row["previousSha256"])
                with force_replay_graph():
                    self.assertEqual(authoring.complete_authoring(previous), view)
                    self.assertEqual(authoring.complete_authoring(view), view)
                live = self.views[row["path"].split("/")[-1]]
                self.assertEqual(authoring.complete_authoring(copy.deepcopy(live)), live)

    @preceding_source_plan
    def test_force_completion_preserves_places_after_real_reconstruction_effects(self):
        def references(nodes):
            for node in nodes:
                if node["kind"] == "structure":
                    yield from references(node["children"])
                else:
                    yield nodes, node

        def structure(view, identifier):
            def find(nodes):
                for node in nodes:
                    if node["kind"] == "structure":
                        if node["id"] == identifier:
                            return node
                        result = find(node["children"])
                        if result is not None:
                            return result
                return None
            return find(view["rootNodes"])

        for filename in ("de-hb-sekii-gk.view.json", "de-mv-sekii-gk.view.json"):
            with self.subTest(view=filename):
                retained = self.views[filename]
                reconstructed = copy.deepcopy(retained)
                # Reconstruction without new owners retires the old vector
                # template into inventory. Completion must reacquire it in
                # the accepted source unit, without adding duplicate inventory.
                vector = "41d35667-0296-5f84-bc12-202ffc440be0"
                siblings, marker = next((s, n) for s, n in references(reconstructed["rootNodes"])
                                        if n.get("goalId") == vector and n.get("acquisitionPlacement"))
                siblings.remove(marker)
                reconstructed["rootNodes"][0]["children"].append(
                    {"kind": "goalEntry", "goalId": vector, "projectionRole": "prerequisiteOnly"})
                if "-mv-" in filename:
                    # Its genuine G prerequisite may be rebuilt immediately
                    # before G. Preserve the established unit preparation block.
                    weight = "9c328f68-41ed-55dd-9e02-34414a6246f2"
                    siblings, marker = next((s, n) for s, n in references(reconstructed["rootNodes"])
                                            if n.get("goalId") == weight and n.get("acquisitionPlacement"))
                    siblings.remove(marker)
                    index = next(i for i, n in enumerate(siblings)
                                 if n.get("goalId") == "77b44d13-4368-5950-a943-decb377c7302")
                    siblings.insert(index, marker)
                self.assertEqual(authoring.complete_authoring(reconstructed), retained)

        retained = self.views["de-de-gym-sekii-physics-gk.view.json"]
        reconstructed = copy.deepcopy(retained)
        arrow = "b77a7e93-22f9-5722-a4cc-f18a149ab030"
        siblings, marker = next((s, n) for s, n in references(reconstructed["rootNodes"])
                                if n.get("goalId") == arrow and n.get("acquisitionPlacement"))
        siblings.remove(marker)
        structure(reconstructed, "physics-e2-newton-and-conservation")["children"].append(marker)
        self.assertEqual(authoring.complete_authoring(reconstructed), retained,
                         "An already earlier curve preparation must not move into E.2 merely because its raw row follows B")

    def test_lower_momentum_closing_tasks_follow_the_approved_selection(self):
        offers = {
            "d8fc6295-d0db-59e5-bd90-080bbc508c3a": {"DE-HH", "DE-TH"},
            "b50e9903-58b3-520d-96bf-d5bc1fe51ebf": {"DE-BW"},
        }
        selection = json.loads((authoring.ROOT / "curricula/DE/Gymnasium/quality/learning-units/e2-impuls-newton2-bindings-20261125-v1/views/lower-closures-v4/closing-task-selection.actual.json").read_text())
        self.assertEqual(set(selection["approvedAssessmentGoalIds"]), {"d8fc6295-d0db-59e5-bd90-080bbc508c3a", "b50e9903-58b3-520d-96bf-d5bc1fe51ebf"})
        self.assertIn("d8fc6295-d0db-59e5-bd90-080bbc508c3a", authoring.graph.GOALS)
        approved = set(selection["approvedAssessmentGoalIds"])
        pairs = set()
        # The nine approved Land offers still apply. The previous national
        # views offered neither task and remain available for saved plans.
        for view in self.before_national_course.values():
            roles = authoring.graph.role_atoms(view)
            for task, states in offers.items():
                expected = task in approved and view["scope"].get("jurisdiction") in states and view["scope"]["stage"] in ("CrossStage", "SekI")
                with self.subTest(view=view["viewId"], task=task):
                    self.assertEqual(task in roles["target"], expected)
                    self.assertNotIn(task, roles["prerequisiteOnly"])
                    if expected:
                        pairs.add((view["viewId"], task))
        self.assertEqual(len(pairs), selection["expectedActualOfferCount"])

        self.assert_national_block_without_older_tasks(
            "physics-e2", "322e61ce-a7b7-50a8-926a-4905481d9350",
            skills={"53afbda1-5776-502b-8867-471975d7b766", "ecbaa101-cb10-5da3-9368-ae40ff587d74"},
            tasks=approved,
        )

    def assert_national_block_without_older_tasks(self, term, block, skills, tasks):
        # Pin the five live views independently of the course generator. Without a Land the older tasks have left
        # the course, because each block closes with a task of its own. The section they stood in went with them.
        self.assertLessEqual(tasks, WITHDRAWN)
        course = json.loads((authoring.ROOT / "scripts/config/canonical-course-physik.json").read_text())
        closing = next(row["taskId"] for row in course["blocks"] if row["id"] == block)
        national = {
            "de-de-gym-seki-physics": ("SekI", None),
            "de-de-gym-sekii-physics-gk": ("SekII", "GK"),
            "de-de-gym-sekii-physics-lk": ("SekII", "LK"),
            "de-de-gym-physics-gk": ("CrossStage", "GK"),
            "de-de-gym-physics-lk": ("CrossStage", "LK"),
        }
        live = [view for view in self.views.values() if not view["scope"].get("jurisdiction")]
        self.assertCountEqual([view["viewId"] for view in live], national.keys())
        offered = skills | {closing}
        for view in live:
            with self.subTest(view=view["viewId"], term=term):
                stage, profile = national[view["viewId"]]
                self.assertEqual((view["scope"]["stage"], view["scope"].get("courseProfile")), (stage, profile))
                roles = authoring.graph.role_atoms(view)
                self.assertEqual(roles["target"] & (offered | tasks), set() if stage == "SekI" else offered)
                self.assertFalse(roles["prerequisiteOnly"] & (offered | tasks))
                self.assertNotIn(term + "-practice", view_sections(view))
                section = f"composition:{view['viewId']}:structure:{term}-practice"
                self.assertEqual(section in WITHDRAWN, stage != "SekI")
                places = [(row["reference"]["goalId"], row["path"]) for row in ordered_reference_places(view)
                          if row["reference"].get("goalId") in offered | tasks]
                path = () if stage == "SekI" else ("physics-root", "physics-sekii-" + profile.lower(), term, block)
                self.assertCountEqual(places, [(goal, path) for goal in offered] if path else [])

    @preceding_source_plan
    def test_lower_momentum_closures_add_no_missing_preparation(self):
        covered = {"d8fc6295-d0db-59e5-bd90-080bbc508c3a": "53afbda1-5776-502b-8867-471975d7b766",
                   "b50e9903-58b3-520d-96bf-d5bc1fe51ebf": "ecbaa101-cb10-5da3-9368-ae40ff587d74"}
        for state, task in (("BW", "b50e9903-58b3-520d-96bf-d5bc1fe51ebf"), ("HH", "d8fc6295-d0db-59e5-bd90-080bbc508c3a"), ("TH", "d8fc6295-d0db-59e5-bd90-080bbc508c3a")):
            view = self.views[f"de-{state.lower()}-seki.view.json"]
            seeds = authoring.graph.role_atoms(view)["target"] - covered.keys() - arrow_delta(view, authoring.graph.role_atoms(view))
            basis = seeds | {p for seed in seeds for p in authoring.graph.prerequisites(seed)}
            goal = authoring.graph.GOALS[task]
            self.assertEqual(goal["requires"], [covered[task]])
            self.assertEqual(goal["examData"]["coveredGoalIds"], [covered[task]])
            self.assertEqual(authoring.graph.prerequisites(task) - basis, set())
            binding = authoring.SOURCE_PLAN["reviewedLowerAssessmentBindings"][state]["assessments"][task]
            for key in ("independentReview", "offerReview"):
                self.assertTrue((authoring.ROOT / binding[key]).is_file(), binding[key])
            # A reviewed offer cannot import an absent competency to make its complete task fit.
            missing = next(identifier for identifier, data in sorted(authoring.graph.GOALS.items())
                           if identifier not in basis and identifier not in covered and not data.get("contains"))
            forged = copy.deepcopy(goal)
            forged["requires"] = [covered[task], missing]
            plan = copy.deepcopy(authoring.SOURCE_PLAN)
            plan["reviewedLowerAssessmentBindings"][state]["assessments"][task]["requires"] = forged["requires"]
            with patch.dict(authoring.graph.GOALS, {task: forged}), patch.object(authoring, "SOURCE_PLAN", plan):
                authoring.graph.prerequisites.cache_clear()
                try:
                    result, report = authoring.lower_excerpt(self.views[f"de-{state.lower()}-lk.view.json"], seeds)
                    self.assertNotIn(task, authoring.graph.role_atoms(result)["target"])
                    self.assertNotIn(missing, report["learningBasisAtomicGoalIds"])
                    self.assertTrue(any(row["goalId"] == task and missing in row["missingActualPreparation"]
                                        for row in report["inactiveReviewedLowerAssessments"]))
                finally:
                    authoring.graph.prerequisites.cache_clear()

    def test_momentum_reference_pin_and_exact_energy_arrow_successors_preserve_places_and_order(self):
        path = authoring.ROOT / "curricula/DE/Gymnasium/quality/learning-units/e2-impuls-newton2-bindings-20261125-v1/views/lower-closures-v4/baseline-reference-places.actual.json"
        baseline = json.loads(path.read_text())
        successor = json.loads((authoring.ROOT / "curricula/DE/Gymnasium/quality/learning-units/"
            "physics-e2-energy-derivation-20261126-v1/routes/h-reference-place-successor.actual.json").read_text())
        self.assertEqual(successor["predecessorSha256"], hashlib.sha256(path.read_bytes()).hexdigest())
        self.assertEqual(successor["viewCount"], 90)
        successors = {row["path"]: row for row in successor["views"]}
        self.assertEqual(len(successors), successor["changedViewCount"])
        self.assertTrue(set(successors) <= {row["path"] for row in baseline["views"]})
        additions = {"d8fc6295-d0db-59e5-bd90-080bbc508c3a"}
        self.assertEqual(len(baseline["views"]), 90)
        a2_path = authoring.ROOT / "curricula/DE/Gymnasium/quality/learning-units/physics-directed-quantity-arrows-20261126-v1/routes/n-reference-place-successor.actual.json"
        a2 = json.loads(a2_path.read_text())
        self.assertEqual(a2['predecessorPath'], 'curricula/DE/Gymnasium/quality/learning-units/physics-e2-energy-derivation-20261126-v1/routes/h-reference-place-successor.actual.json')
        self.assertEqual(a2['baselinePath'], 'curricula/DE/Gymnasium/quality/learning-units/physics-directed-quantity-arrows-20261126-v1/routes/n-final-90-reference-places.actual.json.gz')
        self.assertEqual(a2['baseCommit'], 'eb77c4fb68')
        self.assertEqual(a2['changedViewCount'], 90)
        self.assertEqual(a2['predecessorSha256'], hashlib.sha256((authoring.ROOT / a2['predecessorPath']).read_bytes()).hexdigest())
        a2_bytes = (authoring.ROOT / a2['baselinePath']).read_bytes()
        self.assertEqual(a2['baselineSha256'], hashlib.sha256(a2_bytes).hexdigest())
        a2_baseline = {r['path']: r for r in json.loads(gzip.decompress(a2_bytes))['views']}
        a2_rows = {r['path']: r for r in a2['views']}
        self.assertEqual(a2['viewCount'], 90)
        self.assertEqual(len(a2_rows), a2['changedViewCount'])
        w1_path = W1_ROUTES / "reference-place-successor.actual.json"
        w1 = json.loads(w1_path.read_text())
        self.assertEqual(w1['predecessorPath'], str(a2_path.relative_to(authoring.ROOT)))
        self.assertEqual(w1['predecessorSha256'], hashlib.sha256(a2_path.read_bytes()).hexdigest())
        self.assertEqual(w1['viewCount'], 90)
        w1_rows = {r['path']: r for r in w1['views']}
        self.assertEqual(set(w1_rows), set(a2_baseline))
        w1_snapshots = {}
        for kind, field in [('before', 'baseline'), ('after', 'current')]:
            payload = (authoring.ROOT / w1[field + 'Path']).read_bytes()
            self.assertEqual(hashlib.sha256(payload).hexdigest(), w1[field + 'Sha256'])
            w1_snapshots[kind] = {r['path']: r for r in json.loads(gzip.decompress(payload))['views']}
            self.assertEqual(set(w1_snapshots[kind]), set(w1_rows))
        historical_views = retained_w1_views()
        self.assertEqual(set(historical_views), set(w1_rows))
        for row in baseline["views"]:
            raw = historical_views[row["path"]]
            view = json.loads(raw)
            current_references = [
                reference for reference in ordered_reference_places(view)
                if reference["reference"].get("goalId") not in additions
            ]
            encoded = lambda r: json.dumps(r, ensure_ascii=True, sort_keys=True, separators=(',', ':'))
            current = w1_rows[row['path']]
            self.assertEqual(encoded(current_references), encoded(w1_snapshots['after'][row['path']]['references']))
            self.assertEqual(hashlib.sha256(raw).hexdigest(), current['currentSourceSha256'])
            self.assertEqual(len(current_references), current['afterReferenceCount'])
            self.assertEqual(hashlib.sha256(encoded(current_references).encode()).hexdigest(), current['afterOrderedReferencePlacesSha256'])
            before_w1 = w1_snapshots['before'][row['path']]['references']
            self.assertEqual(len(before_w1), current['beforeReferenceCount'])
            self.assertEqual(hashlib.sha256(encoded(before_w1).encode()).hexdigest(), current['beforeOrderedReferencePlacesSha256'])
            before_count = collections.Counter(map(encoded, before_w1))
            after_count = collections.Counter(map(encoded, current_references))
            self.assertEqual(after_count - before_count, collections.Counter(map(encoded, current['addedExactReferences'])))
            self.assertEqual(before_count - after_count, collections.Counter(map(encoded, current['removedExactReferences'])))
            self.assertEqual(encoded([r for r in before_w1 if r['reference'].get('projectionRole','target')!='prerequisiteOnly']), encoded([r for r in current_references if r['reference'].get('projectionRole','target')!='prerequisiteOnly' and r['reference'].get('goalId') not in {'6ba20688-8cbf-5db1-bda8-346893798d2f','77b44d13-4368-5950-a943-decb377c7302','d513289a-80a3-5e48-95d3-5791736cddba','4af06e7e-c566-566d-bc99-53ada98fbf0e'}]), 'Every old regular reference place and relative order is exact')
            self.assertEqual(current['beforeOrderedReferencePlacesSha256'], a2_rows[row['path']]['afterOrderedReferencePlacesSha256'])
            # Keep every older pin exact: replay A2 against its sealed W1 input,
            # and check the retained source independently against the named W1 successor.
            current_references = before_w1
            references = [r for r in a2_baseline[row['path']]['references'] if r['reference'].get('goalId') not in additions]
            if row['path'] in a2_rows:
                exact = a2_rows[row['path']]
                encoded = lambda r: json.dumps(r, ensure_ascii=True, sort_keys=True, separators=(',', ':'))
                current_digest = hashlib.sha256(encoded(current_references).encode()).hexdigest()
                self.assertEqual(len(current_references), exact['afterReferenceCount'])
                self.assertEqual(current_digest, exact['afterOrderedReferencePlacesSha256'])
                before_count = collections.Counter(map(encoded, references))
                after_count = collections.Counter(map(encoded, current_references))
                self.assertEqual(after_count - before_count, collections.Counter(map(encoded, exact['addedExactReferences'])))
                self.assertEqual(before_count - after_count, collections.Counter(map(encoded, exact['removedExactReferences'])))
            else:
                self.assertEqual(current_references, references)
            digest = hashlib.sha256(json.dumps(references, ensure_ascii=True, sort_keys=True,
                                               separators=(",", ":")).encode()).hexdigest()
            if row['path'] in a2_rows:
                self.assertEqual(len(references), a2_rows[row['path']]['beforeReferenceCount'])
                self.assertEqual(digest, a2_rows[row['path']]['beforeOrderedReferencePlacesSha256'])
            with self.subTest(view=view["viewId"]):
                current = successors.get(row["path"])
                if current is None:
                    self.assertEqual(len(references), row["referenceCount"])
                    self.assertEqual(digest, row["orderedReferencePlacesSha256"])
                else:
                    # The predecessor remains an exact gate: N is a reviewed
                    # successor with its complete reference delta, not a hash
                    # exception or an erasure of the immutable H evidence.
                    self.assertEqual(current["beforeReferenceCount"], row["referenceCount"])
                    self.assertEqual(current["beforeOrderedReferencePlacesSha256"], row["orderedReferencePlacesSha256"])
                    self.assertTrue(current["addedExactReferences"] or current["removedExactReferences"] or current["changedOrderPositions"])
                    self.assertEqual(len(references), current["afterReferenceCount"])
                    self.assertEqual(digest, current["afterOrderedReferencePlacesSha256"])

    def test_h2_exact_math_preparation_place_successor(self):
        # 84 views replayed by H2, the lower-stage G9 view passed through from PS with the bytes P1 bound, and three
        # Baden-Wuerttemberg views (gk, seki, sekii-gk) that KK3 (a) changed and no record between it and H2 replays.
        self.assertEqual(len(h2_prior_view_bytes()), 88)
        # #428 replays its 22 views from the bytes KK3 (a) left (15 of them KK3 (a) changed too) and passes on the other
        # 41 views KK3 (a) changed; the diode package replays its eight views and passes on all of them.
        bell_paths = {row["path"] for row in json.loads(BELL_PLACEMENTS.read_text())["views"]}
        self.assertEqual(set(k428_prior_view_bytes()), C14_VIEWS | C2_VIEWS | bell_paths | K428_VIEWS | KK3A_VIEWS | CASE7_VIEWS)
        self.assertEqual(len(KK3A_VIEWS - K428_VIEWS), 41)
        admitted = [row for row in json.loads(KK3A_PLACEMENTS.read_text())["views"] if row.get("admittedTargetGoalIds")]
        self.assertEqual(len(admitted), 36)
        self.assertEqual({goal for row in admitted for goal in row["admittedTargetGoalIds"]}, set(KK3A_ADMITTED_TASKS))
        self.assertEqual(set(diode_task_prior_view_bytes()), C14_VIEWS | C2_VIEWS | bell_paths | DIODE_TASK_VIEWS | K428_VIEWS | KK3A_VIEWS | CASE7_VIEWS)
        # Case 6 replays its 63 views from the bytes the diode package left and passes on the four diode views, the
        # two #428 views and the 15 KK3 (a) views it did not change; KK replays its 15 views from the bytes case 6
        # left; 11 of them case 6 changed too.
        # The Bell replay also carries back the three Bavarian GK/SekI files that the older 84 did not touch.
        bavarian_bell_paths = {f"curricula/DE/Gymnasium/composition-views/physik/{name}.view.json"
                               for name in ("de-by-gk", "de-by-seki", "de-by-sekii-gk")}
        for prior in (k6_prior_view_bytes(), kk_prior_view_bytes()):
            self.assertTrue(bavarian_bell_paths <= set(prior))
            self.assertEqual(len(set(prior) - bavarian_bell_paths), 84)
        self.assertEqual(set(ps_prior_view_bytes()), set(kk_prior_view_bytes()) | PS_VIEWS)
        pilot = {row["path"]: row["currentSourceSha256"] for row in json.loads(HE_P1_PLACEMENTS.read_text())["views"]}
        self.assertEqual(hashlib.sha256(h2_prior_view_bytes()[HE_SEKI_G9]).hexdigest(), pilot[HE_SEKI_G9])

    @preceding_source_plan
    def test_h1_exact_task_place_successor(self):
        receipt = json.loads(H1_PLACEMENTS.read_text())
        self.assertEqual(receipt["predecessorPath"], str(HE_P1_PLACEMENTS.relative_to(authoring.ROOT)))
        self.assertEqual(receipt["predecessorSha256"], hashlib.sha256(HE_P1_PLACEMENTS.read_bytes()).hexdigest())
        prior = {row["path"]: row for row in json.loads(HE_P1_PLACEMENTS.read_text())["views"]}
        archive = (authoring.ROOT / receipt["retainedPilotViewsPath"]).read_bytes()
        self.assertEqual(hashlib.sha256(archive).hexdigest(), receipt["retainedPilotViewsSha256"])
        frozen = json.loads(gzip.decompress(archive))
        expected_paths = {path for path in prior if h1_promoted_goals(self.views[path.rsplit("/", 1)[1]])}
        self.assertEqual(set(frozen), expected_paths)
        self.assertEqual({row["path"] for row in receipt["views"]}, expected_paths)
        self.assertEqual(len(expected_paths), 2)
        for row in receipt["views"]:
            with self.subTest(view=row["viewId"]):
                raw = h2_prior_view_bytes().get(row["path"], preceding_circuit_bytes(row["path"]))
                old = frozen[row["path"]].encode()
                self.assertEqual(hashlib.sha256(old).hexdigest(), row["previousSha256"])
                self.assertEqual(row["previousSha256"], prior[row["path"]]["currentSourceSha256"])
                self.assertEqual(hashlib.sha256(raw).hexdigest(), row["currentSha256"])
                before, after = map(json.loads, (old, raw))
                promoted = h1_promoted_goals(after)
                self.assertEqual(set(row["promotedGoalIds"]), promoted)
                pairs = [authoring.graph.H1_CHARGE_PAIR]
                tasks = {task for _, task in pairs}
                self.assertEqual(set(row["movedTaskIds"]), tasks)
                affected = promoted | tasks
                # The entire path/reference sequence outside the approved pairs
                # is unchanged; the exact pair deltas are separately recorded.
                def partition(view):
                    refs = ordered_reference_places(view)
                    return ([r for r in refs if r["reference"]["goalId"] in affected],
                            [r for r in refs if r["reference"]["goalId"] not in affected])
                former, other_former = partition(before)
                current, other_current = partition(after)
                self.assertEqual(json.loads(json.dumps(former)), row["beforeReferences"])
                self.assertEqual(json.loads(json.dumps(current)), row["afterReferences"])
                self.assertEqual(other_former, other_current)
                before_roles, after_roles = map(authoring.graph.role_atoms, (before, after))
                self.assertEqual(after_roles["target"], before_roles["target"] | promoted)
                self.assertEqual(after_roles["prerequisiteOnly"], before_roles["prerequisiteOnly"] - promoted)
                self.assertEqual(len(current), len(affected))
                for goal, task in pairs:
                    pair_refs = [r for r in current if r["reference"]["goalId"] in (goal, task)]
                    self.assertEqual(len(pair_refs), 2)
                    self.assertEqual(pair_refs[0]["path"], pair_refs[1]["path"])
                    self.assertEqual(pair_refs[0]["path"][-1], authoring.graph.H1_ELECTRIC_FIELD)
                    self.assertTrue(all(r["reference"].get("projectionRole") != "prerequisiteOnly"
                                        and not r["reference"].get("acquisitionPlacement") for r in pair_refs))
                live = json.loads(preceding_circuit_bytes(row["path"]))
                self.assertEqual(authoring.graph.generate_complete(live)[0], live)


    def test_planar_vector_successor_preserves_regular_places_and_matches_actual_course_demand(self):
        successor = json.loads(V1_PLACEMENTS.read_text())
        predecessor = W1_ROUTES / "reference-place-successor.actual.json"
        self.assertEqual(successor["predecessorPath"], str(predecessor.relative_to(authoring.ROOT)))
        self.assertEqual(successor["predecessorSha256"], hashlib.sha256(predecessor.read_bytes()).hexdigest())
        # The Hessian pilot continues V1: its record binds V1, the current bytes of all views, the added
        # unit goals and each moved regular reference with its new place; nothing else may change.
        pilot = json.loads(HE_P1_PLACEMENTS.read_text())
        self.assertEqual(pilot["predecessorPath"], str(V1_PLACEMENTS.relative_to(authoring.ROOT)))
        self.assertEqual(pilot["predecessorSha256"], hashlib.sha256(V1_PLACEMENTS.read_bytes()).hexdigest())
        self.assertEqual(set(pilot["addedGoalIds"]), authoring.graph.placed_unit_goals())
        self.assertEqual([row["path"] for row in pilot["views"]], [row["path"] for row in successor["views"]])
        h1 = json.loads(H1_PLACEMENTS.read_text())
        archive = (authoring.ROOT / h1["retainedPilotViewsPath"]).read_bytes()
        self.assertEqual(hashlib.sha256(archive).hexdigest(), h1["retainedPilotViewsSha256"])
        frozen_pilot = json.loads(gzip.decompress(archive))
        moved = {(move["path"], move["goalId"]): tuple(move["toPath"]) for move in pilot["moves"]}
        moved_ids = {goal for _, goal in moved}
        previous = retained_w1_views()
        self.assertEqual(len(successor["views"]), len(previous))
        self.assertEqual({row["path"] for row in successor["views"]}, set(previous))
        for row, v1_row in zip(pilot["views"], successor["views"]):
            with self.subTest(view=row["path"]):
                live_raw = (authoring.ROOT / row["path"]).read_bytes()
                # H2 never touched national Sek I. Its later measurement regrouping
                # has its own byte-pinned predecessor. Check live demand below.
                raw = (frozen_pilot[row["path"]].encode() if row["path"] in frozen_pilot
                       else h2_prior_view_bytes().get(row["path"]) or upper_cart_prior_bytes(row["path"]))
                self.assertEqual(hashlib.sha256(raw).hexdigest(), row["currentSourceSha256"])
                view = json.loads(raw)
                references = ordered_reference_places(view)
                def regular(items, delta):
                    return [item for item in items
                            if item["reference"].get("projectionRole") != "prerequisiteOnly"
                            and not (delta and item["reference"].get("goalId") in set(pilot["addedGoalIds"]) | moved_ids)]
                changed = row["currentSourceSha256"] != v1_row["currentSourceSha256"]
                self.assertEqual(regular(references, changed),
                                 regular(ordered_reference_places(json.loads(previous[row["path"]])), changed))
                for item in regular(references, False):
                    key = (row["path"], item["reference"].get("goalId"))
                    if changed and key[1] in moved_ids:
                        self.assertEqual(tuple(item["path"]), moved[key])
                # The vector-demand invariant continues to hold on the live H1
                # view; the preceding V1/P1 historical checks use frozen bytes.
                view = json.loads(live_raw)
                references = ordered_reference_places(view)
                targets = authoring.graph.role_atoms(view)["target"]
                seeds = course_seeds(targets, authoring.graph.GOALS, view["scope"])
                demanded = V1_VECTOR_GOALS & {p for goal in seeds for p in authoring.graph.prerequisites(goal)}
                self.assertFalse(V1_VECTOR_GOALS & targets)
                marked = [ref["reference"]["goalId"] for ref in references
                          if ref["reference"].get("goalId") in V1_VECTOR_GOALS
                          and ref["reference"].get("acquisitionPlacement") is True]
                self.assertCountEqual(marked, demanded)

    def test_momentum_target_routes_and_uncovered_electives(self):
        for view in self.before_national_course.values():
            with self.subTest(view=view["viewId"]):
                momentum_delta(view, authoring.graph.role_atoms(view))
        for state in ("BE", "BB"):
            decision = authoring.SOURCE_PLAN["reviewedMomentumBindings"]["excludedElectives"][state]
            self.assertEqual(decision["pages"], [17, 21])
            self.assertEqual(decision["schoolForms"], (["Integrierte Sekundarschule", "Gemeinschaftsschule"] if state == "BE" else ["Gesamtschule", "berufliches Gymnasium"]))
        # No national official target is invented from the canonical catalog.
        for view in self.before_national_course.values():
            if view["scope"].get("jurisdiction", "DE") in ("DE", "DE-BE", "DE-BB", "DE-NI"):
                self.assertFalse(authoring.graph.role_atoms(view)["target"] & MOMENTUM_IDS)

    def test_new_momentum_primary_source_pin_fails_closed(self):
        broken = copy.deepcopy(authoring.SOURCE_PLAN)
        target = next(row for row in broken["reviewedMomentumBindings"]["targets"] if row["state"] == "BW")
        target["sourceSha256"] = "0" * 64
        with patch.object(authoring, "SOURCE_PLAN", broken):
            with self.assertRaisesRegex(ValueError, "Reviewed momentum primary source changed"):
                authoring.momentum_source_plan(self.views["de-bw-gk.view.json"], {}, {})

    def test_by_conservation_source_correction_does_not_reclassify_its_old_consumer(self):
        correction = authoring.SOURCE_PLAN["reviewedMomentumBindings"]["sourceAssignmentCorrections"]["BY"]
        self.assertEqual((correction["goalId"], correction["sourceTopicCode"], correction["sourceYear"]),
                         ("839ecc8f-3a60-418b-bc92-64bfeef33824", "Ph10.2", 10))
        self.assertEqual(correction["retainedEarlierConsumerGoalId"], "e790de73-f8e5-4027-bc05-9f12a0e8c9cb")
        # The source assignment and both targets stay. The earlier graph
        # reached conservation first. Computing a force impulse now only
        # needs individual momenta, the resultant and a diagram's area.
        consumer = correction["retainedEarlierConsumerGoalId"]
        self.assertIn(correction["goalId"], CIRCUITS.previous[consumer]["requires"])
        self.assertEqual(authoring.graph.GOALS[consumer]["requires"], [
            "53afbda1-5776-502b-8867-471975d7b766",
            "5f289cdc-fda1-4058-b44f-041ba1398e79",
            "87c55be5-06a9-41e2-a0d4-c60f7c8b8078",
        ])
        self.assertNotIn(correction["goalId"], authoring.graph.prerequisites(consumer))
        for filename in ("de-by-gk.view.json", "de-by-lk.view.json", "de-by-seki.view.json"):
            roles = authoring.graph.role_atoms(self.views[filename])
            self.assertTrue({correction["goalId"], correction["retainedEarlierConsumerGoalId"]} <= roles["target"])

    def test_new_momentum_content_has_its_own_mechanics_heading(self):
        imp = "53afbda1-5776-502b-8867-471975d7b766"
        for state, unit, profiles in (("sl", "e", ("gk", "lk")), ("sn", "q11", ("lk",))):
            for profile in profiles:
                for stage in ("", "-sekii"):
                    view = self.views[f"de-{state}{stage}-{profile}.view.json"]
                    group = next(n for n in authoring.graph.walk(view["rootNodes"]) if n.get("id") == f"physics-{state}-{unit}-momentum-preparation")
                    shared = state == "sl" and stage == "-sekii"
                    self.assertEqual(group["label"], "Einstieg und mechanische Grundlagen" if shared else "Mechanische Grundlage: Impulse zweier Körper")
                    if shared:
                        self.assertIn("5c44b9ba-9b05-4774-95d5-073230d3fc4f", authoring.graph.role_atoms({"rootNodes": [group]})["target"])
                    self.assertIn(imp, authoring.graph.role_atoms({"rootNodes": [group]})["target"])
                    self.assertNotIn("Kern", group["label"])
                    self.assertNotIn("Relativität", group["label"])

    def test_heading_repair_preserves_all_preexisting_acquisition_places(self):
        base = authoring.ROOT / "curricula/DE/Gymnasium/quality/learning-units/e2-impuls-newton2-bindings-20261125-v1/views"
        predecessor = json.loads((base / "source-review-predecessors/rejected-pairs.actual.json").read_text())
        def references(view):
            found = {}
            def visit(nodes, trail=()):
                for node in nodes:
                    if node["kind"] == "structure":
                        visit(node["children"], (*trail, node["id"]))
                    else:
                        found.setdefault(node["goalId"], []).append((trail, node["kind"],
                            node.get("projectionRole", "target"), node.get("acquisitionPlacement") is True))
            visit(view["rootNodes"])
            return found
        for row in predecessor["pairs"]:
            payload = {}
            for label, pin in row["pair"].items():
                raw = (base / pin["path"]).read_bytes()
                self.assertEqual(hashlib.sha256(raw).hexdigest(), pin["sha256"])
                payload[label] = references(json.loads(raw))
            allowed = {"53afbda1-5776-502b-8867-471975d7b766"}
            # N adds exactly these two source-bound references. The retained
            # negative acquisition-wrapper fixture must still fail for every
            # preexisting goal and preparation place.
            allowed.update(ENERGY_DERIVATION_IDS)
            allowed.update({"6ba20688-8cbf-5db1-bda8-346893798d2f","77b44d13-4368-5950-a943-decb377c7302","d513289a-80a3-5e48-95d3-5791736cddba","4af06e7e-c566-566d-bc99-53ada98fbf0e"})
            # A2's only new references are the explicit arrow acquisition
            # and own K4. Their complete exact delta is independently sealed
            # above; every preexisting place and negative fixture stays exact.
            allowed.update({"b77a7e93-22f9-5722-a4cc-f18a149ab030", "2569d84a-5bf1-542b-bc43-6ade1df971c4"})
            if "-sekii-" in row["viewFile"]:
                allowed.add("5c44b9ba-9b05-4774-95d5-073230d3fc4f")
            retained = lambda data: {k:v for k,v in data.items() if k not in allowed}
            with self.subTest(view=row["viewFile"]):
                self.assertNotEqual(retained(payload["before-heading"]), retained(payload["rejected-acquisition-rebuild"]),
                    "the retained negative fixture must detect the actual acquisition-wrapper regression")
                retained_path = "curricula/DE/Gymnasium/composition-views/physik/" + row["viewFile"]
                w1_view = json.loads(retained_w1_views()[retained_path])
                self.assertEqual(retained(payload["before-heading"]), retained(references(w1_view)))

    @preceding_source_plan
    def test_sn_shared_newton_topic_keeps_goal_specific_source_passages(self):
        _, report = authoring.generate_source_land(self.views["de-sn-lk.view.json"])
        expected = {"53afbda1-5776-502b-8867-471975d7b766": [57],
                    "ecbaa101-cb10-5da3-9368-ae40ff587d74": [57, 58],
                    "059c1adc-e4d2-5222-a923-15abc417d59f": [58]}
        for goal, pages in expected.items():
            with self.subTest(goal=goal):
                passages = report["sourceAssignments"][goal]["sourcePassages"]
                self.assertEqual(len(passages), 1)
                self.assertEqual(passages[0]["canonicalGoalId"], goal)
                self.assertEqual(passages[0]["pages"], pages)
        imp = report["sourceAssignments"]["53afbda1-5776-502b-8867-471975d7b766"]["sourcePassages"][0]
        self.assertNotIn("tangent", imp["boundary"].lower())
        self.assertNotIn("differential", imp["boundary"].lower())

    def test_momentum_derivation_moves_and_actual_preparation_chain(self):
        proof = "f524f05c-4456-4fc3-a1f7-f40741fc1f16"
        rate = "059c1adc-e4d2-5222-a923-15abc417d59f"
        math = "b1dcc191-d046-50de-984a-ee5c17157628"
        self.assertIn(rate, authoring.graph.GOALS[proof]["requires"])
        self.assertIn(math, authoring.graph.GOALS[rate]["requires"])
        for state, unit, label in (("st", "physics-st-unit-q11-12", "Herleitung der Impulserhaltung nach den Analysisgrundlagen"), ("sn", "physics-sn-unit-q11", "Herleitung der Impulserhaltung nach der Differentialform")):
            for name in (f"de-{state}-lk.view.json", f"de-{state}-sekii-lk.view.json"):
                view = self.views[name]
                node = next(n for n in authoring.graph.walk(view["rootNodes"]) if n.get("id") == unit)
                groups = [n for n in authoring.graph.walk(node["children"]) if n.get("label") == label]
                self.assertEqual(len(groups), 1)
                self.assertIn(proof, authoring.graph.role_atoms({"rootNodes": groups})["target"])
                learning = {n.get("goalId") for n in authoring.graph.walk(node["children"]) if n.get("acquisitionPlacement") is True or n.get("projectionRole") != "prerequisiteOnly"}
                self.assertIn(rate, learning)

    @preceding_source_plan
    def test_two_motions_identity_delta_cannot_widen_hide_or_demote_the_frozen_authority(self):
        view = self.views["de-he-gk.view.json"]
        baseline = self.authorities[view["viewId"]]
        roles = authoring.graph.role_atoms(view)
        retained_authority_seeds(view, roles, baseline)
        missing = copy.deepcopy(roles)
        missing["target"].remove(CURRENT_TWO_MOTIONS_ID)
        with self.assertRaisesRegex(AssertionError, "successor view set"):
            retained_authority_seeds(view, missing, baseline)
        for role in ("target", "prerequisiteOnly"):
            changed = copy.deepcopy(roles)
            changed[role].add(HISTORICAL_TWO_MOTIONS_ID)
            with self.subTest(historical_role=role), self.assertRaisesRegex(AssertionError, "historical two-motions"):
                retained_authority_seeds(view, changed, baseline)
        demoted = copy.deepcopy(roles)
        demoted["prerequisiteOnly"].add(CURRENT_TWO_MOTIONS_ID)
        with self.assertRaisesRegex(AssertionError, "support role"):
            retained_authority_seeds(view, demoted, baseline)
        outside = self.views["de-he-seki-g8.view.json"]
        widened = authoring.graph.role_atoms(outside)
        widened["target"].add(CURRENT_TWO_MOTIONS_ID)
        with self.assertRaisesRegex(AssertionError, "successor view set"):
            retained_authority_seeds(outside, widened, self.authorities[outside["viewId"]])

    @preceding_source_plan
    def test_mixed_motion_retirement_cannot_return_or_take_another_seed_with_it(self):
        self.assertTrue(RETIRED_MIXED_MOTION_OFFER_VIEWS <= set(self.authorities))
        self.assertEqual({view["viewId"] for view in self.views.values()} & RETIRED_MIXED_MOTION_OFFER_VIEWS,
                         RETIRED_MIXED_MOTION_OFFER_VIEWS)
        view = self.views["de-bb-gk.view.json"]
        baseline = self.authorities[view["viewId"]]
        roles = authoring.graph.role_atoms(view)
        retained_authority_seeds(view, roles, baseline)
        for role in ("target", "prerequisiteOnly"):
            returned = copy.deepcopy(roles)
            returned[role].add(RETIRED_MIXED_MOTION_ID)
            with self.subTest(returned_role=role), self.assertRaisesRegex(AssertionError, "retired mixed E.1"):
                retained_authority_seeds(view, returned, baseline)
        # A further seed that leaves together with the exam is not covered by the retirement.
        further = copy.deepcopy(roles)
        further["target"].remove("7c0b94b9-2af7-59d4-bfae-278a3418f6a8")
        with self.assertRaisesRegex(AssertionError, "fingerprint changed"):
            retained_authority_seeds(view, further, baseline)
        # A view that never offered the exam gets no restored seed.
        outside = self.views["de-by-gk.view.json"]
        self.assertNotIn(outside["viewId"], RETIRED_MIXED_MOTION_OFFER_VIEWS)
        retained_authority_seeds(outside, authoring.graph.role_atoms(outside), self.authorities[outside["viewId"]])

    def test_guided_openings_are_targets_only_in_the_eight_reviewed_views(self):
        self.assertEqual(len(self.views), 90)
        for view in self.views.values():
            with self.subTest(view=view["viewId"]):
                roles = authoring.graph.role_atoms(view)
                expected = HESSEN_GUIDED_OPENINGS if view["viewId"] in HESSEN_GUIDED_OPENING_VIEWS else set()
                self.assertEqual(roles["target"] & HESSEN_GUIDED_OPENINGS, expected)
                self.assertFalse(roles["prerequisiteOnly"] & HESSEN_GUIDED_OPENINGS)

    def test_energy_derivation_has_exactly_fourteen_regular_source_routes(self):
        offered = []
        for view in self.before_national_course.values():
            expected = energy_derivation_delta(view, authoring.graph.role_atoms(view))
            if expected:
                offered.append(view["viewId"])
        self.assertEqual(len(offered), 14)
        declared = json.loads((authoring.ROOT / "scripts/generate_laender_physics_stage_views.memberships.json").read_text())["energyDerivationSourceAdditions"]
        self.assertEqual(set(offered), set(declared["views"]))
        self.assertTrue(all(set(value) == ENERGY_DERIVATION_IDS for value in declared["views"].values()))
        task = authoring.graph.GOALS["e0085acf-af64-5c73-8abf-85a5bbfbdaa6"]
        self.assertEqual(task["requires"], ["2d3f849e-20b1-5b3e-90d0-63d98c6b2b1b"])
        self.assertEqual(task["examData"]["coveredGoalIds"], task["requires"])
        self.assertEqual(task["examData"]["reviewStatus"], "released")
        changed = copy.deepcopy(task)
        changed["requires"] = ["7eeff2de-6015-49a6-a96e-a488d886dc9f"]
        with patch.dict(authoring.graph.GOALS, {task["id"]: changed}):
            with self.assertRaisesRegex(ValueError, "ordinary assessment contract"):
                authoring.admit_energy_derivation_targets(self.before_national_course["de-sl-gk.view.json"])

    def test_energy_derivation_primary_source_and_hessen_mapping_are_exact(self):
        broken = copy.deepcopy(authoring.SOURCE_PLAN)
        target = next(row for row in broken["reviewedEnergyDerivationBindings"]["targets"] if row["state"] == "SL")
        target["sourceSha256"] = "0" * 64
        with patch.object(authoring, "SOURCE_PLAN", broken):
            with self.assertRaisesRegex(ValueError, "energy derivation primary source changed"):
                authoring.energy_derivation_source_plan(self.views["de-sl-gk.view.json"], {}, {})
        mapping = json.loads((authoring.ROOT / "curricula/DE/Gymnasium/mapping/DE-HE/upper-secondary/"
            "hessen_physics_upper_secondary_source_extraction_to_canonical_physics.review.json").read_text())
        source_id = "he-phys-sekii-e-2-b07-a01-826de721"
        self.assertEqual([(r["canonicalGoalId"], r["matchType"]) for r in mapping["mappings"] if r["legacyGoalId"] == source_id],
            [("2d3f849e-20b1-5b3e-90d0-63d98c6b2b1b", "exact")])

    @preceding_source_plan
    def test_original_full_authorities_keep_exact_seed_sets_and_old_support_roles(self):
        self.assertTrue(HESSEN_GUIDED_OPENING_VIEWS <= set(self.authorities))
        self.assertTrue(HESSEN_GUIDED_OPENING_VIEWS <= {view["viewId"] for view in self.views.values()})
        for view in self.views.values():
            baseline = self.authorities.get(view["viewId"])
            if baseline is None:
                continue
            with self.subTest(view=view["viewId"]):
                roles = authoring.graph.role_atoms(view)
                retained_authority_seeds(view, roles, baseline)

    def test_complex_exam_split_preserves_both_math_support_roles(self):
        # The circuit edition adds regular targets. Both replacements must still be
        # support, and the original exam must stay out of the learner's support set.
        self.assert_complex_exam_support(verify_retained_support)

    @preceding_source_plan
    def test_complex_exam_split_preserves_both_support_roles_in_the_source_plan(self):
        self.assert_complex_exam_support(retained_authority_seeds)

    def assert_complex_exam_support(self, verify):
        view = self.views["de-he-gk.view.json"]
        baseline = self.authorities[view["viewId"]]
        roles = authoring.graph.role_atoms(view)
        verify(view, roles, baseline)
        for task in COMPLEX_EXAMS | {FORMER_COMPLEX_EXAM}:
            changed = copy.deepcopy(roles)
            changed["prerequisiteOnly"].symmetric_difference_update({task})
            with self.subTest(task=task), self.assertRaisesRegex(AssertionError, "split Q4 support"):
                verify(view, changed, baseline)

        for task in set(Q3_ASSESSMENT_EDITIONS) | set(Q3_ASSESSMENT_EDITIONS.values()):
            changed = copy.deepcopy(roles)
            changed["prerequisiteOnly"].symmetric_difference_update({task})
            with self.subTest(task=task), self.assertRaisesRegex(AssertionError, "Q3 support"):
                verify(view, changed, baseline)
            promoted = copy.deepcopy(roles)
            promoted["target"].add(task)
            with self.subTest(target=task), self.assertRaises(AssertionError):
                verify(view, promoted, baseline)

    def test_measurement_delta_is_exactly_two_targets_in_eight_full_hessian_views(self):
        self.assertEqual(len(HESSEN_MEASUREMENT_GOALS), 2)
        self.assertEqual(len(HESSEN_MEASUREMENT_VIEWS), 8)
        self.assertTrue(HESSEN_MEASUREMENT_VIEWS <= set(self.authorities))
        self.assertTrue(HESSEN_MEASUREMENT_VIEWS <= {view["viewId"] for view in self.views.values()})
        pairs = set()
        # Keep the original Hessian source delta separate from national E1 practice.
        for view in self.before_national_course.values():
            with self.subTest(view=view["viewId"]):
                roles = authoring.graph.role_atoms(view)
                expected = measurement_delta(view, roles)
                pairs.update((view["viewId"], goal) for goal in expected)
        self.assertEqual(len(pairs), 16)
        self.assert_national_block_without_older_tasks(
            "physics-e1", "632c0bae-6bc6-5c73-86af-64dc7b1c3ec3",
            skills={"e0004439-ed34-5caf-858a-6107918224eb"},
            tasks={"c6e2942d-1ff4-5e86-a52a-4ca4c8568291"},
        )

    @preceding_source_plan
    def test_measurement_delta_cannot_widen_or_erase_the_retained_authority(self):
        view = self.views["de-he-gk.view.json"]
        baseline = self.authorities[view["viewId"]]
        roles = authoring.graph.role_atoms(view)
        retained = retained_authority_seeds(view, roles, baseline)
        for goal in HESSEN_MEASUREMENT_GOALS:
            for demote in (False, True):
                changed = copy.deepcopy(roles)
                changed["target"].remove(goal)
                if demote:
                    changed["prerequisiteOnly"].add(goal)
                with self.subTest(goal=goal, demoted=demote), self.assertRaises(AssertionError):
                    retained_authority_seeds(view, changed, baseline)
            for filename in ("de-he-seki-g8.view.json", "de-bb-gk.view.json"):
                outside = self.views[filename]
                for role in ("target", "prerequisiteOnly"):
                    changed = authoring.graph.role_atoms(outside)
                    changed[role].add(goal)
                    with self.subTest(goal=goal, view=outside["viewId"], role=role), self.assertRaises(AssertionError):
                        measurement_delta(outside, changed)
        future = dict(view, viewId="de-he-gym-physics-unreviewed")
        with self.assertRaisesRegex(AssertionError, "measurement target delta"):
            measurement_delta(future, roles)
        changed = copy.deepcopy(roles)
        extra = next(goal for goal, data in authoring.graph.GOALS.items()
                     if not data.get("contains") and goal not in roles["target"] | roles["prerequisiteOnly"])
        changed["target"].add(extra)
        with self.assertRaisesRegex(AssertionError, "source-seed fingerprint"):
            retained_authority_seeds(view, changed, baseline)
        changed = copy.deepcopy(roles)
        # A fixed choice: the order of a set changes with every run, and for two of these 577 goals
        # another rule refuses first. That failed the check of main on 2 January 2027 without a fault.
        changed["target"].remove(min(retained & roles["target"]))
        with self.assertRaisesRegex(AssertionError, "source-seed fingerprint"):
            retained_authority_seeds(view, changed, baseline)
        support = min(set(baseline["prerequisiteOnlyAtomicGoalIds"]) & roles["prerequisiteOnly"])
        for promote in (False, True):
            changed = copy.deepcopy(roles)
            changed["prerequisiteOnly"].remove(support)
            if promote:
                changed["target"].add(support)
            with self.subTest(old_support_promoted=promote), self.assertRaises(AssertionError):
                retained_authority_seeds(view, changed, baseline)

    @preceding_source_plan
    def test_all_lands_have_real_lower_stage_excerpts_with_source_membership(self):
        for state in ("BW", "BY", "BB", "BE", "HB", "HH", "MV", "NI", "NW", "RP", "SL", "SN", "ST", "SH", "TH"):
            with self.subTest(state=state):
                lower = self.views[f"de-{state.lower()}-seki.view.json"]
                full = self.views[f"de-{state.lower()}-gk.view.json"]
                generate = authoring.generate_bavaria if state == "BY" else authoring.generate_source_land
                _, report = generate(full)
                expected = set(report.get("sourceSelectedLowerAtomicGoalIds", authoring.MEMBERSHIPS[full["viewId"]]["sourceSelectedLowerAtomicGoalIds"]))
                base = expected - REVIEWED_LOWER_ASSESSMENTS.get(state, set())
                learning = base | {p for seed in base for p in authoring.graph.prerequisites(seed)}
                expected |= {task for task in REVIEWED_LOWER_ASSESSMENTS.get(state, set())
                    if authoring.graph.prerequisites(task) <= learning
                    and set(authoring.graph.GOALS[task]["examData"]["coveredGoalIds"]) <= learning}
                expected |= motion_delta(lower, authoring.graph.role_atoms(lower))
                expected |= motion_placement_delta(lower)
                expected |= acceleration_delta(lower, authoring.graph.role_atoms(lower))
                expected |= arrow_delta(lower, authoring.graph.role_atoms(lower))
                expected |= force_balance_delta(lower, authoring.graph.role_atoms(lower))
                self.assertEqual(authoring.graph.role_atoms(lower)["target"], expected)
                self.assertEqual(lower["scope"]["stage"], "SekI")
                self.assertNotIn("courseProfile", lower["scope"])
                self.assertIsNotNone(authoring.Author(lower).find("physics-bw-seki" if state == "BW" else "physics-seki"))
                self.assertFalse(any(n.get("id", "").startswith("physics-sekii-") for n in authoring.graph.walk(lower["rootNodes"])))

    def test_single_slit_relocation_retains_plan_sections_and_target_order(self):
        def sections(view):
            result = {}
            for node in authoring.graph.walk(view["rootNodes"]):
                if node["kind"] != "structure":
                    continue
                section = node["id"]
                self.assertNotIn(section, result, view["viewId"])
                references = [n for n in authoring.graph.walk(node["children"]) if "goalId" in n]
                self.assertTrue(references, (view["viewId"], section))
                # The root also lists dependencies for lookup. Their order can follow the
                # acquisition order without moving an entry in the actual learning path.
                lookups = [n for n in node["children"] if section == "physics-root"
                           and n["kind"] == "goalEntry" and n.get("projectionRole") == "prerequisiteOnly"
                           and not n.get("acquisitionPlacement")]
                ordered = [n for n in references if not n.get("acquisitionPlacement") and n not in lookups]
                result[section] = ordered, {n["goalId"] for n in lookups}
            return result

        for filename, current in self.views.items():
            path = "curricula/DE/Gymnasium/composition-views/physik/" + filename
            with self.subTest(view=current["viewId"]):
                prior = sections(json.loads(view_at_c14(path)))
                now = sections(json.loads(motion_prior_bytes(path)))
                extra = {"physics-required-preparation-physics-q3"} if filename == "de-de-gym-sekii-physics-lk.view.json" else set()
                self.assertEqual(set(now), set(prior) | extra)
                # A focus containing only acquisitions must still resolve to a nonempty
                # preparation section. Ordinary entries keep their order in every section.
                for section, entries in prior.items():
                    self.assertEqual(now[section], entries, section)

    def test_interferometer_keeps_the_vector_section_and_only_its_actual_preparations(self):
        # The old focus is used by stored plans. Its location follows the remaining consumer.
        section = "physics-required-preparation-physics-q3"
        consumer = "52b6722a-b3b2-5d2d-a507-0215532b0422"
        cases = [v for v in self.before_national_course.values() if v["scope"].get("jurisdiction", "DE") in ("DE", "DE-HE")
                 and v["scope"]["stage"] in ("CrossStage", "SekII")]
        self.assertEqual(len(cases), 12)
        for view in cases:
            with self.subTest(view=view["viewId"]):
                nodes = list(authoring.graph.walk(view["rootNodes"]))
                group, = (n for n in nodes if n.get("id") == section)
                q4 = next(n for n in nodes if n.get("id") == "physics-q4")
                parent, = (n for n in authoring.graph.walk([q4]) if group in n.get("children", []))
                index = parent["children"].index(group)
                self.assertEqual(parent["children"][index + 1]["goalId"], consumer)
                held = [n["goalId"] for n in group["children"]]
                self.assertTrue(all(n.get("acquisitionPlacement") is True
                                    and n["projectionRole"] == "prerequisiteOnly" for n in group["children"]))
                expected = {"94b48b93", "c63bbffd", "571793bd"}
                if view["scope"]["courseProfile"] == "GK":
                    expected.add("19f170e4")
                self.assertCountEqual([goal[:8] for goal in held], expected)
                selected = authoring.graph.role_atoms(view)["target"]
                seeds = course_seeds(selected, authoring.graph.GOALS, view["scope"])
                for goal in held:
                    self.assertEqual({atom for atom in seeds if goal in authoring.graph.prerequisites(atom)}, {consumer})
                    self.assertFalse(set(authoring.graph.GOALS[goal].get("requires", [])) & set(held[held.index(goal):]))

    @preceding_source_plan
    def test_restoring_national_vector_places_removes_only_the_group_they_emptied(self):
        # Reproduce the historical E-phase restoration on its own input. Today both courses
        # place these three preparations together in Q4, so their merged group stays usable.
        view = json.loads(view_at_c14("curricula/DE/Gymnasium/composition-views/physik/de-de-gym-sekii-physics-lk.view.json"))
        restored = copy.deepcopy(view)
        # Reproduce the intermediate canonical split before the established places are restored.
        vectors = []
        for parent in authoring.graph.walk(restored["rootNodes"]):
            if parent["kind"] != "structure":
                continue
            for node in list(parent["children"]):
                if node.get("acquisitionPlacement") and node["goalId"][:8] in {"94b48b93", "571793bd"}:
                    parent["children"].remove(node)
                    vectors.append(node)
        self.assertEqual(len(vectors), 2)
        topic = next(n for n in authoring.graph.walk(restored["rootNodes"]) if n.get("id") == "physics-q4")
        topic["children"].append(authoring.graph.structure("physics-canonical-board-topic-test", "Vektoren", vectors))
        with force_replay_graph():
            self.assertEqual(authoring.complete_authoring(restored), view)
        self.assertFalse(any(n["kind"] == "structure" and not n["children"]
                             for n in authoring.graph.walk(view["rootNodes"])))

    def test_acquisition_templates_are_only_proven_nonseed_atoms(self):
        for view in self.views.values():
            raw_seeds = authoring.graph.role_atoms(view)["target"]
            seeds = course_seeds(raw_seeds, authoring.graph.GOALS, view["scope"])
            basis = seeds | {p for seed in seeds for p in authoring.graph.prerequisites(seed)}
            marked = [n for n in authoring.graph.walk(view["rootNodes"]) if n.get("acquisitionPlacement") is True]
            for node in marked:
                with self.subTest(view=view["viewId"], goal=node["goalId"]):
                    self.assertEqual(node["kind"], "goalEntry")
                    self.assertEqual(node["projectionRole"], "prerequisiteOnly")
                    self.assertIn(node["goalId"], basis - raw_seeds)
            self.assertEqual(len({n["goalId"] for n in marked}), len(marked), view["viewId"])
            self.assertEqual({n["goalId"] for n in marked}, basis - raw_seeds, view["viewId"])

    def test_every_direct_cross_unit_requirement_has_an_explicit_after_hull(self):
        for view in self.views.values():
            raw_selected = authoring.graph.role_atoms(view)["target"]
            seeds = course_seeds(raw_selected, authoring.graph.GOALS, view["scope"])
            learning = seeds | {p for seed in seeds for p in authoring.graph.prerequisites(seed)}
            selected = raw_selected & learning
            for parent in authoring.graph.walk(view["rootNodes"]):
                if parent["kind"] != "structure":
                    continue
                groups = [n for n in parent["children"] if n["kind"] == "structure"]
                if len(groups) < 2:
                    continue
                with self.subTest(view=view["viewId"], parent=parent["id"]):
                    self.assertIn("childOrder", parent)
                    pairs = {(p["unit"], p["after"]) for p in parent["childOrder"]["after"]}
                    ownership = {a: n["id"] for n in groups for a in authoring.graph.learning_atoms(n, selected, learning)}
                    for atom, unit in ownership.items():
                        for required in authoring.graph.GOALS[atom].get("requires", []):
                            if required in ownership and ownership[required] != unit:
                                self.assertIn(ownership[required], ancestors(unit, pairs), (atom, required))
                    for unit, previous in pairs:
                        self.assertNotIn(unit, ancestors(unit, pairs))
                        self.assertFalse(any(previous in ancestors(middle, pairs) for middle in ancestors(unit, pairs) if middle != previous))

    def test_hessian_gk_chain_rule_follows_actual_q2_demand_without_importing_lk_e_calendar(self):
        def phase_of(view, prefix):
            result = []
            def visit(nodes, phase=None):
                for node in nodes:
                    if node["kind"] == "structure":
                        visit(node["children"], node["id"] if node["id"] in ("physics-e-phase", "physics-q1", "physics-q2", "physics-q3", "physics-q4") else phase)
                    elif node.get("goalId", "").startswith(prefix) and (node.get("acquisitionPlacement") is True or node.get("projectionRole") != "prerequisiteOnly"):
                        result.append(phase)
            visit(view["rootNodes"])
            return result
        for profile, expected in (("gk", "physics-q2"), ("lk", "physics-e-phase")):
            view = self.views[f"de-he-{profile}.view.json"]
            self.assertEqual(phase_of(self.plans[f"de-he-{profile}.view.json"], "ae5010cc"), [expected])
            self.assertEqual(phase_of(view, "ae5010cc"), [] if profile == "gk" else [expected])
            self.assertEqual(phase_of(view, "d0a9e407"), ["physics-q2" if profile == "gk" else "physics-q1"])
        gk = self.views["de-he-gk.view.json"]
        raw = authoring.graph.role_atoms(gk)["target"]
        seeds = course_seeds(raw, authoring.graph.GOALS, gk["scope"])
        intermediate = next(a for a in raw if a.startswith("e359f8bb"))
        consumer = next(a for a in seeds if a.startswith("50328a4f"))
        self.assertNotIn(intermediate, seeds)
        self.assertFalse(any(intermediate in authoring.graph.prerequisites(seed) for seed in seeds))
        full = next(a for a in authoring.graph.GOALS if a.startswith("ae5010cc"))
        linear = next(a for a in authoring.graph.GOALS if a.startswith("d0a9e407"))
        self.assertIn(full, CIRCUITS.old_requires(consumer))
        self.assertNotIn(full, authoring.graph.prerequisites(consumer))
        self.assertIn(linear, authoring.graph.prerequisites(consumer))
        # Needed LK intermediates have a real GK consumer unit. Their empty
        # singleton shells must not survive when the merged LK target wins.
        # Since the course-boundary case 6 (7 December 2026) the AC circuit
        # goal ef0f2391 no longer requires three LK capacitor goals, so they
        # and the goal e3bce51c they need leave the GK learning basis and the
        # GK Q2 board; in the LK they stay targets in Q1.
        needed = {"09f2cdbd-64e0-55d2-ada7-1190f4fd50df"}
        released = {"e3bce51c-cfeb-4706-b95e-a22b76e7dd73", "73b309ed-1aab-5778-8494-d9b65f5a352b",
                    "38e0ff49-f132-44c8-b17a-73dada5344db", "330808f6-789a-583d-86df-e271a7683d8b"}
        upper_gk = self.views["de-he-sekii-gk.view.json"]
        upper_raw = authoring.graph.role_atoms(upper_gk)["target"]
        upper_seeds = course_seeds(upper_raw, authoring.graph.GOALS, upper_gk["scope"])
        upper_learning = upper_seeds | {p for s in upper_seeds for p in authoring.graph.prerequisites(s)}
        self.assertTrue(needed <= upper_raw & upper_learning)
        self.assertTrue(released <= upper_raw)
        self.assertFalse(released & upper_learning)
        self.assertFalse((needed | released) & upper_seeds)
        q2 = authoring.Author(upper_gk).find("physics-q2")[2]
        self.assertFalse(any(n.get("id", "").startswith("physics-context-acquisition-") for n in q2["children"]))
        self.assertTrue(needed <= authoring.canonical_visible_atoms(q2))
        self.assertFalse(released & authoring.canonical_visible_atoms(q2))
        upper_lk = self.views["de-he-sekii-lk.view.json"]
        lk_seeds = course_seeds(authoring.graph.role_atoms(upper_lk)["target"], authoring.graph.GOALS, upper_lk["scope"])
        self.assertTrue(needed | released <= lk_seeds)
        self.assertTrue(needed | released <= authoring.canonical_visible_atoms(authoring.Author(upper_lk).find("physics-q1")[2]))

    def test_needed_filtered_intermediate_keeps_its_target_payload_at_the_real_consumer(self):
        goals = {"gk": {"title": "Applicable consumer", "tags": ["GK"], "requires": ["lk"]},
                 "lk": {"title": "Necessary LK intermediate", "tags": ["LK"], "requires": ["math"]},
                 "math": {"title": "Needed mathematical skill", "tags": ["LK"], "requires": []},
                 "unused": {"title": "Unrelated LK content", "tags": ["LK"], "requires": []}}
        closure = {"gk": {"lk", "math"}, "lk": {"math"}, "math": set(), "unused": set()}
        reference = {"kind": "goalEntry", "goalId": "lk", "projectionRole": "target", "displayLabel": "Retained wording"}
        view = {"scope": {"courseProfile": "GK"}, "rootNodes": [authoring.graph.structure("physics-root", "Physics", [
            authoring.graph.structure("physics-e-phase", "E", [copy.deepcopy(reference), {"kind": "goalEntry", "goalId": "unused"}]),
            authoring.graph.structure("physics-q2", "Q2", [{"kind": "goalEntry", "goalId": "gk"}])])]}
        def extract(atom):
            for parent in authoring.graph.walk(view["rootNodes"]):
                if parent["kind"] == "structure":
                    for index, child in enumerate(parent["children"]):
                        if child.get("goalId") == atom:
                            return parent["children"].pop(index)
            return None
        seeds, learning, shifts = contextual_targets(view, goals, {"gk", "lk", "unused"}, closure.__getitem__, extract, authoring.graph.structure)
        self.assertEqual(seeds, {"gk"})
        self.assertEqual(learning, {"gk", "lk", "math"})
        self.assertEqual(shifts[0]["to"], "physics-q2")
        acquisition_placements(view, goals, {"gk", "lk", "unused"}, closure.__getitem__, authoring.graph.structure,
                               consumer_seeds={"gk", "lk"})
        root = view["rootNodes"][0]
        self.assertEqual(root["children"][0]["children"], [{"kind": "goalEntry", "goalId": "unused"}])
        q2 = root["children"][1]
        self.assertIn(reference, list(authoring.graph.walk(q2["children"])))
        self.assertEqual([n["goalId"] for n in authoring.graph.walk(q2["children"]) if n.get("acquisitionPlacement") is True], ["math"])

    def test_course_filter_normalizes_nullable_release_and_whitespace_like_native_service(self):
        goals = {"null-release": {"tags": ["canonical"], "release": None},
                 "null-level": {"tags": ["canonical"], "release": {"courseLevel": None}},
                 "blank-level": {"tags": ["canonical"], "release": {"courseLevel": "  "}},
                 "lk-level": {"tags": ["canonical"], "release": {"courseLevel": " lk "}},
                 "gk-tag": {"tags": ["GK"], "release": {"courseLevel": "LK"}}}
        self.assertEqual(course_seeds(set(goals), goals, {"courseProfile": "GK"}),
                         {"null-release", "null-level", "blank-level", "gk-tag"})
        self.assertEqual(course_seeds(set(goals), goals, {"courseProfile": "LK"}), set(goals))

    def test_canonical_phase_subject_atoms_are_inside_concrete_topics(self):
        for view in self.views.values():
            if view["scope"].get("jurisdiction", "DE") != "DE" or view["scope"]["stage"] == "SekI":
                continue
            author = authoring.Author(view)
            for phase_id in ("physics-e1", "physics-e2", "physics-q1", "physics-q2", "physics-q3", "physics-q4"):
                phase = author.find(phase_id)[2]
                loose = [node["goalId"] for node in phase["children"] if node["kind"] != "structure" and author.atoms(node)
                         and not authoring.graph.GOALS[node["goalId"]]["title"].startswith("Lernkarten")]
                self.assertEqual(loose, [], (view["viewId"], phase_id))

    def test_canonical_examination_uses_the_same_flat_atomic_collection_in_both_profiles(self):
        course = json.loads((authoring.ROOT / "scripts/config/canonical-course-physik.json").read_text())
        # The tasks of a complete Abitur paper stand here too, though the catalog keeps them with the other tasks written for
        # the course. The final paper after grade 10 stands at the end of that grade instead.
        all_exams = (authoring.canonical_atoms("61684ca7-b725-534f-944b-c7645cea1792")
                     | authoring.canonical_atoms("79028c45-90ae-57eb-8016-f5a96af18fa2")
                     | {task for paper in course.get("papers", []) if paper["course"] != "seki" for part in paper["parts"] for task in part["taskIds"]})
        for view in self.views.values():
            if view["scope"].get("jurisdiction", "DE") != "DE" or view["scope"]["stage"] == "SekI":
                continue
            exam = authoring.Author(view).find("physics-abitur")[2]
            self.assertTrue(all(n["kind"] != "structure" for n in exam["children"]), view["viewId"])
            self.assertTrue(all(not authoring.graph.GOALS[n["goalId"]].get("contains") for n in exam["children"]))
            self.assertEqual(authoring.graph.role_atoms({"rootNodes": exam["children"]})["target"],
                             authoring.graph.role_atoms(view)["target"] & all_exams)

    def test_new_lower_assessments_only_test_the_existing_unpruned_learning_basis(self):
        for state, tasks in REVIEWED_LOWER_ASSESSMENTS.items():
            view = self.views[f"de-{state.lower()}-seki.view.json"]
            seeds = authoring.graph.role_atoms(view)["target"]
            base = seeds - tasks
            learning = base | {p for seed in base for p in authoring.graph.prerequisites(seed)}
            for task in tasks:
                goal = authoring.graph.GOALS[task]
                if task in NEW_TASK_OFFERS:
                    self.assertNotIn("applicabilityFromRequires", goal["extendedData"])
                    self.assertEqual(set(goal["extendedData"]["applicabilityOverrides"]["jurisdiction"]), NEW_TASK_OFFERS[task])
                    self.assertEqual(goal["applicability"], goal["extendedData"]["applicabilityOverrides"])
                    self.assertEqual(goal["extendedData"]["applicabilityMappingInheritance"], "boundary")
                elif task != "a8dc0290-9f80-5763-8943-e16b8d2aa860":
                    self.assertIs(goal.get("extendedData", {}).get("applicabilityFromRequires"), True)
                applicable = authoring.graph.prerequisites(task) <= learning and set(goal["examData"]["coveredGoalIds"]) <= learning
                self.assertEqual(task in seeds, applicable, (state, task))
            self.assertEqual(seeds | {p for seed in seeds for p in authoring.graph.prerequisites(seed)}, learning | (tasks & seeds))

    def test_e1_acceleration_log_adds_only_the_independently_reviewed_lower_offers(self):
        task = "a8dc0290-9f80-5763-8943-e16b8d2aa860"
        laws = "262f807a-30d0-503e-986f-856cbd048e8e"
        covered = "e4b38061-1f28-43ad-8371-a3e7c0e81856"
        bindings = authoring.SOURCE_PLAN["reviewedLowerAssessmentBindings"]
        offered = {state for state, binding in bindings.items() if task in binding["assessments"]}
        self.assertEqual(offered, {"SN", "ST"})
        self.assertEqual(authoring.graph.GOALS[task]["requires"], [laws])
        self.assertEqual(authoring.graph.GOALS[task]["examData"]["coveredGoalIds"], [covered])
        for state in offered:
            binding = bindings[state]["assessments"][task]
            self.assertEqual(binding["requires"], [laws])
            self.assertEqual(binding["coveredGoalIds"], [covered])
            self.assertTrue((authoring.ROOT / binding["independentReview"]).is_file())
        for state in ("BW", "BY", "BB", "BE", "HB", "HH", "MV", "NI", "NW", "RP", "SL", "SN", "ST", "SH", "TH"):
            with self.subTest(state=state):
                original_offer = any(task in row["sourceSelectedLowerAtomicGoalIds"]
                    for view_id, row in authoring.MEMBERSHIPS.items()
                    if view_id.startswith("de-" + state.lower() + "-"))
                lower = self.views[f"de-{state.lower()}-seki.view.json"]
                self.assertEqual(task in authoring.graph.role_atoms(lower)["target"],
                                 original_offer or state in offered)
        # Hamburg's independent rejection is real: graph membership alone must
        # not manufacture the missing signed-area / initial-value preparation.
        self.assertNotIn(task, bindings["HH"]["assessments"])

    def test_retired_exam_identities_are_absent_from_active_state_view_references(self):
        # The earlier throw edition (24 Nov 2026) and the mixed E.1 exam (25 Nov 2026) keep their
        # identity in the catalog; no view offers them and no acquisition seed names them.
        retired = {"6ea3fb3c-abdc-568f-ab13-97c36dc274e4", "a9562b05-c54d-5635-9244-3f7dd24a8642"}
        for name, view in self.views.items():
            with self.subTest(view=name):
                self.assertFalse(retired & {node.get("goalId") for node in authoring.graph.walk(view["rootNodes"])})
                self.assertFalse(retired & authoring.graph.role_atoms(view)["target"])
        for view_id, seeds in authoring.CANONICAL_E_SEEDS.items():
            with self.subTest(seeds=view_id):
                self.assertFalse(retired & set(seeds))

    def test_horizontal_throw_assessment_follows_its_assessed_modeling_competency(self):
        task, covered = "bcc56921-7107-5f5f-b721-3d5e0d7e1cd9", "d6dc0e02-831d-4894-a61a-852bcc74f147"
        for state in ("MV", "SL", "SN"):
            for profile in ("gk", "lk"):
                view = self.views[f"de-{state.lower()}-{profile}.view.json"]
                units = [node for node in authoring.graph.walk(view["rootNodes"]) if node["kind"] == "structure" and f"physics-{state.lower()}-unit-" in node["id"] and not node["id"].endswith("-practice")]
                task_units = [node["id"] for node in units if task in authoring.canonical_visible_atoms(node)]
                covered_units = [node["id"] for node in units if covered in authoring.canonical_visible_atoms(node)]
                self.assertEqual(task_units, covered_units, view["viewId"])
                self.assertTrue(task_units)

    def test_direct_cut_policy_does_not_order_units_through_a_loose_parent_atom(self):
        groups = [authoring.graph.structure("u", "U", []), authoring.graph.structure("v", "V", [])]
        owned = {"u": {"a"}, "v": {"b"}}
        direct = {"a": set(), "loose": {"a"}, "b": {"loose"}}
        order, _ = partial_order(groups, lambda n: owned[n["id"]], lambda a: direct[a])
        self.assertEqual(order, {"after": []})
        direct["b"] = {"a"}
        self.assertEqual(partial_order(groups, lambda n: owned[n["id"]], lambda a: direct[a])[0],
                         {"after": [{"unit": "v", "after": "u"}]})
        direct["a"] = {"b"}
        with self.assertRaisesRegex(ValueError, "Cyclic"):
            partial_order(groups, lambda n: owned[n["id"]], lambda a: direct[a])

    def test_bavaria_years_and_two_acquisition_assessments_retain_their_source_field(self):
        for profile in ("gk", "lk"):
            view = self.views[f"de-by-{profile}.view.json"]
            author = authoring.Author(view)
            self.assertTrue(all(author.find(f"physics-by-year-{year}") for year in (8, 9, 10, 11, 12, 13)))
            field = author.find("physics-by-ph10-1")[2]
            self.assertTrue({"b4175564-4397-5c08-90ba-4f13231a75ec", "e0932fef-9e1c-5c95-b00c-7589e76d0e83"} <= authoring.canonical_visible_atoms(field))
            self.assertFalse(any(n.get("label", "").startswith(("Q1 ", "Q2 ", "Q3 ", "Q4 ", "Abitur")) for n in authoring.graph.walk(view["rootNodes"])))

    def test_primary_source_granularity_does_not_invent_years_or_generic_e11(self):
        examples = [("ST", "SekI", "schuljahrgang-10-mechanik", "", "e10"),
                    ("MV", "SekI", "J10-mechanik", "", "e10"),
                    ("SN", "SekII", "jahrgangsstufe-11-grundkurs", "", "q11")]
        for state, stage, code, title, expected in examples:
            self.assertEqual(authoring.source_unit(state, stage, {"topicCode": code, "title": title})[1], expected)
        self.assertIsNone(authoring.source_unit("TH", "SekII", {"topicCode": "TH-3-1-kinematik", "title": "11S"}))
        self.assertIsNone(authoring.source_unit("BE", "SekII", {"topicCode": "3.1.1", "title": "Einführungsphase"}))
        for state in ("SH", "RP", "NI", "BE", "BB", "NW"):
            view = self.views[f"de-{state.lower()}-gk.view.json"]
            topics, _, sources = authoring.online_lower_plan(view)
            self.assertTrue(topics)
            self.assertTrue(all(source["sha256"] and source["sourceTemporalPages"] for source in sources))
            if state == "SH":
                self.assertEqual({topic["unit"][2] for topic in topics.values()}, {"Block I", "Block II"})
            if state == "RP":
                self.assertTrue(all("Lernjahr" in topic["unit"][2] for topic in topics.values()))

    def test_primary_review_excludes_exactly_28_new_full_atom_claims_not_original_scope(self):
        decisions = authoring.SOURCE_PLAN["reviewedLowerSourceMembership"]["decisions"]
        self.assertEqual({state: set(rows) for state, rows in decisions.items()}, REVIEWED_NEW_LOWER_EXCLUSIONS)
        self.assertEqual(sum(map(len, REVIEWED_NEW_LOWER_EXCLUSIONS.values())), 28)
        for state, excluded in REVIEWED_NEW_LOWER_EXCLUSIONS.items():
            lower = self.views[f"de-{state.lower()}-seki.view.json"]
            self.assertFalse(excluded & authoring.graph.role_atoms(lower)["target"], state)
            for profile in ("gk", "lk"):
                original = authoring.MEMBERSHIPS[f"de-{state.lower()}-gym-physics-{profile}"]["sourceSelectedLowerAtomicGoalIds"]
                self.assertFalse(excluded & set(original), (state, profile))
        th = authoring.Author(self.views["de-th-gk.view.json"])
        e10 = th.find("physics-th-unit-e10")[2]
        self.assertIn("37013646-f13a-5faf-954c-940f2fd7502f", authoring.canonical_visible_atoms(e10))
        self.assertIn("af1094c1-511a-5aae-9e0a-3e9196a82d9a",
            authoring.graph.role_atoms(self.views["de-sn-seki.view.json"])["target"])

    def test_e1_source_stage_exclusions_keep_reviewed_partial_routes_and_full_view_targets(self):
        review_root = (authoring.ROOT / "curricula/DE/Gymnasium/quality/assessment-review/physik/"
                       "stage-source-route-repair-20261117-v1/e1-stage-20261124/th-mv")
        repairs = (("TH", "262f807a-30d0-503e-986f-856cbd048e8e",
                    "th-motion-laws-source-stage.review.actual.json", "upper_e10_not_lower_supplement"),
                   ("MV", "1e459a1b-4159-5049-84eb-9928129c1610",
                    "mv-velocity-time-source-scope.review.actual.json", "partial_lower_not_complete_atom"))
        for state, atom, filename, classification in repairs:
            with self.subTest(state=state, goal=atom):
                review = json.loads((review_root / filename).read_text())
                decision = authoring.SOURCE_PLAN["reviewedLowerSourceMembership"]["decisions"][state][atom]
                previous = review["approvedLowerSourceMembershipEntry"]
                if state == "MV":
                    change = json.loads((MOTION_REVIEW / "mv-source.actual.json").read_text())
                    self.assertEqual(change["goalId"], atom)
                    self.assertEqual(change["priorReviewSha256"], hashlib.sha256((review_root / filename).read_bytes()).hexdigest())
                    self.assertEqual(change["old"], previous["canonicalDescription"])
                    previous = dict(previous, canonicalDescription=change["current"])
                self.assertEqual(decision, previous)
                self.assertEqual(decision["classification"], classification)
                self.assertEqual(decision["canonicalDescription"], authoring.graph.GOALS[atom]["description"])
                mapping = json.loads((authoring.ROOT / decision["retainedMapping"]).read_text())
                source_ids = set(decision["sourceGoalIds"])
                self.assertEqual([row for row in mapping["decisions"] if row["sourceGoalId"] in source_ids],
                                 review["reviewedRouteDecisions"])
                self.assertEqual({row["legacyGoalId"] for row in mapping["mappings"]
                                  if row["canonicalGoalId"] == atom and row["matchType"] == "partial"
                                  and row["legacyGoalId"] in source_ids}, source_ids)
                for profile in ("gk", "lk"):
                    full = self.views[f"de-{state.lower()}-{profile}.view.json"]
                    upper = self.views[f"de-{state.lower()}-sekii-{profile}.view.json"]
                    self.assertIn(atom, authoring.graph.role_atoms(full)["target"])
                    self.assertIn(atom, authoring.graph.role_atoms(upper)["target"])
                    if state == "TH":
                        for view in (full, upper):
                            e10 = authoring.Author(view).find("physics-th-unit-e10")[2]
                            self.assertIn(atom, authoring.canonical_visible_atoms(e10))
                # Rejecting a complete new lower seed must leave a valid partial
                # source correspondence and the full-view target available.
                lower = self.views[f"de-{state.lower()}-seki.view.json"]
                self.assertNotIn(atom, authoring.graph.role_atoms(lower)["target"])

    def test_owner_source_counterreview_preserves_the_corrected_by_pair_and_sn_locator(self):
        # These semantic assertions survive an ordinary source-pin refresh:
        # BY's generated view is byte-identical even with the rejected extra
        # mapping, and SN's page locator does not change any native target set.
        by = json.loads((authoring.ROOT / "curricula/DE/Gymnasium/mapping/DE-BY/gymnasium/"
                         "bavaria_physics_source_extraction_to_canonical_physics.review.json").read_text())
        source = "f7f4e1f0-3c48-5f1c-a474-4a41ca6296b6"
        laws = "262f807a-30d0-503e-986f-856cbd048e8e"
        decision = next(row for row in by["decisions"] if row["sourceGoalId"] == source)
        self.assertEqual(decision["canonicalGoalIds"], [laws])
        self.assertEqual([(row["canonicalGoalId"], row["matchType"]) for row in by["mappings"]
                          if row["legacyGoalId"] == source], [(laws, "partial")])
        sn = json.loads((authoring.ROOT / "curricula/DE/Gymnasium/mapping/DE-SN/upper-secondary/"
                         "sn_physics_upper_secondary_source_extraction_to_canonical_physics.review.json").read_text())
        source = "sn-phys-sekii-sn-jahrgangsstufe-11-grundkurs-lb2-006-01-0369799a"
        decision = next(row for row in sn["decisions"] if row["sourceGoalId"] == source)
        self.assertEqual(decision["sourceSpan"],
                         "Jahrgangsstufe 11 Grundkurs, Anwendung der Kinematik und Dynamik, PDF-S. 48 (Druck-S. 36)")
        self.assertIn(laws, decision["canonicalGoalIds"])

    def test_source_review_cannot_remove_an_original_lower_seed_or_import_a_new_task_basis(self):
        atom = authoring.MEMBERSHIPS["de-mv-gym-physics-gk"]["sourceSelectedLowerAtomicGoalIds"][0]
        invalid = {atom: {"action": "excludeNewLowerSeed", "canonicalDescription": authoring.graph.GOALS[atom]["description"]}}
        with patch.dict(authoring.SOURCE_PLAN["reviewedLowerSourceMembership"]["decisions"], {"MV": invalid}):
            with self.assertRaisesRegex(ValueError, "cannot exclude an original lower seed"):
                authoring.reviewed_lower_source_decisions("MV", {}, {})
        without_eye = {"viewId": "test-missing-covered-basis", "scope": {"stage": "CrossStage", "jurisdiction": "DE-MV", "courseProfile": "GK"},
            "rootNodes": [authoring.graph.structure("physics-root", "Physik", [{"kind": "goalEntry", "goalId": "5c44b9ba-9b05-4774-95d5-073230d3fc4f"}])]}
        with self.assertRaisesRegex(ValueError, "cannot import a new source competency"):
            authoring.reviewed_cross_stage_tasks(without_eye, "MV")
        empty_canonical = {"viewId": "test-dormant-eye-inventory", "scope": {"stage": "CrossStage", "courseProfile": "GK"},
            "rootNodes": [authoring.graph.structure("physics-root", "Physik", [])]}
        dormant_policy = copy.deepcopy(authoring.SOURCE_PLAN["reviewedCrossStageAssessmentExposures"]["DE"][NEW_EYE_ASSESSMENT_ID])
        with patch.dict(authoring.SOURCE_PLAN["reviewedCrossStageAssessmentExposures"], {"DE": {NEW_EYE_ASSESSMENT_ID: dormant_policy}}):
            inventory, additions = authoring.reviewed_cross_stage_tasks(empty_canonical, "DE")
            self.assertEqual(additions, [])
            self.assertEqual(authoring.graph.role_atoms(inventory)["target"], set())
            self.assertEqual(authoring.graph.role_atoms(inventory)["prerequisiteOnly"], {NEW_EYE_ASSESSMENT_ID})
            dormant_policy.pop("exposureRole")
            dormant_policy["existingPreparationBasis"] = True
            with self.assertRaisesRegex(ValueError, "cannot import a new source competency"):
                authoring.reviewed_cross_stage_tasks(empty_canonical, "DE")

    def test_canonical_eye_inventory_stays_dormant_and_other_new_tasks_reuse_existing_learning(self):
        for profile in ("gk", "lk"):
            view = self.before_national_course[f"de-de-gym-physics-{profile}.view.json"]
            roles = authoring.graph.role_atoms(view)
            self.assertNotIn(NEW_EYE_ASSESSMENT_ID, roles["target"])
            self.assertIn(NEW_EYE_ASSESSMENT_ID, roles["prerequisiteOnly"])
            learning = roles["target"] | {p for t in roles["target"] for p in authoring.graph.prerequisites(t)}
            self.assertNotIn("84ddb244-e560-592f-9d43-e84c801fe5b4", learning)
            base = roles["target"] - NEW_TASK_OFFERS.keys()
            old_learning = base | {p for t in base for p in authoring.graph.prerequisites(t)}
            for task in NEW_TASK_OFFERS.keys() & roles["target"]:
                self.assertTrue(authoring.graph.prerequisites(task) <= old_learning)
            dormant = [n for n in authoring.graph.walk(view["rootNodes"]) if n.get("goalId") == NEW_EYE_ASSESSMENT_ID]
            self.assertEqual(len(dormant), 1)
            self.assertNotIn("acquisitionPlacement", dormant[0])

    def test_atom_specific_new_stage_is_not_an_unmapped_content_or_practice_default(self):
        e10 = ("SekII", "e10", "Einführungsphase: Jahrgangsstufe 10", 110)
        qualification = ("SekII", "q11-12", "Qualifikationsphase: 11/12", 111)
        topics = {"specific": {"unit": e10, "reviewedTemporalBoundary": {"goalId": "only-this-source-atom"}},
                  "regular": {"unit": qualification}}
        self.assertEqual(authoring.regular_source_default([e10, qualification], topics, "SekII"), "q11-12")
        self.assertEqual(authoring.regular_source_default([qualification, e10], topics, "SekII"), "q11-12")
        topics["ordinary-e"] = {"unit": e10}
        self.assertEqual(authoring.regular_source_default([e10, qualification], topics, "SekII"), "e10")

    def test_changed_source_pin_fails_closed(self):
        with patch.dict(authoring.SOURCE_PINS, {authoring.BY_EXTRACTION: "0" * 64}):
            with self.assertRaisesRegex(ValueError, "source changed"):
                authoring.load_pinned(authoring.BY_EXTRACTION)


class DirectedQuantityArrowSourceTests(unittest.TestCase):
    def test_every_land_has_an_explicit_limited_primary_source_decision(self):
        import generate_physics_arrow_places as arrows
        arrows.validate_source_decisions(arrows.DECISIONS)
        self.assertEqual(arrows.DECISIONS['counts']['sourceSupportedLowerStageLaender'], 14)
        self.assertEqual(arrows.DECISIONS['counts']['ownPreparationLaender'], 2)
        for row in arrows.DECISIONS['states']:
            if row['sourceLocation']['kind'] == 'retainedInput':
                raw = (authoring.ROOT / row['sourceLocation']['path']).read_bytes()
                self.assertEqual(hashlib.sha256(raw).hexdigest(), row['sha256'])

    def test_missing_source_rationale_and_fifteenth_official_land_fail_closed(self):
        import generate_physics_arrow_places as arrows
        broken = copy.deepcopy(arrows.DECISIONS)
        broken['states'][0]['sourceRationale'] = ''
        with self.assertRaisesRegex(ValueError, 'source rationale'):
            arrows.validate_source_decisions(broken)
        broken = copy.deepcopy(arrows.DECISIONS)
        next(r for r in broken['states'] if r['land'] == 'HE')['decision'] = 'lowerStageTargetOperationalisation'
        with self.assertRaisesRegex(ValueError, 'source rationale'):
            arrows.validate_source_decisions(broken)

    def test_bavarian_arrow_supplement_preserves_the_official_row_and_video_endpoint(self):
        path = authoring.ROOT / 'curricula/DE/Gymnasium/mapping/DE-BY/gymnasium/bavaria_physics_source_extraction_to_canonical_physics.directed-quantity-arrows-20261126-v1.review.json'
        supplement = json.loads(path.read_text())
        self.assertEqual(supplement['mappings'], [{'legacyGoalId': '7812213c-59e5-5d52-9a01-0c0534020cd5', 'canonicalGoalId': 'b77a7e93-22f9-5722-a4cc-f18a149ab030', 'matchType': 'partial', 'reviewDecisionId': '7812213c-59e5-5d52-9a01-0c0534020cd5'}])
        source = authoring.load_pinned(authoring.BY_EXTRACTION)
        self.assertEqual(len(source['sourceGoals']), 301)
        row = next(r for r in source['sourceGoals'] if r['id'] == supplement['mappings'][0]['legacyGoalId'])
        self.assertEqual(row['sourceSpan'], 'Ph8.3.2')
        self.assertIn('Pfeile als fachtypische Darstellungsform', row['sourceText'])
        original = authoring.load_pinned(authoring.BY_MAPPING)
        self.assertEqual([r['canonicalGoalId'] for r in original['mappings'] if r['legacyGoalId'] == row['id']], ['d61ea362-f6c3-5eab-ac30-2d0e265ac0f6'])
        self.assertEqual(supplement['supplementalSourceBinding']['baseReview']['sha256'], '94c8d020a35f4278a6095cfa66e1e482d85c1a1953a340dab721d1f63c1ea0e8')
        self.assertEqual(hashlib.sha256((authoring.ROOT/authoring.BY_MAPPING).read_bytes()).hexdigest(),authoring.SOURCE_PINS[authoring.BY_MAPPING])
        self.assertIn('eigene didaktische Ausarbeitung von SkillPilot', supplement['decisions'][0]['rationale'])

    def test_unknown_view_or_scope_cannot_receive_the_arrow_offer(self):
        import generate_physics_arrow_places as arrows
        view = json.loads((authoring.DIRECTORY / 'de-ni-seki.view.json').read_text())
        view['scope']['durationModel'] = 'unreviewed-duration'
        with self.assertRaisesRegex(ValueError, 'Unreviewed.*scope'):
            arrows.apply_arrow_places(view, authoring.graph.GOALS)


if __name__ == "__main__":
    unittest.main()
