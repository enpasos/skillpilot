import argparse
import os
import re
import shutil
from pathlib import Path

# The originals still back sealed evidence. They are never runtime decks.
RETIRED_DECK_FILES = {
    f"mit_ocw_18_06_ch{chapter}_deck{suffix}.json"
    for chapter in range(1, 11)
    for suffix in ("", "_en")
}
DECK_PATTERN = re.compile(r"_deck([._][a-z]{2})?\.json$", re.IGNORECASE)


def deploy_decks(backend_only=False):
    project_root = Path(__file__).resolve().parents[1]
    curricula_dir = project_root / "curricula"
    targets = [project_root / "backend/src/main/resources/static/data"]
    if not backend_only:
        targets.append(project_root / "app/public/data")

    # Match DeckResourceService: skip evidence trees and take the first live
    # source path in lexical order when several courses use the same filename.
    sources = {}
    for root, dirs, files in os.walk(curricula_dir):
        if "quality" in dirs:
            dirs.remove("quality")
        directory = Path(root)
        if directory.name != "json":
            continue
        for name in files:
            if name in RETIRED_DECK_FILES or not DECK_PATTERN.search(name):
                continue
            source = directory / name
            if name not in sources or source.as_posix() < sources[name].as_posix():
                sources[name] = source

    for target in targets:
        target.mkdir(parents=True, exist_ok=True)
        for name in RETIRED_DECK_FILES:
            (target / name).unlink(missing_ok=True)
        for name, source in sorted(sources.items()):
            shutil.copy2(source, target / name)
        print(f"Deployed {len(sources)} curriculum decks to {target}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Publish curriculum decks")
    parser.add_argument("--backend-only", action="store_true",
                        help="Publish directly into the built backend static assets")
    deploy_decks(backend_only=parser.parse_args().backend_only)
