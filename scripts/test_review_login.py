"""Tests for the production review-entrance operator's state changes."""
import base64
import hashlib
import json
import secrets
import unittest
from unittest.mock import patch

import review_login as login


def entries(text):
    value = next(line for line in text.splitlines() if line.startswith(login.ENTRANCES + "="))
    return json.loads(value.split("=", 1)[1][1:-1])


class ReviewLoginOperatorTest(unittest.TestCase):
    def setUp(self):
        self.original = "# existing settings\nUNCHANGED='a b'\n"
        self.first = login.updated_environment(
            self.original, "enable", "openai", secrets.token_hex(9), secrets.token_hex(48))

    def test_spring_verifier_format(self):
        password = secrets.token_urlsafe(24)
        with patch("review_login.secrets.token_bytes", return_value=bytes(range(16))):
            encoded = login.password_hash(password)
        self.assertEqual(bytes.fromhex(encoded), bytes(range(16)) +
                         hashlib.pbkdf2_hmac("sha256", password.encode(), bytes(range(16)), 310000, 32))

    def test_rotate_and_remove_one_entrance(self):
        other = login.updated_environment(self.first, "enable", "second", secrets.token_hex(9), secrets.token_hex(48))
        rotated = login.updated_environment(other, "rotate", "openai", hashed=secrets.token_hex(48))
        self.assertNotEqual(entries(rotated)[0]["passwordHash"], entries(other)[0]["passwordHash"])
        self.assertEqual(entries(rotated)[1], entries(other)[1])
        self.assertEqual(other.splitlines()[-1], rotated.splitlines()[-1])
        removed = login.updated_environment(rotated, "remove", "openai")
        self.assertEqual(entries(removed), [entries(other)[1]])
        self.assertEqual(login.updated_environment(removed, "remove", "second"), self.original)
        self.assertEqual(len(base64.b64decode(rotated.splitlines()[-1].split("'", 2)[1], validate=True)), 32)

    def test_invalid_operation_cannot_replace_or_extend_config(self):
        for before, action, identifier, user in (
                (self.first, "enable", "openai", secrets.token_hex(9)),
                (self.first, "rotate", "absent", None),
                (self.first, "remove", "absent", None),
                (self.first, "enable", "second", entries(self.first)[0]["username"]),
                (self.first + self.first, "remove", "openai", None),
                (self.first.replace(login.SIGNING_KEY, "UNKNOWN"), "remove", "openai", None)):
            with self.assertRaises(ValueError):
                login.updated_environment(before, action, identifier, user, secrets.token_hex(48))

    def test_usernames_survive_systemd_quoting_and_spring_placeholder_processing(self):
        user = secrets.token_hex(4) + "'\\\"${REVIEW_UNSET}😀"
        merged = login.updated_environment(self.first, "enable", "second", user, secrets.token_hex(48))
        line = next(line for line in merged.splitlines() if line.startswith(login.ENTRANCES + "="))
        self.assertEqual(line.count("'"), 2)
        self.assertNotIn("$", line)
        self.assertTrue(line.isascii())
        self.assertEqual(entries(merged)[1]["username"], user)
        for invalid in ("user\0name", "😀" * 65, " "):
            with self.assertRaises(ValueError):
                login.updated_environment(self.first, "enable", "second", invalid, secrets.token_hex(48))

    def test_secret_prompt_refuses_redirected_input_and_echo_fallback(self):
        with patch.object(login.sys.stdin, "isatty", return_value=False), patch.object(login.getpass, "getpass") as prompt:
            with self.assertRaises(ValueError):
                login.secret("Password: ")
            prompt.assert_not_called()
        with patch.object(login.sys.stdin, "isatty", return_value=True), \
                patch.object(login.getpass, "getpass", side_effect=lambda _: login.warnings.warn(login.getpass.GetPassWarning())):
            with self.assertRaises(login.getpass.GetPassWarning):
                login.secret("Password: ")

    def test_public_checks_and_unexpected_status(self):
        with patch.object(login, "request", return_value=(404, b"")):
            self.assertEqual(login.probe(), "off")
        with patch.object(login, "request", return_value=(401, b"")):
            self.assertEqual(login.probe(), "on")
        with patch.object(login, "request", return_value=(200, b"")):
            with self.assertRaises(ValueError):
                login.probe()
        reply = json.dumps({"entranceId": "openai", "cases": [{"id": f"P{i}"} for i in range(1, 6)]}).encode()
        with patch.object(login, "request", side_effect=[(401, b""), (200, b'{"token":"probe"}'), (200, reply)]), \
                patch.object(login, "secret", side_effect=lambda _: secrets.token_hex(12)):
            self.assertEqual(login.probe("openai"), "authenticated")
        with patch.object(login, "request", side_effect=[(401, b""), (200, b'{"token":"probe"}'), (200, reply)]), \
                patch.object(login, "secret", side_effect=lambda _: secrets.token_hex(12)):
            with self.assertRaises(ValueError):
                login.probe("another")


if __name__ == "__main__":
    unittest.main()
