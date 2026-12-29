# SPDX-License-Identifier: Apache-2.0
"""The goals as they were before their images got an English edition (Product Owner, 28 December 2026).

The English edition of a goal image is its English file and the English texts of its link. It has a reading of its own and
is bound in the register of its subject (scripts/goal_image_editions.mjs), which also keeps what the link said before.
Evidence that binds a whole goal or a whole catalog reads it without that edition. So it stays as it was recorded when an
image gets its English edition, and everything else of the goal is still bound.

The register also keeps the review status that 79 approved German images carried until 29 December 2026. The coach shows no
image with such a status ("candidate", "draft"), so they became "pilot". Nothing that was read has changed with it.
The same in TypeScript: app/scripts/lib/goalsBeforeEnglishImages.ts.
"""
import json
from pathlib import Path

REGISTERS = 'curricula/DE/Gymnasium/quality/goal-image-editions'


def former_english_texts(root):
    """What the image link of a goal said before, by goal: its English texts, None where it said nothing, and an earlier status."""
    former = {}
    for path in sorted((Path(root) / REGISTERS).glob('*.json')):
        register = json.loads(path.read_text())
        former |= {record['goalId']: record['formerTexts'] for record in register['images']}
        for goal_id, status in register.get('formerStatuses', {}).items():
            former[goal_id] = former.get(goal_id, {}) | {'reviewStatus': status}
    return former


def goal_before_english_image(goal, former):
    """A goal the registers do not name is returned as it is."""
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
