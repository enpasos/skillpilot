"""Lossless link and rubric editions for curriculum package runtime 1.5."""
from functools import lru_cache
import json
from pathlib import Path, PurePosixPath
import re
import unicodedata
from urllib.parse import urlsplit

try:
    from . import curriculum_package_v13_contracts as predecessor
except ImportError:
    import curriculum_package_v13_contracts as predecessor

RUNTIME_CONTRACT_VERSION = "1.5"
PROFILE_ID = "full-standalone-v1.5"
BUILD_PROFILE_ID = "de-gymnasium-mathematik-release-model-v1.5"
SCHEMA_PREFIX = "https://skillpilot.com/schemas/curriculum-package/v1.5/"
CATALOG_SCHEMA_ID = SCHEMA_PREFIX + "runtime-catalog.schema.json"
BUILD_PROFILE_SCHEMA_ID = SCHEMA_PREFIX + "release-model-build-profile.schema.json"
LANDSCAPE_SCHEMA_ID = SCHEMA_PREFIX + "compiled-landscape.schema.json"
RESOURCE_SCHEMA_ID = SCHEMA_PREFIX + "resource-index.schema.json"
CAPABILITY = "localizedResourceLinksAndRubricsV1"
REGISTRY_ID = "skillpilot-fwu-field-semantics-language-editions-v1"
FIELD_REGISTRY_NAME = REGISTRY_ID + ".registry.json"
SCHEMA_IDS = (LANDSCAPE_SCHEMA_ID, RESOURCE_SCHEMA_ID, CATALOG_SCHEMA_ID)
TEXT_FIELDS = ("title", "description", "altText")
LINK_LANGUAGE_FIELDS = tuple(field + "En" for field in TEXT_FIELDS) + ("urlEn", "reviewStatusEn")


def profile_path(directory: Path) -> Path:
    return directory / "profiles" / (PROFILE_ID + ".profile.json")


def extended_directory(directory: Path) -> bool:
    return profile_path(directory).is_file()


def extra_schemas(directory: Path) -> tuple[tuple[str, Path], ...]:
    return (*predecessor.extra_schemas(directory.parent / "v1.3"),
            *((identifier, directory / identifier.rsplit("/", 1)[1]) for identifier in SCHEMA_IDS))


def schema_package_path(identifier: str) -> str:
    if identifier.startswith(SCHEMA_PREFIX):
        return "schemas/v1.5/" + identifier[len(SCHEMA_PREFIX):]
    return predecessor.schema_package_path(identifier)


def is_build_profile(value: object) -> bool:
    return isinstance(value, dict) and value.get("$schema") == BUILD_PROFILE_SCHEMA_ID


@lru_cache(maxsize=1)
def validators(root: Path):
    from jsonschema import Draft202012Validator, FormatChecker
    from referencing import Registry, Resource
    from referencing.exceptions import NoSuchResource

    def offline(uri: str):
        raise NoSuchResource(ref=uri)

    registry = Registry(retrieve=offline)
    schemas = {}
    directory = root / "contracts/curriculum-package"
    for version in ("v1", "v1.2", "v1.3", "v1.5"):
        for path in (directory / version).glob("*.schema.json"):
            schema = json.loads(path.read_bytes())
            schemas[schema["$id"]] = schema
            registry = registry.with_resource(schema["$id"], Resource.from_contents(schema))
    for identifier in (*SCHEMA_IDS, BUILD_PROFILE_SCHEMA_ID):
        Draft202012Validator.check_schema(schemas[identifier])
    return {identifier: Draft202012Validator(schema, registry=registry, format_checker=FormatChecker())
            for identifier, schema in schemas.items()}


def has_edition_text(value: object) -> bool:
    """Match the browser's nonblank text test while preserving the original field value."""
    return isinstance(value, str) and any(
        char not in "\t\n\v\f\r\ufeff" and unicodedata.category(char) not in {"Zs", "Zl", "Zp"}
        for char in value
    )


def external_image_url(value: str) -> bool:
    """Validate the authored HTTPS image IRI without changing its spelling."""
    if not isinstance(value, str) or not value.startswith("https://"):
        return False
    if any(ch.isspace() or ch == "\ufeff" or unicodedata.category(ch) in {"Cc", "Cs"} for ch in value):
        return False
    if re.search(r'[<>"{}|\\^`]|%(?![0-9A-Fa-f]{2})', value) or value.count("#") > 1:
        return False
    try:
        parts = urlsplit(value)
        host = parts.hostname
        _ = parts.port  # The decimal port must fit in 0..65535.
    except ValueError:
        return False
    if not host or parts.username is not None or any(ch in parts.path for ch in "[]"):
        return False
    if parts.netloc.startswith("["):
        # urlsplit verifies the address; zone identifiers do not identify a public web host.
        return ":" in host and re.fullmatch(r"\[[0-9A-Fa-f:.]+\](?::[0-9]+)?", parts.netloc) is not None
    if not re.fullmatch(r"[a-zA-Z0-9.-]+(?::[0-9]+)?", parts.netloc):
        return False
    labels = host.removesuffix(".").split(".")
    if len(labels) > 1 and not labels[-1][0:1].isalpha():
        # java.net.URI recognizes a numeric final label only in a four-octet IPv4 address.
        return (not host.endswith(".") and len(labels) == 4
                and all(part.isascii() and part.isdecimal() and len(part.lstrip("0")) <= 3
                        and int(part.lstrip("0") or "0") <= 255 for part in labels))
    return all(re.fullmatch(r"[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?", label) for label in labels)


def english_image_edition(owner: str, link: dict) -> str | None:
    """Apply the asset check's independent status, directory and filename contract."""
    if "urlEn" not in link and "reviewStatusEn" not in link:
        return None
    status, url = link.get("reviewStatusEn"), link.get("urlEn")
    if (link.get("type") != "goal-visualization" or link.get("resourceType") != "image"
            or not has_edition_text(status) or not isinstance(url, str)):
        raise ValueError(f"{owner}: urlEn and its own reviewStatusEn require a goal image")
    main = PurePosixPath(link["url"])
    english = PurePosixPath(url)
    if (not re.fullmatch(r"/assets/goal-visualizations/[a-z0-9][a-z0-9-]*/[a-zA-Z0-9._-]+/[a-zA-Z0-9._-]+", url)
            or english.parent != main.parent or english.parent.name != owner
            or url == link["url"] or english.suffix not in (".png", ".jpg", ".jpeg")
            or english.stem != owner + ".en"):
        raise ValueError(f"{owner}: urlEn must name its own owner-bound .en image beside the main image")
    return url
