# SPDX-License-Identifier: Apache-2.0
"""Leave out the ordinary goals and card decks a course received after the earlier views were authored."""


def remove_course_goals(catalog, pins, sha256):
    """Take each added goal off a copied catalog. The caller's digest of the earlier catalog proves the rest unchanged."""
    if (not isinstance(pins, list) or not pins or any(set(row) != {'goalId', 'parentId', 'currentSha256'} for row in pins)
            or len({row['goalId'] for row in pins}) != len(pins)):
        raise ValueError('Invalid course goals')
    ids = {row['goalId'] for row in pins}
    goals = {goal['id']: goal for goal in catalog['goals']}
    for row in pins:
        key, goal = row['goalId'], goals.get(row['goalId'], {})
        parents = [g for g in catalog['goals'] if key in g.get('contains', [])]
        if (goal.get('type') != 'atomic' or goal.get('nodeKind', 'memory') != 'memory' or 'examData' in goal or goal.get('contains') != []
                or sha256(goal) != row['currentSha256'] or [g['id'] for g in parents] != [row['parentId']]
                or parents[0].get('type') != 'cluster' or parents[0]['contains'].count(key) != 1):
            raise ValueError('Invalid course goal: ' + key)
        parents[0]['contains'].remove(key)
    catalog['goals'] = [goal for goal in catalog['goals'] if goal['id'] not in ids]
    if any(ids & {*goal.get('contains', []), *goal.get('requires', [])} for goal in catalog['goals']):
        raise ValueError('An earlier goal needs an added course goal')
