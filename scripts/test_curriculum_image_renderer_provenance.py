"""Exact-source regression of the common renderer subject/owner/path boundary."""
from __future__ import annotations
import argparse
from copy import deepcopy
import json
from pathlib import Path
import shutil
import tempfile

import curriculum_image_renderer_provenance as renderer


def require_rejection(fn) -> None:
    try:
        fn()
    except ValueError:
        return
    raise AssertionError("Renderer owner/path mismatch was accepted")


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("--repository-root", type=Path, default=Path(__file__).resolve().parents[1])
    args = ap.parse_args()
    root = args.repository_root.resolve()

    math = renderer.load_records(root)
    active = renderer.load_records(root, subject="physik")
    assert set(math).isdisjoint(active)
    historical = json.loads((root / renderer.PHYSICS_MANIFEST_PATH).read_bytes())["records"]
    for previous in historical:
        goal = previous["ownerGoalId"]
        old_binding = {
            "owner_goal_id": goal, "resource_id": previous["resourceId"],
            "provider": previous["declaredProvider"], "artifact_path": previous["artifactPath"],
            "asset_sha256": previous["output"]["sha256"], "asset_bytes": previous["output"]["bytes"],
            "prompt_path": previous["prompt"]["path"], "prompt_sha256": previous["prompt"]["sha256"],
        }
        if goal == "455c65ca-814a-56ad-918a-013155883c52":
            assert active[goal]["output"]["sha256"] != previous["output"]["sha256"]
            require_rejection(lambda: renderer.match_record(active, **old_binding))
        else:
            assert renderer.match_record(active, **old_binding) == active[goal]

    # Exercise every mutation below on the two original physical editions and their real files.
    current_manifests = renderer.TRUSTED_MANIFESTS_BY_SUBJECT["physik"]
    renderer.TRUSTED_MANIFESTS_BY_SUBJECT["physik"] = {renderer.PHYSICS_MANIFEST_PATH: renderer.PHYSICS_MANIFEST_SHA256}
    records = renderer.load_records(root, subject="physik")
    assert set(math).isdisjoint(records)
    source = root / renderer.PHYSICS_MANIFEST_PATH
    physics = json.loads(source.read_bytes())
    rows = physics["records"]
    assert len(rows) == 2
    assert all(records[row["ownerGoalId"]]["manifestPath"] == renderer.PHYSICS_MANIFEST_PATH for row in rows)
    assert all(records[row["ownerGoalId"]]["rightsDecision"] == "pending-human-review" for row in rows)
    r, other = rows
    good = {
        "owner_goal_id": r["ownerGoalId"], "resource_id": r["resourceId"],
        "provider": r["declaredProvider"], "artifact_path": r["artifactPath"],
        "asset_sha256": r["output"]["sha256"], "asset_bytes": r["output"]["bytes"],
        "prompt_path": r["prompt"]["path"], "prompt_sha256": r["prompt"]["sha256"],
    }
    assert renderer.match_record(records, **good) == records[r["ownerGoalId"]]
    active_failures = {
        "other goal": {"owner_goal_id": other["ownerGoalId"]},
        "other resource": {"resource_id": other["resourceId"]},
        "other image": {"artifact_path": other["artifactPath"]},
        "other prompt": {"prompt_path": other["prompt"]["path"]},
        "other version": {"prompt_path": r["prompt"]["path"].replace("he-p3-20261201", "he-p3-20261202")},
        "other bytes": {"asset_sha256": "sha256:" + "0" * 64},
    }
    for label, delta in active_failures.items():
        require_rejection(lambda: renderer.match_record(records, **(good | delta)))
        print("Rejected active", label)

    # Re-sign only the fixture manifest in-memory to exercise ownership rules
    # independently from the outer immutable manifest hash check.
    with tempfile.TemporaryDirectory(prefix="renderer-owners-") as tmp:
        fixture = Path(tmp)
        for manifest_path in renderer.TRUSTED_MANIFESTS_BY_SUBJECT["physik"]:
            manifest = json.loads((root / manifest_path).read_bytes())
            paths = {manifest_path, *(entry["path"] for entry in manifest["files"])}
            for row in manifest["records"]:
                paths.update((row["output"]["path"], row["output"]["publicPath"], row["prompt"]["path"]))
            for name in paths:
                target = fixture / name
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(root / name, target)
        path = fixture / renderer.PHYSICS_MANIFEST_PATH
        original = path.read_bytes()
        trusted = renderer.TRUSTED_MANIFESTS_BY_SUBJECT["physik"]
        old_hash = trusted[renderer.PHYSICS_MANIFEST_PATH]
        def other_owner(row):
            row["ownerGoalId"] = other["ownerGoalId"]
        def other_filename(row):
            row["artifactPath"] = row["artifactPath"].rsplit("/", 1)[0] + "/" + other["artifactPath"].rsplit("/", 1)[1]
        def other_subject(row):
            row["output"]["path"] = row["output"]["path"].replace("/physik/", "/mathematik/")
        def other_public_subject(row):
            row["output"]["publicPath"] = row["output"]["publicPath"].replace("/physik/", "/mathematik/")
        def all_paths_wrong_subject(row):
            row["artifactPath"] = row["artifactPath"].replace("/physik/", "/mathematik/")
            row["output"]["path"] = row["output"]["path"].replace("/physik/", "/mathematik/")
            row["output"]["publicPath"] = row["output"]["publicPath"].replace("/physik/", "/mathematik/")
            row["prompt"]["path"] = row["prompt"]["path"].replace("/physik/", "/mathematik/")
        def malformed_subject(row):
            row["artifactPath"] = row["artifactPath"].replace("/physik/", "/physik!/")
        def swapped_prompt(row):
            row["prompt"]["path"] = row["prompt"]["path"].replace("he-p3-20261201", "he-p3-20261202")
        def wrong_version(row):
            row["artifactPath"] = row["artifactPath"].replace("he-p3-20261201", "he.p3")
        for change in (other_owner, other_filename, other_subject, other_public_subject, all_paths_wrong_subject, malformed_subject, swapped_prompt, wrong_version):
            broken = deepcopy(physics)
            change(broken["records"][0])
            payload = json.dumps(broken).encode()
            path.write_bytes(payload)
            trusted[renderer.PHYSICS_MANIFEST_PATH] = renderer.sha256(payload)
            try:
                require_rejection(lambda: renderer.load_records(fixture, subject="physik"))
                print("Rejected fixture", change.__name__)
            finally:
                trusted[renderer.PHYSICS_MANIFEST_PATH] = old_hash
                path.write_bytes(original)
        assert not (fixture / renderer.MANIFEST_PATH).exists()
        assert renderer.load_records(fixture, subject="physik") == records
        require_rejection(lambda: renderer.replay_records(fixture, math, subject="physik"))
    with tempfile.TemporaryDirectory(prefix="renderer-math-only-") as tmp:
        fixture = Path(tmp)
        for manifest_path in renderer.TRUSTED_MANIFESTS:
            manifest = json.loads((root / manifest_path).read_bytes())
            paths = {manifest_path, *(entry["path"] for entry in manifest["files"])}
            for row in manifest["records"]:
                paths.update((row["output"]["path"], row["output"]["publicPath"], row["prompt"]["path"]))
            for name in paths:
                target = fixture / name
                target.parent.mkdir(parents=True, exist_ok=True)
                shutil.copyfile(root / name, target)
        assert not (fixture / renderer.PHYSICS_MANIFEST_PATH).exists()
        assert renderer.load_records(fixture) == math
        # A previous image remains archived on disk after its primary link changes.
        # Its registered successor must reject both its predecessor and rejected candidates.
        phase2 = {goal: row for goal, row in math.items()
                  if "/math-phase2-20261203-renderer-v1/" in row["manifestPath"]}
        assert len(phase2) == 10  # 17 drawings, seven of them replaced by corrected pictures by 27 December 2026
        assert "636b3e2d-c687-5469-8850-e085df06878d" not in phase2  # deferred from this release
        assert "7bd8f022-5002-5610-994c-a9cec1890558" not in phase2  # the rotation was drawn again for M9
        assert {
            "34200b88-c616-58f6-aa03-efb9fd766f88",  # geometry
            "f14e1643-ad8d-5235-a832-97987fa18489",  # functions
        } <= phase2.keys()
        for goal, row in phase2.items():
            metadata = json.loads((fixture / row["sourceMetadataPath"]).read_bytes())
            binding = {
                "owner_goal_id": goal, "resource_id": row["resourceId"],
                "provider": row["declaredProvider"], "artifact_path": row["artifactPath"],
                "asset_sha256": row["output"]["sha256"], "asset_bytes": row["output"]["bytes"],
                "prompt_path": row["prompt"]["path"], "prompt_sha256": row["prompt"]["sha256"],
            }
            assert renderer.match_record(math, **binding) == row
            old_bytes = metadata["previousAssetSha256"]
            require_rejection(lambda: renderer.match_record(math, **(binding | {"asset_sha256": old_bytes})))
            if "rejectedCandidateSha256" in metadata:
                variant = metadata["rejectedCandidateSha256"]
                require_rejection(lambda: renderer.match_record(math, **(binding | {"asset_sha256": variant})))
        require_rejection(lambda: renderer.replay_records(fixture, records))
    renderer.TRUSTED_MANIFESTS_BY_SUBJECT["physik"] = current_manifests
    assert renderer.load_records(root, subject="physik") == active
    print(f"Verified explicit Physics-only ({len(active)} records), default Math-only ({len(math)} records), and cross-subject replay rejection.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
