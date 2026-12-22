"""MkDocs hook: keep every page listed in docs/archive/index.md out of the site search.

The archive page is the only list. Archived files stay byte-identical, because
evidence in the repository names them, so the setting is applied to the page
metadata at build time instead of being written into the files.
"""

import posixpath
import re

ARCHIVE_INDEX = "archive/index.md"
# Links outside the lists point to the present state and stay searchable.
LIST_LINK = re.compile(r"^- \[.*\]\(([^)#\s]+\.md)\)\s*$", re.MULTILINE)


def archived_paths(markdown):
    base = posixpath.dirname(ARCHIVE_INDEX)
    return {posixpath.normpath(posixpath.join(base, target)) for target in LIST_LINK.findall(markdown)}


_archived = set()


def on_files(files, config):
    _archived.clear()
    _archived.update(archived_paths(files.get_file_from_path(ARCHIVE_INDEX).content_string))
    return files


def on_page_markdown(markdown, page, config, files):
    if page.file.src_uri in _archived:
        page.meta["search"] = {**(page.meta.get("search") or {}), "exclude": True}
    return markdown
