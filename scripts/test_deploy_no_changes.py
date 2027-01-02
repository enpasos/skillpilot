#!/usr/bin/env python3
"""Exercise the production entrypoint through Git update without deploying anything."""

from __future__ import annotations

from pathlib import Path
import re
import shutil
import subprocess
import tempfile
import unittest


ROOT = Path(__file__).resolve().parents[1]
CLAUDE_CONTRACT = "backend/src/main/java/com/skillpilot/backend/connectors/claude/v1/ClaudeV1Contract.java"
# The checkout takes over the state the fetch brought, without a second connection.
UPDATE = "merge --ff-only @{upstream}"
# Git commands that open a connection to the remote; each one asks for the
# passphrase of the SSH key when no agent holds it.
REMOTE_GIT_COMMANDS = ("fetch", "pull", "clone", "ls-remote", "push", "remote", "submodule")


class DeployNoChangesTest(unittest.TestCase):
    def setUp(self) -> None:
        self.directory = tempfile.TemporaryDirectory()
        self.root = Path(self.directory.name)
        (self.root / "scripts/lib").mkdir(parents=True)
        self.bin = self.root / "bin"
        self.bin.mkdir()
        for name in ("deploy_skillpilot.sh", "scripts/deploy.sh", ".java-version", ".corretto-version"):
            shutil.copy2(ROOT / name, self.root / name)
        # Only the deployment entrypoint and engine are under test. External
        # prerequisites are inert; no database, network or service is contacted.
        (self.root / "scripts/lib/openai_v1_service_environment.sh").write_text("# inert test dependency\n")
        (self.root / "scripts/lib/deploy_database_backup.sh").write_text(
            "require_database_backup_prerequisites() { return 0; }\n")
        self.contract = self.root / CLAUDE_CONTRACT
        self.contract.parent.mkdir(parents=True)
        shutil.copy2(ROOT / CLAUDE_CONTRACT, self.contract)
        self.claude_base_url = re.search(
            r'DEFAULT_PUBLIC_BASE_URL = "(https://[^"]+)"', self.contract.read_text()).group(1)
        self.incoming_contract = self.root / "incoming-ClaudeV1Contract.java"
        # The edge is a stand-in too: it records the address asked for and
        # answers like nginx, which has a certificate for the served hosts only.
        self.command("curl", r'''
url="${@: -1}"
printf 'curl:%s\n' "$url" >> "$DEPLOY_TEST_LOG"
case " $DEPLOY_TEST_CLAUDE_EDGE " in
  *" ${url%/} "*) exit 0 ;;
esac
echo "curl: (60) SSL: no alternative certificate subject name matches target host name" >&2
exit 60
''')
        self.command("systemctl", "echo loaded\n")
        self.command("sudo", "exit 0\n")
        for name in ("pdfinfo", "pdftotext", "pdffonts", "fc-list", "fc-match"):
            self.command(name, "exit 0\n")
        java = (self.root / ".java-version").read_text().strip()
        corretto = (self.root / ".corretto-version").read_text().strip()
        self.command("java", f"echo 'openjdk version \"{java}\" Corretto-{corretto}' >&2\n")
        self.command("git", r'''
printf '%s\n' "$*" >> "$DEPLOY_TEST_LOG"
case "$1" in
  stash|fetch) exit 0 ;;
  show)
    # The incoming state as GitHub holds it; absent means it cannot be read.
    [ "$2" = "@{upstream}:$DEPLOY_TEST_CONTRACT_PATH" ] && [ -e "$DEPLOY_TEST_INCOMING_CONTRACT" ] || exit 128
    cat "$DEPLOY_TEST_INCOMING_CONTRACT"
    ;;
  merge)
    # Only the state the fetch brought, and only as a fast-forward.
    [ "$*" = "merge --ff-only @{upstream}" ] || exit 98
    [ "$DEPLOY_TEST_MODE" != update-fails ] || exit 42
    touch "$DEPLOY_TEST_PULLED"
    [ ! -e "$DEPLOY_TEST_INCOMING_CONTRACT" ] || cp "$DEPLOY_TEST_INCOMING_CONTRACT" "$DEPLOY_TEST_CONTRACT"
    ;;
  rev-parse)
    if [ "$DEPLOY_TEST_MODE" = changed ] && [ -e "$DEPLOY_TEST_PULLED" ]; then
      echo new-commit
    else
      echo same-commit
    fi
    ;;
  *) exit 99 ;;
esac
''')
        # Stop at the first post-Git release check. A successful choice must
        # reach this exact command; never run a build or a real deployment.
        self.command("node", 'echo "post-git:$*" >> "$DEPLOY_TEST_LOG"\nexit 73\n')

    def tearDown(self) -> None:
        self.directory.cleanup()

    def command(self, name: str, body: str) -> None:
        path = self.bin / name
        path.write_text("#!/bin/bash\nset -e\n" + body)
        path.chmod(0o755)

    def run_entrypoint(self, answer: str, *, mode: str = "unchanged", skip_git: bool = False,
                       served: tuple[str, ...] | None = None,
                       skip_claude_endpoint_check: bool = False):
        log = self.root / "commands.log"
        log.unlink(missing_ok=True)
        pulled = self.root / "pulled"
        pulled.unlink(missing_ok=True)
        # Do not inherit a real deployment's skip/cutover/service settings.
        env = {
            "PATH": f"{self.bin}:/usr/bin:/bin",
            "LANG": "C.UTF-8",
            "SKILLPILOT_DB_BACKUP_ENV_FILE": str(self.root / "db-backup.env"),
            "SKILLPILOT_DB_BACKUP_DIR": str(self.root / "db-backups"),
            "DEPLOY_TEST_LOG": str(log),
            "DEPLOY_TEST_PULLED": str(pulled),
            "DEPLOY_TEST_MODE": mode,
            "DEPLOY_TEST_CLAUDE_EDGE": " ".join(
                (self.claude_base_url,) if served is None else served),
            "DEPLOY_TEST_CONTRACT_PATH": CLAUDE_CONTRACT,
            "DEPLOY_TEST_CONTRACT": str(self.contract),
            "DEPLOY_TEST_INCOMING_CONTRACT": str(self.incoming_contract),
        }
        if skip_git:
            env["SKILLPILOT_SKIP_GIT_UPDATE"] = "1"
        if skip_claude_endpoint_check:
            env["SKILLPILOT_DEPLOY_SKIP_CLAUDE_ENDPOINT_CHECK"] = "1"
        result = subprocess.run(
            [str(self.root / "deploy_skillpilot.sh")], input=answer,
            text=True, capture_output=True, env=env, cwd=self.root, timeout=10)
        return result, log.read_text().splitlines() if log.exists() else []

    @staticmethod
    def connections_to_github(commands: list[str]) -> list[str]:
        return [c for c in commands if c.split(" ", 1)[0] in REMOTE_GIT_COMMANDS]

    def test_the_git_update_connects_to_github_exactly_once(self) -> None:
        # The operator types the passphrase of the SSH key once per connection.
        # The new state is read once and that same state is taken over, also
        # when the engine restarts itself after the update.
        for mode, answer in (("unchanged", "j\n"), ("changed", "")):
            with self.subTest(mode=mode):
                result, commands = self.run_entrypoint(answer, mode=mode)
                self.assertEqual(result.returncode, 73, result.stderr)
                self.assertEqual(self.connections_to_github(commands), ["fetch"])
                self.assertLess(commands.index("fetch"), commands.index(UPDATE))

    def test_unchanged_commit_decline_empty_answer_or_eof_stops_before_rollout(self) -> None:
        for answer in ("n\n", "nein\n", "\n", ""):
            with self.subTest(answer=repr(answer)):
                result, commands = self.run_entrypoint(answer)
                self.assertEqual(result.returncode, 0, result.stderr)
                self.assertIn("Trotzdem erneut ausrollen? [j/N]", result.stdout)
                self.assertIn("Rollout abgebrochen", result.stdout)
                self.assertFalse(any(c.startswith("post-git:") for c in commands))

    def test_explicit_yes_redeploys_the_unchanged_commit(self) -> None:
        for answer in ("j\n", "ja\n", "J\n", "yes\n"):
            with self.subTest(answer=answer.strip()):
                result, commands = self.run_entrypoint(answer)
                self.assertEqual(result.returncode, 73, result.stderr)
                self.assertEqual(commands.count(UPDATE), 1)
                self.assertIn("post-git:scripts/check_openai_plugin_versioning.mjs", commands)

    def test_unknown_input_reprompts_and_can_then_abort(self) -> None:
        result, commands = self.run_entrypoint("vielleicht\nn\n")
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(result.stdout.count("Trotzdem erneut ausrollen? [j/N]"), 2)
        self.assertFalse(any(c.startswith("post-git:") for c in commands))

    def test_new_commit_reexecutes_the_engine_without_no_change_prompt(self) -> None:
        result, commands = self.run_entrypoint("", mode="changed")
        self.assertEqual(result.returncode, 73, result.stderr)
        self.assertIn("frisch ausgecheckte Deployment-Engine", result.stdout)
        self.assertNotIn("Trotzdem erneut ausrollen?", result.stdout)
        self.assertEqual(commands.count(UPDATE), 1)
        self.assertEqual(result.stdout.count("Coach-Variante für diesen Build:"), 2)
        self.assertIn("post-git:scripts/check_openai_plugin_versioning.mjs", commands)

    def test_failed_update_never_prompts_or_redeploys(self) -> None:
        result, commands = self.run_entrypoint("j\n", mode="update-fails")
        self.assertEqual(result.returncode, 42, result.stderr)
        self.assertIn("Abbruch: Der gelesene Stand lässt sich nicht geradlinig übernehmen.", result.stderr)
        self.assertIn("Es wurde nichts gebaut und nichts neu gestartet.", result.stderr)
        self.assertNotIn("Trotzdem erneut ausrollen?", result.stdout)
        self.assertFalse(any(c.startswith("post-git:") for c in commands))

    def test_explicit_existing_skip_git_route_remains_noninteractive(self) -> None:
        result, commands = self.run_entrypoint("", skip_git=True)
        self.assertEqual(result.returncode, 73, result.stderr)
        self.assertNotIn(UPDATE, commands)
        self.assertEqual(self.connections_to_github(commands), [])
        self.assertNotIn("Trotzdem erneut ausrollen?", result.stdout)
        self.assertIn("post-git:scripts/check_openai_plugin_versioning.mjs", commands)

    def incoming_state_names(self, base_url: str) -> None:
        self.incoming_contract.write_text(self.contract.read_text().replace(
            f'DEFAULT_PUBLIC_BASE_URL = "{self.claude_base_url}"',
            f'DEFAULT_PUBLIC_BASE_URL = "{base_url}"'))

    def test_the_claude_host_of_the_state_is_asked_at_the_edge_before_the_first_release_check(self) -> None:
        result, commands = self.run_entrypoint("", skip_git=True)
        self.assertEqual(result.returncode, 73, result.stderr)
        asked = f"curl:{self.claude_base_url}/"
        self.assertIn(asked, commands)
        self.assertLess(
            commands.index(asked),
            commands.index("post-git:scripts/check_openai_plugin_versioning.mjs"))
        self.assertIn(f"CHECK claude_endpoint_at_edge PASS {self.claude_base_url}", result.stdout)

    def test_a_checked_out_state_whose_claude_host_the_edge_does_not_serve_stops_before_any_build_step(self) -> None:
        result, commands = self.run_entrypoint("", skip_git=True, served=())
        self.assertEqual(result.returncode, 1, result.stderr)
        self.assertIn(f"Abbruch: {self.claude_base_url} antwortet nicht", result.stderr)
        self.assertIn("Es wurde nichts gebaut und nichts neu gestartet.", result.stderr)
        self.assertFalse(any(c.startswith("post-git:") for c in commands))

    def test_an_incoming_state_whose_claude_host_is_not_served_leaves_the_checkout_untouched(self) -> None:
        # A change of the endpoint arrives as a new state. The
        # running backend reads the curriculum from the checkout, so the refusal
        # has to come before the stash and the update of the checkout.
        later = "https://mcp-claude-later.example"
        self.incoming_state_names(later)
        result, commands = self.run_entrypoint("", mode="changed")
        self.assertEqual(result.returncode, 1, result.stderr)
        self.assertIn(f"Abbruch: {later} antwortet nicht", result.stderr)
        self.assertIn("Der Checkout wurde nicht aktualisiert", result.stderr)
        self.assertEqual([c for c in commands if c.startswith("curl:")], [f"curl:{later}/"])
        self.assertIn("fetch", commands)
        self.assertNotIn("stash", commands)
        self.assertNotIn(UPDATE, commands)
        self.assertFalse(any(c.startswith("post-git:") for c in commands))

    def test_an_incoming_state_whose_claude_host_is_served_is_taken_over_and_checked_again(self) -> None:
        later = "https://mcp-claude-later.example"
        self.incoming_state_names(later)
        result, commands = self.run_entrypoint("", mode="changed", served=(later,))
        self.assertEqual(result.returncode, 73, result.stderr)
        self.assertEqual(
            [c for c in commands if c.startswith("curl:")], [f"curl:{later}/"] * 2)
        self.assertLess(commands.index(f"curl:{later}/"), commands.index(UPDATE))
        self.assertIn("post-git:scripts/check_openai_plugin_versioning.mjs", commands)

    def test_an_incoming_state_that_cannot_be_read_is_decided_after_the_update(self) -> None:
        # The engine that runs first is the old one; where a later state keeps
        # its address is known only to the engine of that state.
        result, commands = self.run_entrypoint("", mode="changed")
        self.assertEqual(result.returncode, 73, result.stderr)
        self.assertIn("vor dem Git-Update nicht lesbar", result.stdout)
        self.assertEqual(commands.count(UPDATE), 1)
        self.assertEqual(
            [c for c in commands if c.startswith("curl:")], [f"curl:{self.claude_base_url}/"])

    def test_a_checked_out_state_without_a_readable_claude_address_stops(self) -> None:
        self.contract.unlink()
        result, commands = self.run_entrypoint("", skip_git=True)
        self.assertEqual(result.returncode, 1, result.stderr)
        self.assertIn("Die Adresse des Claude-Konnektors ist in diesem Stand nicht lesbar", result.stderr)
        self.assertFalse(any(c.startswith(("curl:", "post-git:")) for c in commands))

    def test_the_explicit_skip_asks_nothing_and_says_so(self) -> None:
        self.incoming_state_names("https://mcp-claude-later.example")
        result, commands = self.run_entrypoint(
            "", mode="changed", served=(), skip_claude_endpoint_check=True)
        self.assertEqual(result.returncode, 73, result.stderr)
        self.assertIn("SKILLPILOT_DEPLOY_SKIP_CLAUDE_ENDPOINT_CHECK=1", result.stdout)
        self.assertFalse(any(c.startswith("curl:") for c in commands))
        self.assertEqual(commands.count(UPDATE), 1)


if __name__ == "__main__":
    unittest.main()
