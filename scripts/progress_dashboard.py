#!/usr/bin/env python3
# SPDX-License-Identifier: Apache-2.0
"""Local dashboard: the quality level of every subject and the state of every building block on `main`.

    python3 scripts/progress_dashboard.py           # http://127.0.0.1:8770/, stop with Ctrl+C
    python3 scripts/progress_dashboard.py --json    # the same data once, as the Workbench reads it
    python3 scripts/progress_dashboard.py --ref <branch>    # a branch before it is merged; the page says so

Every number comes from the central reports on `main` (scripts/progress_subjects.py), never from the checkout. While a
page is open, `main` is fetched into a ref of its own at most every five minutes.
"""
import argparse
from datetime import datetime, timedelta
from functools import cache
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import subprocess
import threading
import time
import traceback
from urllib.parse import urlsplit
from zoneinfo import ZoneInfo

from progress_subjects import DAYS, report

ROOT = Path(__file__).resolve().parents[1]
PAGE = ROOT / "scripts/config/progress-dashboard.html"
KATEX = ROOT / "app/node_modules/katex/dist"  # the app's own KaTeX sets the formulas of the page
KATEX_TYPES = {".css": "text/css; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".woff2": "font/woff2",
               ".woff": "font/woff", ".ttf": "font/ttf"}
REF = "refs/skillpilot-dashboard/main"
REMOTE = "https://github.com/enpasos/skillpilot.git"
SECONDS = 300  # between two measurements


def git(*arguments, **options):
    return subprocess.run(["git", "-C", str(ROOT), *arguments], check=True, capture_output=True, text=True,
                          **options).stdout.strip()


def fetch_main():
    """Return whether GitHub answered; otherwise the `main` that is already here counts."""
    try:
        git("-c", "credential.helper=", "fetch", "--quiet", "--no-tags", REMOTE, f"+refs/heads/main:{REF}",
            timeout=60, env={**os.environ, "GIT_TERMINAL_PROMPT": "0"})
        return True
    except (subprocess.SubprocessError, OSError) as error:
        print(f"main could not be fetched: {error}", flush=True)
        return False


def reader(commit):
    """Read the JSON files of one commit; a file that the commit does not hold reads as None."""
    @cache
    def read(path):
        shown = subprocess.run(["git", "-C", str(ROOT), "show", f"{commit}:{path}"], capture_output=True)
        return None if shown.returncode else json.loads(shown.stdout)
    return read if commit else lambda _: None


def measure(fetch=True, ref=None):
    """The state of `main`, or of another branch as a preview of what it brings."""
    current = bool(ref) or fetch and fetch_main()
    known = ref or git("for-each-ref", "--format=%(objectname)", REF)
    commit = git("rev-parse", "--verify", (known or "origin/main") + "^{commit}")
    now = datetime.now(ZoneInfo("Europe/Berlin"))
    earlier = git("rev-list", "-1", "--first-parent", f"--before={(now - timedelta(DAYS)).isoformat()}", commit)
    return dict(commit=commit, committedAt=git("show", "-s", "--format=%cI", commit), current=current, preview=ref, days=DAYS,
                subjects=report(reader(commit), reader(earlier), now.date()))


def serve(port, fetch, ref=None):
    lock, last = threading.Lock(), dict(data={}, until=0.0)

    def data():
        with lock:
            if time.monotonic() >= last["until"]:
                try:
                    last.update(data=measure(fetch, ref), until=time.monotonic() + SECONDS)
                except Exception:  # the page keeps the last state and asks again
                    traceback.print_exc()
                    return {**last["data"], "error": True}
            return last["data"]

    class Handler(BaseHTTPRequestHandler):
        def do_GET(self):
            path = urlsplit(self.path).path
            if path == "/":
                return self.answer(PAGE.read_bytes(), "text/html; charset=utf-8")
            if path == "/data.json":
                return self.answer(json.dumps(data(), ensure_ascii=False).encode(), "application/json; charset=utf-8")
            folder, file = KATEX.resolve(), (KATEX / path.removeprefix("/katex/")).resolve()
            if (not path.startswith("/katex/") or file.suffix not in KATEX_TYPES or not file.is_relative_to(folder)
                    or not file.is_file()):
                return self.send_error(404)
            return self.answer(file.read_bytes(), KATEX_TYPES[file.suffix], "max-age=3600")

        def answer(self, content, kind, cache_control="no-store"):
            self.send_response(200)
            self.send_header("Content-Type", kind)
            self.send_header("Content-Length", str(len(content)))
            self.send_header("Cache-Control", cache_control)
            self.end_headers()
            self.wfile.write(content)

        def log_message(self, *_):
            pass

    return ThreadingHTTPServer(("127.0.0.1", port), Handler)


def main():
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--json", action="store_true", help="print the data once and stop")
    parser.add_argument("--no-fetch", action="store_true", help="read the main that is already here")
    parser.add_argument("--ref", help="show this branch or commit instead of main")
    parser.add_argument("--port", type=int, default=8770)
    arguments = parser.parse_args()
    if arguments.json:
        return print(json.dumps(measure(not arguments.no_fetch, arguments.ref), ensure_ascii=False))
    server = serve(arguments.port, not arguments.no_fetch, arguments.ref)
    print(f"Dashboard: http://127.0.0.1:{server.server_port}/ (stop with Ctrl+C)", flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
