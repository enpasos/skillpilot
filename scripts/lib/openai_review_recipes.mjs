import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'

const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/u
const structureId = /^composition:[a-z0-9-]+:structure:[a-z0-9-]+$/u

function fields(object, names, label) {
  assert.deepEqual(Object.keys(object).sort(), names.sort(), label)
}

// Keep the approved wording and the exact preparation together. Updating the
// binding is an explicit re-review of both. The five real-catalog tests exercise
// the independent first-context and subsequent learning assertions.
export function reviewRecipeBinding(testCase, fixture, recipe) {
  const values = [testCase.id, testCase.title, testCase.reviewPageDe, fixture.description, fixture.steps, fixture.expectedStart, recipe]
  return createHash('sha256').update(JSON.stringify(values, null, 2) + '\n').digest('hex')
}

export function validateReviewRecipes(recipes, suite) {
  const positive = suite.cases.filter(entry => entry.portal && entry.kind === 'positive')
  fields(recipes, positive.map(entry => entry.id), 'Only positive portal cases have recipes')
  for (const testCase of positive) {
    const { id, reviewPageDe } = testCase
    fields(reviewPageDe, ['title', 'preparedState'], id + ' German copy')
    for (const value of Object.values(reviewPageDe)) assert.ok(typeof value === 'string' && value.trim(), id)
    const fixture = suite.fixtures[testCase.fixture]
    const recipe = recipes[id]
    fields(recipe, ['language', 'curriculumId', 'personalization', 'preferences', 'scopeGoalIds', 'activeGoalId'], id)
    assert.equal(fixture.freshLearner, true, id)
    assert.ok(['de', 'en'].includes(recipe.language), id)
    assert.ok(fixture.description.startsWith(recipe.language === 'en' ? 'English ' : 'German '), id + ' fixture language')
    assert.match(recipe.curriculumId, uuid)
    const { personalization, preferences } = recipe
    if (personalization !== null) {
      fields(personalization, ['jurisdiction', 'durationModel', 'stage', 'subjectId', 'course'], id)
      assert.match(personalization.jurisdiction, /^DE-[A-Z]{2}$/u)
      assert.match(personalization.durationModel, /^G[89]$/u)
      assert.ok(['SekI', 'SekII'].includes(personalization.stage), id)
      assert.match(personalization.subjectId, uuid)
      assert.ok(['GK', 'LK'].includes(personalization.course), id)
      assert.ok(fixture.description.includes(personalization.course), id + ' fixture course')
      assert.ok(fixture.description.includes(personalization.durationModel), id + ' fixture duration')
    }
    fields(preferences, ['autoPilot', 'followLearningPlans', 'learningStrategy', 'showGoalVisualizationsInChat'], id)
    assert.equal(typeof preferences.autoPilot, 'boolean', id)
    assert.equal(typeof preferences.showGoalVisualizationsInChat, 'boolean', id)
    assert.equal(preferences.followLearningPlans, false, id)
    assert.equal(preferences.learningStrategy, 'SEQUENTIAL', id)
    assert.ok(Array.isArray(recipe.scopeGoalIds) && recipe.scopeGoalIds.length <= 1, id)
    for (const scope of recipe.scopeGoalIds) assert.ok(uuid.test(scope) || structureId.test(scope), id)
    if (recipe.activeGoalId !== null) assert.match(recipe.activeGoalId, uuid)
    assert.equal(fixture.reviewRecipeBinding, reviewRecipeBinding(testCase, fixture, recipe),
      id + ' preparation or reviewer wording changed; verify the recipe against its fixture and first-context test')
  }
}
