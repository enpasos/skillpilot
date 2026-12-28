# SPDX-License-Identifier: Apache-2.0
"""The goals as they were before their images got an English edition (Product Owner, 28 December 2026).

The English edition of a goal image is its English file and the English texts of its link. It has a reading of its own and
is bound in the register of its subject (scripts/goal_image_editions.mjs), which also keeps what the link said before.
Evidence that binds a whole goal or a whole catalog reads it without that edition. So it stays as it was recorded when an
image gets its English edition, and everything else of the goal is still bound.
The same in TypeScript: app/scripts/lib/goalsBeforeEnglishImages.ts.
"""
import json
from pathlib import Path

REGISTERS = 'curricula/DE/Gymnasium/quality/goal-image-editions'


def former_english_texts(root):
    """What the image link of a goal said in English before, by goal; None where it said nothing."""
    return {record['goalId']: record['formerTexts'] for path in sorted((Path(root) / REGISTERS).glob('*.json'))
            for record in json.loads(path.read_text())['images']}


def goal_before_english_image(goal, former):
    """A goal without an English edition of its image is returned as it is."""
    if goal.get('id') not in former or 'resourceLinks' not in goal:
        return goal
    texts, links = former[goal['id']], []
    for link in goal['resourceLinks']:
        if link.get('type') == 'goal-visualization':
            link = {key: value for key, value in link.items() if key not in ('urlEn', 'reviewStatusEn')} | texts
            link = {key: value for key, value in link.items() if value is not None or key not in texts}
        links.append(link)
    return dict(goal, resourceLinks=links)


def goals_before_english_images(catalog, root):
    """The catalog with other goal objects where an image has an English edition. The given catalog stays as it is."""
    former = former_english_texts(root)
    return dict(catalog, goals=[goal_before_english_image(goal, former) for goal in catalog['goals']])
