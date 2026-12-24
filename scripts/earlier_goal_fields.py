# SPDX-License-Identifier: Apache-2.0
"""What a goal said in an earlier catalog edition, for the replays that compare a recorded calendar with its own catalog."""

GOAL = {'requires', 'description', 'descriptionEn'}
# What a new drawing or a completed text may change. The title in the main language and the owner stay.
IMAGE = {'url', 'provider', 'license', 'description', 'altText', 'titleEn', 'descriptionEn', 'altTextEn'}


def _put_back(target, fields, allowed):
    if not fields or not fields.keys() <= allowed or any(
            key not in target or target[key] == value for key, value in fields.items()):
        return False
    for key, value in fields.items():
        if value is None:
            del target[key]
        else:
            target[key] = value
    return True


def restore_goal_fields(goals, previous):
    """Put back the edited fields of each goal. `image` holds those of its one image link, null for a field it did not have.

    The caller compares a digest of the whole earlier catalog afterwards, so a wrong value never passes.
    """
    rows = {goal['id']: goal for goal in goals}
    for goal_id, fields in previous.items():
        own = {key: value for key, value in fields.items() if key != 'image'}
        goal = rows.get(goal_id, {})
        images = [link for link in goal.get('resourceLinks', []) if link.get('type') == 'goal-visualization']
        if (not fields or (own and not _put_back(goal, own, GOAL))
                or ('image' in fields and not (len(images) == 1 and _put_back(images[0], fields['image'], IMAGE)))):
            raise ValueError('Invalid earlier goal: ' + goal_id)
