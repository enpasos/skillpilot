#!/usr/bin/env python3
"""Keep protocol files out of the review folders.

A file added to a review folder must be an input: a tracked file outside these
folders names its full path, code names its folder or the last two parts of its path,
or a changed file named there names it.
Logs, copies, candidates and superseded states belong into tmp/ or CI artifacts;
Git history keeps what was committed before. See AGENTS.md, section 9.

Usage: check_review_evidence_inflow.py BASE [HEAD]
"""

import re
import subprocess
import sys

QUALITY = "curricula/DE/Gymnasium/quality/"
DESCRIPTION = QUALITY + "goal-description-review/"
FOLDERS = (QUALITY + "goal-evidence/", QUALITY + "goal-visualization-review/", DESCRIPTION, "qa-artifacts/")
CODE = [":(top)scripts", ":(top)app/scripts", ":(top)backend/src"]
MAX_BYTES = 5 * 1024 * 1024
# The description-review validators open these by their fixed name beside a registered resolution index.
DESCRIPTION_INPUT = re.compile(
    r"(description-review-(campaign|input)|review-bundle-manifest|dual-summary"
    r"|(synthesis-decisions|resolution-index)[\w.-]*|[\w.-]+\.(resolution|config|run))\.json|[\w.-]+\.jsonl"
)


def git(*arguments, accept=(0,)):
    result = subprocess.run(["git", "-c", "core.quotepath=off", *arguments], capture_output=True)
    if result.returncode not in accept:
        raise SystemExit(result.stderr.decode() or f"git {arguments[0]} failed")
    return result.stdout.decode("utf-8", "replace")


def paths(base, head, kinds):
    return [p for p in git("diff", "--no-renames", "--name-only", "-z", f"--diff-filter={kinds}", base, head).split("\0") if p]


def named_in(head, wanted, pathspecs):
    """The wanted paths whose full text occurs in a file selected by the pathspecs."""
    if not wanted or not pathspecs:
        return set()
    patterns = [option for path in sorted(wanted) for option in ("-e", path)]
    text = git("grep", "-hIF", *patterns, head, "--", *pathspecs, accept=(0, 1))
    return {path for path in wanted if re.search(re.escape(path) + r"/?(?![\w/-]|\.\w)", text)}


def refused(base, head):
    changed = [p for p in paths(base, head, "AM") if p.startswith(FOLDERS)]
    added = [p for p in paths(base, head, "A") if p.startswith(FOLDERS)]
    outside = [":/", ":(exclude,top)docs", ":(exclude,top)*.md", ":(exclude,top)app/public",
               ":(exclude,top)curricula/DE/Gymnasium/visualizations/**/*.[pjs][npv]g", *(f":(exclude,top){f}" for f in FOLDERS)]
    roots = set()
    for start in range(0, len(changed), 200):
        roots |= named_in(head, set(changed[start:start + 200]), outside)
    findings = []
    open_paths = {p for p in added if p not in roots
                  and not (p.startswith(DESCRIPTION) and DESCRIPTION_INPUT.fullmatch(p.rsplit("/", 1)[-1]))}
    folders = named_in(head, {p.rsplit("/", 1)[0] for p in open_paths}, CODE)
    tails = named_in(head, {"/".join(p.split("/")[-2:]) for p in open_paths}, CODE)
    open_paths = {p for p in open_paths
                  if p.rsplit("/", 1)[0] not in folders and "/".join(p.split("/")[-2:]) not in tails}
    open_paths -= named_in(head, open_paths, [f":(top,literal){p}" for p in sorted(roots)])
    findings += [(p, "no file outside the review folders names it") for p in sorted(open_paths)]
    for path in added:
        if path not in open_paths and int(git("cat-file", "-s", f"{head}:{path}")) > MAX_BYTES:
            findings.append((path, "larger than 5 MiB"))
    return len(added), findings


def main(arguments):
    if len(arguments) not in (1, 2):
        raise SystemExit(__doc__)
    count, findings = refused(arguments[0], arguments[1] if len(arguments) == 2 else "HEAD")
    for path, reason in findings[:50]:
        print(f"{path}: {reason}")
    if findings:
        print(f"\n{len(findings)} of {count} files added to the review folders are no input of a check.")
        print("Leave protocols, copies and candidates in tmp/ and commit only the result that a register or config names.")
        print("If a check needs one of these files, name its full path in the register, config or script that uses it.")
        return 1
    print(f"Review folders: {count} added files, all of them inputs.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv[1:]))
