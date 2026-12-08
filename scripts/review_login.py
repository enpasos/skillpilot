#!/usr/bin/env python3
"""Operate the first-party review entrance. Credentials are read only at a terminal."""
import base64
import fcntl
import getpass
import hashlib
import hmac
import http.client
import json
import os
from pathlib import Path
import re
import secrets
import shutil
import stat
import subprocess
import sys
import tempfile
import warnings

from lib.service_environment_permissions import CANONICAL_ENVIRONMENT_FILE, validate_environment_file


ENTRANCES = "SKILLPILOT_REVIEW_ENTRANCES"
SIGNING_KEY = "SKILLPILOT_REVIEW_SIGNING_KEY"
REVIEW_HOST = "skillpilot.com"
SERVICE = "skillpilot.service"
SYSTEMCTL = "/usr/bin/systemctl"
ID = re.compile(r"[a-z][a-z0-9-]{0,31}")
REVIEW_PATH = "/api/ui/review/"


def require(condition):
    if not condition:
        raise ValueError("Invalid input")


def secret(prompt):
    require(sys.stdin.isatty())
    with warnings.catch_warnings():
        warnings.simplefilter("error", getpass.GetPassWarning)
        return getpass.getpass(prompt)


def password_hash(password):
    salt = secrets.token_bytes(16)
    return (salt + hashlib.pbkdf2_hmac("sha256", password.encode(), salt, 310000, 32)).hex()


def checked_entries(entries):
    require(isinstance(entries, list))
    ids, users = set(), set()
    for entry in entries:
        require(isinstance(entry, dict) and set(entry) == {"id", "username", "passwordHash"})
        require(isinstance(entry["id"], str) and ID.fullmatch(entry["id"]))
        user = entry["username"]
        require(isinstance(user, str) and user.strip() == user and "\0" not in user
                and 1 <= len(user.encode("utf-16-le")) // 2 <= 128)
        require(isinstance(entry["passwordHash"], str) and re.fullmatch(r"[a-f0-9]{96}", entry["passwordHash"]))
        require(entry["id"] not in ids and user not in users)
        ids.add(entry["id"])
        users.add(user)
    return entries


def updated_environment(original, action, entrance, username=None, hashed=None):
    """Edit only our two single-line assignments. Preserve all unrelated bytes."""
    lines, values = [], {}
    for line in original.splitlines(keepends=True):
        match = re.match(r"^\s*(SKILLPILOT_REVIEW_[A-Za-z0-9_]+)\s*=(.*)$", line.rstrip("\r\n"))
        if not match:
            lines.append(line)
            continue
        name, raw = match.groups()
        require(name in (ENTRANCES, SIGNING_KEY) and name not in values)
        # Our writer single-quotes the JSON to preserve its embedded double quotes.
        # Refuse ambiguous systemd quoting instead of rewriting unknown configuration.
        raw = raw.strip()
        require(len(raw) >= 2 and raw[0] == raw[-1] == "'" and "'" not in raw[1:-1])
        values[name] = raw[1:-1]
    require(set(values) in (set(), {ENTRANCES, SIGNING_KEY}))
    entries = checked_entries(json.loads(values.get(ENTRANCES, "[]")))
    key = values.get(SIGNING_KEY)
    if key is not None:
        require(len(base64.b64decode(key, validate=True)) == 32)
    require(action in ("enable", "rotate", "remove") and ID.fullmatch(entrance))
    existing = next((entry for entry in entries if entry["id"] == entrance), None)
    if action == "enable":
        require(existing is None)
        entries.append({"id": entrance, "username": username, "passwordHash": hashed})
    else:
        require(existing is not None)
        if action == "rotate":
            existing["passwordHash"] = hashed
        else:
            entries.remove(existing)
    checked_entries(entries)
    result = "".join(lines)
    if entries:
        if result and not result.endswith("\n"):
            result += "\n"
        # A systemd single-quoted assignment preserves JSON escapes literally. Escape its
        # delimiter and Spring's property-placeholder introducer even inside usernames.
        encoded = (json.dumps(entries, ensure_ascii=True, separators=(",", ":"))
                   .replace("'", "\\u0027").replace("$", "\\u0024"))
        key = key or base64.b64encode(secrets.token_bytes(32)).decode("ascii")
        result += f"{ENTRANCES}='{encoded}'\n{SIGNING_KEY}='{key}'\n"
    return result


def check_service():
    config = subprocess.check_output(
        [SYSTEMCTL, "show", SERVICE, "--property=EnvironmentFiles", "--value", "--no-pager"],
        text=True, stderr=subprocess.DEVNULL).strip()
    require(config in {f"{CANONICAL_ENVIRONMENT_FILE} (ignore_errors={flag})" for flag in ("yes", "no")})
    validate_environment_file(CANONICAL_ENVIRONMENT_FILE)


def save_environment(path, action, entrance, username, hashed):
    directory = os.open(path.parent, os.O_RDONLY | os.O_DIRECTORY)
    try:
        fcntl.flock(directory, fcntl.LOCK_EX)
        validate_environment_file(path)
        original = path.read_bytes()
        updated = updated_environment(original.decode("utf-8"), action, entrance, username, hashed)
        attrs = path.stat()
        with tempfile.NamedTemporaryFile(dir=path.parent, delete=False) as pending:
            temporary_path = Path(pending.name)
            try:
                pending.write(updated.encode("utf-8"))
                pending.flush()
                os.fchown(pending.fileno(), attrs.st_uid, attrs.st_gid)
                shutil.copystat(path, temporary_path)
                os.fsync(pending.fileno())
                require(path.read_bytes() == original and stat.S_ISREG(path.lstat().st_mode))
                os.replace(temporary_path, path)
                os.fsync(directory)
            finally:
                temporary_path.unlink(missing_ok=True)
    finally:
        os.close(directory)


def request(method, route, body=None, token=None):
    # A browser sends its own origin with these calls. Send it as well, so that a proxy
    # which makes the backend read the page's requests as cross-origin fails this check.
    headers = {"Accept": "application/json", "Origin": "https://" + REVIEW_HOST}
    if body is not None:
        headers["Content-Type"] = "application/json"
    if token is not None:
        headers["Authorization"] = "Bearer " + token
    connection = http.client.HTTPSConnection(REVIEW_HOST, timeout=20)
    try:
        connection.request(method, REVIEW_PATH + route, body=json.dumps(body) if body is not None else None,
                           headers=headers)
        response = connection.getresponse()
        require(response.getheader("X-SkillPilot-Review") == "1")
        data = response.read(128 * 1024 + 1)
        require(len(data) <= 128 * 1024)
        return response.status, data
    finally:
        connection.close()


def probe(expected_entrance=None):
    status, _ = request("GET", "cases")
    require(status in (401, 404))
    if expected_entrance is None:
        return "off" if status == 404 else "on"
    require(status == 401)
    account = {"username": secret("Review username: "), "password": secret("Review password: ")}
    status, reply = request("POST", "sign-in", account)
    require(status == 200)
    token = json.loads(reply)["token"]
    require(isinstance(token, str) and token)
    status, reply = request("GET", "cases", token=token)
    require(status == 200)
    result = json.loads(reply)
    require(result["entranceId"] == expected_entrance)
    require([case["id"] for case in result["cases"]] == ["P1", "P2", "P3", "P4", "P5"])
    return "authenticated"


def main(args):
    if args == ["status"]:
        return probe()
    if len(args) == 2 and args[0] == "verify":
        require(ID.fullmatch(args[1]))
        return probe(args[1])
    require(args == ["restart"] or
            (len(args) == 2 and args[0] in ("enable", "rotate", "remove") and ID.fullmatch(args[1])))
    require(os.geteuid() == 0)
    check_service()
    if args == ["restart"]:
        subprocess.run([SYSTEMCTL, "restart", SERVICE], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
        return "restarted"
    action, entrance = args
    username = secret("New review username: ") if action == "enable" else None
    hashed = None
    if action != "remove":
        password = secret("New review password: ")
        require(password.strip() and len(password) >= 16 and len(password.encode("utf-16-le")) // 2 <= 256)
        require(hmac.compare_digest(password.encode(), secret("Repeat password: ").encode()))
        hashed = password_hash(password)
    save_environment(CANONICAL_ENVIRONMENT_FILE, action, entrance, username, hashed)
    return {"enable": "configured", "rotate": "rotated", "remove": "removed"}[action]


if __name__ == "__main__":
    try:
        print(main(sys.argv[1:]))
    except (OSError, ValueError, TypeError, KeyError, UnicodeError, EOFError, KeyboardInterrupt,
            subprocess.SubprocessError, http.client.HTTPException, getpass.GetPassWarning):
        print("failed")
        sys.exit(1)
