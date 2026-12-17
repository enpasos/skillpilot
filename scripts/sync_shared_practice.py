# SPDX-License-Identifier: Apache-2.0
"""Project bilingual shared exercises into the existing, locally scoped unit slots."""
import argparse
import json
from pathlib import Path


def project(root: Path, destination: Path | None) -> list[str]:
    catalog = json.loads((root / "unit-learning-materials.json").read_bytes())
    materials = {}
    for name in catalog["materials"]:
        path = (root / name).resolve()
        if path != root / name or not path.is_relative_to(root) or name in materials:
            raise ValueError(f"Invalid material path {name}")
        materials[name] = json.loads(path.read_bytes())
    sources = {}
    for selection in catalog.get("sharedUnitExercises", []):
        owner = materials[selection["material"]]
        for goal in selection["goalIds"]:
            source, = (ex for ex in owner["exercises"] if ex["goalId"] == goal)
            key = owner["unit"]["landscapeId"], goal
            if key in sources or source.get("requiredForRegularLearning"):
                raise ValueError(f"Expected a single optional source for {goal}")
            sources[key] = {language: source[language] for language in ("de", "en")}
    changed = []
    for name, material in materials.items():
        updated = False
        for item in material.get("exercises", []):
            canonical = sources.get((material["unit"]["landscapeId"], item["goalId"]))
            if canonical and any(item[lang] != value for lang, value in canonical.items()):
                # Keep the existing identity and local requiredForRegularLearning.
                item.update(canonical)
                updated = True
        if updated:
            changed.append(name)
            if destination:
                path = destination / name
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_text(json.dumps(material, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    return changed


if __name__ == "__main__":
    cli = argparse.ArgumentParser(description=__doc__)
    cli.add_argument("--write", action="store_true")
    args = cli.parse_args()
    root = Path(__file__).resolve().parents[1] / "curricula"
    updates = project(root, root if args.write else None)
    if updates:
        print(*updates, sep="\n")
        if not args.write:
            raise SystemExit("Run with --write to refresh the projected exercises.")
