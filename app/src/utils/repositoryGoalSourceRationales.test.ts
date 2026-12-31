import assert from 'node:assert/strict'
import { loadRepositoryGoalSourceRationale, resetRepositoryGoalSourceRationaleCacheForTests } from './repositoryGoalSourceRationales'

// Each file describes all goals of one subject and has more than 30 MB, so nobody may load a file that is not needed.
const MATHEMATICS = '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced'
const PHYSICS = '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a'
const files: Record<string, unknown> = {
  '/data/goal-source-rationales-math-public.json': { items: [{ goal: { id: 'derivative', title: 'Ableitung' } }, { goal: { id: 'integral' } }] },
  '/data/goal-source-rationales-physics-public.json': { items: [{ goal: { id: 'force', title: 'Kraft' } }] },
}

const originalFetch = globalThis.fetch
const requested: string[] = []
globalThis.fetch = async (input) => {
  requested.push(String(input))
  const file = files[String(input)]
  return file ? new Response(JSON.stringify(file)) : new Response('', { status: 404 })
}

try {
  resetRepositoryGoalSourceRationaleCacheForTests()
  assert.equal(await loadRepositoryGoalSourceRationale({ id: 'reaction', landscapeId: 'chemistry' }), null, 'a subject without a file has no reason to show')
  assert.equal(await loadRepositoryGoalSourceRationale({ id: 'derivative' }), null, 'a goal without a subject asks for nothing')
  assert.deepEqual(requested, [], 'neither of them loads a file')

  const [derivative, integral] = await Promise.all(['derivative', 'integral'].map(id => loadRepositoryGoalSourceRationale({ id, landscapeId: MATHEMATICS })))
  assert.equal(derivative?.goal?.title, 'Ableitung')
  assert.equal(integral?.goal?.id, 'integral')
  assert.equal(await loadRepositoryGoalSourceRationale({ id: 'force', landscapeId: MATHEMATICS }), null)
  assert.deepEqual(requested, ['/data/goal-source-rationales-math-public.json'], 'the goals of a subject share one file, the other subject is not loaded')

  assert.equal((await loadRepositoryGoalSourceRationale({ id: 'force', landscapeId: PHYSICS }))?.goal?.title, 'Kraft')
  assert.deepEqual(requested.slice(1), ['/data/goal-source-rationales-physics-public.json'], 'a goal of Physics loads the file of Physics')
} finally {
  globalThis.fetch = originalFetch
  resetRepositoryGoalSourceRationaleCacheForTests()
}

console.log('Reasons of the goals: each goal loads only the file of its own subject, once.')
