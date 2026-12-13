"""Reproduce the two JUnit runs with complete checkouts of both curricula."""

import argparse
import os
from pathlib import Path
import secrets
import subprocess
from tempfile import TemporaryDirectory


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("old", type=Path, help="repository with original motion assessment")
    parser.add_argument("split", type=Path, help="repository with separate movement assessments")
    args = parser.parse_args()
    with TemporaryDirectory(prefix="motion-r5-") as scratch:
        temp = Path(scratch).resolve()
        init = temp / "motion.gradle"
        init.write_text(
            """allprojects { project ->
    project.pluginManager.withPlugin("java") {
        project.sourceSets.test.java.srcDir(System.getenv("MOTION_R5_SOURCE"))
    }
}
""",
            encoding="utf-8",
        )
        env = dict(os.environ)
        env.update(
            MOTION_R5_SOURCE=str(Path(__file__).resolve().parent),
            MOTION_R5_ARCHIVE=str(temp / "pass.json"),
            MOTION_R5_KEY=secrets.token_hex(40),
        )
        for stage, repo in (("old", args.old), ("split", args.split)):
            subprocess.run(
                ["bash", "gradlew", "--no-daemon", "--no-build-cache", "--rerun-tasks",
                 "--init-script", str(init), "test", "--tests",
                 "com.skillpilot.backend.connectors.claude.v1.mcp.MotionStoredStateTest"],
                cwd=repo.resolve() / "backend",
                env={**env, "MOTION_R5_PHASE": stage},
                check=True,
            )
            print(f"PASS {stage}", flush=True)


if __name__ == "__main__":
    main()
