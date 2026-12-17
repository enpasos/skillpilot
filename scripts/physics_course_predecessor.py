# SPDX-License-Identifier: Apache-2.0
"""Recover the Physics catalog used to author the previous national and Land courses."""
from copy import deepcopy
import hashlib
import json

from curriculum_learning_units import project_out_learning_units


QUANTUM_ASSESSMENT = 'b585ff81-6332-5d11-ae63-ee6a9928c00d'
DECKS = {'69f0038a-6e2b-55b5-8ff0-d2ea8852e793', '266b6cf8-d49d-5197-862c-9998fcf179a5'}


def catalog_before_physics_course(catalog, root):
    """Match both signed catalogs, keeping the live learning units and all assessment data."""
    delta = json.loads((root / 'app/scripts/config/physics-course-prerequisite-replay-20261217.json').read_text())

    def digest(value):
        body = json.dumps(project_out_learning_units(value), ensure_ascii=False, indent=2) + '\n'
        return hashlib.sha256(body.encode()).hexdigest()

    if digest(catalog) != delta['currentCatalogSha256WithoutLearningUnits']:
        raise ValueError('Unreviewed Physics course catalog')
    previous = deepcopy(catalog)
    goals = {goal['id']: goal for goal in previous['goals']}
    for goal_id, requires in delta['previousRequiresByGoalId'].items():
        goal = goals[goal_id]
        if (goal['type'] != 'atomic' or goal.get('nodeKind') != ('memory' if goal_id in DECKS else None)
                or (goal.get('examData') is not None) != (goal_id == QUANTUM_ASSESSMENT)
                or not isinstance(requires, list) or requires == goal['requires']):
            raise ValueError('Invalid Physics course prerequisite change: ' + goal_id)
        goal['requires'] = requires

    # The earlier hydrogen lesson also brought the Bohr postulates into the Bavarian projection.
    bohr = delta['bohrModelGoalId']
    jurisdictions = goals[bohr]['applicability']['jurisdiction']
    if goals[bohr]['type'] != 'atomic' or 'DE-BY' in jurisdictions:
        raise ValueError('Unexpected Physics applicability: ' + bohr)
    jurisdictions.append('DE-BY')
    jurisdictions.sort()

    changed = delta['previousRequiresByGoalId'].keys() | {bohr}
    for goal_id, fields in delta['previousTextByGoalId'].items():
        if (goal_id not in changed or not fields
                or not fields.keys() <= {'description', 'descriptionEn', 'titleEn'}
                or any(not isinstance(text, str) or goals[goal_id][k] == text for k, text in fields.items())):
            raise ValueError('Invalid earlier Physics wording: ' + goal_id)
        goals[goal_id].update(fields)
    if digest(previous) != delta['previousCatalogSha256WithoutLearningUnits']:
        raise ValueError('Physics course changes do not restore the previous catalog')
    return previous
