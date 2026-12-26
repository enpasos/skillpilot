# SPDX-License-Identifier: Apache-2.0
"""The dashboard reads main from Git, keeps the last state when a measurement fails and speaks like the application."""

from contextlib import redirect_stderr
from datetime import datetime, timedelta, timezone
from http.client import HTTPConnection
from io import StringIO
import json
import os
from pathlib import Path
import re
import subprocess
from tempfile import TemporaryDirectory
from threading import Thread
import unittest
from unittest.mock import patch

import progress_dashboard as dashboard

APP = dashboard.ROOT / "app/src/utils/curriculumQualityPresentation.ts"
COURSES = dashboard.ROOT / "app/scripts/lib/schoolCourseQuality.ts"


class Measurement(unittest.TestCase):
    def test_main_and_the_state_of_a_week_ago_are_read_from_git(self):
        with TemporaryDirectory() as folder, patch.object(dashboard, "ROOT", Path(folder)):
            def commit(value, days):
                (Path(folder) / "a.json").write_text(json.dumps(value))
                when = (datetime.now(timezone.utc) - timedelta(days)).isoformat()
                who = {f"GIT_{role}_{field}": text for role in ("AUTHOR", "COMMITTER")
                       for field, text in (("NAME", "x"), ("EMAIL", "x@example.org"), ("DATE", when))}
                dashboard.git("add", "a.json")
                dashboard.git("-c", "commit.gpgsign=false", "commit", "-qm", "x", env={**os.environ, **who})

            dashboard.git("init", "-q")
            for value, days in (("old", 9), ("a week ago", 8), ("this week", 2), ("main", 1)):
                commit(value, days)
            dashboard.git("update-ref", dashboard.REF, "HEAD")
            commit("a branch", 0)
            (Path(folder) / "a.json").write_text('"the checkout"')
            with patch.object(dashboard, "report", lambda now, before, _: [now("a.json"), before("a.json"), now("b.json")]):
                data = dashboard.measure(fetch=False)
                preview = dashboard.measure(ref="HEAD")
            self.assertEqual(data["subjects"], ["main", "a week ago", None])
            self.assertEqual((data["commit"], data["current"], data["preview"]), (dashboard.git("rev-parse", "HEAD~1"), False, None))
            # A branch before its merge says that it is one, and is measured without asking GitHub.
            self.assertEqual((preview["subjects"][0], preview["preview"], preview["current"]), ("a branch", "HEAD", True))

    def test_an_unreachable_github_is_no_failure(self):
        with patch.object(dashboard, "git", side_effect=subprocess.TimeoutExpired("git", 60)), patch("builtins.print"):
            self.assertFalse(dashboard.fetch_main())


class Server(unittest.TestCase):
    def setUp(self):
        self.server = dashboard.serve(0, fetch=False)
        Thread(target=self.server.serve_forever, daemon=True).start()
        self.addCleanup(self.server.server_close)
        self.addCleanup(self.server.shutdown)

    def get(self, path):
        connection = HTTPConnection("127.0.0.1", self.server.server_port, timeout=10)
        self.addCleanup(connection.close)
        connection.request("GET", path)
        response = connection.getresponse()
        return response.status, response.read()

    def test_a_failed_measurement_keeps_the_last_state(self):
        with patch.object(dashboard, "SECONDS", 0), patch.object(dashboard, "measure") as measure, redirect_stderr(StringIO()) as log:
            measure.side_effect = [RuntimeError("no Git"), {"subjects": ["x"]}, RuntimeError("no Git")]
            self.assertEqual([json.loads(self.get("/data.json")[1]) for _ in range(3)],
                             [{"error": True}, {"subjects": ["x"]}, {"subjects": ["x"], "error": True}])
        self.assertEqual(log.getvalue().count("RuntimeError: no Git"), 2)

    def test_the_state_is_measured_once_for_all_open_pages(self):
        with patch.object(dashboard, "measure", return_value={"subjects": []}) as measure:
            for _ in range(3):
                self.get("/data.json")
            measure.assert_called_once_with(False, None)

    def test_only_the_page_its_data_and_katex_are_served(self):
        self.assertEqual(self.get("/?kurs=physik"), (200, dashboard.PAGE.read_bytes()))
        with TemporaryDirectory() as folder:
            (Path(folder) / "dist").mkdir()
            (Path(folder) / "dist/katex.min.css").write_text("x")
            (Path(folder) / "secret.css").write_text("x")
            with patch.object(dashboard, "KATEX", Path(folder) / "dist"):
                self.assertEqual(self.get("/katex/katex.min.css"), (200, b"x"))
                for path in ("/katex/../secret.css", "/katex/none.css", "/katex/", "/dist/katex.min.css", "/lernfluss/"):
                    self.assertEqual(self.get(path)[0], 404, path)


class Page(unittest.TestCase):
    """Levels have the same titles, questions and colours as in the application."""

    def setUp(self):
        self.page, self.app = dashboard.PAGE.read_text(encoding="utf-8"), APP.read_text(encoding="utf-8")

    def test_titles_and_questions(self):
        levels = re.findall(r"^  \['(.+)', '(.+)'\],$", self.page.split("const LEVELS = [")[1].split("\n]\n")[0], re.M)
        titles = dict(re.findall(r"^      M(\d): '(.+)',$", self.app.split("titles: {")[1].split("}")[0], re.M))
        questions = dict(re.findall(r"^    M(\d): '(.+)',$", self.app.split("const criteria = {")[1].split("  en: {")[0], re.M))
        self.assertEqual((len(levels), len(titles), len(questions)), (10, 9, 9))
        for level, (title, question) in enumerate(levels[1:], start=1):
            self.assertEqual((title, question), (titles[str(level)], questions[str(level)]))
        self.assertIn(f"M0: '{levels[0][1]}'", self.app)

    def test_every_open_point_of_the_report_has_words(self):
        said = set(re.findall(r"^  (\w+): \['", self.page.split("const POINTS = {")[1].split("\n}\n")[0], re.M))
        reported = set(re.findall(r"(?:code: |names\(map\.\w+, |miss\(|\), )'(\w+)'", COURSES.read_text(encoding="utf-8")))
        self.assertGreater(len(reported), 20)
        # Three more come with a record that no longer holds, and three the page says itself.
        self.assertEqual(said, reported | {"changedRecord", "contentChanged", "notConfirmed"} | {"goalsOpen", "mapOpen", "open"})

    def test_colours(self):
        light, dark = self.page.split("@media (prefers-color-scheme:dark) {", 1)
        dark = dark.split("* {box-sizing", 1)[0]

        def colours(css):
            return {(level, name): value for level, rule in re.findall(r"\.m(\d) \{(.+?)\}", css)
                    for name, value in re.findall(r"--(\w+):(#\w{6})", rule)}

        expected = {}
        for level, classes in re.findall(r"^  M(\d): '(.*border-.+)',$", self.app, re.M):
            for theme, name, value in re.findall(r"(dark:)?(border|bg|text)-\[(#\w{6})\]", classes):
                expected[theme, level, {"border": "edge", "bg": "fill", "text": "text"}[name]] = value
        self.assertEqual({key[1:]: value for key, value in expected.items() if not key[0]}, colours(light))
        self.assertEqual({key[1:]: value for key, value in expected.items() if key[0]}, colours(dark))
        self.assertEqual(len({level for level, _ in colours(light)}), 10)


if __name__ == "__main__":
    unittest.main()
