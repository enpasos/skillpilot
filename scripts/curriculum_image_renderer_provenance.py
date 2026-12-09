"""Verify source-bound drawings without treating rendering evidence as rights approval.

The registry trusts repository-reviewed manifest hashes, not manifests selected from
an archive or resourceLink. Replay executes only the fixed reviewed driver and is
optional because renderer version dependencies differ from CI's package reader.
"""
from __future__ import annotations

import argparse
import hashlib
import json
from pathlib import Path, PurePosixPath
import re
import subprocess
import sys
import tempfile

MANIFEST_PATH = (
    "curricula/DE/Gymnasium/quality/goal-visualization-review/"
    "math-p3-20261202-renderer-v1/manifest.json"
)
MANIFEST_SHA256 = "sha256:8f6cf8b3e369d8f879071ce122a0865d2d86de41ef0a0c326e7a0b0177a3adc9"
PHYSICS_MANIFEST_PATH = "curricula/DE/Gymnasium/quality/goal-visualization-review/physics-p3-20261202-renderer-v1/manifest.json"
PHYSICS_MANIFEST_SHA256 = "sha256:831ab223898d271e4db6312445cff8a23fc0e1aef4a40d04038ee4ef3a8904c7"
# Historical consumers iterate TRUSTED_MANIFESTS directly. Preserve the math-only
# default and select Physics explicitly for its independent source-bound proof.
TRUSTED_MANIFESTS = {
    "curricula/DE/Gymnasium/quality/goal-visualization-review/mathematik-h6-koerpereigenschaften-20261204-v1/manifest.json": "sha256:b63f072ef6cb8248b449cf2e15aae5c8099a8eb41876adb3b4354d7d548d0a89",
    "curricula/DE/Gymnasium/quality/goal-visualization-review/mathematik-h3-werkzeugeinstellungen-20261204-v1/manifest.json": "sha256:cab582bd517de182c9885c7012bd6ab5fdb7b72bcbef7f652ab54cc24af8bb96",
    MANIFEST_PATH: MANIFEST_SHA256,
    "curricula/DE/Gymnasium/quality/goal-visualization-review/math-p3-20261202-renderer-b03-v1/manifest.json": "sha256:fb8c55d5c97b92afc4bdc844e56cb1fbb43d04f3871a3e85d49fcd6e461c1f2d",
    "curricula/DE/Gymnasium/quality/goal-visualization-review/math-p3-20261203-renderer-b04-v1/manifest.json": "sha256:ba8a610f76cdcc4fd3bbd913ded98253e152144f133478fe3c56c15961ab1b3b",
    "curricula/DE/Gymnasium/quality/goal-visualization-review/math-phase2-20261203-renderer-v1/manifest.json": "sha256:9bdce99fba9712dfb2a9579e028b5455d2679074f3a86d1a3b1276a5f3137d30",
    "curricula/DE/Gymnasium/quality/goal-visualization-review/math-extremum-second-derivative-20261209-renderer-v1/manifest.json": "sha256:d01d9271d2cfd436aeb8e87aceaba15f974de0cc654a9ef5b4efad49ad7cdcdd",
}
TRUSTED_MANIFESTS_BY_SUBJECT = {
    "mathematik": TRUSTED_MANIFESTS,
    "physik": {
        "curricula/DE/Gymnasium/quality/goal-visualization-review/physik-h6-bildbefunde-20261204-v1/manifest.json": "sha256:0adc90d4afe252df1531025ae1a95809786273ed7c35595d2878c5daaa15660d",
        "curricula/DE/Gymnasium/quality/goal-visualization-review/physics-p3-20261202-renderer-v1/retained-phase2-20261203.manifest.json": "sha256:0a673d8a6f875076c30723b93b67562722c47dd16bf7790b6a94bd826f2532da",
        "curricula/DE/Gymnasium/quality/goal-visualization-review/physics-phase2-20261203-renderer-v1/manifest.json": "sha256:2ca9a153e050dcf7c128852827009be370316ba3e1fb3c8458a2c1970136ad87",
    },
}
ORIGIN_IMAGEGEN = "OpenAI/ChatGPT-Codex imagegen (model/version not exposed)"


def sha256(payload: bytes) -> str:
    return "sha256:" + hashlib.sha256(payload).hexdigest()


def normalize_digest(value: str) -> str:
    if re.fullmatch(r"[0-9a-f]{64}", value):
        return "sha256:" + value
    if not re.fullmatch(r"sha256:[0-9a-f]{64}", value):
        raise ValueError("Invalid renderer evidence digest")
    return value


def trusted_file(root: Path, relative: str, digest: str, size: int | None = None) -> bytes:
    path = PurePosixPath(relative)
    if path.is_absolute() or str(path) != relative or ".." in path.parts or "." in path.parts:
        raise ValueError("Noncanonical renderer evidence path")
    actual = root
    for part in path.parts:
        actual = actual / part
        if actual.is_symlink():
            raise ValueError(f"Symlink in renderer evidence path: {relative}")
    payload = actual.read_bytes()
    if sha256(payload) != normalize_digest(digest) or (size is not None and len(payload) != size):
        raise ValueError(f"Renderer evidence bytes differ: {relative}")
    return payload


def drawing_evidence(row: dict) -> dict:
    """Fields for the separately versioned program-drawing ledger variant."""
    return {
        "manifestPath": row["manifestPath"],
        "manifestSha256": row["manifestSha256"],
        "programPath": row["programPath"],
        "programSha256": row["programSha256"],
        "command": list(row["command"]),
        "outputPath": row["output"]["path"],
        "outputSha256": row["output"]["sha256"],
        "reproduction": row["reproduction"],
    }


def load_records(root: Path, *, replay: bool = False, subject: str = "mathematik") -> dict[str, dict]:
    root = Path(root).resolve()
    result: dict[str, dict] = {}
    if subject not in TRUSTED_MANIFESTS_BY_SUBJECT:
        raise ValueError("Unknown renderer evidence subject")
    for manifest_path, manifest_sha in TRUSTED_MANIFESTS_BY_SUBJECT[subject].items():
        manifest = json.loads(trusted_file(root, manifest_path, manifest_sha))
        if manifest["schemaVersion"] != 1:
            raise ValueError("Unknown renderer manifest version")
        directory = str(PurePosixPath(manifest_path).parent)
        files: dict[str, dict] = {}
        for entry in manifest["files"]:
            path = entry["path"]
            if not path.startswith(directory + "/") or path in files:
                raise ValueError("Renderer manifest file scope differs")
            trusted_file(root, path, entry["sha256"], entry["bytes"])
            files[path] = entry
        for row in manifest["records"]:
            goal = row["ownerGoalId"]
            artifact = row["artifactPath"]
            out, prompt = row["output"], row["prompt"]
            if not re.fullmatch(r"[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}", goal):
                raise ValueError("Invalid renderer goal ID")
            parts = PurePosixPath(artifact).parts
            if (len(parts) != 5 or parts[:2] != ("assets", "goal-visualizations")
                    or parts[2] != subject):
                raise ValueError("Invalid renderer visualization subject path")
            name = parts[4]
            expected_prefix = f"assets/goal-visualizations/{subject}/{goal}/"
            if (
                row["resourceId"] != f"goal-resource:{goal}:0"
                or not re.fullmatch(re.escape(goal) + r"\.[a-z0-9-]+\.png", name)
                or artifact != expected_prefix + name
                or out["publicPath"] != "app/public/" + artifact
                or out["path"] != f"curricula/DE/Gymnasium/visualizations/{subject}/{goal}/{name}"
                or prompt["path"] != out["path"].removesuffix(".png") + ".prompt.md"
                or goal in result
            ):
                raise ValueError("Renderer output/prompt/owner binding differs")
            # All output copies, prompt and program bytes are separately verified.
            public = trusted_file(root, out["publicPath"], out["sha256"], out["bytes"])
            archive = trusted_file(root, out["path"], out["sha256"], out["bytes"])
            if public != archive or row["measuredReplaySha256"] != out["sha256"] or row["measuredReplayBytes"] != out["bytes"]:
                raise ValueError("Measured renderer output differs")
            prompt_bytes = trusted_file(root, prompt["path"], prompt["sha256"])
            expected_provider = ("- Provider: " + row["declaredProvider"]).encode()
            if expected_provider not in prompt_bytes.splitlines():
                raise ValueError("Renderer prompt provider differs")
            if row["programPath"] != directory + "/replay.py" or files[row["programPath"]]["sha256"] != row["programSha256"]:
                raise ValueError("Untrusted renderer entrypoint")
            command = ["python3", "-B", row["programPath"], "--goal", goal, "--output", "tmp/renderer-replay/" + goal + ".png"]
            if row["command"] != command or row["reproduction"] != "byte-identical" or row["rightsDecision"] != "pending-human-review":
                raise ValueError("Renderer command, measurement or rights decision differs")
            meta_path = row["sourceMetadataPath"]
            meta = json.loads(trusted_file(root, meta_path, files[meta_path]["sha256"], files[meta_path]["bytes"]))
            if meta["goalId"] != goal or meta["assetSha256"] != out["sha256"] or meta["provider"] != row["declaredProvider"]:
                raise ValueError("Original rendering metadata differs")
            if row["techniqueKind"] == "own-program":
                if row["originProvider"] != row["declaredProvider"] or "rawOrigin" in row or "composition" in row:
                    raise ValueError("Pure program drawing has a foreign source")
            elif row["techniqueKind"] == "imagegen-composite":
                raw, composition = row["rawOrigin"], row["composition"]
                if raw["provider"] != ORIGIN_IMAGEGEN or row["originProvider"] != ORIGIN_IMAGEGEN:
                    raise ValueError("Composite provider origin differs")
                if raw["sha256"] != meta["providerRasterSha256"] or raw["prompt"] != meta["prompt"] or raw["path"] not in files:
                    raise ValueError("Original provider raster evidence differs")
                trusted_file(root, raw["path"], raw["sha256"], raw["bytes"])
                if composition["programPath"] not in files or composition["programSha256"] != files[composition["programPath"]]["sha256"]:
                    raise ValueError("Precision composition source differs")
            else:
                raise ValueError("Unknown renderer technique")
            row = {**row, "manifestPath": manifest_path, "manifestSha256": manifest_sha}
            result[goal] = row
    if replay:
        replay_records(root, result, subject=subject)
    return result


def match_record(
    records: dict[str, dict], *, owner_goal_id: str, resource_id: str,
    provider: str, artifact_path: str, asset_sha256: str, asset_bytes: int,
    prompt_path: str, prompt_sha256: str,
) -> dict | None:
    """Exact active resource binding; a known owner with different bytes fails closed."""
    row = records.get(owner_goal_id)
    if row is None:
        return None
    allowed_provider = {row["declaredProvider"], row["originProvider"]}
    if (
        resource_id != row["resourceId"]
        or provider not in allowed_provider
        or artifact_path != row["artifactPath"]
        or normalize_digest(asset_sha256) != row["output"]["sha256"]
        or asset_bytes != row["output"]["bytes"]
        or prompt_path != row["prompt"]["path"]
        or normalize_digest(prompt_sha256) != row["prompt"]["sha256"]
    ):
        raise ValueError(f"Active image differs from bound renderer provenance: {owner_goal_id}")
    return row


def replay_records(root: Path, records: dict[str, dict], *, kind: str | None = None, subject: str = "mathematik") -> None:
    """Execute only fixed entrypoints previously verified under a trusted registry."""
    # Disallow a caller from supplying arbitrary programs even through this Python API.
    verified = load_records(root, subject=subject)
    if records != verified:
        raise ValueError("Renderer records are not the exact trusted registry")
    for goal, row in verified.items():
        if kind is not None and row["techniqueKind"] != kind:
            continue
        with tempfile.TemporaryDirectory(prefix="skillpilot-render-proof-") as tmp:
            output = Path(tmp) / (goal + ".png")
            # The command is deliberately constructed here, not executed from JSON.
            subprocess.run(
                [sys.executable, "-B", str(root / row["programPath"]), "--goal", goal, "--output", str(output)],
                cwd=root, check=True,
            )
            if sha256(output.read_bytes()) != row["output"]["sha256"] or output.stat().st_size != row["output"]["bytes"]:
                raise ValueError(f"Renderer replay differs: {goal}")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repository-root", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--replay", choices=("own-program", "imagegen-composite"))
    parser.add_argument("--subject", choices=tuple(TRUSTED_MANIFESTS_BY_SUBJECT), default="mathematik")
    args = parser.parse_args()
    root = args.repository_root.resolve()
    rows = load_records(root, subject=args.subject)
    if args.replay:
        replay_records(root, rows, kind=args.replay, subject=args.subject)
    print(f"Bound renderer provenance verified: {len(rows)} records; rights remain pending.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
