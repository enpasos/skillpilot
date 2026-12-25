#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Regroup Hessen Physics views; never author goal content.

The existing views are the reviewed scope inputs, supplemented by the two
Hessen E.1 assessments and two replacements for the assessments of the nested unit.
This bounded, idempotent authoring migration opens a
canonical group only where its parts need different learning places. --check
verifies stable placements and atomic target/support roles on replay.
--duration-views derives explicit G8/G9 views without writing those four inputs.
"""
import argparse
import copy
import hashlib
import json
from dataclasses import dataclass
from functools import cache, partial, wraps
from pathlib import Path
from generate_physics_circuit_places import CircuitProjection, settle_revisions
from generate_physics_partial_orders import (
    INTERFEROMETER, VECTOR_SECTION, acquisition_placements, contextual_targets, course_seeds, partial_order,
)
from generate_physics_arrow_places import apply_arrow_places, with_arrow_places
from generate_physics_force_places import apply_force_places, complete_force_authoring, with_clean_force_input, GOALS as FORCE_GOAL_IDS, IDS as FORCE_REFERENCES, DECISIONS as FORCE_DECISIONS

ROOT = Path(__file__).resolve().parents[1]
DIRECTORY = ROOT / "curricula/DE/Gymnasium/composition-views/physik"
FILES = [f"de-he-{prefix}{profile}.view.json" for prefix in ("", "sekii-") for profile in ("gk", "lk")]
HORIZONTAL_THROW = "82b5df3d-b1a7-4c6f-bd62-18fbbbe097a3"
PARTIAL_ORDER_SCHEMA = "https://skillpilot.com/schemas/composition-view/v1.2/composition-view.schema.json"
E_PHASE_TOPICS = {
    "physics-e1-motion": "E.1 Bewegungen und ihre Beschreibung",
    "physics-e2-newton-and-conservation": "E.2 Newton'sche Axiome und Erhaltungssätze",
    "he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49": "E.3 Kreisbewegung (Wurf bei E.1)",
    "he-physics-topic-04d1d2df-a94b-5db4-8d07-cbb512c2e0b9": "E.4 Weitere Bewegungen (nicht verbindlich)",
    "he-physics-topic-0ade0d10-8b32-5a95-a1a9-8ac64e2a8089": "E.5 Gravitation (nicht verbindlich)",
    "he-physics-topic-df11eb33-4900-52bf-93b3-eb82ff0f9a28": "E.6 Grundlagen der Thermodynamik (nicht verbindlich)",
    "he-physics-topic-9743baad-9371-52b6-98ee-72bc6dc68701": "E.7 Drehbewegungen (nicht verbindlich)",
}
E_PHASE_TOPICS_EN = {
    "physics-e1-motion": "E.1 Motion and its description",
    "physics-e2-newton-and-conservation": "E.2 Newton's laws and conservation laws",
    "he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49": "E.3 Circular motion (throw in E.1)",
}
E_PHASE_PLANNING_POLICY = [
    ("physics-e2-newton-and-conservation", "physics-e1-motion"),
    ("he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49", "physics-e2-newton-and-conservation"),
    ("he-physics-topic-04d1d2df-a94b-5db4-8d07-cbb512c2e0b9", "he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49"),
    ("he-physics-topic-0ade0d10-8b32-5a95-a1a9-8ac64e2a8089", "he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49"),
    ("he-physics-topic-df11eb33-4900-52bf-93b3-eb82ff0f9a28", "physics-e2-newton-and-conservation"),
    ("he-physics-topic-9743baad-9371-52b6-98ee-72bc6dc68701", "he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49"),
]
E_PHASE_CROSS_TOPIC_ASSESSMENTS = "physics-he-ephase-cross-topic-assessments"
HESSEN_E1_ASSESSMENTS = (
    "ee7d5f3d-858f-59d6-89b0-e5a7f437f458",
    "39f52dcb-ff1d-5cad-9ccb-30da803cfa85",
)
HESSEN_E1_VERTICAL_THROW_ASSESSMENT = "c933b7d2-edcb-5747-9378-9762659f260a"
HESSEN_E1_ACCELERATION_LOG_ASSESSMENT = "f13ca187-b680-5f47-b4ad-76bd474bd8a2"
HESSEN_E1_CHILD_ASSESSMENT_VARIANTS = {
    "c5807a37-129e-5df6-8989-482bc7f5683e": HESSEN_E1_VERTICAL_THROW_ASSESSMENT,
    "a8dc0290-9f80-5763-8943-e16b8d2aa860": HESSEN_E1_ACCELERATION_LOG_ASSESSMENT,
}
# E.1 cut accepted by the Product Owner on 23 Nov 2026: four child units in
# learning order, each starting from an experiment. They group the reviewed
# targets of E.1 for learning; they are structure children, not declared
# learning units, and their order follows the actual atomic demand.
E3_TOPIC = "he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49"
E2_TOPIC = "physics-e2-newton-and-conservation"
HESSEN_E1_FREE_FALL_ASSESSMENT = "f41e4e30-794e-5ce4-ba5e-cc72712cd691"
# Pilot E.1 to E.3 (integration of 1 December 2026, lane A record
# curricula/DE/Gymnasium/quality/learning-units/physics-he-e1-e3-units-20261201-v1):
# E.1, its four children, E.2, its six children and E.3 are learning units with
# guided entry, bound by the learning materials of the shared catalog. Each
# starts with its opening and ends with its closing tasks; the unit a task closes
# is its place here. Openings and closing tasks that an input view lacks are
# added as goal entries. The closing tasks N1 to N3 of the E.1 children wait for
# the E.1 section assessment policy, which allows exactly the parts A to D and two
# other tasks in a section; composition view 1.4 waits for rule 4 (record README).
HESSEN_UNIT_GOALS = {
    # Openings.
    "d848a3f7-b4a8-51f4-8488-709ed645a82e", "a8ed16f6-c907-590d-8dc4-0ee08c7b949d",
    "2f16e818-e631-54a8-8da4-c63aa7507550", "4efac441-84c2-5f00-8662-b60e187782c1",
    "a470456b-a93c-5668-884b-3621b4bbbc43", "7d956a48-cc3f-5edb-80ad-f717d4fdb961",
    "e831c4f3-4b14-5b76-8232-2f084741683f", "1e8447ae-a678-5333-8a3f-461111bd2dba",
    "c25dd416-008f-5b33-81b3-abbb57b88464", "0df4a2dd-31e9-5e37-8c0b-989ba27ef12b",
    "1e587f49-93ac-5142-8f4b-fedb0ad3b255",
    # Closing tasks N4 to N12, N14 to N16 and the K3 edition.
    "13fffbeb-529c-5dd9-8c35-e6b777469f86",
    "bec98215-8718-5065-8abb-6401926e143a", "cc941074-42f5-5c0a-8416-adc2ea6ad5c8",
    "90c1eaca-f54d-5d18-8639-d7c6a0d0abf6", "e4a5a5a3-d97a-5dc6-8386-80fa8f3d5ba3",
    "9ec0f399-1b95-5b4f-8bbe-81b33a3c1b05", "367dd1be-5f2d-5d95-878c-7e0c8da57da3",
    "5aec5059-3d82-581b-82fe-e27ef10c5e9a", "212ef2a4-33ab-5572-8ddd-15a864ff957d",
    "206ef70e-1e96-5320-8340-bebcd5f59bbf", "82b6a779-8126-5090-8ca2-ec1efebe09f9",
    "3bd5cf5e-bf2d-5229-8e48-34dbf843449a", "ff194dd3-4c7d-509f-89ff-279aaa34957f",
}
# A closing task enters the catalog, and so the views, once it is released, after
# the markers and coverage reviewers (app/scripts/applyLearningUnitAssessments.mjs).
def placed_unit_goals():
    return {identifier for identifier in HESSEN_UNIT_GOALS if identifier in GOALS
            and (not GOALS[identifier].get("examData") or GOALS[identifier]["examData"].get("reviewStatus") == "released")}
# The Leistungskurs closing task N14 stands only where its goal f524f05c is a target.
HESSEN_UNIT_GOAL_CONDITIONS = {"82b6a779-8126-5090-8ca2-ec1efebe09f9": "f524f05c-4456-4fc3-a1f7-f40741fc1f16"}
HESSEN_E2_OPENING = "4efac441-84c2-5f00-8662-b60e187782c1"
HESSEN_E3_OPENING = "1e587f49-93ac-5142-8f4b-fedb0ad3b255"
HESSEN_E3_CIRCULAR_TASK = "3bd5cf5e-bf2d-5229-8e48-34dbf843449a"
HESSEN_E3_FRAMES_TASK = "ff194dd3-4c7d-509f-89ff-279aaa34957f"
HESSEN_E1_CHILD_UNITS = (
    ("physics-e1-uniform-motion", "Gleichförmige Bewegung", "Uniform motion", (
        "d848a3f7-b4a8-51f4-8488-709ed645a82e",
        "ce431132-dfc4-42c2-aff6-bd72035190f8", "971beafa-6ba5-4c82-ac8b-7ebf66eec3dd",
        # The existing measurement assessment stays in the E-phase methods.
        # Its revised task still asks only for the measurement and its interpretation.
        "bf8517a9-142b-5789-826a-767f3b277998")),
    # Part A also asks for measurement deviations and reading limits of this
    # child unit, so it stands at its end beside part D (record, U1 card).
    ("physics-e1-accelerated-and-free-fall", "Freier Fall schwerer Kugeln", "Free fall of heavy balls", (
        "b4e95dce-8537-5e38-8aa6-0d9cfaa2b19e", "e0004439-ed34-5caf-858a-6107918224eb",
        "1e459a1b-4159-5049-84eb-9928129c1610", "e4b38061-1f28-43ad-8371-a3e7c0e81856",
        "262f807a-30d0-503e-986f-856cbd048e8e", "8aff7aac-321b-5172-ac55-877876bfd2cd",
        "f6b1d812-ce8b-5852-b417-e6c29b533c7a", "09029573-864f-40ca-bf8a-cee7bf6dcb73",
        HESSEN_E1_ACCELERATION_LOG_ASSESSMENT, "ee7d5f3d-858f-59d6-89b0-e5a7f437f458",
        HESSEN_E1_FREE_FALL_ASSESSMENT)),
    ("physics-e1-air-and-vacuum", "Kugel und Feder, Luft und Vakuum", "Ball and feather, air and vacuum", (
        "a8ed16f6-c907-590d-8dc4-0ee08c7b949d",
        "d9a6ea85-f7e8-5cbd-afe9-62596e22040d", "d6dc0e02-831d-4894-a61a-852bcc74f147",
        HESSEN_E1_VERTICAL_THROW_ASSESSMENT)),
    ("physics-e1-two-motions", "Zwei Bewegungen zugleich", "Two motions at once", (
        "2f16e818-e631-54a8-8da4-c63aa7507550",
        "89a8cf15-7ba4-46c1-b1dc-fd161b20d9c2", "39f52dcb-ff1d-5cad-9ccb-30da803cfa85",
        "bcc56921-7107-5f5f-b721-3d5e0d7e1cd9")),
)
# E.2 cut accepted by the Product Owner on 24 Nov 2026: six child structures in
# learning order (three axioms, one interplay of forces, two conservation
# laws). Like the E.1 children they group reviewed targets for learning; they
# are structure children, not declared learning units.
E5_TOPIC = "he-physics-topic-0ade0d10-8b32-5a95-a1a9-8ac64e2a8089"
HESSEN_MOMENTUM = "53afbda1-5776-502b-8867-471975d7b766"
HESSEN_ENERGY_DERIVATION = "2d3f849e-20b1-5b3e-90d0-63d98c6b2b1b"
HESSEN_ENERGY_DERIVATION_ASSESSMENT = "e0085acf-af64-5c73-8abf-85a5bbfbdaa6"
# The K3 edition closes the derivation in its child unit once released. The
# released K3 keeps its results and stays a target of the views (the W1 index binds
# their target sets): until the edition is released it closes the derivation as
# before, afterwards it stands in E.2 after the children and counts for no coverage.
HESSEN_ENERGY_DERIVATION_EDITION = "367dd1be-5f2d-5d95-878c-7e0c8da57da3"
HESSEN_E2_CHILD_UNITS = (
    ("physics-e2-inertia", "Trägheit: Was ohne Kraft geschieht", "Inertia: what happens without a force", (
        "a470456b-a93c-5668-884b-3621b4bbbc43",
        "31a2ef52-114b-4d2c-a720-6ef5a390b6dc", "32b896b9-f2f1-4d4e-96ad-e869ac3d3759",
        "00245a43-eb89-47d2-92d7-21799dbec9f3", "13fffbeb-529c-5dd9-8c35-e6b777469f86")),
    ("physics-e2-force-mass-acceleration", "Kraft, Masse und Beschleunigung", "Force, mass and acceleration", (
        "7d956a48-cc3f-5edb-80ad-f717d4fdb961",
        "a94cfe1c-6f87-47ff-b4f3-31a58d4c6c20", "5f289cdc-fda1-4058-b44f-041ba1398e79",
        "bec98215-8718-5065-8abb-6401926e143a")),
    ("physics-e2-force-and-counterforce", "Kraft und Gegenkraft", "Force and counterforce", (
        "e831c4f3-4b14-5b76-8232-2f084741683f",
        "ad984bb6-e225-432a-952d-d83cda40b7f8", "a0aaedcb-41f8-4891-af77-a69a76b8c10d",
        "cc941074-42f5-5c0a-8416-adc2ea6ad5c8")),
    # The balance of forces on a line and its task d513289a are placed by the
    # W1 force places before their first consumer, the friction task N7.
    ("physics-e2-several-forces", "Mehrere Kräfte zugleich: Kräftebilanz, Reibung, Bremsen",
     "Several forces at once: balance of forces, friction, braking", (
        "1e8447ae-a678-5333-8a3f-461111bd2dba",
        "5fd45dbc-0eb1-591b-99a9-7386336f1456", "4a2bf015-052b-4af0-aed7-324259fa1a8a",
        "90c1eaca-f54d-5d18-8639-d7c6a0d0abf6", "e4a5a5a3-d97a-5dc6-8386-80fa8f3d5ba3")),
    ("physics-e2-energy", "Energie bleibt erhalten", "Energy is conserved", (
        "c25dd416-008f-5b33-81b3-abbb57b88464",
        "c1c71daa-042b-4f4c-8c31-0ac366f5149e", HESSEN_ENERGY_DERIVATION,
        HESSEN_ENERGY_DERIVATION_EDITION, HESSEN_ENERGY_DERIVATION_ASSESSMENT, "7eeff2de-6015-49a6-a96e-a488d886dc9f",
        "6affc2ea-ecd2-4fcd-8877-3ffa15b0425b", "9ec0f399-1b95-5b4f-8bbe-81b33a3c1b05",
        "94784e0a-7ddc-48be-91fb-dc82b78eb322", "91c49019-ea51-4ce5-a919-c91c45b25e83",
        "253a71d2-e751-4c63-acbe-238b71463cd8", "5aec5059-3d82-581b-82fe-e27ef10c5e9a")),
    ("physics-e2-momentum", "Impuls und Stöße", "Momentum and collisions", (
        "0df4a2dd-31e9-5e37-8c0b-989ba27ef12b",
        HESSEN_MOMENTUM, "839ecc8f-3a60-418b-bc92-64bfeef33824", "e790de73-f8e5-4027-bc05-9f12a0e8c9cb",
        "d168ae5d-f36f-4ad4-b070-d5931f8d70d1", "0da13365-02c2-44f1-8a81-d524ca0ac3ae",
        "2eecd0e2-a7ca-4568-9b12-3d47706c65fb", "206ef70e-1e96-5320-8340-bebcd5f59bbf",
        "1232febe-868a-4dac-b4c2-e35789434601", "212ef2a4-33ab-5572-8ddd-15a864ff957d",
        # Stays until the mixed exams that require it have their successors (E.2 step 3).
        # Its closing task N13 requires the E.3 goal 68c90ba6 and is not placed.
        "d30fd37b-1f05-44e3-a40a-4c5a88fa28c2",
        # Leistungskurs deepening; the E.5 Leistungskurs exam requires it in the Einführungsphase.
        "f524f05c-4456-4fc3-a1f7-f40741fc1f16", "82b6a779-8126-5090-8ca2-ec1efebe09f9")),
)
# Gravitation is E.5 content. The Leistungskurs energy goal needs the
# potential and follows it; it stands after the three gravitation goals.
E2_TO_E5 = ("eb0ffdea-c12d-56df-b7e8-c0297d2f8aff", "a42f91a4-0d21-5aa9-ae11-f48be6f2e431",
            "594f7f21-6b8a-531c-8424-5f1dcbaf0f23", "e359f8bb-6106-44aa-9edf-694528d2d2a9")
# Vectors leave E.1: reference frames and the velocity vector of the throw are
# learned with E.3 (KC 2024 E.3 "Bezugssysteme, Superpositionsprinzip").
E1_TO_E3 = ("68c90ba6-c438-463c-9a53-cf61062d416a", "0fee53f2-1c02-5b12-9b6c-aa9fa462d921")
# The traffic goal follows the Hessian friction content; it has no KC 2024 route.
TRAFFIC = "4a2bf015-052b-4af0-aed7-324259fa1a8a"
FRICTION = "5fd45dbc-0eb1-591b-99a9-7386336f1456"
# Learning places follow the work actually assessed in the task and rubric.
# In particular, a supplied physical context does not turn a measurement or
# linearisation assessment into a thermodynamics or oscillations assessment.
E_PHASE_ASSESSMENT_PLACEMENTS = {
    "physics-e1-motion": (
        "bcc56921-7107-5f5f-b721-3d5e0d7e1cd9",
        HESSEN_E1_VERTICAL_THROW_ASSESSMENT,
        *HESSEN_E1_ASSESSMENTS,
    ),
    "physics-e2-newton-and-conservation": (
        "22561c66-3957-5d55-b07a-25de1f359930",
        "72649cf5-893c-5f03-88bd-a2497171d434",
        "be6d4895-65ab-545b-8df9-84e5a308a5e3",
    ),
    "he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49": (
        "8320bb17-e6ab-50ea-a965-aa331bfd33e1",
    ),
    "he-physics-topic-04d1d2df-a94b-5db4-8d07-cbb512c2e0b9": (
        "dd99528a-bae5-5b78-89e6-c6092c927f8d",
        "3791c574-2194-52fa-846b-ee1d4e2c5877",
    ),
    "he-physics-topic-0ade0d10-8b32-5a95-a1a9-8ac64e2a8089": (
        "1b432223-3d59-5586-86a9-2214b4844101",
        "7e0308d8-a239-5c0f-b2c0-724f21e4da60",
        "8a1d4093-9832-5010-b1ca-9d32d8c05afa",
    ),
    "he-physics-topic-df11eb33-4900-52bf-93b3-eb82ff0f9a28": ("6ba2e47f-7e88-5d30-8f1a-3f4b4f785ca1",),
    "he-physics-topic-9743baad-9371-52b6-98ee-72bc6dc68701": ("6d25344c-35d7-5853-925d-2bccbaf50630",),
    "he-physics-topic-1e9ec823-384b-5e5f-974c-4ce224d05c19": (
        "0521c3ce-999b-5b35-bb3c-7042f24a30ce",
        "de1ed3f0-80b2-5544-9971-c8392f76a3e8",
        "16bfb017-53d6-5328-a4e3-2e2b4e4398a9",
    ),
    E_PHASE_CROSS_TOPIC_ASSESSMENTS: (
        # Optional individual measurement assessment outside the E.1 unit contract.
        "c6e2942d-1ff4-5e86-a52a-4ca4c8568291",
        "5773ccbe-cd20-5ba0-99a5-7ccd5f42be51",
        "879491c0-7153-570b-91f4-c61d9fe8a143",
        "7c0b94b9-2af7-59d4-bfae-278a3418f6a8",
    ),
}
G8_SOURCE = ROOT / "curricula/DE/Gymnasium/input/HE/lower-secondary/source-extraction/DE_HE_PHYSIK_SEKI_G8.source-extraction.json"
G8_SOURCE_SHA256 = "f7d038fb1c3aba9e4bea7b29e21431f49d138cee6297b048cc9024267337217e"
GOALS = {}
GOAL_OWNERS = {}
for source in (ROOT / "curricula/DE/Gymnasium/canonical").glob("*.json"):
    document = json.loads(source.read_text())
    GOALS.update({goal["id"]: goal for goal in document["goals"]})
    GOAL_OWNERS.update({goal["id"]: document["landscapeId"] for goal in document["goals"]})


def walk(nodes):
    for node in nodes:
        yield node
        yield from walk(node.get("children", []))


def role_atoms(view):
    assignments = {}
    def assign(identifier, role, priority, distance):
        candidate = (priority, -distance, role == "target")
        if identifier not in assignments or candidate > assignments[identifier][0]:
            assignments[identifier] = (candidate, role)
    for node in walk(view["rootNodes"]):
        if "goalId" not in node:
            continue
        role = node.get("projectionRole", "target")
        def visit(identifier, distance=0):
            assign(identifier, role, 2 if node["kind"] == "goalEntry" else 1, distance)
            if node["kind"] == "canonicalSubtree":
                for child in GOALS[identifier].get("contains", []):
                    visit(child, distance + 1)
        visit(node["goalId"])
    return {role: {identifier for identifier, (_, assigned) in assignments.items()
                   if assigned == role and not GOALS[identifier].get("contains")}
            for role in ("target", "prerequisiteOnly")}


def structure(identifier, label, children):
    return {"kind": "structure", "id": identifier, "label": label, "children": children}


# S1.06: the canonical unit owns its core and optional tangent assessment. Read their
# bindings from the catalog. A prerequisite-only placement must never create a task.
MOTION_UNIT = "7b025a5d-2fac-5a6c-9713-2ecb7c854c86"


MOTION_OPENING = "d848a3f7-b4a8-51f4-8488-709ed645a82e"
MOTION_SECTION = "physics-motion-cart"
MOTION_CORE = ("ce431132-dfc4-42c2-aff6-bd72035190f8",
               "971beafa-6ba5-4c82-ac8b-7ebf66eec3dd",
               "1e459a1b-4159-5049-84eb-9928129c1610")
MOTION_TANGENT = "bf8517a9-142b-5789-826a-767f3b277998"
MOTION_CLOSING = "eb19a416-1df6-5016-b7ef-1f0b99d42c46"
MOTION_MEASUREMENT = "cd182a3c-be23-5f5a-87f6-0898ea16cb74"
MOTION_DECK = "9f2f5ab8-0ae4-5792-b831-82a05af5895c"
MOTION_PRACTICE = {"DE-BY": "physics-by-practice-8", "DE-BE": "physics-be-unit-q-practice"}


def motion_practice(view):
    key = MOTION_PRACTICE[view["scope"]["jurisdiction"]]
    parent, = (n for n in walk(view["rootNodes"]) if n.get("id") == key)
    return parent["children"]


def motion_cart_ids(tasks, *, measured_earlier=False):
    """Use the catalog order in the cart, omitting only the already taught measurement.

    The first placement pass has no diagram tasks yet. The assessment pass
    inserts them alongside the matching goals.
    """
    ids = [MOTION_OPENING]
    for goal in MOTION_CORE:
        if goal == MOTION_CORE[0]:
            if not measured_earlier:
                ids.extend([goal, MOTION_MEASUREMENT])
        else:
            ids.append(goal)
            if tasks is not None:
                ids.append(tasks[goal])
    return ids


def motion_cart_section(take, tasks, *, measured_earlier=False):
    """Keep authored references and roles when projecting a cart in one or two visits."""
    opening, *ids = motion_cart_ids(tasks, measured_earlier=measured_earlier)
    children = [{"kind": "goalEntry", "goalId": opening}]
    for identifier in ids:
        entry = take(identifier)
        if entry.get("goalId") != identifier or entry.get("projectionRole") == "prerequisiteOnly":
            raise ValueError(f"S1.06 needs a regular reference for {identifier}")
        children.append(entry)
    section = structure(MOTION_SECTION, "Ort, Geschwindigkeit und Strecke", children)
    section["labelEn"] = "Position, velocity and distance"
    if measured_earlier:
        # Keep the byte order of the published two-visit sections.
        section["children"] = section.pop("children")
    return section


def place_motion_opening(view, targets):
    """One local opening for the motion core. Other introductions keep their own parent."""
    if view["scope"].get("jurisdiction") not in MOTION_PRACTICE or not targets.intersection(MOTION_CORE):
        return
    if not set(MOTION_CORE) <= targets or MOTION_OPENING in targets:
        raise ValueError("Unexpected motion core in " + view["viewId"])
    parent, = (n for n in walk(view["rootNodes"])
               if any(c.get("goalId") == MOTION_CORE[0] for c in n.get("children", [])))
    children = parent["children"]
    index = next(i for i, c in enumerate(children) if c.get("goalId") == MOTION_CORE[0])
    source = children[index:index + 4]
    # The published precursor places the preparation for acceleration before
    # displacement. Keep the preparation in the parent and teach the core first.
    if ([n.get("goalId") for n in source] != [*MOTION_CORE[:2], MOTION_TANGENT, MOTION_CORE[2]]
            or source[2].get("projectionRole") != "prerequisiteOnly"):
        raise ValueError("Review motion placement in " + view["viewId"])
    # A section with its own material does not take tasks from the practice
    # group at read time. Bring the existing measurement task with its goal.
    practice = motion_practice(view)
    task, = (n for n in practice if n.get("goalId") == MOTION_MEASUREMENT)
    practice.remove(task)
    if view["scope"]["jurisdiction"] == "DE-BY":
        if MOTION_DECK in targets:
            raise ValueError("The Bavarian mechanics deck already has a placement")
        at = next(i for i, c in enumerate(practice) if c.get("projectionRole") != "prerequisiteOnly"
                  and c.get("goalId", "") > MOTION_DECK)
        practice.insert(at, {"kind": "goalEntry", "goalId": MOTION_DECK})
    refs = {entry["goalId"]: entry for entry in [*source, task]}
    children[index:index + 4] = [motion_cart_section(refs.pop, None), source[2]]


# The first experiment and the later interpretation of diagrams have distinct
# assessed outcomes. Other Länder can still teach both in one session.
MEASUREMENT_UNIT = "8343c3eb-db9f-585f-b8a8-3bf721ad6f10"
MEASUREMENT_OPENING = "156708d0-605f-5f94-8996-8ffa96e3ad13"
MEASUREMENT_SECTION = "physics-motion-measurement"


@dataclass(frozen=True)
class MotionPlacement:
    measurement_year: str
    measurement_topic: str
    cart_topic: str
    # In Sek I count the shared deck only in the last year it covers.
    deck_section: str
    cart_in_seki: bool = True


MOTION_PLACEMENTS = {
    "DE-SL": MotionPlacement("physics-sl-unit-j7", "physics-sl-j7-topic-30ba574e8f63",
                             "physics-sl-e-motion", "physics-sl-unit-j7-practice", cart_in_seki=False),
    "DE-SN": MotionPlacement("physics-sn-unit-j6", "physics-sn-j6-topic-68bc216f3e39",
                             "physics-sn-j9-topic-52c60cfb944b", "physics-sn-unit-j9-practice"),
    "DE-ST": MotionPlacement("physics-st-unit-j6", "physics-st-j6-topic-dc91c82d464d",
                             "physics-st-j9-topic-c3f9e8323c3a", "physics-st-unit-j9-practice"),
}


def tangent_preparation(parent, entry):
    """A loose support entry would be shown after acceleration on the learning map."""
    if entry != {"kind": "goalEntry", "goalId": MOTION_TANGENT,
                 "projectionRole": "prerequisiteOnly", "acquisitionPlacement": True} or "childOrder" in parent:
        raise ValueError("Check tangent preparation in " + parent["id"])
    group = structure("physics-required-preparation-" + parent["id"], "Notwendige Grundlagen", [entry])
    parent["childOrder"] = {"after": [{"unit": group["id"], "after": MOTION_SECTION}]}
    return group


def undo_measurement_sections(view):
    """Give the source planner the lesson's own references, without local opening, deck or tasks."""
    state = view["scope"].get("jurisdiction")
    early = any(n.get("id") == MEASUREMENT_SECTION for n in walk(view["rootNodes"]))
    if not early and view["viewId"] != "de-by-gym-seki-physics":
        return view
    result = copy.deepcopy(view)
    sections = {n["id"]: n for n in walk(result["rootNodes"]) if "id" in n}
    if early:
        # The two material-bound sections use the same source format as the
        # Bavarian cart. Never discard an added declaration while unpacking.
        if (result.get("$schema") != PARTIAL_ORDER_SCHEMA or result.get("viewFormatVersion") != "1.2"
                or "learningUnitCoverage" in result or "electionGroups" in result
                or any("learningUnit" in node for node in walk(result["rootNodes"]))):
            raise ValueError("Review motion view scope " + view["viewId"])
        placement = MOTION_PLACEMENTS[state]
        if result["scope"]["stage"] == "CrossStage" and UPPER_MOTION in sections:
            # The source planner discards the generated exams and restores their
            # original placement. Keep the two teaching references in order.
            siblings = sections[placement.cart_topic]["children"]
            at = siblings.index(sections[UPPER_MOTION])
            cart = sections[MOTION_SECTION]
            exam = {"kind": "goalEntry", "goalId": motion_tasks()[MOTION_TANGENT]}
            expected = motion_with_speed(cart, [], {"kind": "canonicalSubtree", "goalId": MOTION_TANGENT}, exam)
            if siblings[at] != expected:
                raise ValueError("Unexpected second visit in " + view["viewId"])
            siblings[at:at + 1] = [cart, *sections[UPPER_SPEED]["children"]]
        groups = [(placement.measurement_topic, MEASUREMENT_SECTION, [MEASUREMENT_OPENING, MOTION_CORE[0], MOTION_MEASUREMENT])]
        if placement.cart_in_seki or result["scope"]["stage"] != "SekI":
            tasks = motion_tasks()
            groups.append((placement.cart_topic, MOTION_SECTION, motion_cart_ids(tasks, measured_earlier=True)))
        for parent, key, expected in groups:
            siblings = sections[parent]["children"]
            at = siblings.index(sections[key])
            children = siblings[at]["children"]
            if ([c["goalId"] for c in children] != expected
                    or any(c.get("projectionRole") == "prerequisiteOnly" for c in children)):
                raise ValueError("Unexpected motion references in " + view["viewId"])
            siblings[at:at + 1] = children[1:]
        if result["scope"]["stage"] == "SekI":
            sections[placement.deck_section]["children"].remove({"kind": "goalEntry", "goalId": MOTION_DECK})
    for key in ("physics-by-ph8-3", *(p.cart_topic for p in MOTION_PLACEMENTS.values() if p.cart_in_seki)):
        group = sections.get("physics-required-preparation-" + key)
        if group:
            parent = sections[key]
            reference, = group["children"]
            expected = {"id": key}
            if (group != tangent_preparation(expected, reference)
                    or parent.pop("childOrder") != expected["childOrder"]):
                raise ValueError("Unexpected motion preparation in " + key)
            siblings = parent["children"]
            siblings[siblings.index(group)] = reference
    return result


def author_measurement_sections(view, tasks, *, join_speed=True):
    """Teach speed by measurement first. Assess the signed model only in the later section."""
    state = view["scope"].get("jurisdiction")
    lower = view["scope"]["stage"] == "SekI"
    if state not in MOTION_PLACEMENTS or view["scope"]["stage"] == "SekII":
        return
    sections = {n["id"]: n for n in walk(view["rootNodes"]) if "id" in n}
    placement = MOTION_PLACEMENTS[state]
    grade, topic = placement.measurement_year, placement.measurement_topic
    targets = role_atoms(view)["target"]

    def take(goal):
        (siblings, ref), = [(n["children"], c) for n in sections.values() for c in n["children"]
                         if c.get("goalId") == goal and c.get("projectionRole") != "prerequisiteOnly"]
        siblings.remove(ref)
        return ref

    def unit(key, de, en, children):
        return {"kind": "structure", "id": key, "label": de, "labelEn": en, "children": children}

    first = sections[grade]["children"]
    first.insert(0, take("5c44b9ba-9b05-4774-95d5-073230d3fc4f"))
    if state == "DE-SL":
        sections[topic]["labelEn"] = "Fundamentals of mechanics"
    early = sections[topic]["children"]
    at, = [i for i, n in enumerate(early) if n.get("goalId") == MOTION_CORE[0]]
    group = GOALS[MEASUREMENT_UNIT]
    early.insert(at, unit(MEASUREMENT_SECTION, group["title"], group["titleEn"], [
        {"kind": "goalEntry", "goalId": MEASUREMENT_OPENING}, take(MOTION_CORE[0]), take(MOTION_MEASUREMENT)]))
    if lower:
        if MOTION_DECK in targets:
            raise ValueError("Unexpected existing deck " + view["viewId"])
        practice = sections[placement.deck_section]["children"]
        at = next((i for i, n in enumerate(practice) if placement.cart_in_seki and n.get("projectionRole") != "prerequisiteOnly"
                   and n.get("goalId", "") > MOTION_DECK), len(practice))
        practice.insert(at, {"kind": "goalEntry", "goalId": MOTION_DECK})
    if lower and not placement.cart_in_seki:
        return
    parent = sections[placement.cart_topic]
    laws = parent["children"]
    at, = [i for i, n in enumerate(laws) if n.get("goalId") == MOTION_CORE[1]]
    laws.insert(at, motion_cart_section(take, tasks, measured_earlier=True))
    if lower:
        laws[at + 1] = tangent_preparation(parent, laws[at + 1])
    elif join_speed:
        # The experiment is already known. Finish the second visit with the
        # same independent speed task as in the direct upper-stage course.
        tangent = take(MOTION_TANGENT)
        exam = take(tasks[MOTION_TANGENT])
        if (tangent != {"kind": "canonicalSubtree", "goalId": MOTION_TANGENT}
                or exam != {"kind": "goalEntry", "goalId": tasks[MOTION_TANGENT]}
                or laws[at + 1].get("goalId") != ACCELERATION):
            raise ValueError("Unexpected second visit in " + view["viewId"])
        laws[at] = motion_with_speed(laws[at], [], tangent, exam)


def motion_tasks():
    tasks = {}
    members = list(GOALS[MOTION_UNIT]["contains"])
    measured = GOALS[MEASUREMENT_UNIT]["contains"]
    if measured != [MEASUREMENT_OPENING, MOTION_CORE[0], MOTION_MEASUREMENT] or members.count(MEASUREMENT_UNIT) != 1:
        raise ValueError("Check the canonical measurement unit and task")
    index = members.index(MEASUREMENT_UNIT)
    members[index:index + 1] = measured
    if tuple(child for child in members if child in MOTION_CORE) != MOTION_CORE:
        raise ValueError("Check the membership and order of the S1.06 core")
    if members.pop() != MOTION_CLOSING or MOTION_CLOSING in members:
        raise ValueError("S1.06 needs one closing task at the end")
    closing = GOALS[MOTION_CLOSING]
    exam = closing.get("examData", {})
    required = [*MOTION_CORE, MOTION_TANGENT]
    if (closing.get("requires") != required[2:] or exam.get("coveredGoalIds") != required
            or exam.get("reviewStatus") != "released" or not exam.get("taskContent")
            or not {"GK", "LK"} <= set(closing["tags"])):
        raise ValueError("Invalid S1.06 closing assessment")
    for child in members:
        task = GOALS[child]
        exam = task.get("examData")
        if not exam:
            continue
        required = task["requires"]
        if (len(required) != 1 or required[0] not in members
                or required[0] in tasks or exam.get("coveredGoalIds") != required
                or exam.get("reviewStatus") != "released" or not exam.get("taskContent")
                or not {"GK", "LK"} <= set(task["tags"])):
            raise ValueError("Invalid S1.06 assessment binding: " + child)
        # The measurement assessment already has a course-specific place in the
        # methods unit. Its second catalog reference must not duplicate or move it.
        if child == "cd182a3c-be23-5f5a-87f6-0898ea16cb74":
            if (required != ["ce431132-dfc4-42c2-aff6-bd72035190f8"]
                    or child not in GOALS["1e9ec823-384b-5e5f-974c-4ce224d05c19"]["contains"]):
                raise ValueError("S1.06 must preserve the existing measurement assessment")
            continue
        tasks[required[0]] = child
    return tasks


# Upper-stage courses revisit the experiment before introducing instantaneous
# velocity. The latter is a preparation in Brandenburg and assessed separately
# in Saxony-Anhalt. Neither role changes the core or the source calendar.
UPPER_MOTION = "physics-motion-and-acceleration"
UPPER_SPEED = "physics-motion-speed"
ACCELERATION = "e4b38061-1f28-43ad-8371-a3e7c0e81856"
# Section receiving the measurement, then the original successor of
# acceleration. An absent successor denotes a separate speed assessment.
UPPER_PRACTICE = {
    "DE-BB": ("physics-bb-unit-q-practice", "d03f1cb6-c224-53db-ad91-76cc7827978d"),
    "DE-ST": ("physics-st-unit-e10-practice", None),
    "DE-SL": ("physics-sl-unit-e-practice", None),
    "DE-SN": ("physics-sn-unit-q11-practice", None),
    "DE-RP": ("physics-rp-unit-e-practice", "31a2ef52-114b-4d2c-a720-6ef5a390b6dc"),
    "DE": ("physics-explicit-placement-1e9ec823-384b-5e5f-974c-4ce224d05c19", None),
    "DE-MV": ("physics-mv-unit-e10-practice", None),
    "DE-SH": ("physics-sh-unit-e-practice", None),
    "DE-HH": ("physics-hh-unit-studienstufe-practice", "d03f1cb6-c224-53db-ad91-76cc7827978d"),
    "DE-TH": ("physics-th-unit-e10-practice", "262f807a-30d0-503e-986f-856cbd048e8e"),
    **{"DE-" + land.upper(): (f"physics-{land}-unit-e-practice", "262f807a-30d0-503e-986f-856cbd048e8e")
       for land in ("hb", "ni", "nw")},
}
SPECTRUM_FOUNDATIONS = "physics-acquisition-ea2d5085-4ec1-5e33-87e0-15edcad635bf"


def upper_motion(view):
    scope = view["scope"]
    state = scope.get("jurisdiction", "DE")
    # Where the whole course teaches the cart earlier, keep its original timeline.
    if scope["stage"] == "CrossStage":
        return state in UPPER_PRACTICE and state not in {"DE-ST", "DE-SL", "DE-SN"}
    return scope["stage"] == "SekII" and state in UPPER_PRACTICE


def upper_practice(view):
    key, _ = UPPER_PRACTICE[view["scope"].get("jurisdiction", "DE")]
    parent, = (n for n in walk(view["rootNodes"]) if n.get("id") == key)
    return parent["children"]


# The required precision is first used in the prediction. Keep the existing
# skill and the later methods assessment, moving only the skill itself.
SIGNIFICANT_DIGITS = "b615830a-e8b0-5754-81e0-99da98343a8d"
DIGITS_SOURCE = {
    "DE-HB": ("physics-hb-e-topic-689c81a85c3a", "72effc66-87f4-5f5e-8d36-1547677365fb"),
    "DE-NI": ("physics-ni-q-topic-7f8c67b320b5", None),
    "DE-NW": ("physics-nw-e-topic-30ba574e8f63", "f23fdfa9-38b6-5157-8301-ed302476c456"),
}
MEASUREMENT_EXTENSIONS = {
    "physics-motion-prediction": "d07d62b2-9163-57de-a488-3bb403258e9e",
    "physics-motion-limits": "c1e5b264-8328-517b-81c4-8fae95962784",
}


def measurement_extensions(state):
    """Project whole catalog extensions, each with its own exercise, cards and test."""
    result = []
    for section, identifier in MEASUREMENT_EXTENSIONS.items():
        cluster = GOALS[identifier]
        if state not in cluster["applicability"]["jurisdiction"]:
            continue
        skill, cards, test = cluster["contains"]
        if (identifier not in GOALS[MOTION_UNIT]["contains"]
                or any(GOALS[goal]["applicability"] != cluster["applicability"] for goal in cluster["contains"])
                or GOALS[cards]["requires"] != [skill] or GOALS[test]["requires"] != [skill]
                or GOALS[test]["examData"]["coveredGoalIds"] != [skill]):
            raise ValueError(f"Review measurement extension {section}")
        entries = [{"kind": "goalEntry", "goalId": goal} for goal in cluster["contains"]]
        if SIGNIFICANT_DIGITS in GOALS[skill]["requires"]:
            entries.insert(0, {"kind": "canonicalSubtree", "goalId": SIGNIFICANT_DIGITS})
        unit = structure(section, cluster["title"], entries)
        unit["labelEn"] = cluster["titleEn"]
        result.append(unit)
    return result


def rounding_entry(extensions):
    entries = [child for unit in extensions for child in unit["children"]
               if child.get("goalId") == SIGNIFICANT_DIGITS]
    if len(entries) > 1:
        raise ValueError("Duplicate rounding placement in measurement extensions")
    return entries[0] if entries else None


def digits_place(view):
    section, successor = DIGITS_SOURCE[view["scope"].get("jurisdiction", "DE")]
    parent, = (n for n in walk(view["rootNodes"]) if n.get("id") == section)
    rows = parent["children"]
    if successor is None:
        return rows, len(rows)
    at, = (i for i, n in enumerate(rows) if n.get("goalId") == successor)
    return rows, at


def motion_order(sections):
    return {"after": [{"unit": second["id"], "after": first["id"]}
                      for first, second in zip(sections, sections[1:])]}


def upper_source_order(view):
    """The source planner keeps applications already interleaved with the four references."""
    state = view["scope"].get("jurisdiction", "DE")
    tangent, displacement = MOTION_TANGENT, MOTION_CORE[-1]
    angular = "ec7a0a68-730b-5c94-ac72-a937508f8303"
    suffix = {
        "DE": (displacement, tangent),
        "DE-SN": (angular, tangent, displacement),
        "DE-HH": (tangent, "68c90ba6-c438-463c-9a53-cf61062d416a", angular, displacement),
    }
    if state == "DE-RP" and view["scope"]["stage"] == "CrossStage":
        suffix[state] = (tangent, "7eeff2de-6015-49a6-a96e-a488d886dc9f",
                         "6affc2ea-ecd2-4fcd-8877-3ffa15b0425b", displacement)
    return (*MOTION_CORE[:2], *suffix.get(state, (tangent, displacement)))


# The stage planner still consumes the original references. Keep its anchors
# here, separate from the order learners see. Each address is checked both ways.
FIRST_PHYSICS = "5c44b9ba-9b05-4774-95d5-073230d3fc4f"
READ_MOTION = "ae67bcf1-f3ee-50d6-9a12-25a159dff659"
def cart_source(view):
    """The diagrams and the cart used to be inside an unrelated topic."""
    scope = view["scope"]
    state = scope.get("jurisdiction")
    temperature = "940978fa-1f2d-4e54-9c28-081a6df9b76f"
    if state == "DE-SN":
        return ((FIRST_PHYSICS, READ_MOTION), "7ca44ba0-b77e-52bf-8562-f67b44767172",
                "ec7a0a68-730b-5c94-ac72-a937508f8303")
    if state == "DE-SL":
        return ((READ_MOTION,), temperature, "262f807a-30d0-503e-986f-856cbd048e8e")
    if state == "DE-RP":
        if scope["stage"] == "CrossStage":
            return ((), None, "7eeff2de-6015-49a6-a96e-a488d886dc9f")
        return ((READ_MOTION,), temperature, "31a2ef52-114b-4d2c-a720-6ef5a390b6dc")
    return None


def reference_index(rows, goal):
    index, = (i for i, n in enumerate(rows) if n.get("goalId") == goal)
    return index


def separate_motion(view, parent, group, *, restore=False):
    """Give the cart its own place immediately before the old host, retaining all other branches."""
    layout = cart_source(view)
    if not layout:
        return
    prefix, diagram_anchor, cart_anchor = layout
    state = view["scope"]["jurisdiction"]
    successor = {"DE-SL": "262f807a-30d0-503e-986f-856cbd048e8e",
                 "DE-SN": "dc7dd287-6eac-574d-818d-65cfb23a2d94"}.get(state)
    child = group if restore else parent
    container, = (n for n in walk(view["rootNodes"]) if child in n.get("children", []))
    siblings = container["children"]
    links = container["childOrder"]["after"]
    index = siblings.index(child)
    host = siblings[index + 1 + bool(successor)] if restore else parent
    rows = host["children"]
    edge = {"unit": host["id"], "after": UPPER_MOTION}
    # In a standalone upper course the cart needs the diagram preparation.
    # In Saxony the old host now reaches that preparation through the cart.
    standalone = view["scope"]["stage"] == "SekII" and state in {"DE-SN", "DE-SL"}
    preparation = "physics-required-preparation-" + container["id"]
    entry = {"unit": UPPER_MOTION, "after": preparation}
    former = {"unit": host["id"], "after": preparation}
    if restore:
        if standalone and state == "DE-SN":
            at = links.index(entry)
            if links[at + 1] != edge:
                raise ValueError("Check Saxon cart order in " + view["viewId"])
            links[at:at + 2] = [former]
        elif standalone:
            at = links.index(entry)
            if links[at + 1]["unit"] != host["id"] or links[at + 2] != edge:
                raise ValueError("Check Saarland cart order in " + view["viewId"])
            del links[at + 2], links[at]
        elif links.pop() != edge:
            raise ValueError("Check cart order in " + view["viewId"])
        intro = siblings[index-len(prefix):index]
        if successor:
            acceleration = siblings.pop(index + 1)
        del siblings[index-len(prefix):index+1]
        rows.insert(reference_index(rows, cart_anchor), group)
        if successor:
            rows.insert(reference_index(rows, successor), acceleration)
        if prefix:
            at = reference_index(rows, diagram_anchor)
            rows[at:at] = intro
    else:
        rows.remove(group)
        intro = []
        if prefix:
            at = reference_index(rows, diagram_anchor)
            intro = rows[at-len(prefix):at]
            del rows[at-len(prefix):at]
        insertion = [*intro, group]
        if successor:
            acceleration = rows.pop(reference_index(rows, successor) - 1)
            insertion.append(acceleration)
        siblings[index:index] = insertion
        if standalone and state == "DE-SN":
            at = links.index(former)
            links[at:at + 1] = [entry, edge]
        elif standalone:
            at = next(i for i, link in enumerate(links) if link["unit"] == host["id"])
            links.insert(at + 1, edge)
            links.insert(at, entry)
        else:
            links.append(edge)
    if (tuple(n.get("goalId") for n in intro) != prefix
            or (successor and acceleration.get("goalId") != ACCELERATION)):
        raise ValueError("Check motion entry and transfer in " + view["viewId"])


def place_national_rate(sections, *, restore):
    """The measured change per interval belongs with the measurements in both national layouts."""
    data = sections["physics-seki-measurement-foundations"]
    prior = sections["physics-required-preparation-physics-seki"]["children"]
    rate = "13b338eb-f761-5817-9058-11043b9cb253"
    if restore:
        data["label"] = "Messgrundlagen für die bereits vorgesehenen Auswertungen"
        del data["labelEn"]
        slot, = (i for i, n in enumerate(prior) if n.get("goalId") == "06194412-59dc-5768-96e0-71ca206b473c")
        row = data["children"].pop(1)
        prior.insert(slot, row)
    else:
        data.update(label="Messwerte erfassen und auswerten", labelEn="Recording and interpreting measurements")
        row, = (n for n in prior if n.get("goalId") == rate)
        prior.remove(row)
        data["children"].insert(1, row)
    if row.get("goalId") != rate or not row.get("acquisitionPlacement") or row.get("projectionRole") != "prerequisiteOnly":
        raise ValueError("Changed role or placement of the national rate preparation")


def national_lower_measurements(view, *, restore):
    """In the lower-only course the measurement unit is a sibling of mechanics."""
    sections = {n["id"]: n for n in walk(view["rootNodes"]) if n.get("kind") == "structure"}
    stage = sections["physics-seki"]
    units, order = stage["children"], stage["childOrder"]["after"]
    data = sections["physics-seki-measurement-foundations"]
    mechanics = sections["physics-canonical-lower-topic-9645f0d8-43a3-5f29-873c-daa5ace638db"]
    if restore and units[-1] == data:
        return
    # The two original predecessors still reach mechanics through measurement.
    prior = [{"unit": mechanics["id"], "after": edge["after"]} for edge in order if edge["unit"] == data["id"]]
    link = {"unit": mechanics["id"], "after": data["id"]}
    if restore:
        if order.pop(0) != link or units.pop(units.index(mechanics) - 1) != data:
            raise ValueError("Check the national lower-stage measurement order")
        units.append(data)
        order[:0] = prior
    else:
        if len(prior) != 2 or order[:2] != prior or units.pop() != data:
            raise ValueError("Check the national lower-stage measurement source")
        units.insert(units.index(mechanics), data)
        order[:2] = [link]
    place_national_rate(sections, restore=restore)


def national_measurement_methods(sections, *, restore):
    """Both the solar cell and the spring need experimental design. Neither needs the other topic."""
    methods = sections["physics-seki-methods"]
    basics = sections["physics-methods-k3-preparation"]
    data = sections["physics-seki-measurement-foundations"]
    circuit = sections["physics-seki-voltage-circuits-safety-batch-011"]
    lab = sections["physics-required-preparation-" + circuit["id"]]
    order = sections["physics-seki"]["childOrder"]["after"]
    mechanics, = (edge for edge in order if edge["unit"] == "physics-seki-mechanics")
    electricity = "physics-canonical-lower-electrical"
    energy = {"unit": "physics-seki-energy", "after": electricity}
    links = [{"unit": node["id"], "after": basics["id"]} for node in (lab, data)]
    # The subject outlook introduces every branch, not just the methods chapter.
    stage = sections["physics-seki"]["children"]
    opening = {"kind": "canonicalSubtree", "goalId": FIRST_PHYSICS}
    if restore:
        if lab in circuit["children"]:  # Published layout before the shared preparation.
            return
        if not stage or stage[0] != opening:
            raise ValueError("Check the national subject introduction")
        methods["children"].insert(0, stage.pop(0))
        if (methods["children"].pop(2) != lab or order.pop() != energy
                or methods["childOrder"]["after"] != links or mechanics["after"] != methods["id"]):
            raise ValueError("Check the national experiment sequence")
        methods["childOrder"]["after"] = []
        mechanics["after"] = electricity
        circuit["children"].insert(0, lab)
        lab["label"] = "Notwendige Grundlagen"
        del lab["labelEn"]
    else:
        if (circuit["children"].pop(0) != lab or methods["childOrder"]["after"]
                or mechanics["after"] != electricity):
            raise ValueError("Check the national experiment source")
        if methods["children"][0] != opening:
            raise ValueError("Check the national subject introduction source")
        methods["children"].insert(2, lab)
        stage.insert(0, methods["children"].pop(0))
        methods["childOrder"]["after"] = links
        mechanics["after"] = methods["id"]
        order.append(energy)
        lab.update(label="Vom Beobachten zum Versuch", labelEn="From observation to experiment")
    place_national_rate(sections, restore=restore)


def national_motion(view, *, restore=False):
    """Only the national course uses this fallback. The Abitur paper itself stays in the Abitur."""
    if "jurisdiction" in view["scope"]:
        return
    sections = {n["id"]: n for n in walk(view["rootNodes"]) if n.get("kind") == "structure"}
    if view["scope"]["stage"] == "SekII":
        intro = sections["physics-acquisition-cb0e05ff-e47d-55e7-bd5b-f8d78f2cb91f"]
        if restore:
            intro["label"] = "Grundlagen: Fotoeffekt und Einstein-Deutung"
            del intro["labelEn"]
        else:
            intro.update(label="Grundlagen von Bewegung und Beschleunigung",
                         labelEn="Foundations of motion and acceleration")
        return
    original = "26c1e946-e858-57ef-a19b-d6bb295c76f4"
    lesson = sections["physics-canonical-additional-" + original]
    part = sections["physics-canonical-board-topic-" + lesson["id"] + "-65ddd780-0323-45d1-8f94-5e31bf28da23"]
    lower = sections["physics-seki"]
    upper = sections["physics-e-phase"]
    source = {"unit": lesson["id"], "after": "physics-seki-mechanics"}
    # Both branches use the moved lesson independently.
    links = [{"unit": unit, "after": lesson["id"]} for unit in (
        "physics-required-preparation-physics-e-phase",
        "physics-canonical-board-topic-physics-e-phase-04d1d2df-a94b-5db4-8d07-cbb512c2e0b9",
    )]
    order = upper["childOrder"]["after"]
    if restore:
        national_measurement_methods(sections, restore=True)
        if order[:len(links)] != links or upper["children"].pop(0) != lesson:
            raise ValueError("Changed national motion unit in " + view["viewId"])
        del order[:len(links)]
        lower["children"].append(lesson)
        lower["childOrder"]["after"].append(source)
        lesson["label"] = GOALS[original]["title"]
        part["label"] = GOALS["65ddd780-0323-45d1-8f94-5e31bf28da23"]["title"]
        del lesson["labelEn"], part["labelEn"]
    else:
        if lower["childOrder"]["after"].pop() != source or lower["children"].pop() != lesson:
            raise ValueError("Changed national motion source in " + view["viewId"])
        national_measurement_methods(sections, restore=False)
        upper["children"].insert(0, lesson)
        order[:0] = links
        lesson.update(label="Bewegung, Kräfte und mechanische Arbeit", labelEn="Motion, forces and mechanical work")
        part.update(label="Ort, Geschwindigkeit und Beschleunigung", labelEn="Position, velocity and acceleration")


def motion_with_speed(cart, extensions, tangent, follow, *, include_acceleration=False):
    speed = structure(UPPER_SPEED, "Momentangeschwindigkeit", [tangent, follow])
    speed["labelEn"] = "Instantaneous velocity"
    if include_acceleration:
        speed.update(label="Von der Momentangeschwindigkeit zur Beschleunigung",
                     labelEn="From instantaneous velocity to acceleration")
    group = structure(UPPER_MOTION, "Bewegungen messen und erklären", [cart, *extensions, speed])
    group["labelEn"] = "Measuring and explaining motion"
    group["childOrder"] = motion_order(group["children"])
    return group


def place_upper_motion(view):
    state = view["scope"].get("jurisdiction", "DE")
    preparation = UPPER_PRACTICE[state][1] is not None
    parent, = (n for n in walk(view["rootNodes"])
               if any(c.get("goalId") == MOTION_CORE[0] for c in n.get("children", [])))
    children = parent["children"]
    start = next(i for i, c in enumerate(children) if c.get("goalId") == MOTION_CORE[0])
    tasks = motion_tasks()
    take = {MOTION_MEASUREMENT, *tasks.values()}
    entries = {}
    for node in walk(view["rootNodes"]):
        for child in list(node.get("children", [])):
            goal = child.get("goalId")
            if goal in take:
                if goal in entries:
                    raise ValueError("Duplicate motion task in " + view["viewId"])
                entries[goal] = child
                node["children"].remove(child)
    order = upper_source_order(view)
    source = children[start:start + len(order)]
    if tuple(n.get("goalId") for n in source) != order:
        raise ValueError("Check upper motion source in " + view["viewId"])
    middle = [n for n in source if n["goalId"] not in (*MOTION_CORE, MOTION_TANGENT)]
    tangent = source[order.index(MOTION_TANGENT)]
    if ((tangent.get("projectionRole") == "prerequisiteOnly") != preparation
            or set(entries) != take - ({tasks[MOTION_TANGENT]} if preparation else set())):
        raise ValueError("Review upper motion in " + view["viewId"])
    entries.update((node["goalId"], node) for node in source)
    cart = motion_cart_section(entries.pop, tasks)
    if preparation:
        follow, = (n for n in children if n.get("goalId") == ACCELERATION)
        children.remove(follow)
    else:
        follow = entries[tasks[MOTION_TANGENT]]
    if state == "DE-ST":
        if parent["id"] != SPECTRUM_FOUNDATIONS or parent["label"] != "Grundlagen: Spektrallinien deuten":
            raise ValueError("Review spectrum foundations in " + view["viewId"])
        parent["label"] = "Grundlagen von der Bewegung bis zu den Spektrallinien"
        parent["labelEn"] = "Foundations from motion to spectral lines"
    extensions = measurement_extensions(state)
    rounding = rounding_entry(extensions)
    if rounding is not None:
        rows, at = digits_place(view)
        if at < 1 or rows[at - 1] != rounding:
            raise ValueError("Review the original rounding placement in " + view["viewId"])
        rows.pop(at - 1)
    group = motion_with_speed(cart, extensions, tangent, follow,
                              include_acceleration=state in {"DE-RP", "DE-HH", "DE-TH"})
    children[start:start + len(order)] = [group, *middle]
    separate_motion(view, parent, group)
    national_motion(view)


def undo_upper_motion(view):
    """Restore the original references before replaying the source and spectrum layouts."""
    if not upper_motion(view) or not any(n.get("id") == UPPER_MOTION for n in walk(view["rootNodes"])):
        return view
    result = copy.deepcopy(view)
    national_motion(result, restore=True)
    group, = (n for n in walk(result["rootNodes"]) if n.get("id") == UPPER_MOTION)
    separate_motion(result, None, group, restore=True)
    parent, = (n for n in walk(result["rootNodes"])
               if any(c.get("id") == UPPER_MOTION for c in n.get("children", [])))
    children = parent["children"]
    start = next(i for i, c in enumerate(children) if c.get("id") == UPPER_MOTION)
    cart, *extensions, speed = children[start]["children"]
    state = view["scope"].get("jurisdiction", "DE")
    if extensions:
        if extensions != measurement_extensions(state):
            raise ValueError("Unexpected measurement extensions in " + view["viewId"])
    rounding = rounding_entry(extensions)
    if rounding is not None:
        rows, at = digits_place(result)
        rows.insert(at, rounding)
    _, successor = UPPER_PRACTICE[state]
    tasks = motion_tasks()
    if (cart["id"] != MOTION_SECTION or speed["id"] != UPPER_SPEED
            or children[start].get("childOrder") != motion_order(children[start]["children"])
            or [n.get("goalId") for n in cart["children"]] != motion_cart_ids(tasks)
            or [n.get("goalId") for n in speed["children"]] != [
                MOTION_TANGENT, ACCELERATION if successor else tasks[MOTION_TANGENT]]):
        raise ValueError("Unexpected upper motion section in " + view["viewId"])
    _, measurement, task, uniform, _, displacement, _ = cart["children"]
    tangent, follow = speed["children"]
    order = upper_source_order(view)
    middle = [g for g in order if g not in (*MOTION_CORE, MOTION_TANGENT)]
    following = children[start + 1:start + 1 + len(middle)]
    if [n.get("goalId") for n in following] != middle:
        raise ValueError("Unexpected applications after the cart in " + view["viewId"])
    refs = {n["goalId"]: n for n in (measurement, uniform, tangent, displacement, *following)}
    children[start:start + 1 + len(middle)] = [refs[g] for g in order]
    if successor:
        at, = (i for i, n in enumerate(children) if n.get("goalId") == successor)
        children.insert(at, follow)
    elif state == "DE-ST":
        parent["label"] = "Grundlagen: Spektrallinien deuten"
        del parent["labelEn"]
    practice = upper_practice(result)
    at = next((i for i, c in enumerate(practice) if c.get("projectionRole") != "prerequisiteOnly"
               and c.get("goalId", "") > MOTION_MEASUREMENT), len(practice))
    if "jurisdiction" not in view["scope"]:
        at, = (i for i, n in enumerate(practice) if n.get("id", "").startswith("physics-open-"))
    practice.insert(at, task)
    return result


# Boundaries in the approved source order. The cart leads to acceleration
# even where unrelated topics used to separate the two parts of the lesson.
CART_SUCCESSORS = {
    "DE-BE": "d03f1cb6-c224-53db-ad91-76cc7827978d",
    "DE-BW": "4a2bf015-052b-4af0-aed7-324259fa1a8a",
    "DE-BY": "68c90ba6-c438-463c-9a53-cf61062d416a",
}


def cart_with_acceleration(view, *, restore=False):
    anchor = CART_SUCCESSORS.get(view["scope"].get("jurisdiction"))
    if not anchor:
        return view
    marker = UPPER_MOTION if restore else MOTION_SECTION
    if not any(n.get("id") == marker for n in walk(view["rootNodes"])):
        return view
    result = copy.deepcopy(view) if restore else view
    parent, = (n for n in walk(result["rootNodes"]) if any(
        c.get("id") == marker for c in n.get("children", [])))
    rows = parent["children"]
    at, = [i for i, n in enumerate(rows) if n.get("id") == marker]
    by_lower = result["viewId"] == "de-by-gym-seki-physics"
    if restore:
        cart, speed = rows[at]["children"]
        tangent, follow = speed["children"]
    else:
        cart, tangent = rows[at:at + 2]
        follow = rows.pop(reference_index(rows, anchor) - 1)
    if by_lower and tangent.get("id") != "physics-required-preparation-physics-by-ph8-3":
        raise ValueError("Check Bavarian cart preparation")
    reference = tangent["children"][0] if by_lower else tangent
    if (cart.get("id") != MOTION_SECTION or reference.get("goalId") != MOTION_TANGENT
            or reference.get("projectionRole") != "prerequisiteOnly"
            or follow.get("goalId") != ACCELERATION or follow.get("projectionRole") == "prerequisiteOnly"):
        raise ValueError("Check cart and acceleration in " + view["viewId"])
    group = motion_with_speed(cart, [], tangent, follow, include_acceleration=True)
    if restore:
        if group != rows[at]:
            raise ValueError("Changed cart continuation in " + view["viewId"])
        rows[at:at + 1] = [cart, tangent]
        pos = reference_index(rows, anchor)
        rows.insert(pos, follow)
        if by_lower:
            parent["childOrder"] = motion_order([cart, tangent])
    else:
        if by_lower and parent.pop("childOrder") != motion_order([cart, tangent]):
            raise ValueError("Unexpected order of the Bavarian preparation")
        rows[at:at + 2] = [group]
    return result


def bw_cart(view, *, restore=False):
    """Use the same cart in years 7/8. Keep the methods between tangent and area in the source plan."""
    if view["viewId"] not in {"de-bw-gym-seki-physics", "de-bw-gym-physics-gk", "de-bw-gym-physics-lk"}:
        return view
    if restore and not any(n.get("id") == MOTION_SECTION for n in walk(view["rootNodes"])):
        return view
    result = copy.deepcopy(view) if restore else view
    sections = {n["id"]: n for n in walk(result["rootNodes"]) if "id" in n}
    lesson = sections["physics-bw-j7-8-topic-050e9dacf9ec"]["children"]
    practice = sections["physics-bw-unit-j7-8-practice"]["children"]
    tangent = reference_index(lesson, MOTION_TANGENT)
    if lesson[tangent].get("projectionRole") != "prerequisiteOnly" or not lesson[tangent].get("acquisitionPlacement"):
        raise ValueError("Check BW speed preparation in " + view["viewId"])
    area = reference_index(lesson, ACCELERATION)
    tasks = motion_tasks()
    deck = {"kind": "goalEntry", "goalId": MOTION_DECK}
    if restore:
        cart = sections[MOTION_SECTION]
        entries = {node["goalId"]: node for node in cart["children"]}
        if (lesson[tangent - 1] != cart or cart != motion_cart_section(entries.pop, tasks)
                or practice.count(deck) != 1):
            raise ValueError("Changed BW motion unit in " + view["viewId"])
        _, measurement, task, uniform, uniform_exam, displacement, displacement_exam = cart["children"]
        lesson[area:area] = [displacement, displacement_exam]
        lesson[tangent - 1:tangent] = [measurement, uniform, uniform_exam]
        practice.remove(deck)
        insert = task
    else:
        if any(n.get("goalId") in {MOTION_OPENING, MOTION_DECK} for n in walk(result["rootNodes"])):
            raise ValueError("Duplicate BW motion opening or deck in " + view["viewId"])
        task = practice.pop(reference_index(practice, MOTION_MEASUREMENT))
        refs = {n["goalId"]: n for n in [*lesson[tangent - 3:tangent], *lesson[area - 2:area], task]}
        cart = motion_cart_section(refs.pop, tasks)
        if refs or lesson[tangent - 3:tangent] != [cart["children"][i] for i in (1, 3, 4)] or (
                lesson[area - 2:area] != cart["children"][5:]):
            raise ValueError("Check BW motion placement in " + view["viewId"])
        del lesson[area - 2:area]
        lesson[tangent - 3:tangent] = [cart]
        insert = deck
    at = next(i for i, n in enumerate(practice) if n.get("projectionRole") != "prerequisiteOnly"
              and n.get("goalId", "") > insert["goalId"])
    practice.insert(at, insert)
    return result


MEAN = "19872eeb-cfb0-5251-9a54-faaccb780fe1"
CARD = "327d1635-b6fe-546d-a779-3c82b57b6f62"
FILM = "3c5bfda6-7bce-5857-ba47-51e2f367a034"
PRACTICAL = "677a192d-8bbe-57fc-bb7a-1c1ed5fba32b"
STOPPING = "4a2bf015-052b-4af0-aed7-324259fa1a8a"
LAW = "262f807a-30d0-503e-986f-856cbd048e8e"
HANDOVER = "627f0953-1c61-5215-922e-158b39b78428"
PROTOCOL = "a8dc0290-9f80-5763-8943-e16b8d2aa860"
HE_FOLLOW = "235a6d5f-efc1-5c67-8cf4-c7301c82f6de"
BY_EXPERIMENT_AFTER = "d61ea362-f6c3-5eab-ac30-2d0e265ac0f6"
SPEED = "physics-motion-speed"
GROUP = "physics-motion-and-acceleration"
EARLY = {"DE-BY": "physics-motion-mean-acceleration", "DE-BW": "physics-motion-stopping"}


def reference(identifier):
    return {"kind": "goalEntry", "goalId": identifier}


def index(rows, identifier):
    positions = [i for i, n in enumerate(rows) if n.get("goalId", n.get("id")) == identifier]
    if len(positions) != 1:
        raise ValueError(f"Expected a single {identifier} in the acceleration lesson")
    return positions[0]


def owner(sections, identifier):
    candidates = [s for s in sections.values() if any(
        c.get("goalId") == identifier and (c.get("projectionRole") != "prerequisiteOnly"
                                         or c.get("acquisitionPlacement")) for c in s["children"])]
    if len(candidates) != 1:
        raise ValueError(f"Missing or duplicate learning place for {identifier}")
    return candidates[0]["children"]


def separate_lessons(view, sections, state, *, restore):
    """Keep the saved speed lesson, including its preparation, with the full model."""
    group = sections[GROUP]
    cart, early = group["children"]
    if cart["id"] != MOTION_SECTION or group["childOrder"] != motion_order([cart, early]):
        raise ValueError("Check measurement sequence in " + view["viewId"])
    bavaria = state == "DE-BY"
    before = sections["physics-by-ph8-3" if bavaria else "physics-bw-j7-8-topic-050e9dacf9ec"]["children"]
    later = sections["physics-by-ph10-3" if bavaria else "physics-bw-j9-10-topic-050e9dacf9ec"]["children"]
    application = PRACTICAL if bavaria else STOPPING
    if restore:
        at = index(later, SPEED)
        if at + 1 != index(later, LAW):
            raise ValueError("Speed must immediately precede the motion laws")
        speed = later.pop(at)
        position = (index(before, BY_EXPERIMENT_AFTER) + 1 if bavaria else
                    index(before, "5ea765ac-c279-551a-8a94-a07da2381e5b"))
        before.insert(position, early["children"][-1])
    else:
        speed = early
        last = before.pop(index(before, application))
        later.insert(index(later, LAW), speed)
        early = last
    if speed["id"] != SPEED or speed["children"][-1].get("goalId") != ACCELERATION:
        raise ValueError("Check the original speed lesson in " + view["viewId"])
    expected = reference(application)
    if view["scope"]["stage"] == "SekI":
        expected["projectionRole"] = "target"
    lesson = structure(EARLY[state], "Wie ändert sich die Geschwindigkeit?" if bavaria else
                             "Wie viel Platz braucht der Wagen zum Anhalten?",
                             [reference(MEAN), reference(CARD), reference(FILM), expected] if bavaria else [expected])
    lesson["labelEn"] = "How does velocity change?" if bavaria else "How much room does the cart need to stop?"
    if early != (lesson if restore else expected):
        raise ValueError("Check the early measurement lesson in " + view["viewId"])
    group["children"] = [cart, speed if restore else lesson]
    group["childOrder"] = motion_order(group["children"])
    if bavaria:
        # Each card follows its origin. The deck as a whole also needs the
        # video analysis in grade 10 and, in a combined course, Kepler in 13.
        early_rows = motion_practice(view)
        final_grade = "10" if view["scope"]["stage"] == "SekI" else "13"
        late_rows = sections["physics-by-practice-" + final_grade]["children"]
        rows = owner(sections, MOTION_DECK)
        if rows is not (late_rows if restore else early_rows):
            raise ValueError("Check the full mechanics deck in " + view["viewId"])
        entry = rows.pop(index(rows, MOTION_DECK))
        if entry != reference(MOTION_DECK):
            raise ValueError("Check mechanics deck role in " + view["viewId"])
        if restore:
            at = next(i for i, c in enumerate(early_rows) if c.get("projectionRole") != "prerequisiteOnly"
                      and c.get("goalId", "") > MOTION_DECK)
            early_rows.insert(at, entry)
        else:
            late_rows.append(entry)


def national_experiment(view, sections, *, restore):
    """Give the same lower-stage experiment the same unit in the full and lower courses."""
    code = "physics-acquisition-" + PRACTICAL
    lower = view["scope"]["stage"] == "SekI"
    name = "Grundlagen: Einen angeleiteten Versuch zur mittleren Beschleunigung planen und auswerten"
    initial = {"kind": "canonicalSubtree", "goalId": PRACTICAL} if lower else reference(PRACTICAL)
    previous = {"kind": "structure", "id": code, "label": name, "children": [initial]}
    lesson = {"kind": "structure", "id": code, "label": "Wie ändert sich die Geschwindigkeit?",
              "labelEn": "How does velocity change?",
              "children": [reference(MEAN), reference(CARD), reference(FILM), initial]}
    if lower:
        unit = sections[code]
        if unit != (lesson if restore else previous):
            raise ValueError("Check the national experiment in " + view["viewId"])
        unit.clear()
        unit.update(previous if restore else lesson)
    else:
        entries = sections["physics-seki-mechanics"]["children"]
        at = index(entries, code if restore else PRACTICAL)
        if entries[at] != (lesson if restore else initial):
            raise ValueError("Check the experiment in mechanics in " + view["viewId"])
        entries[at] = initial if restore else lesson


def undo_acceleration(view):
    """Expose the underlying regular goals to the source planners, including the retained model."""
    entries = list(walk(view["rootNodes"]))
    if not any(n.get("goalId") in (CARD, FILM, HANDOVER) or n.get("id") in EARLY.values() for n in entries):
        return view
    result = copy.deepcopy(view)
    sections = {s["id"]: s for s in walk(result["rootNodes"]) if "id" in s}
    state = view["scope"].get("jurisdiction", "DE")
    if EARLY.get(state) in sections:
        separate_lessons(result, sections, state, restore=True)
    if state == "DE" and any(n.get("goalId") == FILM for n in entries):
        national_experiment(view, sections, restore=True)
    if any(n.get("goalId") == HANDOVER for n in entries):
        rows = owner(sections, HANDOVER)
        at = index(rows, HANDOVER)
        anchor = index(rows, HE_FOLLOW) + 1 if state == "DE-HE" else index(rows, PROTOCOL)
        if at != (anchor if state == "DE-HE" else anchor - 1) or rows.pop(at) != reference(HANDOVER):
            raise ValueError("Unexpected motion law task in " + view["viewId"])
    if view["viewId"] == "de-st-gym-seki-physics":
        rows = owner(sections, ACCELERATION)
        node = rows[index(rows, ACCELERATION)]
        if node != {**reference(ACCELERATION), "projectionRole": "target"}:
            raise ValueError("Check the grade 9 model in Saxony-Anhalt")
        node.update(projectionRole="prerequisiteOnly", acquisitionPlacement=True)
    return result


def place_bavarian_wave_quantities(sections):
    # Ph11.2 connects the period of one oscillator to the distance a wave
    # travels in that time. Keep the existing preparation role for v = λf.
    rows = sections["physics-by-ph11-2"]["children"]
    wave = "cb0ced6d-b7c1-5b7d-9922-8c394f6030e8"
    source = owner(sections, wave)
    position = index(source, wave)
    if not source[position].get("acquisitionPlacement"):
        raise ValueError("Check the role of the wave quantities in Ph11.2")
    preparation = source.pop(position)
    pendulum = rows.pop(index(rows, "d03f1cb6-c224-53db-ad91-76cc7827978d"))
    period = rows.pop(index(rows, "fcf8580c-ecfd-58ea-bbf5-a1b29c9ecf8e"))
    at = index(rows, "78cf6eff-b3bc-5444-9ef8-5d39dae8d17d")
    rows[at:at] = [pendulum, period]
    rows.insert(index(rows, "bf559969-a05c-58b5-82c5-3d719d96555d"), preparation)


def author_acceleration(view):
    sections = {s["id"]: s for s in walk(view["rootNodes"]) if "id" in s}
    targets = role_atoms(view)["target"]
    state = view["scope"].get("jurisdiction", "DE")
    if state == "DE-BY" and "physics-by-ph11-2" in sections:
        place_bavarian_wave_quantities(sections)
    if state in ("DE-BY", "DE") and PRACTICAL in targets:
        # The source planner can infer a prerequisite from the model. The same
        # atom is taught and checked in its own right before the experiment.
        for section in sections.values():
            section["children"][:] = [n for n in section["children"] if not (
                n.get("goalId") == MEAN and n.get("projectionRole") == "prerequisiteOnly")]
        if state == "DE":
            national_experiment(view, sections, restore=False)
    if state in EARLY and view["scope"]["stage"] != "SekII":
        separate_lessons(view, sections, state, restore=False)
    if view["viewId"] == "de-st-gym-seki-physics":
        rows = owner(sections, ACCELERATION)
        model = rows[index(rows, ACCELERATION)]
        if model.get("projectionRole") != "prerequisiteOnly" or not model.pop("acquisitionPlacement", False):
            raise ValueError("Check the grade 9 model in Saxony-Anhalt")
        model["projectionRole"] = "target"
    if LAW in targets:
        if state == "DE-HE":
            # Never change the released parts of the Hessian E.1 contract.
            rows = sections["physics-e-phase"]["children"]
            at = index(rows, HE_FOLLOW) + 1
        else:
            rows = owner(sections, PROTOCOL)
            at = index(rows, PROTOCOL)
        rows.insert(at, reference(HANDOVER))
    return view

def join_motion_topic(view):
    """The BW source cut separates reading a journey and the signed area.
    Keep the common early cart before the stopping question. Its speed/model
    section will move intact to the later lesson when we add the assessments.
    """
    if view["scope"].get("jurisdiction") != "DE-BW" or view["scope"]["stage"] == "SekII":
        return
    sections = {s["id"]: s for s in walk(view["rootNodes"]) if "id" in s}
    source = "physics-bw-j7-8-topic-292c43784870"
    if source not in sections:
        return
    grade = sections["physics-bw-unit-j7-8"]
    home = "physics-bw-j7-8-topic-050e9dacf9ec"
    lesson = sections[home]["children"]
    topic = sections[source]
    extra = topic["children"][:]
    tangent = extra.pop(index(extra, MOTION_TANGENT))
    model = extra.pop(index(extra, ACCELERATION))
    area = extra.pop(index(extra, MOTION_CORE[-1]))
    if (len(extra) != 3 or not all(n.get("acquisitionPlacement") for n in extra)
            or not tangent.get("acquisitionPlacement") or model.get("projectionRole", "target") != "target"):
        raise ValueError("Check BW kinematics references")
    before = index(lesson, STOPPING)
    lesson[before:before] = [area, model]
    lesson.insert(index(lesson, MOTION_CORE[1]) + 1, tangent)
    foundations = sections["physics-required-preparation-physics-bw-unit-j7-8"]["children"]
    for entry in extra:
        if any(c.get("goalId") == entry["goalId"] for c in foundations):
            raise ValueError("Repeated BW preparation")
        foundations.append(entry)
    previous = {"unit": source, "after": home}
    links = grade["childOrder"]["after"]
    if [pair for pair in links if source in pair.values()] != [previous]:
        raise ValueError("Review order of the BW kinematics lesson")
    grade["children"].remove(topic)
    links.remove(previous)


def motion_generation_input(view):
    """The source-year planners see the original references. Rebuild the unit's own tasks after selection."""
    view = undo_acceleration(without_motion_closing(view))
    # Check before unpacking. The planner strips the diagram tasks and
    # would otherwise silently turn a preparation into a regular assessment.
    for section in walk(view["rootNodes"]):
        if section.get("id") == MOTION_SECTION and any(
                n.get("projectionRole") == "prerequisiteOnly" for n in section["children"]):
            raise ValueError("S1.06 needs regular references in " + view["viewId"])
    if view["viewId"] == "de-de-gym-seki-physics":
        view = copy.deepcopy(view)
        national_lower_measurements(view, restore=True)
    view = cart_with_acceleration(view, restore=True)
    view = bw_cart(undo_measurement_sections(undo_upper_motion(view)), restore=True)
    own = set(motion_tasks().values())
    if not any(n.get("goalId") in own for n in walk(view["rootNodes"])):
        return view
    result = copy.deepcopy(view)

    def remove(nodes):
        nodes[:] = [n for n in nodes if n.get("goalId") not in own]
        for node in nodes:
            if "children" in node:
                remove(node["children"])

    remove(result["rootNodes"])
    if view["scope"].get("jurisdiction") in MOTION_PRACTICE:
        for parent in walk(result["rootNodes"]):
            children = parent.get("children", [])
            for index, group in enumerate(children):
                if group.get("id") != MOTION_SECTION:
                    continue
                entries = group["children"]
                if ([c.get("goalId") for c in entries] != motion_cart_ids(None)
                        or index + 1 >= len(children) or children[index + 1].get("goalId") != MOTION_TANGENT):
                    raise ValueError("Unexpected motion section in " + view["viewId"])
                # Restore the previous four entries verbatim for the source planners.
                children[index:index + 2] = [entries[1], entries[3], children[index + 1], entries[4]]
                practice = motion_practice(result)
                if view["scope"]["jurisdiction"] == "DE-BY":
                    practice.remove({"kind": "goalEntry", "goalId": MOTION_DECK})
                place = next(i for i, c in enumerate(practice) if c.get("projectionRole") != "prerequisiteOnly"
                             and c.get("goalId", "") > MOTION_MEASUREMENT)
                practice.insert(place, entries[2])
    return result


def motion_closing_place(view):
    """Keep the joint assessment outside the individual speed assignment."""
    sections = {n["id"]: n for n in walk(view["rootNodes"]) if "id" in n}
    lesson = owner(sections, HE_FOLLOW)
    if GROUP in sections and SPEED in sections and lesson is sections[SPEED]["children"]:
        rows = sections[GROUP]["children"]
        return rows, index(rows, SPEED) + 1
    if "physics-e-phase" in sections and lesson is sections["physics-e-phase"]["children"]:
        return lesson, index(lesson, HE_FOLLOW) + 1
    raise ValueError("Unexpected S1.06 closing place in " + view["viewId"])


def without_motion_closing(view):
    """Expose exactly the previous edition for the unchanged acceleration and source planners."""
    matches = [n for n in walk(view["rootNodes"]) if n.get("goalId") == MOTION_CLOSING]
    if not matches:
        return view
    result = copy.deepcopy(view)
    rows, at = motion_closing_place(result)
    if (matches != [reference(MOTION_CLOSING)] or index(rows, MOTION_CLOSING) != at
            or not set(GOALS[MOTION_CLOSING]["examData"]["coveredGoalIds"]) <= role_atoms(result)["target"]):
        raise ValueError("Unexpected S1.06 closing assessment in " + view["viewId"])
    rows.remove(reference(MOTION_CLOSING))
    return result


def author_motion_tasks(view):
    return author_motion_closing(author_acceleration(author_cart_tasks(view)))


def author_motion_closing(result):
    if set(GOALS[MOTION_CLOSING]["examData"]["coveredGoalIds"]) <= role_atoms(result)["target"]:
        rows, at = motion_closing_place(result)
        rows.insert(at, reference(MOTION_CLOSING))
    return result


def author_cart_tasks(view):
    """Build the cart through S1.06, before placing acceleration in S1.07."""
    result = bw_cart(author_motion_assessments(view))
    if upper_motion(result):
        place_upper_motion(result)
    author_measurement_sections(result, motion_tasks())
    if result["viewId"] == "de-de-gym-seki-physics":
        national_lower_measurements(result, restore=False)
    if view["viewId"] == "de-by-gym-seki-physics":
        topic, = (n for n in walk(result["rootNodes"]) if n.get("id") == "physics-by-ph8-3")
        siblings = topic["children"]
        at, = [i for i, n in enumerate(siblings) if n.get("goalId") == MOTION_TANGENT]
        siblings[at] = tangent_preparation(topic, siblings[at])
    return cart_with_acceleration(result)


def author_motion_assessments(view):
    """Only the offered variant determines the tasks. No new curriculum seed or prerequisite."""
    result = copy.deepcopy(motion_generation_input(view))
    tasks = motion_tasks()
    targets = role_atoms(result)["target"]
    place_motion_opening(result, targets)
    state = result["scope"].get("jurisdiction", "DE")
    upper = result["scope"]["stage"] == "SekII"
    pending = {goal: task for goal, task in tasks.items() if goal in targets}

    def place(nodes):
        for index, node in reversed(list(enumerate(nodes))):
            if "children" in node:
                place(node["children"])
            goal = node.get("goalId")
            if goal in pending and node.get("projectionRole") != "prerequisiteOnly":
                nodes.insert(index + 1, {"kind": "goalEntry", "goalId": pending.pop(goal)})

    if result["scope"].get("jurisdiction") == "DE-HE" and pending:
        # E.1 is an existing released unit with a fixed set of part assessments. Follow
        # it in the E phase without rewriting that release or any of its stored plans.
        phase, = (n for n in walk(result["rootNodes"]) if n.get("id") == "physics-e-phase")
        index = next(i for i, n in enumerate(phase["children"]) if n.get("id") == "physics-e1-motion")
        phase["children"][index + 1:index + 1] = [{"kind": "goalEntry", "goalId": task} for task in pending.values()]
    elif pending and state in {"DE", "DE-SL", "DE-SN", "DE-ST", "DE-RP"}:
        # Some courses introduce the underlying concept early for another topic.
        # Assess it independently with mechanics, after the relevant learning goals.
        sections = {node["id"]: node for node in walk(result["rootNodes"]) if "children" in node}
        target = {
            "DE": "physics-e1-motion",
            "DE-SL": "physics-sl-e-topic-a23348c3fbeb",
            "DE-SN": MOTION_PLACEMENTS["DE-SN"].cart_topic,
            "DE-ST": ("physics-acquisition-262f807a-30d0-503e-986f-856cbd048e8e" if upper
                      else MOTION_PLACEMENTS["DE-ST"].cart_topic),
            "DE-RP": "physics-rp-e-topic-561eabe2b4a1",
        }[state]
        for goal, task in pending.items():
            parent = "physics-sn-unit-q11" if state == "DE-SN" and (upper or goal == MOTION_TANGENT) else target
            children = sections[parent]["children"]
            # Keep the force tasks and preparations at their reviewed end of the section.
            at = len(children)
            while at and children[at - 1].get("goalId") in FORCE_REFERENCES:
                at -= 1
            children.insert(at, {"kind": "goalEntry", "goalId": task})
    else:
        place(result["rootNodes"])
        if pending:
            raise ValueError(f"{view['viewId']}: S1.06 goal without an explicit learning place: {sorted(pending)}")
    return result


# A reviewed own task becomes a regular target of exactly the views of its courses in which every goal it requires
# is a regular target; it brings no new competency and no source claim. KK3 (a), decision E4 of 9 December 2026: the
# Leistungskurs practice task on interference patterns, catalog child of "Übungen Q3" (`b47a2a23`), examines only
# `c71315c1`. A view that opens the catalog section ("he-physics-topic-…" in Hesse, "physics-open-…" in the national
# views) takes the task at its end, as its released siblings stand there; any other view takes it at the root, where
# the Länder replay gives every practice task its place from what it requires and examines.
BELL_COURSE_DECISION = json.loads((ROOT / "curricula/DE/Gymnasium/quality/learning-units"
    / "physics-quantenlokalitaet-k428b-2026-12-10/bell-assessment-course-profiles.json").read_text())
REVIEWED_OWN_TASK_ADMISSIONS = {
    BELL_COURSE_DECISION["assessmentGoalId"]: {
        "requires": [BELL_COURSE_DECISION["understandingGoalId"]],
        "courseDecision": BELL_COURSE_DECISION,
        "catalogParentId": "85bbad98-2f48-5d64-85c4-ab6cf67f24c2",
        "courseProfiles": ["GK", "LK"],
    },
    "28c24066-77e9-5e41-8aee-5b6d4b67cb05": {
        "requires": ["c71315c1-f329-4289-a145-d99819da7bad"],
        "catalogParentId": "b47a2a23-b56d-5433-9036-075d6bb7c782",
        "courseProfiles": ["LK"],
    },
}


def admit_reviewed_own_tasks(view):
    """Admit each task of `REVIEWED_OWN_TASK_ADMISSIONS` where its contract holds. Idempotent; returns a new view."""
    view = copy.deepcopy(view)
    for task_id, binding in REVIEWED_OWN_TASK_ADMISSIONS.items():
        task = GOALS[task_id]
        exam = task.get("examData", {})
        if (task.get("contains") or task.get("requires") != binding["requires"]
                or exam.get("coveredGoalIds") != binding["requires"] or exam.get("reviewStatus") != "released"
                or not exam.get("taskContent") or task_id not in GOALS[binding["catalogParentId"]].get("contains", [])
                or not set(binding["courseProfiles"]) <= set(task.get("tags", []))):
            raise ValueError("Reviewed own task lost its admission contract: " + task_id)
        roles = role_atoms(view)
        profiles = binding["courseProfiles"]
        if "courseDecision" in binding:
            decision = binding["courseDecision"]
            jurisdiction = view["scope"].get("jurisdiction")
            profiles = (decision["jurisdictions"][jurisdiction]["courseProfiles"] if jurisdiction
                        else decision["nationalCourseProfiles"])
        if (view["scope"].get("courseProfile") not in profiles
                or not set(binding["requires"]) <= roles["target"]):
            continue
        if task_id in roles["target"] | roles["prerequisiteOnly"]:
            continue
        sections = [node for node in walk(view["rootNodes"]) if node["kind"] == "structure"
                    and node.get("id") in ("he-physics-topic-" + binding["catalogParentId"],
                                           "physics-open-" + binding["catalogParentId"])]
        if len(sections) > 1:
            raise ValueError(f"{view['viewId']}: catalog section {binding['catalogParentId']} opened twice")
        if sections:
            sections[0]["children"].append({"kind": "canonicalSubtree", "goalId": task_id})
        else:
            view["rootNodes"].append({"kind": "goalEntry", "goalId": task_id})
    return view


# KCGO Physics 2024 (stand 01.08.2025), Q1.1 p. 32: both profiles
# teach this goal. Q4.5's diode and doping pairs wait for exact source mappings
# (CQR-003); their existing view roles and places remain unchanged.
H1_CHARGE_PAIR = ("dc7dd287-6eac-574d-818d-65cfb23a2d94", "8939373f-a243-54e4-99c6-7a18f212edcf")
H1_ELECTRIC_FIELD = "electrical-source-d7bc20e0-5ee9-593a-a7a9-d7cbb88392e6"


def author_h1_target_roles(view):
    """Promote the source-backed Q1.1 HE atom; preserve its task role."""
    nodes = view["rootNodes"]
    before = role_atoms(view)
    if view["scope"]["stage"] != "SekII":
        return
    pairs = [(H1_CHARGE_PAIR, H1_ELECTRIC_FIELD)]
    destinations = {node["id"]: node for node in walk(nodes) if node["kind"] == "structure"}

    def remove_refs(children, identifier):
        found = []
        for node in children[:]:
            if node.get("goalId") == identifier:
                children.remove(node)
                found.append(node)
            elif node["kind"] == "structure":
                found.extend(remove_refs(node["children"], identifier))
        return found

    for (goal, task), destination in pairs:
        if task not in before["target"] or goal not in before["target"] | before["prerequisiteOnly"]:
            raise ValueError(f"{view['viewId']}: missing reviewed H1 goal or task {goal}, {task}")
        parent = destinations[destination]
        goal_refs = remove_refs(nodes, goal)
        task_refs = remove_refs(nodes, task)
        if not goal_refs or len(task_refs) != 1:
            raise ValueError(f"{view['viewId']}: unexpected H1 reference multiplicity {goal}, {task}")
        parent["children"][0:0] = [
            {"kind": "goalEntry", "goalId": goal, "projectionRole": "target"},
            task_refs[0],
        ]

    def prune(children):
        for node in children[:]:
            if node["kind"] == "structure":
                prune(node["children"])
                if not node["children"] and node["id"] in (
                        "physics-he-upper-additional-" + H1_CHARGE_PAIR[1],
                        "physics-required-preparation-" + H1_ELECTRIC_FIELD):
                    children.remove(node)
        # Existing child orders are regenerated below after the source moves.
    prune(nodes)
    after = role_atoms(view)
    promoted = {pair[0] for pair, _ in pairs}
    if after["target"] != before["target"] | promoted or after["prerequisiteOnly"] != before["prerequisiteOnly"] - promoted:
        raise ValueError(f"{view['viewId']}: H1 changes unexpected atomic roles")


def generate(view):
    view = q3_generation_input(admit_reviewed_own_tasks(view))
    scope = view["scope"]
    if scope.get("jurisdiction") != "DE-HE" or scope.get("stage") not in ("CrossStage", "SekII"):
        raise ValueError("Hessen Physics authoring requires an HE CrossStage or SekII view")
    result = copy.deepcopy(view)
    result["$schema"] = PARTIAL_ORDER_SCHEMA
    result["viewFormatVersion"] = "1.2"
    result.setdefault("language", "de")
    motion = next((node for node in walk(result["rootNodes"]) if node.get("id") == "physics-e1-motion"), None)
    if motion is not None:
        for historical, variant in HESSEN_E1_CHILD_ASSESSMENT_VARIANTS.items():
            references = [node for node in walk(motion["children"])
                          if node.get("goalId") in (historical, variant) and node.get("projectionRole", "target") == "target"]
            if len(references) != 1 or not GOALS.get(variant, {}).get("examData"):
                raise ValueError(f"{view['viewId']}: expected one E.1 child assessment reference and a canonical variant for {historical}")
            references[0]["goalId"] = variant
    e2 = next((node for node in walk(result["rootNodes"]) if node.get("id") == E2_TOPIC), None)
    if e2 is not None and HESSEN_MOMENTUM not in role_atoms(result)["target"]:
        e2["children"].append({"kind": "goalEntry", "goalId": HESSEN_MOMENTUM})
    if e2 is not None:
        # Shared E.2 requires the graphical formula derivation. K3 is its own
        # ordinary goal assessment, not the closing check of the child unit.
        for identifier in (HESSEN_ENERGY_DERIVATION, HESSEN_ENERGY_DERIVATION_ASSESSMENT):
            if identifier not in role_atoms(result)["target"]:
                e2["children"].append({"kind": "goalEntry", "goalId": identifier})
    author_h1_target_roles(result)
    before = role_atoms(result)
    if motion is not None and set(HESSEN_E1_CHILD_ASSESSMENT_VARIANTS) & (before["target"] | before["prerequisiteOnly"]):
        raise ValueError(f"{view['viewId']}: a historical child assessment is still projected in Hessen E.1")
    before["target"].update(HESSEN_E1_ASSESSMENTS)
    if motion is not None:
        before["target"].add(HESSEN_E1_FREE_FALL_ASSESSMENT)
        placed = placed_unit_goals()
        before["target"].update(identifier for identifier in placed
                                if HESSEN_UNIT_GOAL_CONDITIONS.get(identifier, identifier) in before["target"] | placed)
    # Opening Gravitation must retain its three reviewed GK scope exclusions,
    # including their authored reference kinds, once each. In particular, a
    # same-distance target reference must not expose the LK worldview container.
    if view["scope"]["courseProfile"] == "GK":
        exclusions = {
            "16caf92e-2800-57d1-946c-5b92ce848a96": "goalEntry",
            "89cadf81-143b-5f6b-82bd-29ba20d92a1b": "goalEntry",
            "423e21b9-0d0c-5709-899d-7ab738b55e36": "canonicalSubtree",
        }
        retained_exclusions = set()
        def retain_gravitation_exclusions(nodes):
            kept = []
            for node in nodes:
                identifier = node.get("goalId")
                if identifier in exclusions:
                    if identifier in retained_exclusions:
                        continue
                    node["kind"] = exclusions[identifier]
                    node["projectionRole"] = "prerequisiteOnly"
                    retained_exclusions.add(identifier)
                if node["kind"] == "structure":
                    node["children"] = retain_gravitation_exclusions(node["children"])
                kept.append(node)
            return kept
        result["rootNodes"] = retain_gravitation_exclusions(result["rootNodes"])
    selected = before["target"]
    shifts = []
    def atoms(node):
        if node.get("projectionRole") == "prerequisiteOnly":
            return set()
        if node["kind"] == "structure":
            return set().union(*(atoms(child) for child in node["children"])) if node["children"] else set()
        def descend(identifier):
            children = GOALS[identifier].get("contains", [])
            return set().union(*(descend(child) for child in children)) if children else {identifier} & selected
        return descend(node["goalId"])

    def find(identifier, nodes=None):
        for siblings in [result["rootNodes"] if nodes is None else nodes]:
            for index, node in enumerate(siblings):
                if node.get("id") == identifier or node.get("goalId") == identifier:
                    return siblings, index, node
                if node["kind"] == "structure":
                    found = find(identifier, node["children"])
                    if found:
                        return found
        return None

    def take(identifier, optional=False):
        found = find(identifier)
        if not found:
            if optional:
                return None
            raise ValueError(f"{view['viewId']}: missing authoring anchor {identifier}")
        siblings, index, node = found
        return siblings.pop(index)

    def expand(node):
        if node["kind"] == "structure":
            return node["children"]
        return [{"kind": "canonicalSubtree", "goalId": identifier,
                 **({"projectionRole": "prerequisiteOnly"} if identifier in before["prerequisiteOnly"]
                    else {"projectionRole": node["projectionRole"]} if "projectionRole" in node else {})}
                for identifier in GOALS[node["goalId"]].get("contains", [])]

    def extract(identifier, nodes=None):
        siblings = result["rootNodes"] if nodes is None else nodes
        for index, node in enumerate(siblings):
            if identifier not in atoms(node):
                continue
            if node.get("goalId") == identifier and not GOALS[identifier].get("contains"):
                return siblings.pop(index)
            if node["kind"] != "structure":
                original = node["goalId"]
                node = structure("he-physics-open-" + original, GOALS[original]["title"], expand(node))
                siblings[index] = node
            found = extract(identifier, node["children"])
            if found:
                return found
        return None

    def topic(identifier, label, source_id=None):
        old = take(identifier, True)
        if old:
            old["label"] = label
            return old
        source = (take(source_id, True) or take("he-physics-open-" + source_id)) if source_id else None
        return structure(identifier, label, expand(source) if source else [])

    def clean(nodes):
        cleaned = []
        for node in nodes:
            if node["kind"] == "structure":
                node["children"] = clean(node["children"])
                if not node["children"]:
                    continue
            cleaned.append(node)
        return cleaned

    root = find("physics-root")[2]
    seki = find("physics-seki")
    if seki:
        stage = seki[2]
        # Source: HE G9 Teil B S.5; official topic details S.6--17.
        # These existing combined goals need an earlier learning place; their
        # source mappings are untouched. Mechanical energy supports 7.2 heat.
        moved = {identifier: extract(identifier) for identifier in (
            "722857cf-f327-5740-8151-64eb92195ec8", "eeba6bf8-a2b9-4d7d-a1d6-67286c923cef",
            "30a936ec-e427-57fe-bf3e-4abd64b1f0c1", "5a3716dd-ec67-5c48-ba3d-1a29f05ba2ce",
            "5be98160-5189-58aa-8183-1df1c400cc8c", "6a4c6042-052b-502b-a39a-0ed8941247ac",
            "1ab5f599-0927-579d-94cc-feecdf3b5603", "71b51afd-c71b-506f-8128-d6de36b509d1",
        )}
        task_ids = [identifier for identifier in atoms(stage)
                    if GOALS[identifier]["title"].startswith("Prüfungsaufgabe:")]
        tasks = [extract(identifier) for identifier in sorted(task_ids)]
        orientation = take("5c44b9ba-9b05-4774-95d5-073230d3fc4f")
        methods = take("physics-methods-k3-preparation")
        method_topic = topic("physics-he-seki-methods", "Denk- und Arbeitsweisen der Physik")
        method_topic["children"] = [methods]
        mechanics = topic("physics-he-seki-mechanics", "7.4 Mechanik", "9645f0d8-43a3-5f29-873c-daa5ace638db")
        energy = take("he-physics-open-" + "6416dd87-8ba4-531f-ac6c-687c355e7ee1", True)
        # Locate the canonical energy bundle by its invariant authored title.
        energy_title = "Arbeit und Energie qualitativ deuten"
        energy_goal = next(goal["id"] for goal in GOALS.values() if goal["title"] == energy_title)
        for node in walk(mechanics["children"]):
            if node.get("goalId") == energy_goal or node.get("id") == "he-physics-open-" + energy_goal:
                energy = node
                break
        if energy:
            def remove_energy(nodes):
                return [({**node, "children": remove_energy(node["children"])} if node["kind"] == "structure" else node)
                        for node in nodes if node is not energy]
            mechanics["children"] = remove_energy(mechanics["children"])
        energy_topic = topic("physics-he-seki-energy", "10.1 Arbeit und Energie")
        if energy:
            energy_topic["children"] = expand(energy)
        mechanics["children"].append(moved["722857cf-f327-5740-8151-64eb92195ec8"])
        heat = topic("physics-he-seki-heat", "7.2 Wärmelehre", "2d3d42ae-492b-4795-a22f-eeca03aaed38")
        heat["children"].append(moved["eeba6bf8-a2b9-4d7d-a1d6-67286c923cef"])
        light = topic("physics-he-seki-light", "7.1 Optik 1", "051cedc5-d380-4716-9751-b18f2e67a912")
        light["children"].extend(moved[identifier] for identifier in (
            "6a4c6042-052b-502b-a39a-0ed8941247ac", "1ab5f599-0927-579d-94cc-feecdf3b5603", "71b51afd-c71b-506f-8128-d6de36b509d1"))
        magnetism = topic("physics-he-seki-magnetism", "7.3 Magnetismus und Elektrizität 1", "4924d83e-5e4b-4819-9d70-86cda3496195")
        optics = topic("physics-he-seki-optics", "8.1 Optik 2", "84b1bc70-dadf-449b-a8d4-8bcee1da1fea")
        electricity = topic("physics-seki-voltage-circuits-safety-batch-011", "8.2 Elektrizität 2")
        pressure = topic("physics-he-seki-pressure", "8.3a Druck und Auftrieb (fakultativ)", "84096c02-0767-4725-8956-37ce7e4b9bbf")
        acoustics = topic("physics-he-seki-acoustics", "8.3b Akustik (fakultativ)", "41fd5575-b1a6-40e7-8ea2-66b75a597a79")
        colors = topic("physics-he-seki-colors", "8.3c Farben (fakultativ)", "48fb4a0b-62a0-4c8f-9792-3aeef6316885")
        nuclear = topic("b034-preserved-rootNodes-0-children-10-children-9", "10.2 Radioaktivität")
        nuclear_extra = take("physics-b034-nuclear-seki", True)
        if nuclear_extra:
            nuclear["children"].append(nuclear_extra)
        supply = topic("physics-he-seki-supply", "10.3 Energieversorgung")
        supply["children"] = [moved[identifier] for identifier in (
            "30a936ec-e427-57fe-bf3e-4abd64b1f0c1", "5a3716dd-ec67-5c48-ba3d-1a29f05ba2ce", "5be98160-5189-58aa-8183-1df1c400cc8c")]
        years = [structure("physics-he-seki-j7", "Jahrgangsstufe 7", [orientation, method_topic, light, magnetism, mechanics, heat]),
                 structure("physics-he-seki-j8", "Jahrgangsstufe 8", [optics, electricity, pressure, acoustics, colors]),
                 structure("physics-he-seki-j10", "Jahrgangsstufe 10", [energy_topic, nuclear, supply])]
        leftovers = clean(stage["children"])
        # Existing year wrappers and exercise shells are emptied during replay.
        stage["children"] = years + [node for node in leftovers if atoms(node)] + [node for node in leftovers if not atoms(node) and node.get("projectionRole") == "prerequisiteOnly"]
        # Move later prerequisites to the existing theme of their first actual
        # demand. This does not rewrite the retained source assignment.
        pull_earlier(years, atoms, lambda identifier: extract(identifier, stage["children"]), shifts)
        year_for = {identifier: index for index, year in enumerate(years) for identifier in atoms(year)}
        for task in tasks:
            required = prerequisites(task["goalId"])
            index = max((year_for[identifier] for identifier in required if identifier in year_for), default=0)
            practice_id = f"physics-he-seki-practice-{index}"
            practice = next((node for node in years[index]["children"] if node.get("id") == practice_id), None)
            if not practice:
                practice = structure(practice_id, "Übungen " + years[index]["label"], [])
                years[index]["children"].append(practice)
            practice["children"].append(task)

    if view["scope"]["stage"] == "SekII":
        stage_id = "physics-sekii-" + view["scope"]["courseProfile"].lower()
        existing = find(stage_id)
        if existing:
            upper = existing[2]
        else:
            upper = structure(stage_id, root["label"], root["children"])
            if "labelEn" in root:
                upper["labelEn"] = root["labelEn"]
            root["children"] = [upper]
        root["label"], root["labelEn"] = "Physik", "Physics"
        # A sole subject wrapper is anchored onto the existing canonical root.
        # Keep its global support records outside the stage but inside that
        # authoring wrapper, so the product exposes Physik -> SekII directly.
        extra_roots = [node for node in result["rootNodes"] if node is not root]
        if any(node.get("projectionRole") != "prerequisiteOnly"
               for node in walk(extra_roots) if node["kind"] != "structure"):
            raise ValueError("Upper-only Physics has an unexpected target outside its subject root")
        root["children"].extend(extra_roots)
        result["rootNodes"] = [root]
    else:
        upper = next(node for node in root["children"] if node.get("id", "").startswith("physics-sekii-"))
    phases = [find(identifier)[2] for identifier in ("physics-e-phase", "physics-q1", "physics-q2", "physics-q3", "physics-q4")]
    phases[0]["label"] = "Einführungsphase: Mechanik"
    # Existing independently reviewed supplements retain their field wrappers.
    field = lambda label: next(node for node in walk(phases[4]["children"]) if node["kind"] == "structure" and node.get("label") == label)
    for identifier, label in (
        ("physics-b034-transistor", "Festkörperphysik"), ("physics-final-diode-sekii", "Festkörperphysik"),
        ("physics-b034-stars", "Astrophysik"), ("physics-b034-nuclear-sekii", "Kernphysik"),
        ("physics-b034-nuclear", "Kernphysik"), ("physics-semiconductor-sekii", "Festkörperphysik"),
    ):
        node = take(identifier, True)
        if node:
            if identifier == "physics-final-diode-sekii":
                node["label"], node["labelEn"] = "Dioden", "Diodes"
            field(label)["children"].append(node)
    if view["scope"]["stage"] == "SekII":
        # In an upper-only map, necessary SekI atoms are acquired beside their
        # first actual consumer. Keeping late risk evaluation inside the same
        # reaction bundle coarsens that genuine DAG into a visible cycle:
        # reaction foundations -> applications -> risk evaluation -> bundle.
        # The risk goal remains in the same reviewed Q4 nuclear-physics field.
        risk = take("bb5c5eab-2fc1-5336-b8cf-14d147695487")
        field("Kernphysik")["children"].append(risk)
    for phase in phases:
        # Each canonical field lists its parts, never its identically named root.
        for index, node in enumerate(phase["children"]):
            if node["kind"] == "canonicalSubtree" and GOALS[node["goalId"]].get("contains") and node.get("projectionRole") != "prerequisiteOnly":
                phase["children"][index] = structure("he-physics-topic-" + node["goalId"], GOALS[node["goalId"]]["title"], expand(node))
        loose = [node for node in phase["children"] if node["kind"] != "structure" and atoms(node)
                 and not GOALS[node["goalId"]]["title"].startswith("Lernkarten")]
        for node in loose:
            phase["children"].remove(node)
        if loose:
            practice = next((node for node in phase["children"] if node.get("id") == "physics-he-practice-" + phase["id"]), None)
            if not practice:
                practice = structure("physics-he-practice-" + phase["id"], "Weitere Übungen und Anwendungen", [])
                phase["children"].append(practice)
            practice["children"].extend(loose)
    # KC 2024, printed pp.25, 27, 30--31: E.1--E.3 are binding topics;
    # E.4--E.7 are not binding. A different learning order is permitted where
    # subject requirements allow it. Kinematic superposition needs no Newtonian
    # dynamics, so its existing reviewed subtree is acquired alongside E.1.
    # Its canonical E.3 source identity remains intact; the display label makes
    # the earlier learning place explicit. E.3 names its remaining content.
    for identifier, label in E_PHASE_TOPICS.items():
        matches = [node for node in walk(phases[0]["children"])
                   if node.get("id") == identifier and node["kind"] == "structure"]
        if len(matches) != 1:
            raise ValueError(f"{view['viewId']}: expected one E-phase authoring topic {identifier}")
        matches[0]["label"] = label
    motion = find("physics-e1-motion")[2]
    # Before the E.1 cut the reviewed horizontal-throw subtree was acquired
    # whole inside E.1. Open it once: the throw stays in E.1 (child unit 4),
    # reference frames and the velocity vector go to E.3.
    throws = [node for node in walk(phases[0]["children"]) if node.get("goalId") == HORIZONTAL_THROW]
    if len(throws) > 1 or (throws and throws[0]["kind"] != "canonicalSubtree"):
        raise ValueError(f"{view['viewId']}: expected at most one reviewed horizontal-throw subtree in E phase")
    if throws:
        take(HORIZONTAL_THROW)
        motion["children"].extend({"kind": "canonicalSubtree", "goalId": identifier}
                                  for identifier in GOALS[HORIZONTAL_THROW]["contains"])
    exam_id = "61684ca7-b725-534f-944b-c7645cea1792" if view["scope"]["courseProfile"] == "GK" else "79028c45-90ae-57eb-8016-f5a96af18fa2"
    exam = take("physics-he-abitur", True)
    if not exam:
        exam = structure("physics-he-abitur", "Abiturprüfung", expand(take(exam_id)))
    orientation = take("5c44b9ba-9b05-4774-95d5-073230d3fc4f", True) if view["scope"]["stage"] == "SekII" else None
    if orientation:
        phases[0]["children"].insert(0, orientation)
    preparation = take("physics-methods-k3-upper-preparation-assessments", True)
    if preparation:
        preparation["label"] = "Grundlagen und methodische Übungen"
        phases[0]["children"].insert(0, preparation)
    extras = [node for node in upper["children"] if node not in phases and node is not exam and atoms(node)]
    for node in extras:
        upper["children"].remove(node)
        destination = phases[4] if node.get("id") == "physics-b034-assessments" else phases[1]
        if node["kind"] != "structure":
            node = structure("physics-he-upper-additional-" + node["goalId"], "Übungen zur Elektrizität", [node])
        destination["children"].append(node)
    retained = [node for node in upper["children"] if node not in phases and not atoms(node)]
    upper["children"] = phases + [exam] + retained
    cross_topic = topic(E_PHASE_CROSS_TOPIC_ASSESSMENTS, "Themenübergreifende Prüfungen")
    cross_topic["labelEn"] = "Cross-topic assessments"
    phases[0]["children"].append(cross_topic)
    for destination, assessment_ids in E_PHASE_ASSESSMENT_PLACEMENTS.items():
        target = find(destination)[2]
        for identifier in assessment_ids:
            references = [node for node in walk(phases[0]["children"])
                          if node.get("goalId") == identifier and node.get("projectionRole") != "prerequisiteOnly"]
            if (identifier in HESSEN_E1_ASSESSMENTS and not references and find(identifier) is None
                    and GOALS.get(identifier, {}).get("examData")):
                target["children"].append({"kind": "canonicalSubtree", "goalId": identifier})
                continue
            if len(references) != 1 or not GOALS[identifier].get("examData"):
                raise ValueError(f"{view['viewId']}: expected one reviewed E-phase assessment {identifier}")
            target["children"].append(take(identifier))
    author_e1_child_units(view["viewId"], phases[0], motion, find)
    author_e2_child_units(view["viewId"], find, extract, atoms, selected)
    author_e3_unit(view["viewId"], find(E3_TOPIC)[2], atoms)
    author_q1_structures(find, extract)
    author_q2_structures(find)
    pull_earlier(phases, atoms, lambda identifier: extract(identifier, upper["children"]), shifts)
    for phase in phases:
        pull_earlier([node for node in phase["children"] if node["kind"] == "structure" and atoms(node)], atoms,
                     lambda identifier: extract(identifier, phase["children"]), shifts, nested=False)
    result["rootNodes"] = clean(result["rootNodes"])
    sort_tree(result["rootNodes"], atoms)
    _, applicable_learning, contextual_shifts = contextual_targets(result, GOALS,
        selected, prerequisites, extract, structure, within_consumer_unit=True)
    shifts.extend(contextual_shifts)
    acquisition_placements(result, GOALS, selected, prerequisites, structure,
                           consumer_seeds=selected & applicable_learning)
    # Falling with drag (E.4) and gravitation (E.5) both use weight. In the
    # upper-only course prepare it with force and mass after the introduction
    # to forces. Neither optional topic then depends on taking the other.
    if scope["stage"] == "SekII":
        weight = take("9c328f68-41ed-55dd-9e02-34414a6246f2")
        if weight.get("projectionRole") != "prerequisiteOnly" or not weight.get("acquisitionPlacement"):
            raise ValueError(f"{view['viewId']}: expected a preparation for weight in E.2")
        unit = find("physics-e2-force-mass-acceleration")[2]
        rows, at, _ = find("5f289cdc-fda1-4058-b44f-041ba1398e79", unit["children"])
        rows.insert(at, weight)
    # Guided-entry bindings are authored in the shared material catalog. Keep
    # each orientation at its own learning place, including before a generated
    # preparation group; an orientation is not a subject-matter prerequisite.
    material_catalog = json.loads((ROOT / "curricula/unit-learning-materials.json").read_text())
    for material_path in material_catalog["materials"]:
        material = json.loads((ROOT / "curricula" / material_path).read_text())
        binding = material["unit"]
        orientation_id = binding.get("orientationGoalId")
        if view["viewId"] not in binding["viewIds"] or not orientation_id:
            continue
        unit = find(binding["compositionNodeId"])
        if unit is None:
            raise ValueError(f"{view['viewId']}: missing guided-entry unit {binding['compositionNodeId']}")
        children = unit[2]["children"]
        references = [node for node in children if node.get("goalId") == orientation_id]
        if len(references) != 1 or GOALS[orientation_id].get("semanticKind") != "orientation":
            raise ValueError(f"{view['viewId']}: expected one atomic orientation in its own unit")
        children.remove(references[0])
        children.insert(0, references[0])
    retain_q2_induction_preparation(result)
    author_partial_orders(result, lambda node: learning_atoms(node, selected & applicable_learning, applicable_learning))
    after = role_atoms(result)
    # Opening a subtree changes reference distance. Retain the reviewed atomic
    # exclusion explicitly whenever that change would otherwise win a role tie.
    for identifier in sorted(before["prerequisiteOnly"] & after["target"]):
        result["rootNodes"].append({"kind": "goalEntry", "goalId": identifier, "projectionRole": "prerequisiteOnly"})
    after = role_atoms(result)
    if before["target"] != after["target"] or not before["prerequisiteOnly"] <= after["prerequisiteOnly"] or not (after["prerequisiteOnly"] - before["prerequisiteOnly"]) <= {p for atom in selected for p in prerequisites(atom)}:
        raise ValueError(f"{view['viewId']}: atomic projection roles changed: " + str({role: (before[role] - after[role], after[role] - before[role]) for role in before}))
    return author_q3_structure(result), shifts


Q1_CAPACITOR = "electrical-source-0895074d-c4af-56ea-88dd-ae0fdae443ed"
Q1_MAGNETIC_FIELD = "he-physics-topic-13e882bd-2fc6-59c6-a2a8-32eb1fbf1751"
Q2_INDUCTION = "he-physics-topic-b2b74d0a-575c-5c6b-8e24-b0b0f32c1126"

# The old GK capacitor section is selectable in stored plans. All profiles
# now use that same identifier for its voltage and plate-capacitor content.
Q1_GROUPS = (
    (H1_ELECTRIC_FIELD, "physics-q1-charge-current", "Ladung und Stromstärke", (
        "a6e48b88-51ed-5942-bdb8-8d2192652e0d",
        "dc7dd287-6eac-574d-818d-65cfb23a2d94",
        "25998fed-ea4d-4c3e-b606-e965b5d7f290",
        "bbee4c52-4e95-5529-990f-706aa99316a3",
        "8939373f-a243-54e4-99c6-7a18f212edcf",
        "28884133-b448-5eb2-a589-8907a78d7687",
    )),
    (H1_ELECTRIC_FIELD, "physics-q1-coulomb-field", "Coulomb-Gesetz, Feldstärke und Feldlinien", (
        "8da5c981-8216-5fcd-a393-19f392ae2006",
        "98e42cda-9e5d-5910-b2c0-3e631fd20c78",
        "4ca83b3f-3605-5c0d-abc4-9f24b9e29bbe",
        "455c65ca-814a-56ad-918a-013155883c52",
        "f3de5922-dd45-4fb6-87c1-525d1952dd89",
        "9fb1dd85-11b7-4a5a-b124-27fea8d1788e",
    )),
    (Q1_CAPACITOR, "he-physics-open-8fca14c7-3251-5526-adde-2567ea6816b2", "Spannung, Potenzial und Plattenkondensator", (
        "1730c01d-8c85-57df-b031-c11e2a0511b1",
        "2622bef1-bdbc-504e-b468-b600b2ca3ed8",
        "9f59a088-3939-59e9-821d-167fadfda782",
        "e3bce51c-cfeb-4706-b95e-a22b76e7dd73",
        "38e0ff49-f132-44c8-b17a-73dada5344db",
        "d96479ce-5d3e-57e9-83f4-a8ba2e7ddaa8",
    )),
    (Q1_CAPACITOR, "physics-q1-energy-storage", "Kondensator als Energiespeicher", (
        "fd9fd8ad-c4a1-5552-9ea0-1878e0636f20",
        "73b309ed-1aab-5778-8494-d9b65f5a352b",
        "0b4f2020-8486-5372-9cb9-6e59f698ac2d",
        "09f2cdbd-64e0-55d2-ada7-1190f4fd50df",
        "330808f6-789a-583d-86df-e271a7683d8b",
    )),
    (H1_ELECTRIC_FIELD, "physics-q1-electric-particles", "Geladene Teilchen im elektrischen Feld", (
        "741774ef-15fc-4bcf-a370-e2c5cf4257d0",
        "0f803c37-8191-5a07-9b31-9603ded98fe2",
        "5fda8623-69e0-5503-9c6d-86d054a8cf91",
        "74a74132-fa39-541c-8d3c-696cf228452d",
        "8d34228c-da38-5c1e-97cc-571f3eafb9f4",
    )),
    (Q1_MAGNETIC_FIELD, "physics-q1-magnetic-field", "Magnetfeld und Flussdichte", (
        "0f6b798b-594e-5480-8c5f-95e2486a4d85",
        "106417ed-80db-5490-a1ee-bb4160d3f2b4",
        "c6355a22-24cf-5d8b-88af-ea11711460fb",
    )),
    (Q1_MAGNETIC_FIELD, "physics-q1-magnetic-particles", "Lorentzkraft und Teilchenbahnen", (
        "8c9394cb-f54a-508d-9750-4c49e31b3fa9",
        "9854589c-5feb-4942-b90f-311ddf36eb78",
        "3b866aea-3e4d-5f23-91de-759148382710",
        "7fe6f8a1-5580-4e37-bf8e-9772964a6b0a",
        "966782e5-690d-4fae-bbab-fa3fa30525c3",
        "3f17d0d2-562d-4c1c-9ebc-1a1a43f28f9c",
        "b39ae8fb-4358-5866-8adf-3d5365368eeb",
        "2d62b444-796e-548d-aeee-cfd9c6665ddc",
    )),
    (Q1_MAGNETIC_FIELD, "physics-q1-magnets-dipoles", "Magnete, Dipole und technische Anwendungen", (
        "0924162b-46d0-5c56-93bc-33e1f5ac6886",
        "52bdabb2-d9a1-56e6-bccf-ff58f299c739",
        "d02438ba-0cc9-5993-831e-5e44d35e32c4",
        "58db62d4-458f-5e2d-9ca0-968e09f4944b",
        "eb30189c-27c6-510b-b235-6543afa18b90",
    )),
    (Q2_INDUCTION, "physics-q2-induction-foundations", "Induktion: Grundlagen", (
        "a522c8c0-f3a4-5568-acae-3010ed9feb87",
        "1a037489-3c95-540b-8cae-0acd360358ee",
        "fdcd5faf-f9bf-4fa9-87f4-4e22d8d3387c",
        "af1094c1-511a-5aae-9e0a-3e9196a82d9a",
    )),
)

Q2_OSCILLATIONS = "he-physics-topic-aee9676f-7cd6-50f0-a504-fd88ef67b59e"
Q2_WAVES = "he-physics-topic-dc38c943-11f6-5f4f-945b-67e330814727"

Q3_LIGHT_SEKII = "b034-preserved-rootNodes-0-children-12-children-0"
Q3_LIGHT_CROSS = "b034-preserved-rootNodes-0-children-11-children-3-children-0"
Q3_DUAL = "he-physics-topic-9fd26b99-b790-5efd-8858-c7e6c20b005e"
Q3_ATOM = "he-physics-topic-dd5a8efd-5d11-5388-aa2a-5147dec4348f"
Q4_QUANTA = "he-physics-topic-ab636b78-6031-5a5b-afa2-9ffefbdd5dda"
Q4_TECHNOLOGY = "he-physics-topic-2f4190c6-7803-5f9e-b5cd-864970aa5bec"

FIELD_CHILD_ORDER = {
    Q2_WAVES: ("physics-q2-harmonic-waves", "physics-q2-wave-phenomena", "physics-q2-wave-applications"),
    Q2_INDUCTION: ("physics-q2-induction-foundations", "physics-q2-self-induction-lc", "physics-q2-alternating-current"),
    Q2_OSCILLATIONS: ("physics-q2-harmonic-oscillations", "physics-q2-damped-forced-oscillations"),
    H1_ELECTRIC_FIELD: ("physics-q1-charge-current", "physics-q1-coulomb-field",
                        Q1_CAPACITOR, "physics-q1-electric-particles"),
    Q1_CAPACITOR: ("he-physics-open-8fca14c7-3251-5526-adde-2567ea6816b2", "physics-q1-energy-storage"),
    Q1_MAGNETIC_FIELD: ("physics-q1-magnetic-field", "physics-q1-magnetic-particles", "physics-q1-magnets-dipoles"),
}


Q2_GROUPS = (
    (Q2_OSCILLATIONS, "physics-q2-harmonic-oscillations", "Harmonische Schwingungen", (
        "d03f1cb6-c224-53db-ad91-76cc7827978d",
        "fcf8580c-ecfd-58ea-bbf5-a1b29c9ecf8e",
        "05af2893-0201-4d7f-985b-272d7b88e26e",
        "78cf6eff-b3bc-5444-9ef8-5d39dae8d17d",
        "b2fb9a25-4d26-5cf2-a917-823909dcb6bd",
        "4888444f-4520-437a-9ba7-e74e8f8ed129",
    )),
    (Q2_OSCILLATIONS, "physics-q2-damped-forced-oscillations", "Gedämpfte und erzwungene Schwingungen", (
        "e6895bc3-fcbd-59ad-baef-a78c97a13e11",
        "18c1f954-487e-5121-bb18-6c64a82f573d",
        "3efa0cda-f55b-5534-8fac-ffe1d312aed1",
        "c0205f47-185c-5e27-b89c-c3ff8809b1d1",
    )),
    (Q2_INDUCTION, "physics-q2-induction-foundations", "Induktion", (
        "a522c8c0-f3a4-5568-acae-3010ed9feb87",
        "1a037489-3c95-540b-8cae-0acd360358ee",
        "fdcd5faf-f9bf-4fa9-87f4-4e22d8d3387c",
        "af1094c1-511a-5aae-9e0a-3e9196a82d9a",
        "eb1ea150-ec6c-5000-bce3-f46c820dccf8",
        "d18d4190-ddc1-5181-b1b6-e79947b737c2",
        "e5c33afc-a233-50ff-a17f-63c085dfb89c",
    )),
    (Q2_INDUCTION, "physics-q2-self-induction-lc", "Selbstinduktion und elektromagnetischer Schwingkreis", (
        "37f28bc4-def2-57cf-a06b-191dfd228205",
        "692db5b6-8be1-5c7b-8307-3a02afb21ea0",
        "a1389d4e-dc97-5557-babe-a31a2bd57217",
        "ac4ba260-6086-5fcc-bea2-c06f1425a1cc",
        "f36a5946-f2a8-59b8-b3bd-a2f246defa4f",
        "a844895e-2cdc-4665-aad2-a49c62f11759",
        "a7255b83-336c-4d42-ba5c-bc2f6248ea36",
    )),
    (Q2_INDUCTION, "physics-q2-alternating-current", "Wechselstrom und Maxwell-Überblick", (
        "5f97952e-5ac9-5749-94d0-d1dc50dda358",
        "ef0f2391-fd8e-5ae3-ae86-7adcdd833c7a",
        "e413a352-33c4-53ae-b54a-30e52c3e65ae",
        "ffbbf243-c2eb-4330-b050-837de994c130",
    )),
    (Q2_WAVES, "physics-q2-harmonic-waves", "Harmonische Wellen", (
        "bf559969-a05c-58b5-82c5-3d719d96555d",
        "cb0ced6d-b7c1-5b7d-9922-8c394f6030e8",
        "158e1c19-7ccb-4c8c-931c-b685951ab161",
        "68020906-e615-462e-a56f-dd1ccc14b8d7",
        "e160acb4-5b88-509e-8055-2653df420c65",
    )),
    (Q2_WAVES, "physics-q2-wave-phenomena", "Wellenphänomene, Überlagerung und stehende Wellen", (
        "9dba2826-b179-59f0-8d91-5916079e5abe",
        "d716a35e-e422-5aba-b39a-f2e22f1e1e74",
        # Its single child is the ANC goal; keep the canonical subtree intact.
        "224243cd-5a53-5d6e-bed5-564cca167a80",
        "d5772db3-120c-5c37-ab46-2336d02236b0",
        "215f5558-562c-5686-b649-931f324c7983",
    )),
    (Q2_WAVES, "physics-q2-wave-applications", "Anwendungen der Wellenlehre", (
        "f47a7fa0-b929-5264-b038-b83fd682967f",
        "e7131fe3-1da6-5555-80ec-fb6bdf8fcc29",
        "0d2a4690-d891-503b-96f4-42c2de48fd8b",
        "1c430e0a-b63e-5729-8715-a96a5a68740f",
    )),
)


Q3_EXERCISES = "he-physics-topic-b47a2a23-b56d-5433-9036-075d6bb7c782"

Q3_LIGHT_GROUPS = (
    ("physics-q3-electromagnetic-light", "Licht als elektromagnetische Welle", (
        "4a7cbe83-b694-57d3-85ce-1eeca418daaf",
        "5da7d4d0-878e-44fd-b398-1b1de8b636a4",
        "5b90066f-b5b3-4e82-8d31-7b95ff0a0451",
        "8ad305d2-bde0-4223-9477-517b2943148b",
        "549269d3-1aef-5c55-9640-ee2a8e2ee9a1",
        "58fc7852-722c-5a67-be6a-bfd1be0b527e",
    )),
    ("physics-q3-light-interference", "Interferenz und Beugung von Licht", (
        "c71315c1-f329-4289-a145-d99819da7bad",
        "2c6af966-7703-4176-a117-5ddb8295bedf",
        "6270e558-d657-5363-a6b2-e49a032a453b",
        "91683676-01cf-5003-80fa-a04d043b4e61",
        "f6a3a602-1e45-5018-b0ff-3d49933cf634",
        "d1e26b52-78a7-5f3b-ac9f-97f3e62d7db1",
        "4c919da9-157a-5a14-a725-f7343975c9ab",
    )),
    ("physics-q3-optical-applications", "Vertiefungen zur Optik", (
        "91f1838c-80fc-55f5-ac30-e7d1498fccee",
        "122e83ac-c9cf-50c1-8a73-a1e3db347f21",
        "31ed4e95-3ed4-4cfb-9b11-9f3c1341f2d4",
        "c2b6acd8-b298-4e4e-aa7a-553a8a65f913",
        "709e688c-eb07-5f83-a506-82c9bfe0d89f",
        "0693f68f-1bd4-50a9-ba2b-af95b1c949ee",
        "3d3e5917-d367-535d-a6ad-b9d87259e6ce",
    )),
)

Q3_ATOM_GROUPS = (
    ("physics-q3-bohr-energy-levels", "Bohr'sches Atommodell und Energieniveaus", (
        "ce89fa04-bbd8-53b2-be01-812e3b3044ed",
        "d7244ce4-5409-58d1-a1b4-bfae35f391e1",
        "cf340ce4-8d91-5d22-a1d9-53bf408abdb3",
        "bacae732-2016-5a83-bc61-d0f94ed5a0e4",
        "904670af-8e4c-543e-bc9b-e6248d87a10d",
        "badb0ef3-233d-560e-bc2a-9df99f09fe7d",
    )),
    ("physics-q3-spectra-x-rays", "Spektren und Röntgenstrahlung", (
        "974a2d1c-2225-519d-965f-7744fe8aafd5",
        "ea2d5085-4ec1-5e33-87e0-15edcad635bf",
        "7e9e814c-fe12-42a9-8d80-e09e7fb52964",
        "48e77690-17f7-5ebe-a8f7-87b2ee9820da",
        "81c0d811-e6de-5489-8415-3b257c734a2e",
        "c14857d3-634f-4a59-9a3f-8d0638fc5784",
    )),
)

Q3_DUAL_GOALS = (
    "d2860d7f-32ff-5d74-b2f8-b7bfc8d75aec",
    "cb0e05ff-e47d-55e7-bd5b-f8d78f2cb91f",
    "28f6a324-5f5e-5771-91d2-c007f6c275aa",
    "5476480f-7ff2-529f-aade-968198c782a9",
    "dfa53498-34f5-5326-9d94-87e7b528caf3",
    "2aa2ef4b-8204-59b9-ad53-71c994cd6180",
    "f75c494c-5723-5cd8-8ec9-dc3d8ec7eca6",
    "e296aba6-f407-5944-a2bd-e5296e4c9f06",
)

Q3_PHASE_RELOCATIONS = (
    ("b1f00a6d-1a03-496c-b1bd-c1f2259f59a8", Q3_ATOM, Q4_QUANTA),
    ("8ea46612-7f0d-4ef4-a732-9428e640ae92", Q3_ATOM, Q4_QUANTA),
    ("0172ca41-cc42-51d6-94ad-f0f4680059e4", Q3_ATOM, Q4_TECHNOLOGY),
    ("c5413852-abae-566b-b435-f9939209ca63", Q3_DUAL, Q4_QUANTA),
    ("e296aba6-f407-5944-a2bd-e5296e4c9f06", Q4_QUANTA, Q3_DUAL),
)


def q3_topics(view):
    return {node["id"]: node for node in walk(view["rootNodes"]) if node["kind"] == "structure"}


def move_q3_reference(topics, reference_id, source_id, destination_id):
    source = topics[source_id]["children"]
    moved = [node for node in source if node.get("goalId") == reference_id and not node.get("acquisitionPlacement")]
    for node in moved:
        source.remove(node)
        topics[destination_id]["children"].append(node)


Q4_GROUPS = {
    ('he-physics-topic-ab636b78-6031-5a5b-afa2-9ffefbdd5dda', 'he-physics-topic-ab636b78-6031-5a5b-afa2-9ffefbdd5dda'): (
        ("physics-q4-double-slit", "Quantenobjekte am Doppelspalt: Zufall, Interferenz, Komplementarität", (
            "a359c859-eee0-40ef-a9d1-88db2e6c55b2",
            "4245c54f-d609-41bc-9eff-e9ceeff4902f",
            "5c57dbc7-d258-4aad-a84c-e773f3c493ae",
            "1a1c09f0-96b7-4c33-a623-0e8101537876",
            "c5413852-abae-566b-b435-f9939209ca63",
            "6031bed0-9baa-4f45-b2a5-57ffb00d39cc",
        )),
        ("physics-q4-potential-well", "Atommodell im Potenzialtopf", (
            "b1f00a6d-1a03-496c-b1bd-c1f2259f59a8",
            "8ea46612-7f0d-4ef4-a732-9428e640ae92",
            "51bc5513-6879-548f-b19a-9746b667f1a3",
            "cc2d5e8e-4599-54ac-b8de-87c8cfd39ea7",
            "ad021f2e-6b94-5e6e-a264-3d1110094b87",
            "d5bff282-741f-4cc5-9622-b77584fdcc5a",
            "43adaa0b-1f37-5d55-a496-6900555274a1",
        )),
        ("physics-q4-uncertainty", "Unbestimmtheit und Messung", (
            "f6e5929f-d52a-42a4-a5d2-ff498ee7083f",
            "9e881b3b-68cd-5f52-819f-c2e33b5ba631",
            "b05da028-65e4-5cd1-a13c-6c1a95b6dfdf",
            "8c97c234-a932-5e84-aed5-237b4e2a8336",
            "aef1e312-6a0c-5323-9202-c22ae84086f2",
            "48e3d6c2-00bf-5afd-8846-ba3dbd01e96d",
            "52b6722a-b3b2-5d2d-a507-0215532b0422",
        )),
        ("physics-q4-quantum-worldview", "Quantenphysikalisches Weltbild", (
            "defe44d2-c3d3-456b-a786-fad2cef13fe8",
            "727d0946-7019-50ed-8fc6-85db12508733",
            "b9fcbad4-a855-54b7-8017-4caac1e2ffb7",
        )),
    ),
    ('b034-preserved-rootNodes-0-children-13-children-3', 'b034-preserved-rootNodes-0-children-11-children-4-children-3'): (
        ("physics-q4-radioactive-decay", "Radioaktive Strahlung und Zerfallsgesetze", (
            "e5c08365-a0d3-592c-ad8e-d2c2c6e2b717",
            "bb5c5eab-2fc1-5336-b8cf-14d147695487",
            "a12fddce-0215-58d9-bd91-21be8a960d25",
            "3b50255a-6b01-578b-8f5c-4383536a3221",
            "64b30d2e-cbe1-55d8-915a-a050d736b96e",
            "e6a50c74-c922-508c-aa27-07bac2566955",
            "b1ad9493-acca-5366-9ecd-4b7bf7edaf4a",
        )),
        ("physics-b034-nuclear", "Bindungsenergie, Kernreaktionen und Kernmodelle", (
            "cde9b548-2cf4-59ad-b5d4-a71872afbe56",
            "50877233-7abf-54df-b347-6d3224678fc9",
            "7d78da7f-6af5-440a-9d6b-6cab4bee8dd2",
            "7e719cc2-0866-5267-a252-e7e7ac0d03f1",
            "5492f0e0-cbae-574e-a853-182616205ed3",
            "6e7c35e0-7a38-5996-a42e-005038eff0db",
            "76bcbdcb-3003-5e6a-952e-aa36eb8f97ee",
        )),
    ),
    ('he-physics-topic-157c404a-e14b-598a-9389-6924f8f9262e', 'he-physics-topic-157c404a-e14b-598a-9389-6924f8f9262e'): (
        ("physics-q4-relativity-postulates", "Postulate, Zeitdilatation und Längenkontraktion", (
            "a684bec1-ba59-59d0-98d2-4ca37236f64c",
            "512f81af-1480-56a8-ae52-af3aa1a6a859",
            "a08e33db-d821-457b-86dd-870e7648c5f4",
            "19aef2ed-eb46-55b1-9486-ee83f7520bb6",
            "0c305cf9-3923-51cf-a9ae-5849edc99c9f",
            "a9169a74-de19-54a9-a8ac-a2ce43c7342e",
            "6ebb6182-f221-5f4c-b112-4ac72b104321",
        )),
        ("physics-q4-lorentz-energy", "Lorentztransformation, Masse und Energie", (
            "57ec031c-9a91-5331-81a7-6ef900f7c63e",
            "2239cb67-82cb-585f-ab82-e1f2510eb4f7",
            "79da5c34-86b2-5c10-9726-9de886ccef7d",
            "bfea7a23-1ce1-4a42-badd-1fc9bf30124a",
        )),
    ),
    ('b034-preserved-rootNodes-0-children-13-children-7', 'b034-preserved-rootNodes-0-children-11-children-4-children-7'): (
        ("physics-q4-solar-system", "Unser Sonnensystem", (
            "af5dfdbc-5fd6-5c3e-a81b-093cb7c14b93",
            "37013646-f13a-5faf-954c-940f2fd7502f",
            "982df2f3-e040-5f4b-b668-0fe05d994b29",
            "2b700858-bc2e-5ddf-a791-b14d44160480",
            "7c986fca-1129-5eff-a17e-0a04bb7346ee",
        )),
        ("physics-q4-cosmology", "Kosmologie", (
            "1b060e79-dc2d-5e4e-abb5-42eca39f9cc7",
            "c52d55c3-b687-586c-b0f9-8ffcd1069424",
            "db0394ca-297c-5892-b414-525ec186f928",
            "3d466956-04fb-58d7-9008-ad8090f8706d",
            "b4772b06-b10c-52dd-841b-a96ffb7c7e28",
            "6ae54ff9-dc3b-563b-b2ee-09a0f0d00162",
        )),
        ("physics-b034-stars", "Sonne und Sterne", (
            "4c5c7cb1-f238-52c8-b82c-159c6c299c0e",
            "9b47a758-1b5d-5906-84c9-8621050d5aa5",
            "6f896466-e0ec-5f8d-82ad-2890433c82ba",
        )),
        ("physics-q4-sky-observation", "Vertiefung: Himmelsbeobachtung", (
            "2bc068de-5d2b-5f94-bd51-755982befb6f",
            "0a172021-dfd9-5926-b92c-c01a9dfe9aa8",
            "db6b8de4-21e0-58e8-a347-2ae39f538f92",
            "5cf160e5-e0c2-5552-b2cf-0f04871c5e7e",
            "826af579-3e51-5ac9-bc2a-208d8a2fc99e",
        )),
        ("physics-q4-stellar-spectra", "Vertiefung: Sonne und Sternspektren", (
            "94a3a80e-f1de-51a2-b834-1e3431c5d3ca",
            "4e823349-b60c-5d2a-b96f-d3f23ae50e3a",
            "a7bec355-48c5-5107-bfab-d6956f9c9205",
            "da3169ae-c72a-5782-ad95-408167a5c6da",
        )),
        ("physics-q4-stars-and-gravity", "Vertiefung: Sterne, Doppelsterne und Gravitationswellen", (
            "e07f36de-2819-59f8-a707-fa25b4633ed3",
            "14d99a65-8d58-5647-88ab-02137b96d55b",
            "ba16948b-5e07-54af-b77b-776e677c6906",
            "7c8f1e34-d81a-51a2-8aa0-a6ee8e1b03a4",
        )),
        ("physics-q4-galaxies-and-exoplanets", "Vertiefung: Galaxien, Kosmologie und Exoplaneten", (
            "f203a552-fcf0-560c-baa2-47d4eb2379c8",
            "aa0fa5fb-7bfb-5f9f-a606-3f7187cfb745",
            "61e84097-57b9-5434-9909-8ed8368a7823",
            "e28381b4-50ef-5cac-bfa4-b7c8e03aef82",
            "e2014db8-c97f-5ce1-82c5-2a42741f4a61",
            "a5031dfc-6d25-5a04-850a-5c7d8a254c21",
        )),
    ),
}

Q4_HISTORICAL_GROUPS = {
    "physics-b034-nuclear": ("Kernreaktionen: Grundlagen", (
        "50877233-7abf-54df-b347-6d3224678fc9",
        "7d78da7f-6af5-440a-9d6b-6cab4bee8dd2",
        "7e719cc2-0866-5267-a252-e7e7ac0d03f1",
    )),
    "physics-b034-nuclear-sekii": ("Kernreaktionen: Grundlagen", (
        "7d78da7f-6af5-440a-9d6b-6cab4bee8dd2",
        "bb5c5eab-2fc1-5336-b8cf-14d147695487",
        "7e719cc2-0866-5267-a252-e7e7ac0d03f1",
    )),
    "physics-b034-stars": ("Sternentwicklung und Materiekreislauf", (
        "6f896466-e0ec-5f8d-82ad-2890433c82ba",
    )),
}

def q4_topic_groups(topics):
    for (upper, cross), sections in Q4_GROUPS.items():
        parent = topics.get(cross) or topics.get(upper)
        if parent is None:
            continue
        if "physics-b034-nuclear-sekii" in topics and sections[0][0] == "physics-q4-radioactive-decay":
            sections = [(("physics-b034-nuclear-sekii" if key == "physics-b034-nuclear" else key), label, refs)
                        for key, label, refs in sections]
        yield parent, sections


# Hessian Einführungsphase, the elective topic fields E.5 to E.7: child sections in learning order. Only targets move;
# preparations acquired in a topic stay at that topic (as in Q3 and Q4), so learning places and the timing of their
# Mathematics prerequisites are unchanged. The catalog clusters eb31f0a7, 423e21b9, 5e7c8fdb and 7c33dae8 stay whole.
E6_TOPIC = "he-physics-topic-df11eb33-4900-52bf-93b3-eb82ff0f9a28"
E7_TOPIC = "he-physics-topic-9743baad-9371-52b6-98ee-72bc6dc68701"

E_PHASE_CHILD_GROUPS = {
    E5_TOPIC: (
        ("physics-e5-gravitation-planets", "Massenanziehung und Planetenbewegung", (
            "92d8f398-0c9f-523c-88d7-44165b6b4768",
            "156edddc-ce8d-580d-8d17-d9376d59e60e",
            "eb0ffdea-c12d-56df-b7e8-c0297d2f8aff",
            "60211ac1-cbe1-5182-87ef-673a068c5b0a",
            "497f1311-17d6-56ff-afb1-422a738e5c16",
        )),
        ("physics-e5-worldviews", "Astronomische Weltbilder", (
            "eb31f0a7-f6c0-5737-b09a-90ce3eff41b3",
            "423e21b9-0d0c-5709-899d-7ab738b55e36",
            "6d18104b-5704-5c45-b39a-2c84565b1796",
        )),
        ("physics-e5-potential-energy-kepler", "Vertiefung: Gravitationspotenzial, Energie und Kepler-Gesetze", (
            "a42f91a4-0d21-5aa9-ae11-f48be6f2e431",
            "594f7f21-6b8a-531c-8424-5f1dcbaf0f23",
            "e359f8bb-6106-44aa-9edf-694528d2d2a9",
            "16caf92e-2800-57d1-946c-5b92ce848a96",
            "89cadf81-143b-5f6b-82bd-29ba20d92a1b",
        )),
    ),
    E6_TOPIC: (
        ("physics-e6-internal-energy-laws", "Innere Energie und die beiden Hauptsätze", (
            "88d07c80-5d7d-5c70-b385-b22769381e44",
            "2088ccf0-48f4-51d4-be5f-67affd0fb099",
            "5f17e992-fd07-56ee-80a0-567f45bbd10c",
            "912a5489-abcc-55f9-8f1a-9ee1e2d7fd9d",
        )),
        ("physics-e6-ideal-gas", "Ideales Gas und Zustandsänderungen", (
            "37b33812-d428-5953-852e-57a53a4347fe",
            "cd1903a5-d70a-5320-9124-b6b24917ba14",
            "fb73c94b-6a23-5351-8fef-db2c2533e361",
            "7fe3022f-fad0-5f41-af1c-d55ff214ebc6",
            "7982cd8e-2151-59e7-858d-c1361c5d249e",
            "93ece389-78c5-5141-9ef1-c68bd558306e",
            "23c5382a-4b0f-5715-84b5-cf87b8323152",
        )),
        ("physics-e6-entropy-state", "Entropie als Zustandsgröße", (
            "36c4590c-6032-5a37-b660-f15951dee076",
            "0de2ca8c-7272-59ed-9c89-0971d6ce2f47",
            "239aac49-1137-5df5-b197-49e72292e40c",
            "e713dc34-beeb-5807-8a90-f872e049aa4e",
            "6e79ef4a-2666-5f7a-885c-b175954506f8",
            "741e7056-69e4-59be-a159-0e2583d748d1",
            "eaef821b-4dbe-52a4-a0e2-574e5ce2040d",
        )),
        ("physics-e6-entropy-balance", "Entropiebilanz und Richtung der Vorgänge", (
            "14099861-897c-53f4-8c6c-48d088ee9f01",
            "be921c3b-7db9-50b5-a110-92f31673fc62",
            "81a45dec-37be-529b-89ce-2f3101237293",
            "616ac6cf-901b-509a-8cbb-bd422ddecf05",
            "91b20476-12cf-50d6-880a-ea509ffe8a9a",
        )),
        ("physics-e6-entropy-microstates", "Entropie und Mikrozustände", (
            "b61d233a-1902-526b-a9b5-6b3d553f4013",
            "b6dfd3e6-2dd3-5983-9a27-7e7db70e8db8",
            "77604656-7ffe-516c-8af3-7cbe7de2f2a4",
            "161502b8-e52d-58d0-8f01-9f777b56d392",
        )),
        ("physics-e6-efficiency", "Wirkungsgrad und Energieentwertung", (
            "d0cebf18-8b2a-52d6-857d-ef18cd64541c",
            "18058384-a1bc-5ba2-8f5d-1fe9498acbf0",
            "73b5af24-7750-520a-bb16-43136ce19a5c",
            "cbdc0b5f-8a48-5ade-be53-ab6aacaa3e73",
            "5e7c8fdb-8027-5a54-9e43-e1100da6fbdb",
        )),
    ),
    E7_TOPIC: (
        ("physics-e7-torque-angular-momentum", "Drehmoment, Drehimpuls und Rotationsenergie", (
            "cf570e66-2ce2-5923-9033-c97d74119553",
            "37f17e7e-9fcf-5dca-ac10-e94cb8420be5",
            "642aebd7-66cd-5a50-b543-73c4b207525d",
            "c2c3cdc5-3e87-47c4-89fd-4eb2c5c2f2ea",
            "5a951a0b-fd6c-51a1-9ffb-2a34ed6d3931",
        )),
        ("physics-e7-precession-applications", "Präzession und Anwendungsbeispiele für Drehbewegungen", (
            "b49e0f6b-df2a-5643-b3ce-a9dfdf25f3bc",
            "7c33dae8-f57a-51a1-a1b4-75ee6d5b200e",
        )),
    ),
}


def e_phase_child_generation_input(view):
    """Restore the flat E.5 to E.7 topics of the shared compiler's input in its private working copy."""
    keys = {key for sections in E_PHASE_CHILD_GROUPS.values() for key, _, _ in sections}
    if not keys & q3_topics(view).keys():
        return view
    result = copy.deepcopy(view)
    topics = q3_topics(result)
    for topic, sections in E_PHASE_CHILD_GROUPS.items():
        parent = topics.get(topic)
        if parent is None:
            continue
        members = []
        for key, _, _ in sections:
            child = topics.get(key)
            if child is not None:
                parent["children"].remove(child)
                members.extend(child["children"])
        support = [node for node in parent["children"] if node.get("projectionRole") == "prerequisiteOnly"]
        rest = [node for node in parent["children"] if not any(node is kept for kept in support)]
        parent["children"] = support + members + rest
        parent.pop("childOrder", None)
    return result


def author_e_phase_child_structure(view):
    """Group the E.5 to E.7 targets into their child sections, with a fixed chain in list order."""
    topics = q3_topics(view)
    if E6_TOPIC not in topics:
        return view
    raw = role_atoms(view)["target"]
    seeds = course_seeds(raw, GOALS, view["scope"])
    basis = seeds | {required for seed in seeds for required in prerequisites(seed)}
    def atoms(node):
        return learning_atoms(node, raw & basis, basis)
    for topic, sections in E_PHASE_CHILD_GROUPS.items():
        parent = topics.get(topic)
        if parent is None:
            continue
        children = parent["children"]
        wanted = {r for _, _, refs in sections for r in refs}
        references = {}
        for node in list(children):
            goal = node.get("goalId")
            if goal in wanted and node.get("projectionRole", "target") == "target" and not node.get("acquisitionPlacement"):
                if goal in references:
                    raise ValueError(f"{view['viewId']}: repeated E-phase target {goal} in {topic}")
                references[goal] = node
                children.remove(node)
        ordered = [structure(key, label, [references[r] for r in refs if r in references]) for key, label, refs in sections]
        ordered = [section for section in ordered if section["children"]]
        support = [node for node in children if node["kind"] != "structure" and node.get("projectionRole") == "prerequisiteOnly"]
        rest = [node for node in children if not any(node is kept for kept in support)]
        parent["children"] = support + ordered + rest
        fixed = [(b["id"], a["id"]) for a, b in zip(ordered, ordered[1:])]
        parent["childOrder"], _ = partial_order(
            [child for child in parent["children"] if child["kind"] == "structure"], atoms,
            lambda goal: set(GOALS[goal].get("requires", [])), fixed)
    return view


def q4_generation_input(view):
    """Restore the shared stage compiler’s input in its private working copy."""
    view = e_phase_child_generation_input(view)
    topics = q3_topics(view)
    if "physics-q4-double-slit" not in topics:
        return view
    result = copy.deepcopy(view)
    topics = q3_topics(result)
    for parent, sections in q4_topic_groups(topics):
        planned = [key for key, _, _ in sections]
        old_child = next((topics[key] for key in planned if key in Q4_HISTORICAL_GROUPS), None)
        old_ids = Q4_HISTORICAL_GROUPS[old_child["id"]][1] if old_child else ()
        outside = []
        previous_members = []
        for key in planned:
            child = topics[key]
            parent["children"].remove(child)
            for node in child["children"]:
                if old_child and (node.get("goalId") in old_ids or node.get("acquisitionPlacement")):
                    previous_members.append(node)
                else:
                    outside.append(node)
        parent["children"].extend(outside)
        if old_child:
            old_child["label"] = Q4_HISTORICAL_GROUPS[old_child["id"]][0]
            old_child["children"] = previous_members
            parent["children"].append(old_child)
        parent.pop("childOrder", None)
    return result


def author_q4_structure(view):
    """Group existing Q4 references, including compact catalog subtrees and both historical child IDs."""
    topics = q3_topics(view)
    if Q4_QUANTA not in topics:
        return author_e_phase_child_structure(view)
    raw = role_atoms(view)["target"]
    seeds = course_seeds(raw, GOALS, view["scope"])
    basis = seeds | {required for seed in seeds for required in prerequisites(seed)}
    def atoms(node):
        return learning_atoms(node, raw & basis, basis)
    for parent, sections in q4_topic_groups(topics):
        children = parent["children"]
        pools = [children]
        for key, _, _ in sections:
            if key in topics:
                existing = topics[key]
                children.remove(existing)
                pools.append(existing["children"])
        wanted = {r for _, _, refs in sections for r in refs}
        references = {}
        for pool in pools:
            for node in list(pool):
                goal = node.get("goalId")
                if goal in wanted and node.get("projectionRole", "target") == "target" and not node.get("acquisitionPlacement"):
                    if goal in references:
                        raise ValueError(f"{view['viewId']}: repeated Q4 target {goal} in {parent['id']}")
                    references[goal] = node
                    pool.remove(node)
        ordered = []
        for key, label, refs in sections:
            section = topics.get(key) or structure(key, label, [])
            section["label"] = label
            for goal in refs:
                if goal not in references:
                    continue
                if goal == INTERFEROMETER:
                    preparation = next((child for child in children if child.get("id") == VECTOR_SECTION), None)
                    if preparation:
                        children.remove(preparation)
                        section["children"].append(preparation)
                section["children"].append(references[goal])
            ordered.append(section)
        children.extend(ordered)
        fixed = [(b["id"],a["id"]) for a,b in zip(ordered,ordered[1:])]
        parent["childOrder"], _ = partial_order(
            [child for child in children if child["kind"] == "structure"], atoms,
            lambda goal: set(GOALS[goal].get("requires", [])), fixed)
    return author_e_phase_child_structure(view)


def q3_generation_input(view):
    """Restore the shared stage generator's input model inside its private working copy."""
    view = ps_generation_input(view)
    view = q4_generation_input(view)
    topics = q3_topics(view)
    if Q3_LIGHT_GROUPS[0][0] not in topics:
        return view
    result = copy.deepcopy(view)
    topics = q3_topics(result)
    light = Q3_LIGHT_CROSS if Q3_LIGHT_CROSS in topics else Q3_LIGHT_SEKII
    for parent, groups in ((light, Q3_LIGHT_GROUPS), (Q3_ATOM, Q3_ATOM_GROUPS)):
        children = topics[parent]["children"]
        for section_id, _, _ in groups:
            section = topics[section_id]
            index = children.index(section)
            children[index:index+1] = section["children"]
        topics[parent].pop("childOrder", None)
    q3 = topics["physics-q3"]
    upper = next(node for node in topics.values() if q3 in node["children"])
    exercises = topics[Q3_EXERCISES]
    upper["children"].remove(exercises)
    q3["children"].append(exercises)
    upper["childOrder"]["after"] = [edge for edge in upper["childOrder"]["after"] if Q3_EXERCISES not in edge.values()]
    for goal_id, source_id, destination_id in Q3_PHASE_RELOCATIONS:
        move_q3_reference(topics, goal_id, destination_id, source_id)
    return result


def author_q3_structure(view):
    """Author the final source-based Q3/Q4 locations after historical stage materialization."""
    topics = q3_topics(view)
    if Q3_DUAL not in topics:
        return view
    light = Q3_LIGHT_CROSS if Q3_LIGHT_CROSS in topics else Q3_LIGHT_SEKII
    for goal_id, source_id, destination_id in Q3_PHASE_RELOCATIONS:
        move_q3_reference(topics, goal_id, source_id, destination_id)
    raw = role_atoms(view)["target"]
    seeds = course_seeds(raw, GOALS, view["scope"])
    basis = seeds | {required for seed in seeds for required in prerequisites(seed)}
    def atoms(node):
        return learning_atoms(node, raw & basis, basis)
    for parent, groups in ((light, Q3_LIGHT_GROUPS), (Q3_ATOM, Q3_ATOM_GROUPS)):
        children = topics[parent]["children"]
        sections = []
        for section_id, label, reference_ids in groups:
            members = []
            for goal_id in reference_ids:
                found = next((node for node in children if node.get("goalId") == goal_id
                              and not node.get("acquisitionPlacement")), None)
                if found:
                    children.remove(found)
                    members.append(found)
            sections.append(structure(section_id, label, members))
        children.extend(sections)
        order = [(next_section["id"], prior["id"]) for prior, next_section in zip(sections, sections[1:])]
        topics[parent]["childOrder"], _ = partial_order(
            [child for child in children if child["kind"] == "structure"], atoms,
            lambda goal: set(GOALS[goal].get("requires", [])), order)
    sequence = {goal: rank for rank, goal in enumerate(Q3_DUAL_GOALS)}
    topics[Q3_DUAL]["children"].sort(key=lambda node: sequence.get(node.get("goalId"), len(sequence)))
    # The historical exercise collection contains cross-phase tasks. Keep every
    # selectable reference in the same collection, scheduled after the Q4 topics it examines.
    q3 = topics["physics-q3"]
    upper = next(node for node in topics.values() if q3 in node["children"])
    exercises = topics[Q3_EXERCISES]
    exercises["label"] = "Übungen Q3 und Q4"
    if "labelEn" in exercises:
        exercises["labelEn"] = "Q3 and Q4 practice"
    q3["children"].remove(exercises)
    upper["children"].insert(upper["children"].index(topics["physics-q4"])+1, exercises)
    q3["childOrder"]["after"] = [edge for edge in q3["childOrder"]["after"] if Q3_EXERCISES not in edge.values()]
    upper["childOrder"]["after"].append({"unit": Q3_EXERCISES, "after": "physics-q4"})
    return author_q4_structure(view)


def author_q2_structures(find):
    """Regroup authored Q2 references within their existing topic; retain task collections and section IDs."""
    for parent_id, section_id, label, reference_ids in Q2_GROUPS:
        parent = find(parent_id)[2]
        current = find(section_id, parent["children"])
        if current:
            siblings, index, section = current
            siblings.pop(index)
        else:
            section = structure(section_id, label, [])
        section["label"] = label
        members = []
        # On replay the references are already in the child. In both inputs a
        # canonical subtree remains one reference, including its projection role.
        for reference_id in reference_ids:
            found = find(reference_id, section["children"]) or find(reference_id, parent["children"])
            if found:
                siblings, index, node = found
                members.append(siblings.pop(index))
        section["children"] = members + section["children"]
        if section["children"]:
            parent["children"].append(section)


def author_q1_structures(find, extract):
    """Split the upper-stage field topics and place induction at its Q2.2 source."""
    q1 = find("physics-q1")[2]
    q2 = find("physics-q2")[2]
    for parent_id, section_id, label, goal_ids in Q1_GROUPS:
        # Only the upper-stage references are eligible to move. A lower-stage
        # acquisition keeps its place even when the same goal also occurs here.
        members = []
        for goal_id in goal_ids:
            node = extract(goal_id, q1["children"]) or extract(goal_id, q2["children"])
            if node is not None:
                members.append(node)

        current = find(section_id)
        if current is None:
            section = structure(section_id, label, members)
        else:
            siblings, index, section = current
            siblings.pop(index)
            # Retain exclusion and support references which the target extractor
            # skipped, and any existing section metadata besides its new label.
            section["label"] = label
            section["children"] = members + section["children"]
        if section["children"]:
            children = find(parent_id)[2]["children"]
            if parent_id == Q2_INDUCTION:
                children.insert(0, section)
            else:
                children.append(section)

    # In the authored field sequence, potential and energy precede motion.
    electric = find(H1_ELECTRIC_FIELD)[2]["children"]
    capacitor = find(Q1_CAPACITOR)[2]
    electric.remove(capacitor)
    particle_index = next((index for index, node in enumerate(electric)
                           if node.get("id") == "physics-q1-electric-particles"), len(electric))
    electric.insert(particle_index, capacitor)


def author_e1_child_units(view_id, phase, motion, find):
    """Group E.1 into its four child units and move the goals that leave E.1.

    Only existing target references of the E phase move; roles stay exact.
    The free-fall assessment with two own measurement series is brought into
    child unit 2 (its applicability names Hesse since the E.1 cut).
    """
    def take_target(identifier):
        containers = [phase] + [node for node in walk(phase["children"]) if node["kind"] == "structure"]
        for container in containers:
            for index, child in enumerate(container["children"]):
                if (child.get("goalId") == identifier and child["kind"] != "structure"
                        and child.get("projectionRole") != "prerequisiteOnly"):
                    return container["children"].pop(index)
        return None

    e3 = find(E3_TOPIC)[2]
    for identifier in E1_TO_E3:
        node = take_target(identifier)
        if node is None:
            raise ValueError(f"{view_id}: expected a target reference of {identifier} in the E phase")
        e3["children"].append(node)
    traffic = take_target(TRAFFIC)
    if traffic is None:
        raise ValueError(f"{view_id}: expected the traffic goal as an E-phase target")
    # The traffic goal follows friction; the E.2 child structures place both
    # in "Mehrere Kräfte zugleich" (author_e2_child_units).
    find(E2_TOPIC)[2]["children"].append(traffic)

    collected = []
    for unit_id, label, label_en, members in HESSEN_E1_CHILD_UNITS:
        nodes = []
        for identifier in members:
            node = take_target(identifier)
            if node is None and identifier == HESSEN_E1_FREE_FALL_ASSESSMENT and GOALS[identifier].get("examData"):
                node = {"kind": "canonicalSubtree", "goalId": identifier}
            if node is None and identifier in placed_unit_goals():
                node = {"kind": "goalEntry", "goalId": identifier}
            if node is None and identifier in HESSEN_UNIT_GOALS:
                continue
            if node is None:
                raise ValueError(f"{view_id}: missing E.1 child-unit target {identifier}")
            nodes.append(node)
        collected.append(structure(unit_id, label, nodes) | {"labelEn": label_en})
    unit_ids = {unit_id for unit_id, *_ in HESSEN_E1_CHILD_UNITS}
    for node in motion["children"]:
        remaining = [child for child in walk(node.get("children", []))
                     if child["kind"] != "structure" and child.get("projectionRole") != "prerequisiteOnly"]
        if node.get("id") in unit_ids and remaining:
            raise ValueError(f"{view_id}: {node['id']} keeps targets outside the declared child-unit members: "
                             + str([child["goalId"] for child in remaining]))
    leftovers = [node for node in motion["children"] if node.get("id") not in unit_ids]
    # Generated preparation groups hold support references only; they stay.
    support = [node for node in leftovers if node["kind"] == "structure"
               and all(child["kind"] != "structure" and child.get("projectionRole") == "prerequisiteOnly"
                       for child in walk(node["children"]))]
    stray = [node for node in leftovers if node["kind"] == "structure" and node["children"] and node not in support]
    orientation = [node for node in leftovers if node["kind"] != "structure"]
    if stray or [node.get("goalId") for node in orientation] != ["a4d4efe1-7d30-526b-ac9c-806113da4363"]:
        raise ValueError(f"{view_id}: unexpected E.1 content outside its child units: "
                         + str([node.get("id", node.get("goalId")) for node in leftovers]))
    motion["children"] = orientation + [node for node in support if node["children"]] + collected


def author_e2_child_units(view_id, find, extract, atoms, selected):
    """Group E.2 into its six child structures and move the gravitation goals to E.5.

    Only existing atomic targets move; a goal that is no target of the view
    (a Leistungskurs goal in a Grundkurs view) keeps its reviewed support role.
    The canonical group "Erhaltungssätze" is opened where its parts need
    different learning places. The mixed E.2 exams stay at E.2 level.
    """
    e2, e5 = find(E2_TOPIC)[2], find(E5_TOPIC)[2]
    # The opening of E.2 is its first child; it belongs to no child structure.
    openings = [node for node in e2["children"] if node.get("goalId") == HESSEN_E2_OPENING]
    for node in openings:
        e2["children"].remove(node)
    opening = openings[0] if openings else {"kind": "goalEntry", "goalId": HESSEN_E2_OPENING}
    # The released K3 counts for no coverage once the edition closes the derivation; it
    # stays a target of these views and stands after the children like the integrating tasks.
    edition_placed = HESSEN_ENERGY_DERIVATION_EDITION in placed_unit_goals()
    released_k3 = extract(HESSEN_ENERGY_DERIVATION_ASSESSMENT, e2["children"]) if edition_placed else None
    if released_k3 is not None:
        e2["children"].append(released_k3)
    # Re-append on every run, so that the following sort starts from the same order.
    moved = []
    for identifier in E2_TO_E5:
        node = extract(identifier, e2["children"]) or extract(identifier, e5["children"])
        if node is not None:
            moved.append(node)
        elif identifier in selected:
            raise ValueError(f"{view_id}: expected the target {identifier} in E.2 or E.5")
    e5["children"].extend(moved)
    collected = []
    for unit_id, label, label_en, members in HESSEN_E2_CHILD_UNITS:
        nodes = []
        for identifier in members:
            if identifier == HESSEN_ENERGY_DERIVATION_ASSESSMENT and edition_placed:
                continue
            node = extract(identifier, e2["children"])
            if node is None and identifier in placed_unit_goals() and identifier in selected:
                node = {"kind": "goalEntry", "goalId": identifier}
            if node is None and identifier in selected:
                raise ValueError(f"{view_id}: missing E.2 child-structure target {identifier}")
            if node is not None:
                nodes.append(node)
        collected.append(structure(unit_id, label, nodes) | {"labelEn": label_en})
    unit_ids = {unit_id for unit_id, *_ in HESSEN_E2_CHILD_UNITS}
    leftovers, exclusions = [], []
    for node in e2["children"]:
        if node.get("id") in unit_ids:
            continue
        if node["kind"] == "structure" and node["id"].startswith("he-physics-open-") and not atoms(node):
            # All targets of this opened canonical group have their child structure. What is left
            # are reviewed scope exclusions (a Leistungskurs goal in a Grundkurs view): keep each
            # as one explicit support reference at E.2 level, not as a group of its own.
            exclusions.extend(child["goalId"] for child in walk(node["children"]) if child["kind"] != "structure")
            continue
        leftovers.append(node)
    explicit = {node["goalId"] for node in leftovers
                if node["kind"] != "structure" and node.get("projectionRole") == "prerequisiteOnly"}
    for identifier in exclusions:
        if identifier not in explicit:
            leftovers.append({"kind": "goalEntry", "goalId": identifier, "projectionRole": "prerequisiteOnly"})
            explicit.add(identifier)
    stray = sorted(identifier for node in leftovers for identifier in atoms(node)
                   if not GOALS[identifier].get("examData"))
    if stray:
        raise ValueError(f"{view_id}: E.2 content outside its child structures: {stray}")
    e2["children"] = ([opening] + [node for node in leftovers if not atoms(node)] + collected
                      + [node for node in leftovers if atoms(node)])


def author_e3_unit(view_id, e3, atoms):
    """E.3 starts with its opening; N15 follows the circular motion, N16 closes the unit."""
    placed = placed_unit_goals()
    def take(identifier):
        nodes = [node for node in e3["children"] if node.get("goalId") == identifier]
        for node in nodes:
            e3["children"].remove(node)
        if identifier not in placed:
            return None
        return nodes[0] if nodes else {"kind": "goalEntry", "goalId": identifier}
    opening, circular, frames = (take(identifier) for identifier in
                                 (HESSEN_E3_OPENING, HESSEN_E3_CIRCULAR_TASK, HESSEN_E3_FRAMES_TASK))
    if circular is not None:
        after = [index for index, node in enumerate(e3["children"])
                 if prerequisites(HESSEN_E3_CIRCULAR_TASK) & atoms(node)]
        if not after:
            raise ValueError(f"{view_id}: E.3 lacks the circular motion its closing task requires")
        e3["children"].insert(max(after) + 1, circular)
    e3["children"] = [opening] + e3["children"] + ([frames] if frames is not None else [])


@cache
def prerequisites(identifier):
    found = set()
    queue = list(GOALS[identifier].get("requires", []))
    while queue:
        required = queue.pop()
        if required in found:
            continue
        found.add(required)
        queue.extend(GOALS[required].get("requires", []))
    return found


def ephase_child_order(phase, atoms):
    """Minimal explicit planning DAG: real demands plus reviewed E.1--E.3 order.

    Array order remains display order. In particular no E.4--E.7 total order
    follows from their numbering or their nonbinding official source status.
    """
    groups = [node for node in phase["children"] if node["kind"] == "structure"]
    identifiers = [node["id"] for node in groups]
    ownership = {}
    for node in groups:
        for identifier in atoms(node):
            if identifier in ownership:
                raise ValueError("Repeated E-phase atomic learning place: " + identifier)
            ownership[identifier] = node["id"]
    needs = {identifier: set() for identifier in identifiers}
    witnesses = {}
    for dependent, unit in sorted(ownership.items()):
        for required in sorted(prerequisites(dependent)):
            previous = ownership.get(required)
            if previous is None or previous == unit:
                continue
            needs[unit].add(previous)
            witnesses.setdefault((unit, previous), {"kind": "canonicalRequirement", "dependentGoalId": dependent,
                                                     "requiredGoalId": required})
    fixed = [("physics-e2-newton-and-conservation", "physics-e1-motion"),
             ("he-physics-topic-287739a3-6143-55d0-abe7-1a08889e9b49", "physics-e2-newton-and-conservation")]
    for unit, previous in fixed:
        if unit not in needs or previous not in needs:
            raise ValueError("Missing reviewed E.1--E.3 planning anchor")
        needs[unit].add(previous)
        witnesses.setdefault((unit, previous), {"kind": "reviewedLearningOrder", "basis": "E.1 before E.2 before E.3"})

    closure = {}
    def ancestors(identifier, active=None):
        if identifier in closure:
            return closure[identifier]
        active = set() if active is None else active
        if identifier in active:
            raise ValueError("Cyclic E-phase planning order")
        active.add(identifier)
        result = set(needs[identifier])
        for previous in needs[identifier]:
            result.update(ancestors(previous, active))
        active.remove(identifier)
        closure[identifier] = result
        return result
    for identifier in identifiers:
        ancestors(identifier)
    pairs = [{"unit": unit, "after": previous} for unit in identifiers for previous in identifiers
             if previous in closure[unit]
             and not any(intermediate != previous and previous in closure[intermediate]
                         for intermediate in closure[unit])]
    return {"after": pairs}, [{**pair, "witness": witnesses[(pair["unit"], pair["after"])]} for pair in pairs]


def learning_atoms(node, selected, learning=None):
    if node.get("acquisitionPlacement") is True:
        return {node["goalId"]} if learning is None else {node["goalId"]} & learning
    if node["kind"] == "structure":
        return set().union(*(learning_atoms(c, selected, learning) for c in node["children"])) if node["children"] else set()
    return role_atoms({"rootNodes": [node]})["target"] & selected


def author_partial_orders(view, atoms):
    """No thematic sibling acquires a planning edge from display order.

    Only the source's stages, school years and E/Q phases have a calendar order.
    Other structures declare no whole-unit order unless a separately reviewed
    policy says so. Atomic demand remains independently visible on the map.
    """
    def visit(node):
        if node["kind"] != "structure":
            return
        for child in node["children"]:
            visit(child)
        groups = [child for child in node["children"] if child["kind"] == "structure"]
        if len(groups) < 2:
            node.pop("childOrder", None)
            return
        if node["id"] == "physics-e-phase" and view["scope"].get("jurisdiction") == "DE-HE":
            # Explicit owner-reviewed whole-topic plan: mandatory kinematics,
            # then dynamics, then the mandatory combined-motion topic; optional
            # branches follow their chosen introductory topic. Atomic requires
            # alone never create a whole-topic completion policy.
            node["childOrder"], _ = partial_order(groups, atoms, lambda atom: set(GOALS[atom].get("requires", [])), E_PHASE_PLANNING_POLICY)
            return
        temporal = []
        if node["id"] in FIELD_CHILD_ORDER:
            present = {group["id"] for group in groups}
            temporal = [section_id for section_id in FIELD_CHILD_ORDER[node["id"]] if section_id in present]
        elif node["id"] == "physics-root":
            temporal = [child["id"] for child in groups if child["id"] == "physics-seki" or child["id"].startswith("physics-sekii-")]
        elif node["id"] == "physics-seki":
            temporal = [child["id"] for child in groups if child["id"].startswith("physics-he-seki-j")]
        elif node["id"].startswith("physics-sekii-"):
            temporal = [child["id"] for child in groups if child["id"] in
                        ("physics-e-phase", "physics-q1", "physics-q2", "physics-q3", "physics-q4", "physics-he-abitur")]
        node["childOrder"], _ = partial_order(groups, atoms, lambda atom: set(GOALS[atom].get("requires", [])), list(zip(temporal[1:], temporal[:-1])))
    for root in view["rootNodes"]:
        visit(root)


def pull_earlier(groups, atoms, extract, shifts, nested=True):
    changed = True
    while changed:
        changed = False
        ownership = {identifier: index for index, group in enumerate(groups) for identifier in atoms(group)}
        for dependent, index in sorted(ownership.items(), key=lambda item: (item[1], item[0])):
            for required in sorted(prerequisites(dependent)):
                if ownership.get(required, -1) <= index:
                    continue
                destination = next((child for child in groups[index]["children"] if child["kind"] == "structure" and dependent in atoms(child)), groups[index]) if nested else groups[index]
                node = extract(required)
                if not node:
                    raise ValueError("Cannot place necessary goal " + required)
                destination["children"].insert(0, node)
                shifts.append({"goalId": required, "title": GOALS[required]["title"], "from": groups[ownership[required]]["label"], "to": groups[index]["label"], "neededBy": dependent})
                changed = True
                break
            if changed:
                break


def sort_tree(nodes, atoms):
    for node in nodes:
        if node["kind"] == "structure":
            sort_tree(node["children"], atoms)
    # Program order is source-defined; pull_earlier has already removed demand
    # from a later year/phase. Other siblings follow their actual requirements.
    if any(node.get("id", "").startswith("physics-he-seki-j") or node.get("id") == "physics-e-phase" for node in nodes):
        return
    ownership = {identifier: index for index, node in enumerate(nodes) for identifier in atoms(node)}
    needs = {index: {ownership[required] for identifier in atoms(node) for required in prerequisites(identifier)
                     if required in ownership and ownership[required] != index} for index, node in enumerate(nodes)}
    pending = list(range(len(nodes)))
    ordered = []
    while pending:
        ready = next((index for index in pending if not needs[index] & set(pending)), None)
        if ready is None:
            opened = next((index for index in pending if nodes[index]["kind"] == "canonicalSubtree"
                           and GOALS[nodes[index]["goalId"]].get("contains")), None)
            if opened is not None:
                node = nodes[opened]
                children = [{"kind": "canonicalSubtree", "goalId": identifier,
                    **({"projectionRole": node["projectionRole"]} if "projectionRole" in node else {})}
                    for identifier in GOALS[node["goalId"]]["contains"]]
                for child in children:
                    if not GOALS[child["goalId"]].get("contains") and not atoms(child):
                        child["projectionRole"] = "prerequisiteOnly"
                nodes[opened:opened + 1] = children
                sort_tree(nodes, atoms)
                return
            # A coarsened group cycle is evidence, never silently accepted.
            raise ValueError("Cyclic thematic grouping: " + "; ".join(str(nodes[index].get("label", nodes[index].get("goalId"))) + " needs " + str(sorted(needs[index] & set(pending))) for index in pending))
        pending.remove(ready)
        ordered.append(nodes[ready])
    nodes[:] = ordered


def check_g8_working_copy(path, expected_digest):
    """Official PDFs are optional ignored caches; a supplied copy must be exact.

    The committed extraction pins the official URL and digest for reproduction.
    Deterministic authoring/CI never downloads a source or requires its cache.
    """
    if not path.exists():
        return False
    if hashlib.sha256(path.read_bytes()).hexdigest() != expected_digest:
        raise ValueError("G8 Physics source digest mismatch")
    return True


def _generate_g8(view):
    """Use the official G8 topic/year placement, retaining the reviewed scope.

    This is deliberately independent of the G9 regrouping. The input is a
    reviewed CrossStage view; only its SekI children and duration identity change.
    Source years stay in the extraction even when a real prerequisite needs an
    earlier acquisition place. No source/goal/prerequisite record is rewritten.
    """
    view = q3_generation_input(view)
    if hashlib.sha256(G8_SOURCE.read_bytes()).hexdigest() != G8_SOURCE_SHA256:
        raise ValueError("G8 Physics placement extraction digest mismatch")
    source = json.loads(G8_SOURCE.read_text())
    pdf = ROOT / source["sourceDocument"]["path"]
    check_g8_working_copy(pdf, source["sourceDocument"]["sha256"])
    result = copy.deepcopy(view)
    result["viewId"] = "de-he-gym-physics-" + view["scope"]["courseProfile"].lower() + "-g8"
    result["scope"]["durationModel"] = "G8"
    before = role_atoms(view)
    stage = next(node for node in walk(result["rootNodes"]) if node.get("id") == "physics-seki")
    original_stage = copy.deepcopy(stage)
    shifts = []

    def atoms(node):
        if node.get("projectionRole") == "prerequisiteOnly":
            return set()
        if node["kind"] == "structure":
            return set().union(*(atoms(child) for child in node["children"])) if node["children"] else set()
        def descend(identifier):
            children = GOALS[identifier].get("contains", [])
            return set().union(*(descend(child) for child in children)) if children else {identifier} & before["target"]
        return descend(node["goalId"])

    def take(identifier, nodes=None):
        siblings = stage["children"] if nodes is None else nodes
        for index, node in enumerate(siblings):
            if node.get("id", node.get("goalId")) == identifier:
                return siblings.pop(index)
            if node["kind"] == "structure":
                found = take(identifier, node["children"])
                if found:
                    return found
        return None

    def extract(identifier, nodes=None):
        siblings = stage["children"] if nodes is None else nodes
        for index, node in enumerate(siblings):
            if identifier not in atoms(node):
                continue
            if node.get("goalId") == identifier and not GOALS[identifier].get("contains"):
                return siblings.pop(index)
            if node["kind"] != "structure":
                original = node["goalId"]
                children = [{"kind": "canonicalSubtree", "goalId": child,
                             **({"projectionRole": node["projectionRole"]} if "projectionRole" in node else {})}
                            for child in GOALS[original].get("contains", [])]
                node = structure("physics-he-g8-open-" + original, GOALS[original]["title"], children)
                siblings[index] = node
            found = extract(identifier, node["children"])
            if found:
                return found
        return None

    # Exercises do not determine the source year of their prerequisites. Place
    # them after their latest required selected learning goal after the repair.
    tasks = [extract(identifier) for identifier in sorted(atoms(stage))
             if GOALS[identifier]["title"].startswith("Prüfungsaufgabe:")]
    years = [structure(f"physics-he-seki-j{year}-g8", f"Jahrgangsstufe {year}G", []) for year in range(6, 10)]
    source_placement = {}
    for topic in source["placementTopics"]:
        children = []
        for identifier in topic["placementReferences"]:
            node = take(identifier)
            if node is None:
                raise ValueError(f"{view['viewId']}: missing G8 authoring reference {identifier}")
            children.append(node)
            for atom in atoms(node):
                if atom in source_placement:
                    raise ValueError("Duplicate G8 source placement for " + atom)
                source_placement[atom] = {"topicCode": topic["topicCode"], "year": topic["year"],
                                          "printedPage": topic["printedPage"]}
        label = topic["topicCode"] + " " + topic["title"] + (" (fakultativ)" if topic["status"] == "optional" else "")
        years[topic["year"] - 6]["children"].append(structure(
            "physics-he-g8-topic-" + topic["topicCode"].lower().replace(".", "-"), label, children))
    if atoms(stage):
        raise ValueError("Unassigned reviewed G8 targets: " + str(sorted(atoms(stage))))
    # Preserve all authored support references; only emptied structure shells go.
    support = [copy.deepcopy(node) for node in walk(stage["children"])
               if node["kind"] != "structure"]
    stage["children"] = years + support
    pull_earlier(years, atoms, extract, shifts)
    for shift in shifts:
        shift["sourcePlacement"] = source_placement[shift["goalId"]]
    ownership = {identifier: index for index, year in enumerate(years) for identifier in atoms(year)}
    for task in tasks:
        index = max((ownership[identifier] for identifier in prerequisites(task["goalId"])
                     if identifier in ownership), default=0)
        practice_id = f"physics-he-g8-practice-{index + 6}"
        practice = next((node for node in years[index]["children"] if node.get("id") == practice_id), None)
        if practice is None:
            practice = structure(practice_id, "Übungen " + years[index]["label"], [])
            years[index]["children"].append(practice)
        practice["children"].append(task)
    for year in years:
        sort_tree(year["children"], atoms)
    applicable_seeds = course_seeds(before["target"], GOALS, result["scope"])
    applicable_learning = applicable_seeds | {p for a in applicable_seeds for p in prerequisites(a)}
    acquisition_placements(result, GOALS, before["target"], prerequisites, structure,
                           consumer_seeds=before["target"] & applicable_learning)
    retain_q2_induction_preparation(result)
    author_partial_orders(result, lambda node: learning_atoms(node, before["target"] & applicable_learning, applicable_learning))
    expected = {**before, "prerequisiteOnly": before["prerequisiteOnly"] | (FORCE_GOAL_IDS & applicable_learning - before["target"])}
    if role_atoms(result) != expected:
        raise ValueError("G8 authoring changed reviewed atomic target/support roles")
    old_stage_roles = role_atoms({"rootNodes": [original_stage]})
    new_stage_roles = role_atoms({"rootNodes": [stage]})
    if any(old_stage_roles[role] - FORCE_GOAL_IDS != new_stage_roles[role] - FORCE_GOAL_IDS for role in old_stage_roles):
        raise ValueError("G8 authoring changed reviewed SekI atomic roles")
    return author_q3_structure(result), {"earlierDemandPlacements": shifts, "sourcePlacements": source_placement,
                    "exercisePlacements": {task["goalId"]: years[max((ownership[identifier]
                        for identifier in prerequisites(task["goalId"]) if identifier in ownership), default=0)]["id"]
                        for task in tasks}}


def seki_excerpt(view, duration):
    """Keep the resolved stage, not global support freed by removing SekII.

    The complete course view shadows or course-filters several global Physics
    support references. A course-neutral SekI excerpt must not expose those
    upper-secondary atoms after deleting that branch. Stage-local references
    stay exact; outer own-subject support must serve the canonical SekI basis.
    Foreign support references stay byte-identical and never become targets.
    """
    excerpt = copy.deepcopy(view)
    excerpt["viewId"] = f"de-he-gym-seki-physics-{duration}"
    excerpt["scope"]["stage"] = "SekI"
    del excerpt["scope"]["courseProfile"]
    stage = next(node for node in walk(excerpt["rootNodes"]) if node.get("id") == "physics-seki")
    stage_roles = role_atoms({"rootNodes": [stage]})
    required = stage_roles["target"] | {required for seed in stage_roles["target"] for required in prerequisites(seed)}
    allowed_own_support = required | stage_roles["prerequisiteOnly"]
    removed = set()

    def canonical_atoms(identifier):
        children = GOALS[identifier].get("contains", [])
        return set().union(*(canonical_atoms(child) for child in children)) if children else {identifier}

    def trim(nodes):
        result = []
        for node in nodes:
            if node.get("id", "").startswith("physics-sekii-"):
                continue
            if node is stage:
                result.append(node)
            elif node["kind"] == "structure":
                node["children"] = trim(node["children"])
                result.append(node)
            elif node.get("projectionRole") == "prerequisiteOnly" and GOAL_OWNERS[node["goalId"]] == view["landscapeId"]:
                atoms = canonical_atoms(node["goalId"])
                retained = atoms & allowed_own_support
                removed.update(atoms - retained)
                if retained == atoms:
                    result.append(node)
                else:
                    result.extend({"kind": "goalEntry", "goalId": identifier, "projectionRole": "prerequisiteOnly"}
                                  for identifier in sorted(retained))
            else:
                result.append(node)
        return result

    excerpt["rootNodes"] = trim(excerpt["rootNodes"])
    # Removing the upper stage also removes its calendar-order endpoint. The
    # excerpt declares only the surviving stage/year/topic partial orders.
    acquisition_placements(excerpt, GOALS, stage_roles["target"], prerequisites, structure)
    author_partial_orders(excerpt, lambda node: learning_atoms(node, stage_roles["target"]))
    # The retained stage-only source excerpt is headerless and carries no
    # partial-order declaration. Do not upgrade its unused contract metadata.
    if excerpt.get("$schema") == PARTIAL_ORDER_SCHEMA and not any("childOrder" in node for node in walk(excerpt["rootNodes"])):
        for field in ("$schema", "viewFormatVersion", "language"):
            excerpt.pop(field, None)
    if role_atoms(excerpt)["target"] != stage_roles["target"]:
        raise ValueError("SekI excerpt changed selected target atoms")
    if removed & required:
        raise ValueError("SekI excerpt removed necessary acquisition support")
    return excerpt, {"stageResolvedSupportPruning": [{"goalId": identifier, "title": GOALS[identifier]["title"],
        "reason": "Global upper-secondary/course support is outside both the SekI canonical learning basis and explicit local SekI support"}
        for identifier in sorted(removed)]}


def duration_outputs(source=lambda view: view):
    outputs = []
    for profile in ("gk", "lk"):
        current = source(json.loads((DIRECTORY / f"de-he-{profile}.view.json").read_text()))
        diode_places(current)
        g8, report = generate_g8(current)
        repeated, _ = generate_g8(g8)
        if repeated != g8:
            raise ValueError("G8 Physics authoring is not idempotent")
        g9 = copy.deepcopy(current)
        g9["viewId"] += "-g9"
        g9["scope"]["durationModel"] = "G9"
        for duration, generated in (("g8", g8), ("g9", g9)):
            generated = complete_authoring(apply_arrow_places(generated, GOALS))
            outputs.append((DIRECTORY / f"de-he-{profile}-{duration}.view.json", generated,
                            report if duration == "g8" else {}))
            if profile == "gk":
                excerpt, excerpt_report = seki_excerpt(motion_generation_input(generated), duration)
                outputs.append((DIRECTORY / f"de-he-seki-{duration}.view.json", complete_authoring(excerpt), excerpt_report))
    return outputs


# A2 remains own preparation in every Hessen view, with its own reviewed place.
generate = with_arrow_places(generate, GOALS)
_generate_g8 = with_arrow_places(_generate_g8, GOALS)
seki_excerpt = with_arrow_places(seki_excerpt, GOALS)
generate = with_clean_force_input(generate)
_generate_g8 = with_clean_force_input(_generate_g8)
seki_excerpt = with_clean_force_input(seki_excerpt)


def order_unit_entries(view):
    """A structure node bound by a learning material of the shared catalog is a
    unit with guided entry: its opening stands first and a W1 force task follows
    its goal. E.1 to E.3 carry their English labels."""
    result = copy.deepcopy(view)
    if result["scope"].get("jurisdiction") != "DE-HE":
        raise ValueError("Hessen Physics units require a DE-HE view")
    nodes = {node["id"]: node for node in walk(result["rootNodes"]) if node["kind"] == "structure"}
    catalog = json.loads((ROOT / "curricula/unit-learning-materials.json").read_text())
    for material_path in catalog["materials"]:
        material = json.loads((ROOT / "curricula" / material_path).read_text())
        binding = material["unit"]
        if result["viewId"] not in binding["viewIds"]:
            continue
        node = nodes.get(binding["compositionNodeId"])
        openings = [child for child in (node or {}).get("children", [])
                    if child.get("goalId") == binding.get("orientationGoalId")]
        if node is None or len(openings) != 1:
            raise ValueError(f"{result['viewId']}: unit {binding['compositionNodeId']} needs its node and one opening")
        node["children"].remove(openings[0])
        node["children"].insert(0, openings[0])
        # A W1 force task follows its goal directly, before the unit's own closing tasks.
        for key, task in FORCE_DECISIONS["assessmentGoalIds"].items():
            atom = FORCE_DECISIONS["goalIds"][key]
            children = node["children"]
            tasks = [child for child in children if child.get("goalId") == task and child["kind"] != "structure"]
            atoms = [child for child in children if child.get("goalId") == atom and child["kind"] != "structure"]
            if len(tasks) == 1 and len(atoms) == 1:
                children.remove(tasks[0])
                children.insert(children.index(atoms[0]) + 1, tasks[0])
        node.setdefault("labelEn", E_PHASE_TOPICS_EN.get(node["id"]))
        if not node["labelEn"]:
            raise ValueError(f"{result['viewId']}: unit {node['id']} lacks its English label")
    return result


def retain_q2_induction_preparation(view):
    """Keep the existing cross-stage GK preparation at its Q2.2 topic after acquisition placement."""
    if view["scope"].get("stage") != "CrossStage" or view["scope"].get("courseProfile") != "GK":
        return view
    topic = next((node for node in walk(view["rootNodes"]) if node.get("id") == Q2_INDUCTION), None)
    if topic is None:
        return view
    section_id = "physics-required-preparation-" + Q2_INDUCTION
    if any(node.get("id") == section_id for node in topic["children"]):
        return view
    carrier = next((node for node in topic["children"] if node.get("id") == "physics-q2-alternating-current"), None)
    if carrier is None:
        return view
    saved_ids = {
        "e3bce51c-cfeb-4706-b95e-a22b76e7dd73",
        "73b309ed-1aab-5778-8494-d9b65f5a352b",
        "38e0ff49-f132-44c8-b17a-73dada5344db",
        "330808f6-789a-583d-86df-e271a7683d8b",
    }
    saved = [node for node in carrier["children"]
             if node.get("acquisitionPlacement") and node.get("goalId") in saved_ids]
    if saved:
        carrier["children"] = [node for node in carrier["children"] if node not in saved]
        topic["children"].insert(0, structure(section_id, "Notwendige Grundlagen", saved))
    return view


# Hessian lower stage (G9), sections 7.1 Optik 1, 7.4 Mechanik and 8.2 Elektrizität 2: child sections after the
# official numbered items. Only targets move; preparations acquired in a section stay loose at that section, so
# learning places and the timing of their Mathematics prerequisites are unchanged. A task that examines only goals of
# one child moves with them; any other task stays at the section. The catalog clusters stay whole. The order of the children comes from actual demand only.
SEKI_PS_GROUPS = (
    ("physics-he-seki-light", (
        ("physics-he-seki-light-rays", "Licht, Schatten und Strahlenmodell", (
            "dd7cdcea-0950-461b-96ac-ce49989fca47",
            "79cb1695-f985-443a-b93e-27b57ab474b7",
            "9a9e2085-5ab6-534f-b622-83774d51f36b",
            "1fede37b-6554-5dd3-93d9-08ed1fd09c91",
            "1ab5f599-0927-579d-94cc-feecdf3b5603",
        )),
        ("physics-he-seki-light-reflection-refraction", "Reflexion und Brechung", (
            "cca06d84-28fe-4b80-9bcd-968dda026e0e",
            "6a4c6042-052b-502b-a39a-0ed8941247ac",
        )),
        ("physics-he-seki-light-lenses-eye", "Linsen, Auge und Sicherheit", (
            "078ce4d2-3193-4cd0-ae59-4fb8ab16e9e5",
            "90e1e6cf-4092-41d6-81f7-5206f9d68f84",
            "71b51afd-c71b-506f-8128-d6de36b509d1",
        )),
    )),
    ("physics-he-seki-mechanics", (
        ("physics-he-seki-mechanics-bodies", "Eigenschaften von Körpern: Volumen, Masse, Dichte", (
            "e41356c1-968b-435a-af25-b663f080ae5a",
        )),
        ("physics-he-seki-mechanics-motion", "Bewegungen beschreiben", (
            "ae67bcf1-f3ee-50d6-9a12-25a159dff659",
            "d61ea362-f6c3-5eab-ac30-2d0e265ac0f6",
            "677a192d-8bbe-57fc-bb7a-1c1ed5fba32b",
        )),
        ("physics-he-seki-mechanics-forces", "Kräfte: Wirkung, Eigenschaften und Reibung", (
            "5ea765ac-c279-551a-8a94-a07da2381e5b",
            "9c328f68-41ed-55dd-9e02-34414a6246f2",
            "6ba20688-8cbf-5db1-bda8-346893798d2f",
            "10bb8262-fb0f-40cf-94ef-408420ec7cf2",
            "581c0766-b84b-54cb-b8b6-375310329a41",
            "722857cf-f327-5740-8151-64eb92195ec8",
        )),
    )),
    ("physics-seki-voltage-circuits-safety-batch-011", (
        ("physics-he-seki-electricity-static", "Statische Elektrizität und Spannung", (
            "32111497-d5ca-453e-906d-d352f885b126",
        )),
        ("physics-he-seki-electricity-circuits", "Spannung, Stromstärke und Widerstand in Schaltungen", (
            "53196a71-9dbd-4835-b2f9-ff21b8a8962c",
            "01bebdfc-5819-4610-a03e-ea5e794fc954",
            "8a84de16-2fde-58ec-827a-f803e2ce8564",
            "267170bd-f880-56a7-9719-ffb9751872c5",
            "8f833b36-4126-52db-b210-79fb0023c7d9",
            "ec5cac7b-ad31-590c-8ab0-5b3ef24d2bca",
            "0dd1e39c-8557-5a4e-b467-caae964fff67",
        )),
        ("physics-he-seki-electricity-household", "Umgang mit elektrischen Stromkreisen: Versorgung, Geräte, Sicherheit", (
            "b92827a7-5d62-5fdb-a6f5-ac44461f4a7b",
            "50431e92-eec9-54d6-b437-ea7a51b6f474",
            "1911920e-b099-4310-82f2-b47f51a78b33",
        )),
    )),
)
SEKI_PS_CHILD_IDS = {key for _, sections in SEKI_PS_GROUPS for key, _, _ in sections}


def ps_generation_input(view):
    """Restore the flat sections 7.1, 7.4 and 8.2 of the shared compiler's input in its private working copy."""
    if not any(node.get("id") in SEKI_PS_CHILD_IDS for node in walk(view["rootNodes"])):
        return view
    result = copy.deepcopy(view)
    nodes = {node["id"]: node for node in walk(result["rootNodes"]) if node["kind"] == "structure"}
    for parent_id, sections in SEKI_PS_GROUPS:
        parent = nodes.get(parent_id)
        if parent is None:
            continue
        for key, _, _ in sections:
            child = nodes.get(key)
            if child is None or not any(node is child for node in parent["children"]):
                continue
            index = next(i for i, node in enumerate(parent["children"]) if node is child)
            parent["children"][index:index + 1] = child["children"]
        parent.pop("childOrder", None)
    return result


def author_ps_structure(view):
    """Group the targets of 7.1, 7.4 and 8.2 into their child sections; preparations stay loose at the section."""
    nodes = {node["id"]: node for node in walk(view["rootNodes"]) if node["kind"] == "structure"}
    if not any(parent_id in nodes for parent_id, _ in SEKI_PS_GROUPS):
        return view
    raw = role_atoms(view)["target"]
    seeds = course_seeds(raw, GOALS, view["scope"])
    basis = seeds | {required for seed in seeds for required in prerequisites(seed)}
    def atoms(node):
        return learning_atoms(node, raw & basis, basis)
    for parent_id, sections in SEKI_PS_GROUPS:
        parent = nodes.get(parent_id)
        if parent is None:
            continue
        if any(node.get("id") in SEKI_PS_CHILD_IDS for node in parent["children"]):
            raise ValueError(f"{view['viewId']}: {parent_id} is already cut")
        children = parent["children"]
        wanted = {r for _, _, refs in sections for r in refs}
        references = {}
        for node in list(children):
            goal = node.get("goalId")
            if goal in wanted and node.get("projectionRole", "target") == "target" and not node.get("acquisitionPlacement"):
                if goal in references:
                    raise ValueError(f"{view['viewId']}: repeated PS target {goal} in {parent_id}")
                references[goal] = node
                children.remove(node)
        ordered = [structure(key, label, [references[r] for r in refs if r in references]) for key, label, refs in sections]
        for task in [node for node in children if node.get("projectionRole", "target") == "target"
                     and not node.get("acquisitionPlacement") and node["kind"] != "structure"
                     and GOALS[node["goalId"]].get("examData")]:
            examined = set(GOALS[task["goalId"]].get("requires", []))
            home = next((section for section in ordered
                         if examined & {atom for child in section["children"] for atom in atoms(child)}), None)
            if home is not None and examined <= {atom for child in home["children"] for atom in atoms(child)}:
                children.remove(task)
                home["children"].append(task)
        leftovers = [node["goalId"] for node in children if node.get("projectionRole", "target") == "target"
                     and not node.get("acquisitionPlacement") and node["kind"] != "structure"
                     and not GOALS[node["goalId"]].get("examData") and atoms(node)]
        if leftovers:
            raise ValueError(f"{view['viewId']}: PS targets without a child in {parent_id}: {leftovers}")
        children.extend(section for section in ordered if section["children"])
        parent["childOrder"], _ = partial_order(
            [child for child in children if child["kind"] == "structure"], atoms,
            lambda goal: set(GOALS[goal].get("requires", [])), [])
    return view


# Package "Diodenaufgaben" (6 December 2026, corrected the same day): the two tasks of the semiconductor section examine
# exactly the two preparations of that section (a8d99168 -> 9f265f49, 8670cff6 -> dc55adac). The tasks end "Dioden";
# each preparation has one explicit place, in the semiconductor section, which is its learning place
# (`acquisitionPlacement`), so that section keeps both preparations also where the Grundkurs and Leistungskurs views
# merge; it stands directly before "Dioden", whose goals and tasks need the preparations.
DIODE_TASKS = (
    "a8d99168-62cc-5771-bb5d-9ba833d84193",  # Bewegliche Ladungsträger beim Dotieren; examines 9f265f49
    "8670cff6-fe9c-5f7e-8cba-d170134965a6",  # Diodenpolung aus einer Kennlinie; examines dc55adac
)
DIODE_PREPARATIONS = (
    "9f265f49-1342-5ba7-9c5d-54e97fdb2f19",  # Dotierung mit einem einfachen Ladungsträgermodell erklären
    "dc55adac-91a5-5cc3-ab47-be008480616f",  # Durchlass- und Sperrverhalten einer Diode an einer Kennlinie erklären
)
DIODE_SECTION = "physics-final-diode-sekii"
SEMICONDUCTOR_SECTION = "physics-semiconductor-sekii"
SOLID_STATE_FIELD = "Festkörperphysik"


def diode_places(view):
    """Check the diode tasks and their preparations in a generator input or output, before any step touches it.

    Returns (field, semiconductor section, diode section), or None for a view of the lower stage. Accepted are exactly
    the former form (tasks in the semiconductor section; each preparation in "Dioden" with its learning place and once
    more in the semiconductor section without it) and the new form (tasks at the end of "Dioden"; each preparation
    once, in the semiconductor section with its learning place), and their mixtures; everything else fails closed:
    a missing section, sections not both directly under "Festkörperphysik", a task at a third place, in both sections
    or referenced more than once, or a preparation at any other place.
    """
    if view["scope"].get("stage") == "SekI":
        return None
    name = view["viewId"]
    holders = [{"kind": "structure", "id": None, "label": None, "children": view["rootNodes"]},
               *(node for node in walk(view["rootNodes"]) if node["kind"] == "structure")]
    nodes = {holder["id"]: holder for holder in holders if holder["id"] is not None}
    missing = [identifier for identifier in (SEMICONDUCTOR_SECTION, DIODE_SECTION) if identifier not in nodes]
    if missing:
        raise ValueError(f"{name}: missing diode task structure {missing}")
    diode, semiconductor = nodes[DIODE_SECTION], nodes[SEMICONDUCTOR_SECTION]
    parents = [next((holder for holder in holders if any(child is section for child in holder["children"])), None)
               for section in (semiconductor, diode)]
    if parents[0] is not parents[1] or parents[0]["label"] != SOLID_STATE_FIELD:
        raise ValueError(f"{name}: {SEMICONDUCTOR_SECTION} and {DIODE_SECTION} need the common parent {SOLID_STATE_FIELD}")
    def places(goal_id):
        return [(holder["id"] or "rootNodes", node) for holder in holders for node in holder["children"]
                if node["kind"] != "structure" and goal_id in (node.get("goalId"), node.get("canonicalGoalId"))]
    for task in DIODE_TASKS:
        found = places(task)
        sections = sorted({section for section, _ in found})
        if any(section not in (SEMICONDUCTOR_SECTION, DIODE_SECTION) for section in sections):
            raise ValueError(f"{name}: diode task {task} at a third place {sections}")
        if len(sections) == 2:
            raise ValueError(f"{name}: diode task {task} in both {SEMICONDUCTOR_SECTION} and {DIODE_SECTION}")
        if len(found) != 1:
            raise ValueError(f"{name}: diode task {task} needs exactly one reference, found {len(found)}")
        reference = found[0][1]
        if (reference["kind"] != "goalEntry" or reference.get("projectionRole", "target") != "target"
                or reference.get("acquisitionPlacement")):
            raise ValueError(f"{name}: diode task {task} has no plain target reference")
    for preparation in DIODE_PREPARATIONS:
        found = sorted((section, node["kind"], node.get("projectionRole", "target"), node.get("acquisitionPlacement") is True)
                       for section, node in places(preparation))
        former = [(DIODE_SECTION, "goalEntry", "prerequisiteOnly", True),
                  (SEMICONDUCTOR_SECTION, "goalEntry", "prerequisiteOnly", False)]
        if found not in (former, [(SEMICONDUCTOR_SECTION, "goalEntry", "prerequisiteOnly", True)]):
            raise ValueError(f"{name}: diode preparation {preparation} at unexpected places {found}")
    return parents[0], semiconductor, diode


def author_diode_task_places(view):
    """Give the diode tasks and their two preparations their places (see `diode_places`). Idempotent.

    The tasks end "Dioden" in the order of `DIODE_TASKS`; the preparation entries in "Dioden" go, the ones in the
    semiconductor section carry the learning place, and that section stands directly before "Dioden". The child order
    of the field is computed again from actual demand, as for every field without a reviewed order
    (`author_partial_orders`): "Dioden" after the semiconductor section, "Transistorschaltungen" after "Dioden".
    """
    found = diode_places(view)
    if found is None:
        return view
    field, semiconductor, diode = found
    for task in DIODE_TASKS:
        holder = semiconductor if any(node.get("goalId") == task for node in semiconductor["children"]) else diode
        reference = next(node for node in holder["children"] if node.get("goalId") == task)
        holder["children"].remove(reference)
        diode["children"].append(reference)
    diode["children"] = [node for node in diode["children"] if node.get("goalId") not in DIODE_PREPARATIONS]
    for node in semiconductor["children"]:
        if node.get("goalId") in DIODE_PREPARATIONS:
            node["acquisitionPlacement"] = True
    field["children"].remove(semiconductor)
    field["children"].insert(field["children"].index(diode), semiconductor)
    raw = role_atoms(view)["target"]
    seeds = course_seeds(raw, GOALS, view["scope"])
    basis = seeds | {required for seed in seeds for required in prerequisites(seed)}
    groups = [child for child in field["children"] if child["kind"] == "structure"]
    if len(groups) < 2:
        field.pop("childOrder", None)
    else:
        field["childOrder"], _ = partial_order(groups, lambda node: learning_atoms(node, raw & basis, basis),
                                               lambda atom: set(GOALS[atom].get("requires", [])), [])
    diode_places(view)
    return view


def diode_generation_input(view):
    """Check a generation input (`diode_places`) and hand the step the semiconductor entries without learning place.

    `acquisition_placements` takes every marked preparation out, places it again beside its first consumer and drops a
    section it leaves empty, so a second run on the new form would lose the semiconductor section. Unmarked, as in the
    former form, its two entries stay where they are; `author_diode_task_places` marks them again at the end.
    """
    if diode_places(view) is None:
        return view
    view = copy.deepcopy(view)
    for node in diode_places(view)[1]["children"]:
        if node.get("goalId") in DIODE_PREPARATIONS:
            node.pop("acquisitionPlacement", None)
    return view


def with_diode_generation_input(step):
    @wraps(step)
    def wrapped(view, *args, **kwargs):
        return step(diode_generation_input(motion_generation_input(view)), *args, **kwargs)
    return wrapped


generate = with_diode_generation_input(generate)
_generate_g8 = with_diode_generation_input(_generate_g8)


def generate_g8(view):
    """Check the input scope before unpacking subject-specific lesson references."""
    if view["scope"].get("stage") != "CrossStage" or view["scope"].get("jurisdiction") != "DE-HE":
        raise ValueError("G8 Physics authoring requires a reviewed HE CrossStage view")
    return _generate_g8(view)


def complete_authoring(view):
    """Public final source/role/acquisition/order completion used by main."""
    view = motion_generation_input(view)
    diode_places(view)
    result = author_diode_task_places(author_ps_structure(author_q3_structure(order_unit_entries(
        complete_force_authoring(q3_generation_input(view), GOALS)))))
    return author_motion_tasks(result)


def generate_complete(view):
    result,evidence=generate(view)
    return complete_authoring(result),evidence


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--write", action="store_true")
    mode.add_argument("--check", action="store_true")
    parser.add_argument("--report", type=Path)
    parser.add_argument("--duration-views", action="store_true", help="derive only explicit G8/G9 views; retained inputs stay byte-identical")
    args = parser.parse_args()
    projection = CircuitProjection(GOALS, role_atoms)
    with projection.source_graph(GOALS, prerequisites):
        plans, report = source_plans(args, projection)
    outputs = [(path, projection.author(view)) for path, view in plans]
    for (path, generated), row in zip(outputs, report, strict=True):
        row["changed"] = not path.exists() or json.loads(path.read_text()) != generated
    # All four outputs pass preflight before any write.
    for path, generated in outputs:
        if args.write:
            payload = (json.dumps(generated, ensure_ascii=False, indent=2) + "\n").encode("utf-8")
            if not path.exists() or path.read_bytes() != payload:
                path.write_bytes(payload)
        elif not path.exists() or json.loads(path.read_text()) != generated:
            raise ValueError(path.name + ": stale Hessen Physics stage placement")
    settle_revisions({view["viewId"]: projection.revisions.get(view["viewId"]) for _, view in outputs}, args.write)
    if args.report:
        args.report.write_text(json.dumps(report, ensure_ascii=False, indent=2) + "\n")
    print(f"Hessen Physics stage views: {len(outputs)} checked; atomic target/support roles verified.")



def source_plans(args, projection):
    outputs = []
    report = []
    for name in ([] if args.duration_views else FILES):
        path = DIRECTORY / name
        current = projection.source(json.loads(path.read_text()), verify=args.check)
        generated, shifts = generate_complete(current)
        repeated, _ = generate_complete(generated)
        if generated != repeated:
            raise ValueError(name + ": generator is not idempotent")
        outputs.append((path, generated))
        phase = next(node for node in walk(generated["rootNodes"]) if node.get("id") == "physics-e-phase")
        raw_seeds = role_atoms(generated)["target"]
        applicable_seeds = course_seeds(raw_seeds, GOALS, generated["scope"])
        applicable_learning = applicable_seeds | {p for seed in applicable_seeds for p in prerequisites(seed)}
        current_atoms = lambda node: learning_atoms(node, raw_seeds & applicable_learning, applicable_learning)
        report.append({"file": name, "changed": current != generated, "earlierDemandPlacements": shifts,
                       "ephaseRequirementOrderCandidates": ephase_child_order(phase, current_atoms)[1],
                       "declaredPartialOrders": [{"parentId": node["id"], "declaredOrderPairs": node["childOrder"]["after"], "requirementOrderCandidates": partial_order(
                           node["children"], current_atoms, prerequisites,
                           [(pair["unit"], pair["after"]) for pair in node["childOrder"]["after"]])[1]}
                           for node in walk(generated["rootNodes"]) if "childOrder" in node]})
    if args.duration_views:
        for path, generated, details in duration_outputs(partial(projection.source, verify=args.check)):
            outputs.append((path, generated))
            report.append({"file": path.name, "changed": not path.exists() or json.loads(path.read_text()) != generated, **details})
    outputs = [(path, complete_authoring(view)) for path, view in outputs]
    return outputs, report


if __name__ == "__main__":
    main()
