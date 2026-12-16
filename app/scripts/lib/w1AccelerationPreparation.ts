import assert from 'node:assert/strict'

// Measured atomic prerequisite changes after the vector, H2 and #428 revisions.
// These deltas bind graph membership only. They confer no review, credit or scope.
const meanAcceleration = '19872eeb-cfb0-5251-9a54-faaccb780fe1'
const functions = [
  '09f47964-2cd0-410e-93ee-9632b582fc91', // functions and representations
  '71cec9fb-3751-4d61-8b34-c5adbbf6e5f2', // mathematics orientation
  'c65ecabf-d00b-4e2d-99ae-b64692325ffb', // evaluate functions
]
const motionLaws = [
  'e4b38061-1f28-43ad-8371-a3e7c0e81856', // constant acceleration
  '1e459a1b-4159-5049-84eb-9928129c1610', // displacement from area
  'bf8517a9-142b-5789-826a-767f3b277998', // average and instantaneous velocity
]
const areas = [
  '87c55be5-06a9-41e2-a0d4-c60f7c8b8078',
  'd98849c7-bd0b-50d4-90aa-6293a3adb211',
]
const perimeterAndArea = 'd6c3fb37-ece6-5b56-9221-1eeb21845877'
const substitution = {
  added: [meanAcceleration, 'a6469c01-6ca3-5eb2-a82c-94f3d0560b32', 'c9112f89-ffaf-40f3-af1f-86a04b5ad4ee'],
  removed: functions,
}
const force = { added: [meanAcceleration], removed: [...functions, ...motionLaws] }
const balance = { added: [meanAcceleration], removed: [...force.removed, ...areas, perimeterAndArea] }
const changes = new Map<string, { added: string[]; removed: string[] }>([
  ['a8dc0290-9f80-5763-8943-e16b8d2aa860', substitution],
  ['f41e4e30-794e-5ce4-ba5e-cc72712cd691', substitution],
  ['b1808b4c-5e02-5e1f-831f-47ee126e00ee', {
    added: [meanAcceleration, 'd658e26a-e351-4bca-824e-f346deaa87c5'], // powers
    removed: [...force.removed, ...areas],
  }],
  ['b637582c-a618-5698-817a-8d7bd1fa05f6', balance],
  ['68061652-d617-5e51-8d2a-1c686c3c49df', force],
  ['72649cf5-893c-5f03-88bd-a2497171d434', force],
  ['be6d4895-65ab-545b-8df9-84e5a308a5e3', force],
  ['198bfc8c-25f7-5a02-8618-47650ce36d14', balance],
  ['7c0b94b9-2af7-59d4-bfae-278a3418f6a8', {
    // Projectile motion, reference frames and planar vectors.
    added: [meanAcceleration, 'fbecbd60-5db3-51e8-94be-d66b066ffa06', '0fee53f2-1c02-5b12-9b6c-aa9fa462d921',
      '3b6fa042-af1e-5c48-a9d0-798a2ab876d0', 'bffb05f4-9887-54d8-99f0-5ec670e8e04c',
      '06194412-59dc-5768-96e0-71ca206b473c', '68c90ba6-c438-463c-9a53-cf61062d416a',
      '89a8cf15-7ba4-46c1-b1dc-fd161b20d9c2'],
    removed: functions,
  }],
  ['8a1d4093-9832-5010-b1ca-9d32d8c05afa', {
    added: [meanAcceleration, 'b77a7e93-22f9-5722-a4cc-f18a149ab030'], // directed quantities
    removed: motionLaws,
  }],
  ['6ba2e47f-7e88-5d30-8f1a-3f4b4f785ca1', {
    added: [meanAcceleration],
    removed: [...motionLaws, ...areas, perimeterAndArea],
  }],
])

export function w1AccelerationClosureIds(goalId: string, previous: readonly string[]): string[] {
  const change = changes.get(goalId)
  assert(change, goalId)
  const { added, removed } = change
  assert.equal(new Set([...added, ...removed]).size, added.length + removed.length, goalId)
  const ids = new Set(previous)
  assert.equal(ids.size, previous.length, goalId)
  for (const id of removed) assert(ids.delete(id), `${goalId}: expected previous prerequisite ${id}`)
  for (const id of added) {
    assert(!ids.has(id), `${goalId}: prerequisite ${id} must be new`)
    ids.add(id)
  }
  return [...ids].sort()
}
