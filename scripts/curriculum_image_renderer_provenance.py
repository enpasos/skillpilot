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
    "curricula/DE/Gymnasium/quality/goal-visualization-review/mathematik-h6-koerpereigenschaften-20261204-v1/retained-m9-20261224.manifest.json": "sha256:e6212a3ad62ba7eba77b97ff2fde02901d994acbb90baa258553ea1b541773ee",
    "curricula/DE/Gymnasium/quality/goal-visualization-review/mathematik-h3-werkzeugeinstellungen-20261204-v1/manifest.json": "sha256:cab582bd517de182c9885c7012bd6ab5fdb7b72bcbef7f652ab54cc24af8bb96",
    "curricula/DE/Gymnasium/quality/goal-visualization-review/math-p3-20261202-renderer-v1/retained-m9-20261224.manifest.json": "sha256:8a6359ea44293ff2e2153eed8e228c1d8a003f9a14044723a3d6517597941ebe",
    "curricula/DE/Gymnasium/quality/goal-visualization-review/math-p3-20261202-renderer-b03-v1/retained-m9-20261224.manifest.json": "sha256:6da1fc4f1e3d126845cd84810ea4226d6ac86dc0c5d4716f3777e2cdb1031e36",
    "curricula/DE/Gymnasium/quality/goal-visualization-review/math-p3-20261203-renderer-b04-v1/manifest.json": "sha256:ba8a610f76cdcc4fd3bbd913ded98253e152144f133478fe3c56c15961ab1b3b",
    "curricula/DE/Gymnasium/quality/goal-visualization-review/math-phase2-20261203-renderer-v1/retained-m9-20261227.manifest.json": "sha256:f17931e397ee15a86753f1a13771333a08c2a3127bd7455f9ceb2b5ac77d5f53",
    "curricula/DE/Gymnasium/quality/goal-visualization-review/math-extremum-feedback-20261210-renderer-v1/manifest.json": "sha256:7216b41bf38eeba498b8851b53f05312fd9b62427b774aa8b0cc3908d17fcfa4",
    "curricula/DE/Gymnasium/quality/goal-visualization-review/math-tangent-slope-20261212-renderer-v1/manifest.json": "sha256:f1badc69cb7e900c383546d5d3b4d047e7ad2cae0464ec94abe3353af1486274",
    "curricula/DE/Gymnasium/quality/goal-visualization-review/math-complex-components-20261212-renderer-v1/manifest.json": "sha256:19f5c0111c995a7170302a865614a5087f0ace66971c7071d600c199c97922ed",
    "curricula/DE/Gymnasium/quality/goal-visualization-review/math-complex-coordinate-20261212-renderer-v1/manifest.json": "sha256:f7f85e547917f3ab2496581fbb8827a97280a49ce606bca0398aeb240cb1452b",
    "curricula/DE/Gymnasium/quality/goal-visualization-review/math-complex-translation-20261212-renderer-v1/retained-m9-20261227.manifest.json": "sha256:83cefa146528f49b23c0cb28c2c2c39c639c51ef7a9b0f2168e4a5ce49921ee6",
    "curricula/DE/Gymnasium/quality/goal-visualization-review/math-complex-entry-20261212-renderer-v1/manifest.json": "sha256:ccbee24ab0811895440bc4d1c418e148d1d9676f2ccf17e5c55e95f332ad8eca",
    "curricula/DE/Gymnasium/quality/goal-visualization-review/math-complex-matrix-20261214-renderer-v1/manifest.json": "sha256:902c48e3fe6f3782f8ba8c5438f48fde6b28f2fb8e67a4d2b0a3bfb618ae1c68",
    "curricula/DE/Gymnasium/quality/goal-visualization-review/math-distributions-20261218-renderer-v1/manifest.json": "sha256:a4db67a0e252b99b15c61edec943777a328c2b2b68fc7c94ac167777c64d29b7",
    "curricula/DE/Gymnasium/quality/goal-visualization-review/math-oblique-drawings-20261224-renderer-v1/manifest.json": "sha256:6314f3b0ada440c876b16401d84da4874e5b49bef57b2359c63d70b6ef3da4b4",
}
TRUSTED_MANIFESTS_BY_SUBJECT = {
    "mathematik": TRUSTED_MANIFESTS,
    "physik": {
        "curricula/DE/Gymnasium/quality/goal-visualization-review/physics-mv-quantum-pairs-20261210-v1/manifest.json": "sha256:91ffb6d909ec75ce102e37afe80c46cde0ce133b5c9898c25fcdd6dbfcbc2a43",
        "curricula/DE/Gymnasium/quality/goal-visualization-review/physik-h6-bildbefunde-20261204-v1/manifest.json": "sha256:0adc90d4afe252df1531025ae1a95809786273ed7c35595d2878c5daaa15660d",
        "curricula/DE/Gymnasium/quality/goal-visualization-review/physics-p3-20261202-renderer-v1/retained-phase2-20261203.manifest.json": "sha256:0a673d8a6f875076c30723b93b67562722c47dd16bf7790b6a94bd826f2532da",
        "curricula/DE/Gymnasium/quality/goal-visualization-review/physics-phase2-20261203-renderer-v1/retained-klasse8.manifest.json": "sha256:eee4a8af1d8a2f7a719f2308bb2c4cbe3e7f20ca8d4904c5f5c54e10c1cec360",
    },
}
# Separate editions need their own reviewed replay programs and measured outputs.
ENGLISH_MANIFESTS_BY_SUBJECT: dict[str, dict[str, str]] = {
    "mathematik": {
        "curricula/DE/Gymnasium/quality/goal-visualization-review/math-english-drawings-20261228-renderer-v1/manifest-20261230.json": "sha256:78cf67d120a8ef309946e5742c325f7df892d976cefa54c7631f9d01b8fb25bc",
        "curricula/DE/Gymnasium/quality/goal-visualization-review/math-english-drawings-20261228-renderer-v1/manifest-20261229.json": "sha256:0e1aa0f36091d9532fd503993fe1423df1f33d1b03002b5e7bba7b14a90d85cb",
        "curricula/DE/Gymnasium/quality/goal-visualization-review/math-english-drawings-20261228-renderer-v1/manifest.json": "sha256:2b98685bdb55d820a124c43eb0da43b995a0d486b406231c336e32cdd0ac189f",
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


def load_records(root: Path, *, replay: bool = False, subject: str = "mathematik",
                 english: bool = False) -> dict[str, dict]:
    root = Path(root).resolve()
    result: dict[str, dict] = {}
    if subject not in TRUSTED_MANIFESTS_BY_SUBJECT:
        raise ValueError("Unknown renderer evidence subject")
    manifests = ENGLISH_MANIFESTS_BY_SUBJECT.get(subject, {}) if english else TRUSTED_MANIFESTS_BY_SUBJECT[subject]
    for manifest_path, manifest_sha in manifests.items():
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
            resource_id = row["resourceId"]
            if english:
                valid_id = isinstance(resource_id, str) and re.fullmatch(
                    rf"goal-resource:{goal}:(?:0|[1-9][0-9]*):en", resource_id
                )
                valid_name = name == f"{goal}.en.png"
                key = resource_id
            else:
                valid_id = resource_id == f"goal-resource:{goal}:0"
                valid_name = name == f"{goal}.png" or re.fullmatch(re.escape(goal) + r"\.[a-z0-9-]+\.png", name)
                key = goal
            expected_prompt = (PurePosixPath(out["path"]).with_name("prompt.de.md")
                               if name == f"{goal}.png"
                               else PurePosixPath(out["path"]).with_suffix(".prompt.md"))
            if (
                not valid_id or not valid_name
                or artifact != expected_prefix + name
                or out["publicPath"] != "app/public/" + artifact
                or out["path"] != f"curricula/DE/Gymnasium/visualizations/{subject}/{goal}/{name}"
                or prompt["path"] != str(expected_prompt)
                or key in result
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
            output_name = name if english else goal + ".png"
            edition_args = ["--edition", "en"] if english else []
            command = ["python3", "-B", row["programPath"], "--goal", goal, *edition_args,
                       "--output", "tmp/renderer-replay/" + output_name]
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
            result[key] = row
    if replay:
        replay_records(root, result, subject=subject, english=english)
    return result


def match_record(
    records: dict[str, dict], *, owner_goal_id: str, resource_id: str,
    provider: str, artifact_path: str, asset_sha256: str, asset_bytes: int,
    prompt_path: str, prompt_sha256: str,
) -> dict | None:
    """Exact active resource binding; a known owner with different bytes fails closed."""
    row = records.get(owner_goal_id)
    return match_resource(row, owner_goal_id=owner_goal_id, resource_id=resource_id, provider=provider,
                          artifact_path=artifact_path, asset_sha256=asset_sha256, asset_bytes=asset_bytes,
                          prompt_path=prompt_path, prompt_sha256=prompt_sha256)


def resource_authority(primaries: dict, english_records: dict, historical_drawings: dict, *,
                       owner_goal_id: str, resource_id: str, english: bool) -> dict | None:
    if not english:
        return primaries.get(owner_goal_id)
    row = english_records.get(resource_id)
    if row is None and (owner_goal_id in primaries or owner_goal_id in historical_drawings):
        raise ValueError(f"English renderer edition requires its own registered provenance: {resource_id}")
    return row


def match_resource(row: dict | None, *, owner_goal_id: str, resource_id: str, provider: str,
                   artifact_path: str, asset_sha256: str, asset_bytes: int, prompt_path: str,
                   prompt_sha256: str) -> dict | None:
    if row is None:
        return None
    allowed_provider = {row["declaredProvider"], row["originProvider"]}
    if (
        owner_goal_id != row["ownerGoalId"] or resource_id != row["resourceId"]
        or provider not in allowed_provider
        or artifact_path != row["artifactPath"]
        or normalize_digest(asset_sha256) != row["output"]["sha256"]
        or asset_bytes != row["output"]["bytes"]
        or prompt_path != row["prompt"]["path"]
        or normalize_digest(prompt_sha256) != row["prompt"]["sha256"]
    ):
        raise ValueError(f"Active image differs from bound renderer provenance: {owner_goal_id}")
    return row


def replay_records(root: Path, records: dict[str, dict], *, kind: str | None = None,
                   subject: str = "mathematik", english: bool = False) -> None:
    """Execute only fixed entrypoints previously verified under a trusted registry."""
    # Disallow a caller from supplying arbitrary programs even through this Python API.
    verified = load_records(root, subject=subject, english=english)
    if records != verified:
        raise ValueError("Renderer records are not the exact trusted registry")
    for row in verified.values():
        goal = row["ownerGoalId"]
        if kind is not None and row["techniqueKind"] != kind:
            continue
        with tempfile.TemporaryDirectory(prefix="skillpilot-render-proof-") as tmp:
            name = PurePosixPath(row["artifactPath"]).name if english else goal + ".png"
            output = Path(tmp) / name
            edition_args = ["--edition", "en"] if english else []
            # The command is deliberately constructed here, not executed from JSON.
            subprocess.run(
                [sys.executable, "-B", str(root / row["programPath"]), "--goal", goal, *edition_args, "--output", str(output)],
                cwd=root, check=True,
            )
            if sha256(output.read_bytes()) != row["output"]["sha256"] or output.stat().st_size != row["output"]["bytes"]:
                raise ValueError(f"Renderer replay differs: {goal}")


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repository-root", type=Path, default=Path(__file__).resolve().parents[1])
    parser.add_argument("--replay", choices=("own-program", "imagegen-composite"))
    parser.add_argument("--subject", choices=tuple(TRUSTED_MANIFESTS_BY_SUBJECT), default="mathematik")
    parser.add_argument("--english", action="store_true", help="Verify separately registered English editions")
    args = parser.parse_args()
    root = args.repository_root.resolve()
    rows = load_records(root, subject=args.subject, english=args.english)
    if args.replay:
        replay_records(root, rows, kind=args.replay, subject=args.subject, english=args.english)
    print(f"Bound renderer provenance verified: {len(rows)} records; rights remain pending.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
