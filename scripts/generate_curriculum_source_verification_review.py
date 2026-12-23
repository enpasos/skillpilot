#!/usr/bin/env python3
"""Generate and verify the Mathematik source-verification review lane.

The lane deliberately distinguishes three things:

* a source text occurs contiguously in an authored passage carrier;
* a source text occurs contiguously in an ephemeral ``pdftotext -layout``
  projection of the bound official PDF, with only metadata and hashes retained;
* neither machine check succeeds and a human review is required.

Neither machine outcome is a human approval.  Normal checks bind source PDF
bytes and projection metadata, but honestly do not independently prove the
five PDF matches.  ``--allow-missing-source-pdfs`` is an explicit clean-CI
mode: only PDFs that are actually absent may use their already committed
byte-count/SHA-256 binding; every present PDF is still hashed.  Updates and
``--replay-pdf-evidence`` always require the real PDFs.  No extracted PDF text
is committed.
"""

from __future__ import annotations

import argparse
import copy
import hashlib
import json
import os
import re
import subprocess
import sys
import tempfile
import unicodedata
from collections import Counter, defaultdict
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from jsonschema import Draft202012Validator, FormatChecker


REPO_ROOT = Path(__file__).resolve().parents[1]
CONTRACT_ROOT = REPO_ROOT / "contracts/curriculum-package"
SCHEMA_NAME = "source-verification-review.schema.json"
V13_FLAG = "--publication-candidate-v13"
V13_PREDECESSOR_FLAG = "--publication-candidate-v13-predecessor"
V13_20261202_FLAG = "--publication-candidate-v13-20261202"
V13_20261203_FLAG = "--publication-candidate-v13-20261203"
V13_20261204_FLAG = "--publication-candidate-v13-20261204"
V13_20261204_H3_FLAG = "--publication-candidate-v13-20261204-h3"
V13_20261204_H5_FLAG = "--publication-candidate-v13-20261204-h5"
V13_20261204_H6_FLAG = "--publication-candidate-v13-20261204-h6"
V13_20261208_CASE9_FLAG = "--publication-candidate-v13-20261208-case9"
V13_20261209_EXTREMUM_FLAG = "--publication-candidate-v13-20261209-extremum"
V13_20261211_DERIVATIVE_FLAG = "--publication-candidate-v13-20261211-derivative"
V13_20261212_TANGENT_FLAG = "--publication-candidate-v13-20261212-tangent"
V13_20261212_COMPLEX_FLAG = "--publication-candidate-v13-20261212-complex"
V13_20261213_CISTERN_FLAG = "--publication-candidate-v13-20261213-cistern"
V13_20261214_MATRIX_FLAG = "--publication-candidate-v13-20261214-matrix"
V13_20261216_PATH_A_FLAG = "--publication-candidate-v13-20261216-path-a"
V13_20261217_COURSE_MAP_FLAG = "--publication-candidate-v13-20261217-course-map"
V13_20261218_PATH_B_FLAG = "--publication-candidate-v13-20261218-path-b"


@dataclass(frozen=True)
class VerificationBinding:
    contract_directory: str
    suffix: str
    schema_name: str = SCHEMA_NAME

    @property
    def schema_path(self) -> Path:
        return CONTRACT_ROOT / self.contract_directory / self.schema_name

    @property
    def schema_id(self) -> str:
        return f"https://skillpilot.com/schemas/curriculum-package/{self.contract_directory}/{self.schema_name}"

    @property
    def profile_id(self) -> str:
        return f"de-gymnasium-mathematik-publication-evidence-{self.suffix}"

    @property
    def profile_path(self) -> str:
        return f"contracts/curriculum-package/{self.contract_directory}/profiles/{self.profile_id}.profile.json"

    @property
    def review_id(self) -> str:
        return f"de-gymnasium-mathematik-source-verification-{self.suffix}"

    @property
    def ledger_path(self) -> str:
        return f"curricula/DE/Gymnasium/quality/source-verification/de-gymnasium-mathematik-{self.suffix}.review.json"

    @property
    def report_path(self) -> str:
        return f"docs/qa-ci/status/source-verification-de-gymnasium-mathematik-{self.suffix}.md"


PUBLISHED = VerificationBinding("v1", "v1")
V13_CANDIDATE_PREDECESSOR = VerificationBinding("v1.3", "v1.3-candidate")
V13_CANDIDATE_20261202 = VerificationBinding("v1.3", "v1.3-candidate-20261202", "source-verification-review-20261202.schema.json")
V13_CANDIDATE_20261203 = VerificationBinding("v1.3", "v1.3-candidate-20261203", "source-verification-review-20261203.schema.json")
V13_CANDIDATE_20261204 = VerificationBinding("v1.3", "v1.3-candidate-20261204", "source-verification-review-20261204.schema.json")
V13_CANDIDATE_20261204_H3 = VerificationBinding("v1.3", "v1.3-candidate-20261204-h3", "source-verification-review-20261204-h3.schema.json")
V13_CANDIDATE_20261204_H5 = VerificationBinding("v1.3", "v1.3-candidate-20261204-h5", "source-verification-review-20261204-h5.schema.json")
V13_CANDIDATE_20261204_H6 = VerificationBinding("v1.3", "v1.3-candidate-20261204-h6", "source-verification-review-20261204-h6.schema.json")
V13_CANDIDATE_20261208_CASE9 = VerificationBinding("v1.3", "v1.3-candidate-20261208-case9", "source-verification-review-20261208-case9.schema.json")
V13_CANDIDATE_20261209_EXTREMUM = VerificationBinding("v1.3", "v1.3-candidate-20261209-extremum", "source-verification-review-20261209-extremum.schema.json")
V13_CANDIDATE_20261211_DERIVATIVE = VerificationBinding("v1.3", "v1.3-candidate-20261211-derivative", "source-verification-review-20261211-derivative.schema.json")
V13_CANDIDATE_20261212_TANGENT = VerificationBinding("v1.3", "v1.3-candidate-20261212-tangent", "source-verification-review-20261212-tangent.schema.json")
V13_CANDIDATE_20261212_COMPLEX = VerificationBinding("v1.3", "v1.3-candidate-20261212-complex", "source-verification-review-20261212-complex.schema.json")
V13_CANDIDATE_20261213_CISTERN = VerificationBinding("v1.3", "v1.3-candidate-20261213-cistern", "source-verification-review-20261213-cistern.schema.json")
V13_CANDIDATE_20261214_MATRIX = VerificationBinding("v1.3", "v1.3-candidate-20261214-matrix", "source-verification-review-20261214-matrix.schema.json")
V13_CANDIDATE_20261216_PATH_A = VerificationBinding("v1.3", "v1.3-candidate-20261216-path-a", "source-verification-review-20261216-path-a.schema.json")
V13_CANDIDATE_20261217_COURSE_MAP = VerificationBinding("v1.3", "v1.3-candidate-20261217-course-map", "source-verification-review-20261217-course-map.schema.json")
V13_CANDIDATE_20261218_PATH_B = VerificationBinding("v1.3", "v1.3-candidate-20261218-path-b", "source-verification-review-20261218-path-b.schema.json")
V13_CANDIDATE = VerificationBinding("v1.3", "v1.3-candidate-20261223-school-course", "source-verification-review-20261223-school-course.schema.json")
PACKAGE_ID = "org.skillpilot.curriculum.de.gymnasium.mathematik"
SOURCE_GOAL_IDENTITY = "mappingCollectionId+sourceGoalId"
PASSAGE_CARRIER_FIELDS = ("text", "rawText", "extractedText", "title")
PDF_INVOCATION = ("pdftotext", "-layout", "{sourcePdfPath}", "-")

PENDING_STATUS = "pending-human-review"
ACCEPTED_STATUSES = {
    "verified-verbatim",
    "verified-normalized-transcription",
    "reviewed-paraphrase",
}
COMPLETED_STATUSES = ACCEPTED_STATUSES | {"rejected"}
class VerificationError(RuntimeError):
    """Trusted inputs or generated evidence violate the lane contract."""


def duplicate_safe_object(pairs: list[tuple[str, Any]]) -> dict[str, Any]:
    result: dict[str, Any] = {}
    for key, value in pairs:
        if key in result:
            raise VerificationError(f"Duplicate JSON object key {key!r}")
        result[key] = value
    return result


def reject_nonfinite(value: str) -> None:
    raise VerificationError(f"Non-finite JSON number {value!r} is forbidden")


def read_json(path: Path) -> Any:
    try:
        raw = path.read_text(encoding="utf-8")
    except OSError as error:
        raise VerificationError(f"Cannot read {path}: {error}") from error
    try:
        return json.loads(
            raw,
            object_pairs_hook=duplicate_safe_object,
            parse_constant=reject_nonfinite,
        )
    except (json.JSONDecodeError, VerificationError) as error:
        raise VerificationError(f"Invalid JSON in {path}: {error}") from error


def canonical_json_bytes(value: Any) -> bytes:
    return json.dumps(
        value,
        ensure_ascii=False,
        allow_nan=False,
        sort_keys=True,
        separators=(",", ":"),
    ).encode("utf-8")


def sha256_bytes(value: bytes) -> str:
    return f"sha256:{hashlib.sha256(value).hexdigest()}"


def sha256_file(path: Path) -> str:
    digest = hashlib.sha256()
    try:
        with path.open("rb") as handle:
            for chunk in iter(lambda: handle.read(1024 * 1024), b""):
                digest.update(chunk)
    except OSError as error:
        raise VerificationError(f"Cannot hash {path}: {error}") from error
    return f"sha256:{digest.hexdigest()}"


def semantic_digest(value: Any) -> str:
    return sha256_bytes(canonical_json_bytes(value))


def require_object(value: Any, label: str) -> dict[str, Any]:
    if not isinstance(value, dict):
        raise VerificationError(f"{label} must be an object")
    return value


def require_list(value: Any, label: str) -> list[Any]:
    if not isinstance(value, list):
        raise VerificationError(f"{label} must be an array")
    return value


def require_nonblank(value: Any, label: str) -> str:
    if not isinstance(value, str) or not value.strip():
        raise VerificationError(f"{label} must be a non-blank string")
    return value


def repo_path(relative_path: str, *, root: Path = REPO_ROOT) -> tuple[Path, Path]:
    require_nonblank(relative_path, "repository path")
    if relative_path.startswith("/") or "\\" in relative_path:
        raise VerificationError(f"Unsafe repository path {relative_path!r}")
    parts = Path(relative_path).parts
    if any(part in {"", ".", ".."} for part in parts):
        raise VerificationError(f"Unsafe repository path {relative_path!r}")
    unresolved = root / relative_path
    if unresolved.is_symlink():
        raise VerificationError(f"Repository input must not be a symlink: {relative_path}")
    candidate = unresolved.resolve()
    try:
        candidate.relative_to(root.resolve())
    except ValueError as error:
        raise VerificationError(f"Repository path escapes checkout: {relative_path}") from error
    return unresolved, candidate


def repo_file(relative_path: str) -> Path:
    unresolved, candidate = repo_path(relative_path)
    if not candidate.is_file() or candidate.is_symlink():
        raise VerificationError(
            f"Repository input must be a regular non-symlink file: {relative_path}"
        )
    return candidate


def validate_recorded_pdf_binding(
    binding: dict[str, Any], relative_path: str, label: str
) -> dict[str, Any]:
    if binding.get("sourcePdfPath") != relative_path:
        raise VerificationError(
            f"{label} path does not match source extraction: "
            f"{binding.get('sourcePdfPath')!r} != {relative_path!r}"
        )
    source_pdf_bytes = binding.get("sourcePdfBytes")
    if (
        not isinstance(source_pdf_bytes, int)
        or isinstance(source_pdf_bytes, bool)
        or source_pdf_bytes < 1
    ):
        raise VerificationError(f"{label}.sourcePdfBytes must be a positive integer")
    source_pdf_sha = binding.get("sourcePdfSha256")
    if not isinstance(source_pdf_sha, str) or re.fullmatch(
        r"sha256:[0-9a-f]{64}", source_pdf_sha
    ) is None:
        raise VerificationError(f"{label}.sourcePdfSha256 must be a lowercase SHA-256")
    if binding.get("official") is not True:
        raise VerificationError(f"{label}.official must be true")
    return {
        "sourcePdfPath": relative_path,
        "sourcePdfBytes": source_pdf_bytes,
        "sourcePdfSha256": source_pdf_sha,
        "official": True,
    }


def source_pdf_binding(
    relative_path: str,
    *,
    allow_missing: bool,
    recorded_binding: dict[str, Any] | None,
    root: Path = REPO_ROOT,
) -> dict[str, Any]:
    unresolved, candidate = repo_path(relative_path, root=root)
    if candidate.is_file() and not candidate.is_symlink():
        return {
            "sourcePdfPath": relative_path,
            "sourcePdfBytes": candidate.stat().st_size,
            "sourcePdfSha256": sha256_file(candidate),
            "official": True,
        }
    if unresolved.exists() or candidate.exists():
        raise VerificationError(
            f"Repository input must be a regular non-symlink file: {relative_path}"
        )
    if not allow_missing:
        raise VerificationError(
            f"Repository input must be a regular non-symlink file: {relative_path}"
        )
    if recorded_binding is None:
        raise VerificationError(
            "Missing source PDF has no exact committed ledger binding: "
            f"{relative_path}"
        )
    return validate_recorded_pdf_binding(
        recorded_binding,
        relative_path,
        f"committed source-PDF binding for {relative_path}",
    )


def output_path(relative_path: str) -> Path:
    if relative_path.startswith("/") or "\\" in relative_path:
        raise VerificationError(f"Unsafe output path {relative_path!r}")
    candidate = (REPO_ROOT / relative_path).resolve()
    try:
        candidate.relative_to(REPO_ROOT.resolve())
    except ValueError as error:
        raise VerificationError(f"Output path escapes checkout: {relative_path}") from error
    return candidate


def atomic_write(path: Path, payload: bytes) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    descriptor, temp_name = tempfile.mkstemp(prefix=f".{path.name}.", dir=path.parent)
    try:
        with os.fdopen(descriptor, "wb") as handle:
            handle.write(payload)
            handle.flush()
            os.fsync(handle.fileno())
        os.chmod(temp_name, 0o644)
        os.replace(temp_name, path)
    except BaseException:
        try:
            os.unlink(temp_name)
        except FileNotFoundError:
            pass
        raise


def normalize_text(value: str) -> str:
    return re.sub(r"\s+", " ", unicodedata.normalize("NFC", value)).strip()


def informative_pdf_match_text(normalized_source_text: str) -> bool:
    # A one-letter OCR/source-extraction fragment such as "A" occurs almost
    # anywhere in a PDF. A substring match cannot verify that source claim.
    return sum(character.isalnum() for character in normalized_source_text) >= 4


def pdf_projection_match_start(normalized_source_text: str, projection_text: str) -> int | None:
    if not informative_pdf_match_text(normalized_source_text):
        return None
    position = projection_text.find(normalized_source_text)
    return position if position >= 0 else None


def normalized_projection_bytes(raw_text: str) -> bytes:
    normalized = normalize_text(raw_text)
    if not normalized:
        raise VerificationError("pdftotext produced an empty normalized projection")
    return (normalized + "\n").encode("utf-8")


def pdftotext_version() -> str:
    try:
        completed = subprocess.run(
            ["pdftotext", "-v"],
            check=False,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            timeout=30,
        )
    except (OSError, subprocess.TimeoutExpired) as error:
        raise VerificationError(f"Cannot execute pdftotext -v: {error}") from error
    combined = completed.stdout + completed.stderr
    try:
        lines = combined.decode("utf-8", errors="strict").splitlines()
    except UnicodeDecodeError as error:
        raise VerificationError("pdftotext -v output is not UTF-8") from error
    first = next((line.strip() for line in lines if line.strip()), "")
    if completed.returncode != 0 or not first.startswith("pdftotext version "):
        raise VerificationError(
            f"Unexpected pdftotext -v result ({completed.returncode}): {first!r}"
        )
    return first


def extract_pdf_projection(source_pdf: Path) -> bytes:
    try:
        completed = subprocess.run(
            ["pdftotext", "-layout", str(source_pdf), "-"],
            check=False,
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
            timeout=180,
        )
    except (OSError, subprocess.TimeoutExpired) as error:
        raise VerificationError(f"Cannot extract {source_pdf}: {error}") from error
    if completed.returncode != 0:
        stderr = completed.stderr.decode("utf-8", errors="replace").strip()
        raise VerificationError(
            f"pdftotext failed for {source_pdf} ({completed.returncode}): {stderr}"
        )
    try:
        text = completed.stdout.decode("utf-8", errors="strict")
    except UnicodeDecodeError as error:
        raise VerificationError(f"pdftotext output is not UTF-8 for {source_pdf}") from error
    return normalized_projection_bytes(text)


def document_key_for_goal(
    goal: dict[str, Any],
    passage: dict[str, Any],
    documents: dict[str, dict[str, Any]],
    label: str,
) -> str:
    candidates: list[str] = []
    for value in (goal.get("sourceDocumentKey"), passage.get("sourceDocumentKey")):
        if isinstance(value, str) and value:
            candidates.append(value)
    tags = goal.get("tags", [])
    if tags is not None:
        for tag in require_list(tags, f"{label}.tags"):
            if isinstance(tag, str) and tag.startswith("sourceDocument:"):
                candidates.append(tag.split(":", 1)[1])
    for source_path in (goal.get("sourcePath"), passage.get("sourcePath")):
        if isinstance(source_path, str) and source_path:
            for key, document in documents.items():
                if source_path in {document.get("path"), document.get("textPath")}:
                    candidates.append(key)
    candidates = list(dict.fromkeys(candidates))
    if not candidates and len(documents) == 1:
        candidates = [next(iter(documents))]
    if len(candidates) != 1 or candidates[0] not in documents:
        raise VerificationError(
            f"{label} must resolve to exactly one declared source document; "
            f"got {candidates!r}"
        )
    return candidates[0]


def passage_carrier_projection(passage: dict[str, Any], label: str) -> dict[str, Any]:
    projection: dict[str, Any] = {"passageId": require_nonblank(passage.get("id"), label)}
    for field in PASSAGE_CARRIER_FIELDS:
        value = passage.get(field)
        if value is not None and not isinstance(value, str):
            raise VerificationError(f"{label}.{field} must be a string when present")
        projection[field] = value
    return projection


def candidate_schema(binding: VerificationBinding = V13_CANDIDATE) -> dict[str, Any]:
    schema = read_json(PUBLISHED.schema_path)
    schema["$id"] = binding.schema_id
    properties = schema["properties"]
    properties["$schema"]["const"] = binding.schema_id
    properties["reviewId"]["const"] = binding.review_id
    scope = properties["scope"]["properties"]
    scope["publicationEvidenceProfileId"]["const"] = binding.profile_id
    scope["publicationEvidenceProfilePath"]["const"] = binding.profile_path
    return schema


def schema_diagnostics(
    document: Any, binding: VerificationBinding = PUBLISHED
) -> list[str]:
    schema = read_json(binding.schema_path)
    validator = Draft202012Validator(schema, format_checker=FormatChecker())
    diagnostics: list[str] = []
    for error in sorted(validator.iter_errors(document), key=lambda item: list(item.path)):
        location = "/" + "/".join(str(part) for part in error.path)
        diagnostics.append(f"SCHEMA {location}: {error.message}")
    return diagnostics


def validate_unique_ledger_keys(document: dict[str, Any]) -> list[str]:
    diagnostics: list[str] = []
    collection_ids = [
        item.get("mappingCollectionId")
        for item in document.get("sourceCollections", [])
        if isinstance(item, dict)
    ]
    duplicate_collections = sorted(
        key for key, count in Counter(collection_ids).items() if count > 1
    )
    if duplicate_collections:
        diagnostics.append(f"DUPLICATE_COLLECTION_IDS {duplicate_collections!r}")

    review_keys = [
        (item.get("mappingCollectionId"), item.get("sourceGoalId"))
        for item in document.get("humanReviewRecords", [])
        if isinstance(item, dict)
    ]
    duplicate_reviews = sorted(key for key, count in Counter(review_keys).items() if count > 1)
    if duplicate_reviews:
        diagnostics.append(f"DUPLICATE_REVIEW_KEYS {duplicate_reviews[:5]!r}")

    pdf_match_keys = [
        (item.get("mappingCollectionId"), item.get("sourceGoalId"))
        for item in document.get("pdfProjectionMatchRecords", [])
        if isinstance(item, dict)
    ]
    duplicate_pdf_matches = sorted(
        key for key, count in Counter(pdf_match_keys).items() if count > 1
    )
    if duplicate_pdf_matches:
        diagnostics.append(f"DUPLICATE_PDF_MATCH_KEYS {duplicate_pdf_matches[:5]!r}")
    overlap = sorted(set(review_keys) & set(pdf_match_keys))
    if overlap:
        diagnostics.append(f"MACHINE_HUMAN_RECORD_OVERLAP {overlap[:5]!r}")

    for index, item in enumerate(document.get("humanReviewRecords", [])):
        if not isinstance(item, dict) or not isinstance(item.get("decision"), dict):
            continue
        fingerprint = item.get("reviewEvidenceSha256")
        evidence = {
            key: value
            for key, value in item.items()
            if key not in {"reviewEvidenceSha256", "decision"}
        }
        if isinstance(fingerprint, str) and semantic_digest(evidence) != fingerprint:
            diagnostics.append(
                f"REVIEW_EVIDENCE_FINGERPRINT_MISMATCH humanReviewRecords[{index}]"
            )
        decision = item["decision"]
        source_text = item.get("sourceText")
        verified_text = decision.get("verifiedSourceText")
        if decision.get("status") == "verified-verbatim" and verified_text != source_text:
            diagnostics.append(
                f"VERBATIM_TEXT_MISMATCH humanReviewRecords[{index}] must preserve sourceText exactly"
            )
        if decision.get("status") == "verified-normalized-transcription":
            if not isinstance(source_text, str) or not isinstance(verified_text, str):
                continue
            if normalize_text(source_text) != normalize_text(verified_text):
                diagnostics.append(
                    "NORMALIZED_TRANSCRIPTION_MISMATCH "
                    f"humanReviewRecords[{index}] differs beyond normalization"
                )

    projections = document.get("extractorEvidence", {}).get("projections", [])
    for field in ("sourcePdfSha256",):
        values = [item.get(field) for item in projections if isinstance(item, dict)]
        duplicates = sorted(key for key, count in Counter(values).items() if count > 1)
        if duplicates:
            diagnostics.append(f"DUPLICATE_PROJECTION_{field.upper()} {duplicates!r}")
    return diagnostics


def decision_map(existing: dict[str, Any] | None) -> dict[tuple[str, str], dict[str, Any]]:
    if existing is None:
        return {}
    result: dict[tuple[str, str], dict[str, Any]] = {}
    for index, value in enumerate(existing.get("humanReviewRecords", [])):
        record = require_object(value, f"humanReviewRecords[{index}]")
        key = (
            require_nonblank(record.get("mappingCollectionId"), "mappingCollectionId"),
            require_nonblank(record.get("sourceGoalId"), "sourceGoalId"),
        )
        if key in result:
            raise VerificationError(f"Duplicate human-review key {key!r}")
        decision = copy.deepcopy(require_object(record.get("decision"), "decision"))
        fingerprint = record.get("reviewEvidenceSha256")
        if fingerprint is not None and not isinstance(fingerprint, str):
            raise VerificationError(f"Invalid review-evidence fingerprint for {key!r}")
        result[key] = {
            "decision": decision,
            "reviewEvidenceSha256": fingerprint,
        }
    return result


def source_document_binding_map(
    existing: dict[str, Any] | None,
) -> dict[tuple[str, str, str], dict[str, Any]]:
    if existing is None:
        return {}
    result: dict[tuple[str, str, str], dict[str, Any]] = {}
    for collection_index, raw_collection in enumerate(existing.get("sourceCollections", [])):
        collection = require_object(
            raw_collection, f"sourceCollections[{collection_index}]"
        )
        collection_id = require_nonblank(
            collection.get("mappingCollectionId"), "mappingCollectionId"
        )
        for document_index, raw_document in enumerate(collection.get("sourceDocuments", [])):
            document = require_object(
                raw_document,
                f"sourceCollections[{collection_index}].sourceDocuments[{document_index}]",
            )
            document_key = require_nonblank(
                document.get("sourceDocumentKey"), "sourceDocumentKey"
            )
            pdf_path = require_nonblank(document.get("sourcePdfPath"), "sourcePdfPath")
            key = (collection_id, document_key, pdf_path)
            if key in result:
                raise VerificationError(
                    f"Duplicate committed source-PDF binding {key!r}"
                )
            result[key] = validate_recorded_pdf_binding(
                document,
                pdf_path,
                f"committed source-PDF binding {key!r}",
            )
    return result


def initial_decision() -> dict[str, Any]:
    return {
        "status": PENDING_STATUS,
        "reviewer": None,
        "reviewedAt": None,
        "rationale": None,
        "verifiedSourceText": None,
    }


def decision_for_evidence(
    key: tuple[str, str],
    prior: dict[str, Any] | None,
    review_evidence_sha256: str,
) -> dict[str, Any]:
    if prior is None:
        return initial_decision()
    decision = require_object(prior.get("decision"), f"decision for {key!r}")
    previous_fingerprint = prior.get("reviewEvidenceSha256")
    if previous_fingerprint == review_evidence_sha256:
        return copy.deepcopy(decision)
    if decision.get("status") == PENDING_STATUS:
        return initial_decision()
    raise VerificationError(
        "Completed human review became stale after evidence drift: "
        f"{key!r} ({previous_fingerprint!r} -> {review_evidence_sha256!r})"
    )


def pdf_match_evidence(
    goal_evidence: dict[str, Any],
    projection: dict[str, Any],
    normalized_source_text: str,
    normalized_match_start: int,
) -> dict[str, Any]:
    normalized_match_end = normalized_match_start + len(normalized_source_text)
    if normalized_match_start < 0 or normalized_match_end > projection["normalizedCharacterCount"]:
        raise VerificationError(
            "PDF match position is outside the bound projection: "
            f"{goal_evidence['mappingCollectionId']} / {goal_evidence['sourceGoalId']}"
        )
    binding = {
        "sourcePdfSha256": goal_evidence["sourcePdfSha256"],
        "projectionSha256": projection["projectionSha256"],
        "sourceGoalId": goal_evidence["sourceGoalId"],
        "sourceTextSha256": goal_evidence["sourceTextSha256"],
        "normalizedMatchStart": normalized_match_start,
        "normalizedMatchEnd": normalized_match_end,
    }
    return {
        **goal_evidence,
        "verificationMethod": "pdf-projection-contiguous-normalized",
        "projectionSha256": projection["projectionSha256"],
        "normalizedMatchStart": normalized_match_start,
        "normalizedMatchEnd": normalized_match_end,
        "matchEvidenceSha256": semantic_digest(binding),
    }


def build_review(
    *,
    existing: dict[str, Any] | None,
    extract_projections: bool,
    recorded_version: str,
    allow_missing_source_pdfs: bool = False,
    binding: VerificationBinding = PUBLISHED,
) -> tuple[dict[str, Any], dict[str, Any]]:
    if extract_projections and allow_missing_source_pdfs:
        raise VerificationError(
            "PDF projection extraction cannot use committed bindings for missing PDFs"
        )
    profile_path = repo_file(binding.profile_path)
    profile = require_object(read_json(profile_path), "publication evidence profile")
    if profile.get("profileId") != binding.profile_id:
        raise VerificationError(f"Unexpected publication profile ID {profile.get('profileId')!r}")
    profile_version = require_nonblank(profile.get("version"), "profile.version")
    target_landscape_id = require_nonblank(
        profile.get("targetLandscapeId"), "profile.targetLandscapeId"
    )
    mapping_collections = require_list(
        profile.get("mappingCollections"), "profile.mappingCollections"
    )
    mapping_ids = [
        require_nonblank(item.get("mappingCollectionId"), "mappingCollectionId")
        for item in mapping_collections
        if isinstance(item, dict)
    ]
    if len(mapping_ids) != len(mapping_collections):
        raise VerificationError("Every mapping collection must be an object")
    duplicate_mapping_ids = sorted(
        key for key, count in Counter(mapping_ids).items() if count > 1
    )
    if duplicate_mapping_ids:
        raise VerificationError(f"Duplicate mapping collection IDs {duplicate_mapping_ids!r}")

    preserved_decisions = decision_map(existing)
    committed_pdf_bindings = (
        source_document_binding_map(existing) if allow_missing_source_pdfs else {}
    )
    existing_projections: dict[str, dict[str, Any]] = {}
    existing_pdf_matches: dict[tuple[str, str], dict[str, Any]] = {}
    if not extract_projections:
        if existing is None:
            raise VerificationError("A normal check requires a committed review ledger")
        for raw_projection in existing.get("extractorEvidence", {}).get("projections", []):
            projection = require_object(raw_projection, "extractorEvidence.projection")
            pdf_sha = require_nonblank(projection.get("sourcePdfSha256"), "sourcePdfSha256")
            if pdf_sha in existing_projections:
                raise VerificationError(f"Duplicate PDF projection binding {pdf_sha}")
            existing_projections[pdf_sha] = projection
        for raw_match in existing.get("pdfProjectionMatchRecords", []):
            match = require_object(raw_match, "pdfProjectionMatchRecords item")
            key = (
                require_nonblank(match.get("mappingCollectionId"), "mappingCollectionId"),
                require_nonblank(match.get("sourceGoalId"), "sourceGoalId"),
            )
            if key in existing_pdf_matches:
                raise VerificationError(f"Duplicate PDF match binding {key!r}")
            existing_pdf_matches[key] = match
    all_goal_evidence: list[dict[str, Any]] = []
    all_carrier_evidence: list[dict[str, Any]] = []
    all_pdf_evidence: list[dict[str, Any]] = []
    all_pending_evidence: list[dict[str, Any]] = []
    collection_work: list[dict[str, Any]] = []
    global_goal_keys: set[tuple[str, str]] = set()
    source_document_reference_count = 0
    all_pdf_paths: set[str] = set()

    for mapping_index, raw_mapping in enumerate(mapping_collections):
        mapping = require_object(raw_mapping, f"mappingCollections[{mapping_index}]")
        collection_id = require_nonblank(
            mapping.get("mappingCollectionId"), f"mappingCollections[{mapping_index}].id"
        )
        extraction_rel = require_nonblank(
            mapping.get("sourceExtractionPath"),
            f"mappingCollections[{mapping_index}].sourceExtractionPath",
        )
        extraction_path = repo_file(extraction_rel)
        extraction = require_object(read_json(extraction_path), extraction_rel)
        extraction_id = require_nonblank(extraction.get("extractionId"), f"{extraction_rel}.extractionId")

        raw_documents = require_list(extraction.get("sourceDocuments"), f"{extraction_rel}.sourceDocuments")
        documents: dict[str, dict[str, Any]] = {}
        document_evidence: list[dict[str, Any]] = []
        for document_index, raw_document in enumerate(raw_documents):
            document = require_object(
                raw_document, f"{extraction_rel}.sourceDocuments[{document_index}]"
            )
            key = require_nonblank(document.get("key"), "sourceDocument.key")
            if key in documents:
                raise VerificationError(f"Duplicate source document key {key!r} in {extraction_rel}")
            pdf_rel = require_nonblank(document.get("path"), f"sourceDocument[{key}].path")
            if Path(pdf_rel).suffix.lower() != ".pdf":
                raise VerificationError(f"Source document is not a PDF: {pdf_rel}")
            if document.get("official") is not True:
                raise VerificationError(f"Source document is not marked official: {pdf_rel}")
            binding_key = (collection_id, key, pdf_rel)
            pdf_binding = source_pdf_binding(
                pdf_rel,
                allow_missing=allow_missing_source_pdfs,
                recorded_binding=committed_pdf_bindings.get(binding_key),
            )
            documents[key] = document
            document_evidence.append(
                {
                    "sourceDocumentKey": key,
                    **pdf_binding,
                }
            )
            all_pdf_paths.add(pdf_rel)
        if not documents:
            raise VerificationError(f"No source documents in {extraction_rel}")
        source_document_reference_count += len(documents)

        raw_passages = require_list(extraction.get("passages"), f"{extraction_rel}.passages")
        passages: dict[str, dict[str, Any]] = {}
        for passage_index, raw_passage in enumerate(raw_passages):
            passage = require_object(raw_passage, f"{extraction_rel}.passages[{passage_index}]")
            passage_id = require_nonblank(passage.get("id"), "passage.id")
            if passage_id in passages:
                raise VerificationError(f"Duplicate passage ID {passage_id!r} in {extraction_rel}")
            passages[passage_id] = passage

        goals = require_list(extraction.get("sourceGoals"), f"{extraction_rel}.sourceGoals")
        collection_goal_evidence: list[dict[str, Any]] = []
        collection_carrier: list[dict[str, Any]] = []
        collection_misses: list[dict[str, Any]] = []
        seen_goal_ids: set[str] = set()
        document_evidence_by_key = {
            item["sourceDocumentKey"]: item for item in document_evidence
        }
        for goal_index, raw_goal in enumerate(goals):
            goal = require_object(raw_goal, f"{extraction_rel}.sourceGoals[{goal_index}]")
            goal_id = require_nonblank(goal.get("id"), "sourceGoal.id")
            if goal_id in seen_goal_ids:
                raise VerificationError(f"Duplicate source goal ID {goal_id!r} in {extraction_rel}")
            seen_goal_ids.add(goal_id)
            global_key = (collection_id, goal_id)
            if global_key in global_goal_keys:
                raise VerificationError(f"Duplicate source-goal identity {global_key!r}")
            global_goal_keys.add(global_key)

            passage_id = require_nonblank(goal.get("passageId"), f"sourceGoal[{goal_id}].passageId")
            if passage_id not in passages:
                raise VerificationError(
                    f"Source goal {global_key!r} references unknown passage {passage_id!r}"
                )
            passage = passages[passage_id]
            source_text = require_nonblank(goal.get("sourceText"), f"sourceGoal[{goal_id}].sourceText")
            normalized_source_text = normalize_text(source_text)
            if not normalized_source_text:
                raise VerificationError(f"Source goal {global_key!r} has empty normalized sourceText")
            document_key = document_key_for_goal(
                goal, passage, documents, f"sourceGoal {global_key!r}"
            )
            document = document_evidence_by_key[document_key]
            carrier_projection = passage_carrier_projection(
                passage, f"passage {passage_id!r}"
            )
            carrier_sha = semantic_digest(carrier_projection)
            goal_evidence = {
                "mappingCollectionId": collection_id,
                "sourceGoalId": goal_id,
                "sourceTextSha256": sha256_bytes(source_text.encode("utf-8")),
                "passageId": passage_id,
                "passageCarrierSha256": carrier_sha,
                "sourceDocumentKey": document_key,
                "sourcePdfPath": document["sourcePdfPath"],
                "sourcePdfSha256": document["sourcePdfSha256"],
            }
            collection_goal_evidence.append(goal_evidence)
            all_goal_evidence.append(goal_evidence)

            matched_field: str | None = None
            match_start: int | None = None
            for field in PASSAGE_CARRIER_FIELDS:
                carrier_value = passage.get(field)
                if isinstance(carrier_value, str):
                    position = normalize_text(carrier_value).find(normalized_source_text)
                    if position >= 0:
                        matched_field = field
                        match_start = position
                        break
            if matched_field is not None:
                evidence = {
                    **goal_evidence,
                    "verificationMethod": "carrier-contiguous-normalized",
                    "carrierField": matched_field,
                    "normalizedMatchStart": match_start,
                }
                collection_carrier.append(evidence)
                all_carrier_evidence.append(evidence)
            else:
                collection_misses.append(
                    {
                        "goal": goal,
                        "sourceText": source_text,
                        "normalizedSourceText": normalized_source_text,
                        "goalEvidence": goal_evidence,
                    }
                )

        collection_work.append(
            {
                "mappingCollectionId": collection_id,
                "sourceExtractionPath": extraction_rel,
                "sourceExtractionSha256": sha256_file(extraction_path),
                "extractionId": extraction_id,
                "passageCount": len(passages),
                "sourceGoalCount": len(goals),
                "sourceGoalSetSha256": semantic_digest(
                    sorted(
                        collection_goal_evidence,
                        key=lambda item: item["sourceGoalId"],
                    )
                ),
                "sourceDocuments": sorted(
                    document_evidence,
                    key=lambda item: (item["sourceDocumentKey"], item["sourcePdfPath"]),
                ),
                "carrierEvidence": collection_carrier,
                "misses": collection_misses,
            }
        )

    candidate_pdf_paths: dict[str, set[str]] = defaultdict(set)
    representative_pdf_paths: dict[str, str] = {}
    source_pdf_bytes_by_sha: dict[str, int] = {}
    for collection in collection_work:
        for document in collection["sourceDocuments"]:
            pdf_sha = document["sourcePdfSha256"]
            pdf_bytes = document["sourcePdfBytes"]
            previous_bytes = source_pdf_bytes_by_sha.setdefault(pdf_sha, pdf_bytes)
            if previous_bytes != pdf_bytes:
                raise VerificationError(
                    "Conflicting byte counts for identical source-PDF hash "
                    f"{pdf_sha}: {previous_bytes} != {pdf_bytes}"
                )
        for miss in collection["misses"]:
            goal_evidence = miss["goalEvidence"]
            sha = goal_evidence["sourcePdfSha256"]
            relative_path = goal_evidence["sourcePdfPath"]
            candidate_pdf_paths[sha].add(relative_path)
            representative_pdf_paths.setdefault(sha, relative_path)

    projections_by_pdf_sha: dict[str, dict[str, Any]] = {}
    projection_text_by_pdf_sha: dict[str, str] = {}
    for pdf_sha in sorted(candidate_pdf_paths):
        representative_rel = representative_pdf_paths[pdf_sha]
        structural_binding = {
            "sourcePdfSha256": pdf_sha,
            "sourcePdfBytes": source_pdf_bytes_by_sha[pdf_sha],
            "sourcePdfPaths": sorted(candidate_pdf_paths[pdf_sha]),
        }
        if extract_projections:
            representative_path = repo_file(representative_rel)
            actual_sha = sha256_file(representative_path)
            if actual_sha != pdf_sha:
                raise VerificationError(
                    f"Source PDF hash drift for {representative_rel}: {actual_sha} != {pdf_sha}"
                )
            payload = extract_pdf_projection(representative_path)
            decoded = payload.decode("utf-8")
            projection_text_by_pdf_sha[pdf_sha] = decoded[:-1]
            projections_by_pdf_sha[pdf_sha] = {
                **structural_binding,
                "projectionBytes": len(payload),
                "projectionSha256": sha256_bytes(payload),
                "normalizedCharacterCount": len(decoded) - 1,
            }
        else:
            bound = existing_projections.get(pdf_sha)
            if bound is None:
                raise VerificationError(
                    f"Missing PDF projection metadata for source PDF {pdf_sha}"
                )
            expected_binding = {
                **structural_binding,
                "projectionBytes": bound.get("projectionBytes"),
                "projectionSha256": bound.get("projectionSha256"),
                "normalizedCharacterCount": bound.get("normalizedCharacterCount"),
            }
            if bound != expected_binding:
                raise VerificationError(
                    f"PDF projection metadata drift for source PDF {pdf_sha}"
                )
            projections_by_pdf_sha[pdf_sha] = expected_binding

    obsolete_projection_bindings = sorted(
        set(existing_projections) - set(candidate_pdf_paths)
    )
    if not extract_projections and obsolete_projection_bindings:
        raise VerificationError(
            f"Obsolete PDF projection metadata {obsolete_projection_bindings!r}"
        )

    human_records: list[dict[str, Any]] = []
    report_pdf_matches: list[dict[str, Any]] = []
    expected_review_keys: set[tuple[str, str]] = set()
    source_collections: list[dict[str, Any]] = []
    for collection in collection_work:
        collection_pdf: list[dict[str, Any]] = []
        collection_pending: list[dict[str, Any]] = []
        for miss in collection["misses"]:
            goal = miss["goal"]
            goal_evidence = miss["goalEvidence"]
            pdf_sha = goal_evidence["sourcePdfSha256"]
            projection = projections_by_pdf_sha[pdf_sha]
            key = (
                collection["mappingCollectionId"],
                goal_evidence["sourceGoalId"],
            )
            existing_match = existing_pdf_matches.get(key)
            if extract_projections:
                projection_text = projection_text_by_pdf_sha[pdf_sha]
                position = pdf_projection_match_start(
                    miss["normalizedSourceText"], projection_text
                )
                evidence = (
                    pdf_match_evidence(
                        goal_evidence,
                        projection,
                        miss["normalizedSourceText"],
                        position,
                    )
                    if position is not None
                    else None
                )
            elif existing_match is not None:
                if not informative_pdf_match_text(miss["normalizedSourceText"]):
                    raise VerificationError(
                        f"Non-informative PDF match evidence for {key!r}"
                    )
                position = existing_match.get("normalizedMatchStart")
                if not isinstance(position, int):
                    raise VerificationError(f"Invalid PDF match position for {key!r}")
                evidence = pdf_match_evidence(
                    goal_evidence,
                    projection,
                    miss["normalizedSourceText"],
                    position,
                )
                if evidence != existing_match:
                    raise VerificationError(f"PDF match evidence drift for {key!r}")
            else:
                evidence = None

            if evidence is not None:
                collection_pdf.append(evidence)
                all_pdf_evidence.append(evidence)
                report_pdf_matches.append(
                    {
                        **evidence,
                        "sourceText": miss["sourceText"],
                        "sourceRef": goal.get("sourceRef"),
                    }
                )
                continue

            pending_evidence = {
                **goal_evidence,
                "verificationMethod": "pending-human-review",
                "projectionSha256": projection["projectionSha256"],
            }
            collection_pending.append(pending_evidence)
            all_pending_evidence.append(pending_evidence)
            expected_review_keys.add(key)
            record_evidence = {
                "mappingCollectionId": collection["mappingCollectionId"],
                "sourceGoalId": goal_evidence["sourceGoalId"],
                "sourceText": miss["sourceText"],
                "sourceTextSha256": goal_evidence["sourceTextSha256"],
                "passageId": goal_evidence["passageId"],
                "passageCarrierSha256": goal_evidence["passageCarrierSha256"],
                "sourceDocumentKey": goal_evidence["sourceDocumentKey"],
                "sourcePdfPath": goal_evidence["sourcePdfPath"],
                "sourcePdfSha256": goal_evidence["sourcePdfSha256"],
                "sourceRef": goal.get("sourceRef")
                if isinstance(goal.get("sourceRef"), str) and goal.get("sourceRef").strip()
                else None,
                "locator": {
                    "sourcePage": goal.get("sourcePage")
                    if isinstance(goal.get("sourcePage"), int)
                    else None,
                    "sourceLine": goal.get("sourceLine")
                    if isinstance(goal.get("sourceLine"), int)
                    else None,
                },
                "machineDisposition": (
                    "no-contiguous-match-in-authored-carriers-or-bound-pdf-projection"
                ),
            }
            review_evidence_sha256 = semantic_digest(record_evidence)
            human_records.append(
                {
                    **record_evidence,
                    "reviewEvidenceSha256": review_evidence_sha256,
                    "decision": decision_for_evidence(
                        key,
                        preserved_decisions.get(key),
                        review_evidence_sha256,
                    ),
                }
            )

        source_collections.append(
            {
                "mappingCollectionId": collection["mappingCollectionId"],
                "sourceExtractionPath": collection["sourceExtractionPath"],
                "sourceExtractionSha256": collection["sourceExtractionSha256"],
                "extractionId": collection["extractionId"],
                "passageCount": collection["passageCount"],
                "sourceGoalCount": collection["sourceGoalCount"],
                "sourceGoalSetSha256": collection["sourceGoalSetSha256"],
                "sourceDocuments": collection["sourceDocuments"],
                "carrierVerifiedCount": len(collection["carrierEvidence"]),
                "pdfProjectionVerifiedCount": len(collection_pdf),
                "pendingHumanReviewCount": len(collection_pending),
                "carrierEvidenceSetSha256": semantic_digest(
                    sorted(
                        collection["carrierEvidence"],
                        key=lambda item: item["sourceGoalId"],
                    )
                ),
                "pdfMatchEvidenceSetSha256": semantic_digest(
                    sorted(collection_pdf, key=lambda item: item["sourceGoalId"])
                ),
                "pendingEvidenceSetSha256": semantic_digest(
                    sorted(collection_pending, key=lambda item: item["sourceGoalId"])
                ),
            }
        )

    unconsumed_pdf_matches = sorted(
        set(existing_pdf_matches)
        - {(item["mappingCollectionId"], item["sourceGoalId"]) for item in all_pdf_evidence}
    )
    if not extract_projections and unconsumed_pdf_matches:
        raise VerificationError(
            f"Obsolete or invalid PDF match records {unconsumed_pdf_matches[:5]!r}"
        )

    obsolete_completed_decisions = sorted(
        key
        for key in set(preserved_decisions) - expected_review_keys
        if preserved_decisions[key]["decision"].get("status") != PENDING_STATUS
    )
    if obsolete_completed_decisions:
        raise VerificationError(
            "Completed human-review rows became obsolete; inspect source drift before "
            f"regeneration: {obsolete_completed_decisions[:5]!r}"
        )

    human_records.sort(key=lambda item: (item["mappingCollectionId"], item["sourceGoalId"]))
    source_collections.sort(key=lambda item: item["mappingCollectionId"])
    all_goal_evidence.sort(key=lambda item: (item["mappingCollectionId"], item["sourceGoalId"]))
    all_carrier_evidence.sort(key=lambda item: (item["mappingCollectionId"], item["sourceGoalId"]))
    all_pdf_evidence.sort(key=lambda item: (item["mappingCollectionId"], item["sourceGoalId"]))
    all_pending_evidence.sort(key=lambda item: (item["mappingCollectionId"], item["sourceGoalId"]))

    statuses = Counter(record["decision"]["status"] for record in human_records)
    completed_count = sum(statuses[status] for status in COMPLETED_STATUSES)
    accepted_count = sum(statuses[status] for status in ACCEPTED_STATUSES)
    rejected_count = statuses["rejected"]
    pending_count = statuses[PENDING_STATUS]
    machine_count = len(all_carrier_evidence) + len(all_pdf_evidence)
    fully_verified = pending_count == 0 and rejected_count == 0

    review = {
        "$schema": binding.schema_id,
        "reviewFormatVersion": "1.0",
        "reviewId": binding.review_id,
        "scope": {
            "packageId": PACKAGE_ID,
            "targetLandscapeId": target_landscape_id,
            "publicationEvidenceProfileId": binding.profile_id,
            "publicationEvidenceProfileVersion": profile_version,
            "publicationEvidenceProfilePath": binding.profile_path,
            "publicationEvidenceProfileSha256": sha256_file(profile_path),
            "sourceGoalIdentity": SOURCE_GOAL_IDENTITY,
        },
        "verificationPolicy": {
            "unicodeNormalization": "NFC",
            "whitespaceNormalization": (
                "collapse-each-unicode-whitespace-run-to-U+0020-and-trim"
            ),
            "sourceTextField": "sourceText",
            "passageCarrierFields": list(PASSAGE_CARRIER_FIELDS),
            "matchMode": "case-sensitive-contiguous-substring-after-normalization",
            "carrierPrecedence": "first-matching-field-in-policy-order",
            "pdfFallback": "only-after-no-authored-passage-carrier-match",
            "machineMatchesAreHumanApprovals": False,
            "evidenceBoundary": (
                "PDF matches are recorded only as hashes, sizes and match positions from an "
                "ephemeral deterministic pdftotext projection; extracted PDF text is never "
                "committed. Source-PDF bytes and projection metadata are hash-bound. A normal "
                "check proves ledger consistency, while replaying extraction is required to "
                "independently prove the PDF match. A matching projection is machine "
                "provenance evidence, not a human assertion that sourceText is an exact legal "
                "quotation."
            ),
        },
        "extractorEvidence": {
            "extractor": "pdftotext",
            "recordedVersion": recorded_version,
            "invocation": list(PDF_INVOCATION),
            "projectionFormat": (
                "Ephemeral UTF-8 bytes; NFC; each Unicode whitespace run collapsed to U+0020; "
                "trimmed; one trailing LF; only byte count, character count and SHA-256 are "
                "committed"
            ),
            "replayPolicy": (
                "No extracted PDF text is committed. A normal check validates source-PDF "
                "bytes, projection metadata and ledger consistency but cannot independently "
                "prove PDF matches. --replay-pdf-evidence reruns the recorded invocation in "
                "memory and requires identical projection hashes, sizes and match records; "
                "the replay version is reported but need not equal the recorded version."
            ),
            "projections": [projections_by_pdf_sha[key] for key in sorted(projections_by_pdf_sha)],
        },
        "sourceCollections": source_collections,
        "machineVerification": {
            "sourceCollectionCount": len(source_collections),
            "sourceExtractionCount": len(source_collections),
            "sourceDocumentReferenceCount": source_document_reference_count,
            "uniqueSourcePdfPathCount": len(all_pdf_paths),
            "sourceGoalCount": len(all_goal_evidence),
            "carrierVerifiedCount": len(all_carrier_evidence),
            "pdfProjectionVerifiedCount": len(all_pdf_evidence),
            "pendingHumanReviewCount": len(all_pending_evidence),
            "automaticHumanApprovalCount": 0,
            "sourceGoalSetSha256": semantic_digest(all_goal_evidence),
            "carrierEvidenceSetSha256": semantic_digest(all_carrier_evidence),
            "pdfMatchEvidenceSetSha256": semantic_digest(all_pdf_evidence),
            "pendingEvidenceSetSha256": semantic_digest(all_pending_evidence),
        },
        "pdfProjectionMatchRecords": all_pdf_evidence,
        "humanReviewRecords": human_records,
        "summary": {
            "machineVerifiedCount": machine_count,
            "humanReviewRecordCount": len(human_records),
            "pendingHumanReviewCount": pending_count,
            "completedHumanReviewCount": completed_count,
            "acceptedHumanReviewCount": accepted_count,
            "rejectedHumanReviewCount": rejected_count,
            "fullyVerified": fully_verified,
            "humanReviewRequired": pending_count > 0,
        },
    }

    context = {
        "pdfMatches": sorted(
            report_pdf_matches,
            key=lambda item: (item["mappingCollectionId"], item["sourceGoalId"]),
        ),
    }
    return review, context


def render_report(
    review: dict[str, Any], context: dict[str, Any], binding: VerificationBinding = PUBLISHED
) -> str:
    machine = review["machineVerification"]
    summary = review["summary"]
    scope = review["scope"]
    status = "Menschliche Reviews offen" if summary["humanReviewRequired"] else "Vollständig geprüft"
    candidate_flag = f" {V13_FLAG}" if binding in (V13_CANDIDATE, V13_CANDIDATE_PREDECESSOR, V13_CANDIDATE_20261202, V13_CANDIDATE_20261203, V13_CANDIDATE_20261204, V13_CANDIDATE_20261204_H3, V13_CANDIDATE_20261204_H5, V13_CANDIDATE_20261204_H6, V13_CANDIDATE_20261208_CASE9, V13_CANDIDATE_20261209_EXTREMUM, V13_CANDIDATE_20261211_DERIVATIVE, V13_CANDIDATE_20261212_TANGENT, V13_CANDIDATE_20261212_COMPLEX, V13_CANDIDATE_20261213_CISTERN, V13_CANDIDATE_20261214_MATRIX, V13_CANDIDATE_20261216_PATH_A, V13_CANDIDATE_20261217_COURSE_MAP, V13_CANDIDATE_20261218_PATH_B) else ""
    lines = [
        "# Source-Verification Mathematik-Pilot",
        "",
        "> Generated artifact. Do not edit manually.",
        ">",
        "> Generated by: `scripts/generate_curriculum_source_verification_review.py`",
        f"> Regenerate with: `python3 -B scripts/generate_curriculum_source_verification_review.py --update{candidate_flag}`",
        f"> Source of truth: `{binding.ledger_path}`",
        f"> Source of truth: `{binding.profile_path}`",
        "> Source of truth: `curricula/DE/Gymnasium/input/`",
        "",
        f"**Status:** {status}",
        "",
        "Die maschinelle Prüfung weist nur zusammenhängende Texttreffer nach. Sie ist "
        "keine menschliche Freigabe und keine Aussage darüber, ob ein Text rechtlich als "
        "wörtliches Zitat behandelt werden darf.",
        "",
        "## Ergebnis",
        "",
        "| Prüfschritt | Anzahl | Einordnung |",
        "| --- | ---: | --- |",
        f"| Source-Ziele gesamt | {machine['sourceGoalCount']} | 31 gebundene Source-Extraction-Dateien |",
        f"| Treffer in authored Passage-Carriern | {machine['carrierVerifiedCount']} | automatisch, keine Human-Freigabe |",
        f"| zusätzliche Treffer in gebundener PDF-Projektion | {machine['pdfProjectionVerifiedCount']} | automatisch, keine Human-Freigabe |",
        f"| offene Human-Reviews | {summary['pendingHumanReviewCount']} | fachlich am Original prüfen |",
        f"| abgeschlossene Human-Reviews | {summary['completedHumanReviewCount']} | davon akzeptiert: {summary['acceptedHumanReviewCount']}, abgelehnt: {summary['rejectedHumanReviewCount']} |",
        "",
        "## Offene Reviews nach Collection",
        "",
        "| Mapping-Collection | Source-Ziele | Carrier | PDF-Projektion | Offen |",
        "| --- | ---: | ---: | ---: | ---: |",
    ]
    open_collections = [
        item for item in review["sourceCollections"] if item["pendingHumanReviewCount"] > 0
    ]
    for item in open_collections:
        lines.append(
            f"| `{item['mappingCollectionId']}` | {item['sourceGoalCount']} | "
            f"{item['carrierVerifiedCount']} | {item['pdfProjectionVerifiedCount']} | "
            f"{item['pendingHumanReviewCount']} |"
        )
    zero_collection_count = len(review["sourceCollections"]) - len(open_collections)
    lines.extend(
        [
            "",
            f"Weitere {zero_collection_count} Collections haben keine offenen Source-Text-Reviews.",
            "",
            "## Offene Reviews nach Quelldokument",
            "",
            "| PDF | Offen |",
            "| --- | ---: |",
        ]
    )
    pending_by_pdf = Counter(
        item["sourcePdfPath"]
        for item in review["humanReviewRecords"]
        if item["decision"]["status"] == PENDING_STATUS
    )
    for path, count in sorted(pending_by_pdf.items()):
        lines.append(f"| `{path}` | {count} |")

    lines.extend(
        [
            "",
            "## Fünf zusätzliche PDF-Projektions-Treffer",
            "",
            "Diese Treffer lagen nicht zusammenhängend in den authored Passage-Carriern, "
            "wohl aber in der bei `--update` nur im Speicher erzeugten "
            "`pdftotext -layout`-Projektion. Committed werden ausschließlich Hash, Größe, "
            "Trefferposition und SourceGoal-/SourceText-Bindung – kein extrahierter PDF-Text.",
            "",
            "| Collection | SourceGoal | SourceText | PDF |",
            "| --- | --- | --- | --- |",
        ]
    )
    for item in context["pdfMatches"]:
        escaped_text = item["sourceText"].replace("|", "\\|").replace("\n", " ")
        lines.append(
            f"| `{item['mappingCollectionId']}` | `{item['sourceGoalId']}` | "
            f"{escaped_text} | `{item['sourcePdfPath']}` |"
        )

    lines.extend(
        [
            "",
            "## Was Menschen prüfen müssen",
            "",
            "Jeder Datensatz in `humanReviewRecords` des Ledgers benötigt eine bewusste "
            "Entscheidung am gebundenen Originaldokument:",
            "",
            "- `verified-verbatim`: Der Text ist am Original als wörtlicher Wortlaut bestätigt.",
            "- `verified-normalized-transcription`: Nur dokumentierte typografische oder "
            "Extraktionsnormalisierung war nötig.",
            "- `reviewed-paraphrase`: Der Eintrag ist fachlich eine Paraphrase und darf nicht "
            "als wörtlicher Originaltext ausgegeben werden.",
            "- `rejected`: Der Eintrag ist falsch oder nicht ausreichend belegbar.",
            "",
            "Reviewer, Zeitstempel und Begründung sind für jede abgeschlossene Entscheidung "
            "Pflicht. Automatische Treffer werden dabei nicht in Human-Freigaben umgedeutet.",
            "",
            "## Evidenzbindung und technische Grenze",
            "",
            f"- Profil: `{scope['publicationEvidenceProfilePath']}` "
            f"(`{scope['publicationEvidenceProfileSha256']}`)",
            f"- Source-Extraction-Dateien: {machine['sourceExtractionCount']}",
            f"- Source-Dokument-Referenzen: {machine['sourceDocumentReferenceCount']} "
            f"auf {machine['uniqueSourcePdfPathCount']} unterschiedliche PDF-Pfade",
            f"- PDF-Projektions-Metadatensätze: {len(review['extractorEvidence']['projections'])}",
            f"- aufgezeichnetes Werkzeug: `{review['extractorEvidence']['recordedVersion']}`",
            "- normaler Check: prüft Profil-, Extraction-, SourceGoal-, Passage-Carrier-, "
            "PDF-, Projektionsmetadaten- und Ledgerkonsistenz; er behauptet ausdrücklich "
            "keinen unabhängigen Nachweis der PDF-Treffer",
            "- Replay-Check: `python scripts/generate_curriculum_source_verification_review.py "
            f"--check --replay-pdf-evidence{candidate_flag}` erzeugt alle Projektionen nur im Speicher erneut "
            "und verlangt gleiche Hashes, Größen, Treffer und Reviewqueue",
            "",
            "Es werden keine vollständigen `pdftotext`-Ausgaben amtlicher PDFs versioniert. "
            "Die kryptografische Metadatenbindung allein beweist weder den PDF-Treffer noch, "
            "dass ein PDF-Extractor semantisch korrekt gelesen hat. Der Replay-Check beweist "
            "die technische Reproduzierbarkeit; unklare Fälle bleiben trotzdem in der "
            "menschlichen Reviewqueue.",
            "",
        ]
    )
    return "\n".join(lines)


def compare_review(
    actual: dict[str, Any], expected: dict[str, Any], binding: VerificationBinding = PUBLISHED
) -> list[str]:
    diagnostics = schema_diagnostics(actual, binding)
    diagnostics.extend(validate_unique_ledger_keys(actual))
    actual_keys = Counter(
        (item.get("mappingCollectionId"), item.get("sourceGoalId"))
        for item in actual.get("humanReviewRecords", [])
        if isinstance(item, dict)
    )
    expected_keys = Counter(
        (item["mappingCollectionId"], item["sourceGoalId"])
        for item in expected["humanReviewRecords"]
    )
    missing = sorted((expected_keys - actual_keys).elements())
    obsolete = sorted((actual_keys - expected_keys).elements())
    if missing:
        diagnostics.append(f"MISSING_REVIEW_ROWS {missing[:5]!r} (total {len(missing)})")
    if obsolete:
        diagnostics.append(f"OBSOLETE_REVIEW_ROWS {obsolete[:5]!r} (total {len(obsolete)})")
    if canonical_json_bytes(actual) != canonical_json_bytes(expected):
        diagnostics.append("LEDGER_DRIFT generated review differs from trusted inputs")
    return diagnostics


def replay_pdf_evidence(review: dict[str, Any], binding: VerificationBinding = PUBLISHED) -> str:
    current_version = pdftotext_version()
    replayed, _ = build_review(
        existing=review,
        extract_projections=True,
        recorded_version=review["extractorEvidence"]["recordedVersion"],
        binding=binding,
    )
    if canonical_json_bytes(replayed) != canonical_json_bytes(review):
        raise VerificationError(
            "PDF evidence replay changed projection hashes, sizes, match records or queue"
        )
    return current_version


def self_test(expected: dict[str, Any], binding: VerificationBinding = PUBLISHED) -> None:
    if pdf_projection_match_start("A", "Ein beliebiges A im PDF") is not None:
        raise VerificationError("Self-test accepted a one-letter PDF substring as source evidence")
    if pdf_projection_match_start("A + B", "Die Formel A + B steht hier") is not None:
        raise VerificationError("Self-test accepted a short PDF formula fragment as source evidence")
    source_phrase = "Volumen einer Kugel"
    pdf_line = "Der Lehrplan nennt das Volumen einer Kugel ausdrücklich."
    if pdf_projection_match_start(source_phrase, pdf_line) != pdf_line.index(source_phrase):
        raise VerificationError("Self-test rejected an informative PDF source line")

    try:
        json.loads(
            '{"sourcePdfBytes":{"type":"integer","type":"number"}}',
            object_pairs_hook=duplicate_safe_object,
        )
    except VerificationError:
        pass
    else:
        raise VerificationError("Self-test failed to reject a duplicate raw JSON key")

    stale_completed = {
        "decision": {
            "status": "verified-verbatim",
            "reviewer": "self-test",
            "reviewedAt": "2026-01-01T00:00:00Z",
            "rationale": "self-test",
            "verifiedSourceText": "self-test",
        },
        "reviewEvidenceSha256": "sha256:" + "1" * 64,
    }
    try:
        decision_for_evidence(
            ("self-test-collection", "self-test-goal"),
            stale_completed,
            "sha256:" + "2" * 64,
        )
    except VerificationError:
        pass
    else:
        raise VerificationError("Self-test failed to reject a stale completed review")

    def assert_detected(name: str, mutated: dict[str, Any]) -> None:
        if not compare_review(mutated, expected, binding):
            raise VerificationError(f"Self-test failed to detect {name}")

    duplicate = copy.deepcopy(expected)
    duplicate["humanReviewRecords"].append(copy.deepcopy(duplicate["humanReviewRecords"][0]))
    assert_detected("duplicate human-review row", duplicate)

    missing = copy.deepcopy(expected)
    missing["humanReviewRecords"].pop()
    assert_detected("missing human-review row", missing)

    obsolete = copy.deepcopy(expected)
    fabricated = copy.deepcopy(obsolete["humanReviewRecords"][0])
    fabricated["sourceGoalId"] += "-obsolete"
    obsolete["humanReviewRecords"].append(fabricated)
    assert_detected("obsolete human-review row", obsolete)

    false_claim = copy.deepcopy(expected)
    false_claim["machineVerification"]["carrierVerifiedCount"] += 1
    assert_detected("false automatic claim", false_claim)

    text_drift = copy.deepcopy(expected)
    text_drift["humanReviewRecords"][0]["sourceTextSha256"] = "sha256:" + "0" * 64
    assert_detected("source-text hash drift", text_drift)

    pdf_drift = copy.deepcopy(expected)
    pdf_drift["sourceCollections"][0]["sourceDocuments"][0]["sourcePdfSha256"] = (
        "sha256:" + "0" * 64
    )
    assert_detected("PDF hash drift", pdf_drift)

    carrier_drift = copy.deepcopy(expected)
    carrier_drift["sourceCollections"][0]["carrierEvidenceSetSha256"] = (
        "sha256:" + "0" * 64
    )
    assert_detected("passage-carrier evidence drift", carrier_drift)

    projection_drift = copy.deepcopy(expected)
    projection_drift["extractorEvidence"]["projections"][0]["projectionSha256"] = (
        "sha256:" + "0" * 64
    )
    assert_detected("projection hash drift", projection_drift)

    self_test_root = REPO_ROOT / "tmp"
    self_test_root.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(
        prefix="source-verification-pdf-mode.", dir=self_test_root
    ) as raw_temp_root:
        temp_root = Path(raw_temp_root)
        pdf_rel = "source.pdf"
        recorded_binding = {
            "sourcePdfPath": pdf_rel,
            "sourcePdfBytes": 123,
            "sourcePdfSha256": "sha256:" + "1" * 64,
            "official": True,
        }

        try:
            source_pdf_binding(
                pdf_rel,
                allow_missing=False,
                recorded_binding=recorded_binding,
                root=temp_root,
            )
        except VerificationError:
            pass
        else:
            raise VerificationError(
                "Self-test failed: strict mode accepted a missing source PDF"
            )

        try:
            source_pdf_binding(
                pdf_rel,
                allow_missing=True,
                recorded_binding=None,
                root=temp_root,
            )
        except VerificationError:
            pass
        else:
            raise VerificationError(
                "Self-test failed: clean-CI mode accepted a missing source PDF "
                "without a committed binding"
            )

        fallback_binding = source_pdf_binding(
            pdf_rel,
            allow_missing=True,
            recorded_binding=recorded_binding,
            root=temp_root,
        )
        if fallback_binding != recorded_binding:
            raise VerificationError(
                "Self-test failed: clean-CI mode changed the committed PDF binding"
            )

        manipulated_payload = b"manipulated present source PDF"
        (temp_root / pdf_rel).write_bytes(manipulated_payload)
        present_binding = source_pdf_binding(
            pdf_rel,
            allow_missing=True,
            recorded_binding=recorded_binding,
            root=temp_root,
        )
        if present_binding["sourcePdfSha256"] != sha256_bytes(manipulated_payload):
            raise VerificationError(
                "Self-test failed: clean-CI mode did not hash a present source PDF"
            )
        if present_binding["sourcePdfSha256"] == recorded_binding["sourcePdfSha256"]:
            raise VerificationError(
                "Self-test failed: committed binding masked a manipulated present PDF"
            )

        (temp_root / pdf_rel).unlink()
        (temp_root / pdf_rel).mkdir()
        try:
            source_pdf_binding(
                pdf_rel,
                allow_missing=True,
                recorded_binding=recorded_binding,
                root=temp_root,
            )
        except VerificationError:
            pass
        else:
            raise VerificationError(
                "Self-test failed: clean-CI mode accepted a non-regular source PDF"
            )

        symlink_rel = "source-link.pdf"
        (temp_root / "source-target.pdf").write_bytes(b"synthetic")
        (temp_root / symlink_rel).symlink_to("source-target.pdf")
        symlink_binding = {**recorded_binding, "sourcePdfPath": symlink_rel}
        try:
            source_pdf_binding(
                symlink_rel,
                allow_missing=True,
                recorded_binding=symlink_binding,
                root=temp_root,
            )
        except VerificationError:
            pass
        else:
            raise VerificationError(
                "Self-test failed: clean-CI mode accepted a source-PDF symlink"
            )


def parse_args() -> argparse.Namespace:
    parser = argparse.ArgumentParser(description=__doc__)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument("--update", action="store_true", help="regenerate evidence, ledger, report")
    mode.add_argument("--check", action="store_true", help="verify committed evidence and outputs")
    mode.add_argument("--self-test", action="store_true", help="run fail-closed mutation tests")
    candidate = parser.add_mutually_exclusive_group()
    candidate.add_argument(V13_FLAG, action="store_true", help="select the current dated unpublished 1.3 publication profile")
    candidate.add_argument(V13_PREDECESSOR_FLAG, action="store_true", help="verify the historical unpublished 1.3 candidate without replacing it")
    candidate.add_argument(V13_20261202_FLAG, action="store_true", help="verify the immutable 2 December 1.3 candidate")
    candidate.add_argument(V13_20261203_FLAG, action="store_true", help="verify the immutable 3 December 1.3 candidate")
    candidate.add_argument(V13_20261204_FLAG, action="store_true", help="verify the immutable 4 December H2 1.3 candidate")
    candidate.add_argument(V13_20261204_H3_FLAG, action="store_true", help="verify the immutable 4 December H3 1.3 candidate")
    candidate.add_argument(V13_20261204_H5_FLAG, action="store_true", help="verify the immutable 4 December H5 1.3 candidate")
    candidate.add_argument(V13_20261204_H6_FLAG, action="store_true", help="verify the immutable 4 December H6 1.3 candidate")
    candidate.add_argument(V13_20261208_CASE9_FLAG, action="store_true", help="verify the immutable 8 December case-9 1.3 candidate")
    candidate.add_argument(V13_20261209_EXTREMUM_FLAG, action="store_true", help="verify the immutable 9 December extremum 1.3 candidate")
    candidate.add_argument(V13_20261211_DERIVATIVE_FLAG, action="store_true", help="verify the immutable 11 December derivative 1.3 candidate")
    candidate.add_argument(V13_20261212_TANGENT_FLAG, action="store_true", help="verify the immutable 12 December tangent 1.3 candidate")
    candidate.add_argument(V13_20261212_COMPLEX_FLAG, action="store_true", help="verify the immutable 12 December complex 1.3 candidate")
    candidate.add_argument(V13_20261213_CISTERN_FLAG, action="store_true", help="verify the immutable 13 December cistern 1.3 candidate")
    candidate.add_argument(V13_20261214_MATRIX_FLAG, action="store_true", help="verify the immutable 14 December matrix 1.3 candidate")
    candidate.add_argument(V13_20261216_PATH_A_FLAG, action="store_true", help="verify the immutable 16 December path A 1.3 candidate")
    candidate.add_argument(V13_20261217_COURSE_MAP_FLAG, action="store_true", help="verify the immutable 17 December course map 1.3 candidate")
    candidate.add_argument(V13_20261218_PATH_B_FLAG, action="store_true", help="verify the immutable 18 December path B 1.3 candidate")
    parser.add_argument(
        "--replay-pdf-evidence",
        action="store_true",
        help="rerun pdftotext in memory and require identical hashes and match records",
    )
    parser.add_argument(
        "--allow-missing-source-pdfs",
        action="store_true",
        help=(
            "clean-CI mode: for PDFs that are absent, use the exact byte-count/SHA-256 "
            "binding in the committed ledger; present PDFs are still hashed"
        ),
    )
    parser.add_argument(
        "--ledger",
        help="repository-relative source-verification ledger path",
    )
    parser.add_argument(
        "--report",
        help="repository-relative generated Markdown report path",
    )
    return parser.parse_args()


def verify_immutable_predecessor(review: dict[str, Any], predecessor: dict[str, Any]) -> None:
    """Allow only the new publication profile binding to change, not source evidence."""
    publication_fields = {
        "publicationEvidenceProfileId", "publicationEvidenceProfileVersion",
        "publicationEvidenceProfilePath", "publicationEvidenceProfileSha256",
    }
    inherited = {
        **review,
        "$schema": predecessor["$schema"],
        "reviewId": predecessor["reviewId"],
        "scope": {
            **review["scope"],
            **{field: predecessor["scope"][field] for field in publication_fields},
        },
    }
    if inherited != predecessor:
        raise VerificationError("Dated candidate source evidence differs from its immutable predecessor")


def read_publication_predecessor() -> dict[str, Any]:
    predecessor = require_object(read_json(repo_file(V13_CANDIDATE_20261218_PATH_B.ledger_path)), "previous 1.3 source verification ledger")
    diagnostics = schema_diagnostics(predecessor, V13_CANDIDATE_20261218_PATH_B) + validate_unique_ledger_keys(predecessor)
    if diagnostics:
        raise VerificationError("Published predecessor is invalid:\n" + "\n".join(diagnostics))
    return predecessor


def main() -> int:
    args = parse_args()
    if args.allow_missing_source_pdfs and (args.update or args.replay_pdf_evidence):
        raise VerificationError(
            "--allow-missing-source-pdfs is forbidden with --update and "
            "--replay-pdf-evidence; both require the real PDFs"
        )
    binding = (V13_CANDIDATE if args.publication_candidate_v13 else
               V13_CANDIDATE_20261218_PATH_B if args.publication_candidate_v13_20261218_path_b else
               V13_CANDIDATE_20261217_COURSE_MAP if args.publication_candidate_v13_20261217_course_map else
               V13_CANDIDATE_20261216_PATH_A if args.publication_candidate_v13_20261216_path_a else
               V13_CANDIDATE_20261214_MATRIX if args.publication_candidate_v13_20261214_matrix else
               V13_CANDIDATE_20261213_CISTERN if args.publication_candidate_v13_20261213_cistern else
               V13_CANDIDATE_20261212_COMPLEX if args.publication_candidate_v13_20261212_complex else
               V13_CANDIDATE_20261212_TANGENT if args.publication_candidate_v13_20261212_tangent else
               V13_CANDIDATE_20261211_DERIVATIVE if args.publication_candidate_v13_20261211_derivative else
               V13_CANDIDATE_20261209_EXTREMUM if args.publication_candidate_v13_20261209_extremum else
               V13_CANDIDATE_20261208_CASE9 if args.publication_candidate_v13_20261208_case9 else
               V13_CANDIDATE_20261204_H6 if args.publication_candidate_v13_20261204_h6 else
               V13_CANDIDATE_20261204_H5 if args.publication_candidate_v13_20261204_h5 else
               V13_CANDIDATE_20261204_H3 if args.publication_candidate_v13_20261204_h3 else
               V13_CANDIDATE_20261204 if args.publication_candidate_v13_20261204 else
               V13_CANDIDATE_20261203 if args.publication_candidate_v13_20261203 else
               V13_CANDIDATE_20261202 if args.publication_candidate_v13_20261202 else
               V13_CANDIDATE_PREDECESSOR if args.publication_candidate_v13_predecessor else PUBLISHED)
    if binding in (V13_CANDIDATE_PREDECESSOR, V13_CANDIDATE_20261202, V13_CANDIDATE_20261203, V13_CANDIDATE_20261204, V13_CANDIDATE_20261204_H3, V13_CANDIDATE_20261204_H5, V13_CANDIDATE_20261204_H6, V13_CANDIDATE_20261208_CASE9, V13_CANDIDATE_20261209_EXTREMUM, V13_CANDIDATE_20261211_DERIVATIVE, V13_CANDIDATE_20261212_TANGENT, V13_CANDIDATE_20261212_COMPLEX, V13_CANDIDATE_20261213_CISTERN, V13_CANDIDATE_20261214_MATRIX, V13_CANDIDATE_20261216_PATH_A, V13_CANDIDATE_20261217_COURSE_MAP, V13_CANDIDATE_20261218_PATH_B) and args.update:
        raise VerificationError("The predecessor publication source-verification candidate is immutable")
    ledger_relative = binding.ledger_path if args.ledger is None else args.ledger
    report_relative = binding.report_path if args.report is None else args.report
    ledger_path = output_path(ledger_relative)
    report_path = output_path(report_relative)
    if binding == V13_CANDIDATE and args.update and (
        ledger_path != output_path(binding.ledger_path) or report_path != output_path(binding.report_path)
    ):
        raise VerificationError("Unpublished source-verification updates require the candidate output paths")
    existing: dict[str, Any] | None = None
    if ledger_path.exists():
        existing = require_object(read_json(ledger_path), "source verification ledger")
        diagnostics = validate_unique_ledger_keys(existing)
        if not args.update:
            diagnostics = schema_diagnostics(existing, binding) + diagnostics
        if diagnostics:
            raise VerificationError("Existing ledger is invalid:\n" + "\n".join(diagnostics))

    if args.update:
        version = pdftotext_version()
        predecessor = None
        if binding == V13_CANDIDATE:
            predecessor = read_publication_predecessor()
            version = predecessor["extractorEvidence"]["recordedVersion"]
        # The dated 1.3 successor changes only the publication profile binding.
        # Reuse the already recorded PDF projections, re-hash all actual source
        # files (missing PDFs forbidden in update mode), and recompute the
        # entire source association ledger. The comparison below refuses any
        # substantive change. No new extraction version or human claim.
        review, context = build_review(
            existing=existing if predecessor is None else predecessor,
            extract_projections=binding != V13_CANDIDATE,
            recorded_version=version,
            binding=binding,
        )
        diagnostics = schema_diagnostics(review, binding) + validate_unique_ledger_keys(review)
        if diagnostics:
            raise VerificationError("Generated ledger is invalid:\n" + "\n".join(diagnostics))
        if predecessor is not None:
            verify_immutable_predecessor(review, predecessor)
        report = render_report(review, context, binding)
        atomic_write(
            ledger_path,
            json.dumps(review, ensure_ascii=False, indent=2, allow_nan=False).encode("utf-8")
            + b"\n",
        )
        atomic_write(report_path, report.encode("utf-8"))
        print(
            "updated source verification: "
            f"goals={review['machineVerification']['sourceGoalCount']} "
            f"carrier={review['machineVerification']['carrierVerifiedCount']} "
            f"pdf={review['machineVerification']['pdfProjectionVerifiedCount']} "
            f"pending={review['summary']['pendingHumanReviewCount']}"
        )
        return 0

    if existing is None:
        raise VerificationError(f"Missing ledger {ledger_relative}; run --update")
    recorded_version = require_nonblank(
        existing.get("extractorEvidence", {}).get("recordedVersion"),
        "extractorEvidence.recordedVersion",
    )
    expected, context = build_review(
        existing=existing,
        extract_projections=False,
        recorded_version=recorded_version,
        allow_missing_source_pdfs=args.allow_missing_source_pdfs,
        binding=binding,
    )
    diagnostics = compare_review(existing, expected, binding)
    if binding == V13_CANDIDATE:
        verify_immutable_predecessor(expected, read_publication_predecessor())
    expected_report = render_report(expected, context, binding).encode("utf-8")
    try:
        actual_report = report_path.read_bytes()
    except OSError as error:
        diagnostics.append(f"REPORT_MISSING {error}")
    else:
        if actual_report != expected_report:
            diagnostics.append("REPORT_DRIFT generated Markdown status is stale")
    if diagnostics:
        raise VerificationError("Source verification check failed:\n" + "\n".join(diagnostics))

    if args.self_test:
        self_test(expected, binding)
        print(
            "source-verification self-test passed "
            "(8 ledger mutations, duplicate raw JSON key, stale completed review and "
            "6 source-PDF mode guarantees checked)"
        )
    else:
        print(
            "source verification check passed: "
            f"goals={expected['machineVerification']['sourceGoalCount']} "
            f"carrier={expected['machineVerification']['carrierVerifiedCount']} "
            f"pdf={expected['machineVerification']['pdfProjectionVerifiedCount']} "
            f"pending={expected['summary']['pendingHumanReviewCount']}"
        )
    if args.replay_pdf_evidence:
        replay_version = replay_pdf_evidence(expected, binding)
        print(
            "PDF evidence replay passed: "
            f"projections={len(expected['extractorEvidence']['projections'])} "
            f"replayVersion={replay_version!r}"
        )
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except VerificationError as error:
        print(f"ERROR: {error}", file=sys.stderr)
        raise SystemExit(1)
