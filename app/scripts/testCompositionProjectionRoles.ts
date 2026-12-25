import assert from 'node:assert/strict'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import type { UiGoal } from '../src/goalTypes'
import { normalizeLandscape, type LandscapeEntry } from '../src/hooks/useLandscapes'
import type { LearningGoal, SkillLandscape } from '../src/landscapeTypes'
import { collectMemoryVisibilityReport } from './memoryCardReview'
import {
  collectCompositionProjectionRoleGoalIds,
  compileCompositionView,
  getCompositionProjectionRole,
  type CompositionView,
  type CompositionStructureNode,
  type CompositionViewNode,
  type CompiledCompositionPreviewNode,
} from '../src/utils/authoring/compositionViewAuthoring'
import type { CanonicalAuthoringLandscape } from '../src/utils/authoring/canonicalAuthoring'
import {
  applyCompositionViewProjection,
  compositionViewExposesGoal,
} from '../src/utils/compositionViewRuntime'
import { applyGoalPlacementProjection } from '../src/utils/goalPlacementProjection'
import { normalizeLearnerProjectedEntries } from '../src/utils/learnerTreeProjection'
import './testHessePhysicsTree'
import { publishedMathGoalById } from './testHessenMathQ21Scope'

const createGoal = (
  id: string,
  title: string,
  contains: string[] = [],
  requires: string[] = [],
): UiGoal => ({
  id,
  title,
  description: title,
  phase: 'GLOBAL',
  themenfeld: '',
  area: '',
  level: 1,
  core: true,
  weight: 1,
  leitideen: [],
  kompetenzen: [],
  sourceRef: '',
  requires,
  effectiveRequires: [...requires],
  inheritedRequires: [],
  contains,
  examples: [],
  tags: id === 'ROOT' ? ['root'] : [],
  type: contains.length > 0 ? 'cluster' : 'atomic',
  nodeKind: 'tutor',
})

const goals = [
  createGoal('ROOT', 'Root', [
    'TARGET',
    'SUPPORT_CLUSTER',
    'SHARED',
    'TARGET_BRANCH',
    'PREREQUISITE_BRANCH',
  ]),
  createGoal('TARGET', 'Target', [], ['SUPPORT_CLUSTER']),
  createGoal('SUPPORT_CLUSTER', 'Support cluster', ['SUPPORT_CHILD']),
  createGoal('SUPPORT_CHILD', 'Support child'),
  createGoal('SHARED', 'Shared'),
  createGoal('TARGET_BRANCH', 'Target branch', ['DEEPER_PREREQUISITE', 'DIRECT_PREREQUISITE']),
  createGoal('DEEPER_PREREQUISITE', 'Deeper prerequisite', ['DEEPER_PREREQUISITE_CHILD']),
  createGoal('DEEPER_PREREQUISITE_CHILD', 'Deeper prerequisite child'),
  createGoal('DIRECT_PREREQUISITE', 'Direct prerequisite'),
  createGoal('PREREQUISITE_BRANCH', 'Prerequisite branch', ['DEEPER_TARGET']),
  createGoal('DEEPER_TARGET', 'Deeper target', ['DEEPER_TARGET_CHILD']),
  createGoal('DEEPER_TARGET_CHILD', 'Deeper target child'),
]

const entry: LandscapeEntry = {
  meta: {
    landscapeId: 'TEST',
    locale: 'de',
    title: 'Test',
    description: 'Test landscape',
    goals: [],
  },
  goals,
}

const canonicalLandscape: CanonicalAuthoringLandscape = {
  landscapeId: 'TEST',
  title: 'Test',
  goals: goals.map((goal) => ({
    id: goal.id,
    title: goal.title,
    description: goal.description,
    phase: goal.phase,
    area: goal.area,
    level: goal.level,
    core: goal.core,
    weight: goal.weight,
    requires: [...goal.requires],
    contains: [...goal.contains],
    tags: [...(goal.tags ?? [])],
    type: goal.type,
    semanticKind: goal.id === 'SUPPORT_CLUSTER'
      ? 'curricularArea'
      : goal.contains.length > 0
        ? 'programStructure'
        : 'curricularAtomic',
  })),
}

const view: CompositionView = {
  viewId: 'projection-role-test',
  landscapeId: 'TEST',
  scope: {
    schoolForm: 'Gymnasium',
    stage: 'Sekundarstufe II',
  },
  rootNodes: [
    {
      kind: 'structure',
      id: 'scope',
      label: 'Scope',
      children: [
        { kind: 'goalEntry', goalId: 'TARGET' },
        {
          kind: 'canonicalSubtree',
          goalId: 'SUPPORT_CLUSTER',
          projectionRole: 'prerequisiteOnly',
        },
        {
          kind: 'goalEntry',
          goalId: 'SUPPORT_CHILD',
          projectionRole: 'target',
        },
        {
          kind: 'goalEntry',
          goalId: 'SHARED',
          projectionRole: 'prerequisiteOnly',
        },
        {
          kind: 'goalEntry',
          goalId: 'SHARED',
          projectionRole: 'target',
        },
      ],
    },
  ],
}

const collectPreviewGoalIds = (
  nodes: CompiledCompositionPreviewNode[],
  result: Set<string> = new Set<string>(),
): Set<string> => {
  nodes.forEach((node) => {
    if (node.sourceGoalId) result.add(node.sourceGoalId)
    collectPreviewGoalIds(node.children, result)
  })
  return result
}

const collectReachableGoalIds = (projectedEntry: LandscapeEntry): Set<string> => {
  const goalById = new Map(projectedEntry.goals.map((goal) => [goal.id, goal]))
  const reachable = new Set<string>()
  const visit = (goalId: string) => {
    if (reachable.has(goalId)) return
    reachable.add(goalId)
    ;(goalById.get(goalId)?.contains ?? []).forEach(visit)
  }
  projectedEntry.goals
    .filter((goal) => (goal.tags ?? []).includes('root'))
    .forEach((goal) => visit(goal.id))
  return reachable
}

const firstNode = view.rootNodes[0]
assert.equal(firstNode.kind, 'structure')
if (firstNode.kind !== 'structure') {
  throw new Error('Expected structure node.')
}
const defaultTargetNode = firstNode.children[0]
assert.equal(defaultTargetNode.kind, 'goalEntry')
if (defaultTargetNode.kind !== 'goalEntry') {
  throw new Error('Expected goalEntry node.')
}
assert.equal(
  getCompositionProjectionRole(defaultTargetNode),
  'target',
  'A missing projectionRole must remain backwards-compatible and mean target.',
)

assert.equal(compositionViewExposesGoal([entry], view, 'TARGET'), true)
assert.equal(compositionViewExposesGoal([entry], view, 'SUPPORT_CLUSTER'), false)
assert.equal(
  compositionViewExposesGoal([entry], view, 'SUPPORT_CHILD'),
  true,
  'An explicit target must win over an inherited prerequisiteOnly role.',
)
assert.equal(
  compositionViewExposesGoal([entry], view, 'SHARED'),
  true,
  'An explicit target must win when the same goal is also prerequisiteOnly.',
)

const [projectedEntry] = applyCompositionViewProjection([entry], view)
assert.ok(projectedEntry)
const projectedGoalIds = new Set(projectedEntry.goals.map((goal) => goal.id))
goals.forEach((goal) => {
  assert.equal(
    projectedGoalIds.has(goal.id),
    true,
    `Projection roles must retain the stable canonical goal ID ${goal.id}.`,
  )
})
assert.deepEqual(
  projectedEntry.goals.find((goal) => goal.id === 'TARGET')?.requires,
  ['SUPPORT_CLUSTER'],
  'A support-only prerequisite must remain in requires.',
)
assert.deepEqual(
  projectedEntry.goals.find((goal) => goal.id === 'TARGET')?.effectiveRequires,
  ['SUPPORT_CLUSTER'],
  'A support-only prerequisite must remain in effectiveRequires.',
)

const reachableGoalIds = collectReachableGoalIds(projectedEntry)
assert.equal(reachableGoalIds.has('TARGET'), true)
assert.equal(reachableGoalIds.has('SUPPORT_CLUSTER'), false)
assert.equal(reachableGoalIds.has('SUPPORT_CHILD'), true)
assert.equal(reachableGoalIds.has('SHARED'), true)
assert.deepEqual(
  entry.goals.find((goal) => goal.id === 'ROOT')?.contains,
  [
    'TARGET',
    'SUPPORT_CLUSTER',
    'SHARED',
    'TARGET_BRANCH',
    'PREREQUISITE_BRANCH',
  ],
  'Applying a view must not mutate the canonical input landscape.',
)

const compiled = compileCompositionView(view, canonicalLandscape)
assert.deepEqual(
  compiled.findings.filter((finding) => finding.severity === 'error'),
  [],
)
const previewGoalIds = collectPreviewGoalIds(compiled.compiledRootNodes)
assert.equal(previewGoalIds.has('TARGET'), true)
assert.equal(previewGoalIds.has('SUPPORT_CLUSTER'), false)
assert.equal(previewGoalIds.has('SUPPORT_CHILD'), true)
assert.equal(previewGoalIds.has('SHARED'), true)

const specificityView: CompositionView = {
  viewId: 'projection-role-specificity-test',
  landscapeId: 'TEST',
  scope: {
    schoolForm: 'Gymnasium',
    stage: 'Sekundarstufe II',
  },
  rootNodes: [
    {
      kind: 'structure',
      id: 'specificity-scope',
      label: 'Specificity scope',
      children: [
        {
          kind: 'landscapeEntry',
          landscapeId: 'TEST',
        },
        {
          kind: 'canonicalSubtree',
          goalId: 'TARGET_BRANCH',
        },
        {
          kind: 'canonicalSubtree',
          goalId: 'DEEPER_PREREQUISITE',
          projectionRole: 'prerequisiteOnly',
        },
        {
          kind: 'goalEntry',
          goalId: 'DIRECT_PREREQUISITE',
          projectionRole: 'prerequisiteOnly',
        },
        {
          kind: 'canonicalSubtree',
          goalId: 'PREREQUISITE_BRANCH',
          projectionRole: 'prerequisiteOnly',
        },
        {
          kind: 'canonicalSubtree',
          goalId: 'DEEPER_TARGET',
          projectionRole: 'target',
        },
      ],
    },
  ],
}

assert.equal(
  compositionViewExposesGoal([entry], specificityView, 'TARGET_BRANCH'),
  true,
  'A canonical target subtree must override the broad landscape target without changing its role.',
)
assert.equal(
  compositionViewExposesGoal([entry], specificityView, 'DEEPER_PREREQUISITE'),
  false,
  'A deeper prerequisiteOnly subtree must override a shallower target subtree.',
)
assert.equal(
  compositionViewExposesGoal([entry], specificityView, 'DEEPER_PREREQUISITE_CHILD'),
  false,
  'The more specific prerequisiteOnly role must apply to all descendants of that subtree.',
)
assert.equal(
  compositionViewExposesGoal([entry], specificityView, 'DIRECT_PREREQUISITE'),
  false,
  'A direct prerequisiteOnly goalEntry must override inherited target roles.',
)
assert.equal(
  compositionViewExposesGoal([entry], specificityView, 'PREREQUISITE_BRANCH'),
  false,
  'A canonical prerequisiteOnly subtree must override the broad landscape target.',
)
assert.equal(
  compositionViewExposesGoal([entry], specificityView, 'DEEPER_TARGET'),
  true,
  'A deeper target subtree must override a shallower prerequisiteOnly subtree.',
)
assert.equal(
  compositionViewExposesGoal([entry], specificityView, 'DEEPER_TARGET_CHILD'),
  true,
  'The more specific target role must apply to all descendants of that subtree.',
)

const specificityCompilation = compileCompositionView(
  specificityView,
  canonicalLandscape,
  canonicalLandscape,
  new Map([['TEST', canonicalLandscape]]),
)
assert.deepEqual(
  specificityCompilation.findings.filter((finding) => finding.severity === 'error'),
  [],
)
const specificityPreviewGoalIds = collectPreviewGoalIds(
  specificityCompilation.compiledRootNodes,
)
assert.equal(specificityPreviewGoalIds.has('TARGET_BRANCH'), true)
assert.equal(specificityPreviewGoalIds.has('DEEPER_PREREQUISITE'), false)
assert.equal(specificityPreviewGoalIds.has('DEEPER_PREREQUISITE_CHILD'), false)
assert.equal(specificityPreviewGoalIds.has('DIRECT_PREREQUISITE'), false)
assert.equal(specificityPreviewGoalIds.has('PREREQUISITE_BRANCH'), false)
assert.equal(specificityPreviewGoalIds.has('DEEPER_TARGET'), true)
assert.equal(specificityPreviewGoalIds.has('DEEPER_TARGET_CHILD'), true)

const [specificityProjectedEntry] = applyCompositionViewProjection([entry], specificityView)
assert.ok(specificityProjectedEntry)
const specificityReachableGoalIds = collectReachableGoalIds(specificityProjectedEntry)
assert.equal(specificityReachableGoalIds.has('TARGET_BRANCH'), true)
assert.equal(specificityReachableGoalIds.has('DEEPER_PREREQUISITE'), false)
assert.equal(specificityReachableGoalIds.has('DEEPER_PREREQUISITE_CHILD'), false)
assert.equal(specificityReachableGoalIds.has('DIRECT_PREREQUISITE'), false)
assert.equal(specificityReachableGoalIds.has('PREREQUISITE_BRANCH'), false)
assert.equal(specificityReachableGoalIds.has('DEEPER_TARGET'), true)
assert.equal(specificityReachableGoalIds.has('DEEPER_TARGET_CHILD'), true)
goals.forEach((goal) => {
  assert.equal(
    specificityProjectedEntry.goals.some((candidate) => candidate.id === goal.id),
    true,
    `Specificity projection must retain the stable canonical goal ID ${goal.id}.`,
  )
})

const invalidView = {
  ...view,
  rootNodes: [
    {
      kind: 'goalEntry',
      goalId: 'TARGET',
      projectionRole: 'visible',
    },
  ],
} as unknown as CompositionView
const invalidResult = compileCompositionView(invalidView, canonicalLandscape)
assert.equal(
  invalidResult.findings.some((finding) => finding.code === 'CPV-008' && finding.severity === 'error'),
  true,
  'Unknown projection roles must be rejected by the composition-view validator.',
)

const opaqueCurricularAreaView: CompositionView = {
  viewId: 'opaque-curricular-area-test',
  landscapeId: 'TEST',
  scope: {
    schoolForm: 'Gymnasium',
    stage: 'Sekundarstufe II',
  },
  rootNodes: [
    {
      kind: 'goalEntry',
      goalId: 'SUPPORT_CLUSTER',
    },
  ],
}
const opaqueCurricularAreaResult = compileCompositionView(
  opaqueCurricularAreaView,
  canonicalLandscape,
)
assert.equal(
  opaqueCurricularAreaResult.findings.some(
    (finding) => finding.code === 'CPV-009' && finding.severity === 'error',
  ),
  true,
  'A reviewed curricularArea cluster must not be exposed as an opaque goalEntry.',
)

const canonicalMath = JSON.parse(
  readFileSync(
    new URL(
      '../../curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json',
      import.meta.url,
    ),
    'utf8',
  ),
) as SkillLandscape
const hesseSekundarstufeTwoLkView = JSON.parse(
  readFileSync(
    new URL(
      '../../curricula/DE/Gymnasium/composition-views/mathematik/de-he-sekii-lk.view.json',
      import.meta.url,
    ),
    'utf8',
  ),
) as CompositionView

const collectCompositionStructures = (
  nodes: CompositionViewNode[],
): CompositionStructureNode[] => nodes.flatMap((node) => (
  node.kind === 'structure'
    ? [node, ...collectCompositionStructures(node.children)]
    : []
))

const hesseMathematicsViewsWithQ2Supplements = [
  'de-he-gk-g8.view.json',
  'de-he-gk-g9.view.json',
  'de-he-gk.view.json',
  'de-he-lk-g8.view.json',
  'de-he-lk-g9.view.json',
  'de-he-lk.view.json',
  'de-he-sekii-gk.view.json',
  'de-he-sekii-lk.view.json',
]

hesseMathematicsViewsWithQ2Supplements.forEach((viewFileName) => {
  const compositionView = JSON.parse(
    readFileSync(
      new URL(
        `../../curricula/DE/Gymnasium/composition-views/mathematik/${viewFileName}`,
        import.meta.url,
      ),
      'utf8',
    ),
  ) as CompositionView
  const structures = collectCompositionStructures(compositionView.rootNodes)
  const q2Structures = structures.filter((node) => node.id === 'q2')
  const q2SupplementStructures = structures.filter((node) => (
    node.id === 'q2-source-extraction-supplements'
    || node.id === 'he-source-extraction-supplements-sekii'
  ))

  assert.equal(
    q2Structures.length,
    1,
    `${viewFileName} must define exactly one Q2 structure.`,
  )
  assert.equal(
    q2SupplementStructures.length,
    1,
    `${viewFileName} must retain exactly one reviewed Q2 supplement structure.`,
  )
  // Since the Q2 cut of 5 December 2026 the reviewed supplements are a child of Q2.3 under their own topic label.
  const q23Structures = q2Structures[0].children.filter((node): node is CompositionStructureNode => (
    node.kind === 'structure' && node.id === 'he-upper-2-q2-3'
  ))
  assert.equal(
    q23Structures.length,
    1,
    `${viewFileName} must keep Q2.3 as a direct child of its one Q2 structure.`,
  )
  assert.equal(
    q23Structures[0].children.includes(q2SupplementStructures[0]),
    true,
    `${viewFileName} must place the reviewed supplemental content below Q2.3.`,
  )
  assert.equal(
    q2Structures[0].children.includes(q2SupplementStructures[0]),
    false,
    `${viewFileName} must not present the supplemental content as a second Q2 phase.`,
  )
  assert.equal(
    q2SupplementStructures[0].label,
    'Gerade und Ebene: Lage, Schnittpunkt und Winkel',
    `${viewFileName} must label the supplemental content by its topic.`,
  )
})

const canonicalMathEntry = normalizeLandscape(canonicalMath)
assert.ok(canonicalMathEntry, 'The canonical mathematics landscape must be loadable.')

const bridgeGoalIds = [
  '30c013ac-5164-4c3c-8bc1-9a10b2f49533',
]
const formulaCollectionGoalIds = [
  '1e77bb2f-0cd6-5961-b0fb-230317c73fce',
  '288633c1-f61c-5b48-af7e-a80357f96cad',
  'c71ae268-f28e-59f0-982d-91db8f963378',
  'e8237315-654e-5150-97de-49c4cb49b3d1',
  '2f2c9f1a-07f0-59e4-b84a-60648c3b0bda',
]
const yearSevenPrerequisiteChainGoalIds = [
  '80c232f1-8f72-5829-9dbe-5a610ccab3be',
  '496f16a0-c031-5753-b988-d6cd3cab595e',
  'fcfbff12-bd03-52ec-b242-a693212b3d2b',
  'd668c22d-caeb-5e91-8980-721c931a2bcf',
]
const prerequisiteOnlyGoalIds = [
  ...bridgeGoalIds,
  ...formulaCollectionGoalIds,
  ...yearSevenPrerequisiteChainGoalIds,
]
const representativeSekundarstufeTwoTargetGoalIds = [
  '1878f680-095c-511d-aaed-e98393f7fde9',
  '7337049a-c85c-5b94-adaa-81dc93528bf8',
  // H1: KCGO Mathematics 2024, E.1 (p.31), polynomial term/graph,
  // zeros and end behaviour. The other bridge atom stays preparation.
  '1ce8af38-082a-477b-af48-b924c92761bf',
]
const hesseLkProjectionRegressionIds = {
  orientation: '71cec9fb-3751-4d61-8b34-c5adbbf6e5f2',
  projectionPrerequisite: '3016ec37-1c2e-47db-83f5-e767923bc97e',
  orthogonalProjection: 'ed5d869b-af4e-4b80-b34d-a2338e16ce34',
  reflectionArea: 'dd042c27-d513-5352-9de9-2a5923a98e69',
} as const
const hesseLkDirectPrerequisiteClosure = [
  ['09f47964-2cd0-410e-93ee-9632b582fc91', '2bb4bb91-7929-483a-b735-44275f6b5cdc'],
  ['2d75fd3f-c68b-4a11-89ae-19a30fefc47a', 'af3d6bff-c5fb-4ec6-a9f0-c0be09fc9186'],
  // B032v replaced the former graph-properties atom with both reviewed child competencies.
  ['29ce4053-b5c5-4a82-9ff0-3acc492284d8', '6c26a00a-ad1e-59cc-93e2-a38e1683665c'],
  ['29ce4053-b5c5-4a82-9ff0-3acc492284d8', 'a1c79897-6ded-57f8-bee1-2d365a5083c9'],
  ['29ce4053-b5c5-4a82-9ff0-3acc492284d8', '7bff61c1-1a69-4991-97de-0cff764f507e'],
  ['29ce4053-b5c5-4a82-9ff0-3acc492284d8', 'a8c42ee9-2898-4247-819f-c235032ac78a'],
  ['075f1ef2-6860-4b20-9df2-878157eb395e', 'f242a3e8-55a3-492e-8354-b81b24cdbb78'],
  ['075f1ef2-6860-4b20-9df2-878157eb395e', '19f170e4-b88f-4c06-b72a-ce6923748bb4'],
  ['944dd479-9f30-5acb-ab32-3ea0b6dc8e06', '54541d08-61cc-5a6d-b6d9-d0270a7d1949'],
  ['36e0de23-1e3b-5c69-888f-e5e19e79cbbe', 'fac75b4a-4ec2-5d38-bbce-9b002c8a4904'],
  ['508292f2-671b-4fd3-acbf-53d705e44693', 'efc3506a-5f35-4d77-9498-d70a091a470b'],
  ['508292f2-671b-4fd3-acbf-53d705e44693', '4ac925cf-3862-4810-be2a-d92efff7d735'],
  ['2e40a879-b62e-5dbf-aa45-020c0625a902', '96c55cb6-d2c7-5145-8567-b5f570f55a8a'],
  ['2e40a879-b62e-5dbf-aa45-020c0625a902', '74dc4b0d-a167-564c-bdc1-5cf510aee280'],
  ['bd3576b8-f4e5-542a-a8a2-74524d9cee21', 'fac75b4a-4ec2-5d38-bbce-9b002c8a4904'],
  ['3256476b-ec65-4038-9f5a-a8808fbcf207', '265af6af-8eac-5632-b730-800aafcde26a'],
  ['509ae03b-96b1-4bb1-b015-b83d14569dae', 'effe43eb-cabe-56cb-a228-35887d7915c1'],
] as const

prerequisiteOnlyGoalIds.forEach((goalId) => {
  assert.ok(
    canonicalMathEntry.goals.some((goal) => goal.id === goalId),
    `The prerequisite-only goal ${goalId} must retain its stable canonical ID.`,
  )
  assert.equal(
    compositionViewExposesGoal(
      [canonicalMathEntry],
      hesseSekundarstufeTwoLkView,
      goalId,
    ),
    false,
    `The Hessen Sekundarstufe II LK view must not expose support goal ${goalId} as a frontier target.`,
  )
})

representativeSekundarstufeTwoTargetGoalIds.forEach((goalId) => {
  assert.equal(
    compositionViewExposesGoal(
      [canonicalMathEntry],
      hesseSekundarstufeTwoLkView,
      goalId,
    ),
    true,
    `The Hessen Sekundarstufe II LK view must keep genuine target goal ${goalId} selectable.`,
  )
})

// H1 changes only the reviewed goal/task roles and their authored sites.
// Assert the successor identities at those sites, not a looser target count.
const h1LkStructures = collectCompositionStructures(hesseSekundarstufeTwoLkView.rootNodes)
assert.ok(h1LkStructures.find(node => node.id === 'he-upper-0-e-1')?.children.some(
  node => node.kind === 'structure' && node.id === 'he-upper-0-e-1-polynomial-properties',
), 'The relocated H1 polynomial goals must stay within the E.1 source topic.')
assert.ok(h1LkStructures.find(node => node.id === 'he-upper-3-q3-1')?.children.some(
  node => node.kind === 'structure' && node.id === 'he-upper-3-q3-1-event-diagrams',
), 'The H1 tree-diagram goal and task must stay within the Q3.1 source topic, in its event-diagram child.')
const h1LkRoles = collectCompositionProjectionRoleGoalIds(
  hesseSekundarstufeTwoLkView.rootNodes,
  new Map(canonicalMathEntry.goals.map(goal => [goal.id, goal] as const)),
)
for (const [sectionId, goalIds, role] of [
  ['he-upper-0-e-1-polynomial-properties', [
    '1ce8af38-082a-477b-af48-b924c92761bf',
    '3e0017bd-f305-5d25-91fd-62b772c3e757',
  ], 'target'],
  // KCGO Mathematics 2024, Q3.1 (p.46), compound experiments and path rules. Since the Q3 cut of 5 December 2026
  // both lie in the Q3.1 child on tree diagrams, events as sets and two-way tables (path checked below).
  ['he-upper-3-q3-1-event-diagrams', [
    'efc3506a-5f35-4d77-9498-d70a091a470b',
    '82c1deff-b359-5813-9aae-8843df3bc2a1',
  ], 'target'],
  // Isolated lower-secondary practice is preparation in an upper-stage view.
  ['he-lower-8-g9-8-1', ['9a42d9cd-2c17-514b-879e-2686b29d86f2'], 'prerequisiteOnly'],
  ['he-lower-9-g9-9-3', ['bc87680f-ece0-542d-a5fb-e75ea122d675'], 'prerequisiteOnly'],
  ['j8-physics-needed-content-2fb12329-9160-5c44-af5b-8731ecb05ba4',
    ['e2174adb-545f-5119-8f23-45f67e358d70'], 'prerequisiteOnly'],
] as const) {
  const section = h1LkStructures.find(node => node.id === sectionId)
  assert.ok(section, `H1 section ${sectionId} must remain defined.`)
  for (const goalId of goalIds) {
    assert.ok(canonicalMathEntry.goals.some(goal => goal.id === goalId), `H1 goal ${goalId} must keep its canonical ID.`)
    assert.ok(section.children.some(node => node.kind !== 'structure' && node.kind !== 'landscapeEntry'
      && node.goalId === goalId && getCompositionProjectionRole(node) === role),
    `H1 goal ${goalId} must have role ${role} at ${sectionId}.`)
    assert.equal(h1LkRoles.targetGoalIds.has(goalId), role === 'target')
    assert.equal(h1LkRoles.prerequisiteOnlyGoalIds.has(goalId), role === 'prerequisiteOnly')
  }
}

assert.equal(
  compositionViewExposesGoal(
    [canonicalMathEntry],
    hesseSekundarstufeTwoLkView,
    hesseLkProjectionRegressionIds.projectionPrerequisite,
  ),
  true,
  'The direct prerequisite of the orthogonal-projection goal must be an explicit Hessen LK target.',
)
;[
  hesseLkProjectionRegressionIds.orthogonalProjection,
  // The Hessian topic placement splits this area where its atomic needs
  // interleave with the surrounding geometry. Require every HE target skill
  // independently of the navigation wrapper; retain the BW-only exclusion below.
  'fcd1d180-ddce-5408-8c5d-70e417b179e7',
  'a97c7cce-1343-5d04-926f-4a4f323b3c21',
  '985d5529-a586-50eb-bd7f-2db2be8906d1',
].forEach((goalId) => {
  assert.equal(
    compositionViewExposesGoal(
      [canonicalMathEntry],
      hesseSekundarstufeTwoLkView,
      goalId,
    ),
    true,
    `The Hessen LK view must expose the canonical target skill ${goalId}.`,
  )
})

const bwOnlyReflectionGoalId = '976def9e-c81c-5875-9d87-a1024318ce48'
const hesseLkReflectionRoles = collectCompositionProjectionRoleGoalIds(
  hesseSekundarstufeTwoLkView.rootNodes,
  new Map(canonicalMathEntry.goals.map((goal) => [goal.id, goal] as const)),
)
assert.equal(hesseLkReflectionRoles.targetGoalIds.has(bwOnlyReflectionGoalId), false,
  'The BW-only reflection atom must not become a Hessian target when the area is materialized.')
assert.equal(hesseLkReflectionRoles.prerequisiteOnlyGoalIds.has(bwOnlyReflectionGoalId), true,
  'The existing support-only role of the BW-only reflection atom must be preserved.')
assert.deepEqual(canonicalMathEntry.goals.find((goal) => goal.id === bwOnlyReflectionGoalId)?.applicability?.jurisdiction,
  ['DE-BW'], 'The exclusion must remain bound to the actual canonical jurisdiction boundary.')
assert.equal(compositionViewExposesGoal([canonicalMathEntry], hesseSekundarstufeTwoLkView, bwOnlyReflectionGoalId), false,
  'The BW-only reflection atom must remain absent from the visible Hessian target projection.')

const canonicalGoalById = new Map(
  canonicalMathEntry.goals.map((goal) => [goal.id, goal] as const),
)
const q2VolumeExam = canonicalGoalById.get('1878f680-095c-511d-aaed-e98393f7fde9')
assert.ok(q2VolumeExam)
assert.deepEqual(q2VolumeExam.requires, [
  '288633c1-f61c-5b48-af7e-a80357f96cad',
  '5f548596-9bc3-532e-88a0-81d5029809e9',
], 'The Q2 pyramid task retains its certified current direct prerequisite basis.')
assert.deepEqual(q2VolumeExam.examData?.coveredGoalIds, [
  '288633c1-f61c-5b48-af7e-a80357f96cad',
  '9460c3ff-e72d-4107-bc73-087d217200aa',
  '5f548596-9bc3-532e-88a0-81d5029809e9',
  '5390691d-1b7c-5572-9589-a69c2bba9a27',
], 'The Q2 pyramid task retains its four explicitly authored assessment coverage goals.')
// Atomic tail[911]/[912] retain the two removed direct requirements through
// these literal final paths; preparation reachability is not assessment coverage.
const pyramidPreparationWitnesses = [
  [
    q2VolumeExam.id, '288633c1-f61c-5b48-af7e-a80357f96cad',
    '1e77bb2f-0cd6-5961-b0fb-230317c73fce', 'd8e56cfc-a58d-5529-ab9f-e5187e31dd34',
    'd6b74b15-1cbc-512b-a160-0f40aecafe8c', 'b04bd2d6-21d4-5ac5-9a77-b5f950a41c24',
    '5390691d-1b7c-5572-9589-a69c2bba9a27',
  ],
  [
    q2VolumeExam.id, '288633c1-f61c-5b48-af7e-a80357f96cad',
    '1e77bb2f-0cd6-5961-b0fb-230317c73fce', '79c4cd21-af64-5925-968e-9bc1f74cd0ad',
    '66a96282-340d-5220-91a6-cc97e2ec2220', 'ec6447d1-97da-5b77-94ae-4973b43f094e',
    '9460c3ff-e72d-4107-bc73-087d217200aa',
  ],
]
for (const witness of pyramidPreparationWitnesses) {
  for (let index = 0; index < witness.length - 1; index += 1) {
    const source = witness[index]
    const prerequisite = witness[index + 1]
    assert(canonicalGoalById.get(source)?.requires.includes(prerequisite),
      `The current pyramid preparation witness must retain ${source} -> ${prerequisite}.`)
  }
}
assert.match(q2VolumeExam.examData?.taskContent ?? '', /Faktor \$1\/3\$.*Prisma/u)
assert.match(q2VolumeExam.examData?.solutionContent ?? '', /Pyramidenvolumen ein Drittel/u)
assert.match(
  q2VolumeExam.examData?.scoring?.steps.find((step) => step.id === 'q2_geo_3')?.description ?? '',
  /Drittelfaktor.*Prisma/u,
)
assert.match(q2VolumeExam.title, /Pyramidenvolumen/u)
assert.doesNotMatch(q2VolumeExam.description, /materialgestützt|Orientierungsproblem/u)
assert.equal(
  canonicalGoalById
    .get('7337049a-c85c-5b94-adaa-81dc93528bf8')
    ?.requires.includes('d668c22d-caeb-5e91-8980-721c931a2bcf'),
  true,
  'The year-seven support chain must remain connected to its genuine Sekundarstufe II target.',
)

const [projectedHesseSekundarstufeTwoLk] = applyCompositionViewProjection(
  [canonicalMathEntry],
  hesseSekundarstufeTwoLkView,
)
assert.ok(projectedHesseSekundarstufeTwoLk)
const projectedCanonicalIds = new Set(
  projectedHesseSekundarstufeTwoLk.goals.map((goal) => goal.id),
)
prerequisiteOnlyGoalIds.forEach((goalId) => {
  assert.equal(
    projectedCanonicalIds.has(goalId),
    true,
    `Projection must preserve prerequisite-only goal ${goalId} for global mastery checks.`,
  )
})

const [placementProjectedCanonicalMath] = applyGoalPlacementProjection(
  [canonicalMathEntry],
  ['DE-HE', 'LK', 'G9'],
)
assert.ok(placementProjectedCanonicalMath)

// The program unit is the landscape itself. A root goal placed in it (as in canonical Physics)
// must not gain a second node that contains the root again: the Explorer path once read
// "Physik / Gymnasium Physik (DE) / Physik".
const [placedRootEntry] = applyGoalPlacementProjection([{
  meta: {
    ...canonicalMathEntry.meta,
    landscapeId: 'placed-root',
    programUnits: [
      { id: 'program', kind: 'program', label: 'Program' },
      { id: 'stage', kind: 'stage', label: 'Stage', parentUnitId: 'program', order: 10 },
    ],
    goalPlacements: [
      { goalId: 'placed-root-goal', unitId: 'program', relation: 'primary' },
      { goalId: 'placed-child', unitId: 'stage', relation: 'primary' },
    ],
  },
  goals: [
    { ...createGoal('placed-root-goal', 'Subject', ['placed-child']), tags: ['root'] },
    createGoal('placed-child', 'Topic', ['placed-leaf']),
    createGoal('placed-leaf', 'Leaf'),
  ],
}])
assert.ok(placedRootEntry)
const placedRootGoalById = new Map(placedRootEntry.goals.map((goal) => [goal.id, goal] as const))
assert.equal(
  placedRootEntry.goals.some((goal) => goal.id.endsWith(':program-unit:program')),
  false,
  'the program unit gets no node of its own beside the root goal',
)
assert.deepEqual(
  placedRootGoalById.get('placed-root-goal')?.contains,
  ['synthetic:placed-root:program-unit:stage'],
  'units below the program hang directly under the root goal',
)
assert.deepEqual(placedRootGoalById.get('synthetic:placed-root:program-unit:stage')?.contains, ['placed-child'])
const placedRootOpenPath = new Set<string>()
const assertAcyclicContains = (goalId: string): void => {
  assert.equal(placedRootOpenPath.has(goalId), false, `contains must stay acyclic at ${goalId}`)
  placedRootOpenPath.add(goalId)
  placedRootGoalById.get(goalId)?.contains.forEach(assertAcyclicContains)
  placedRootOpenPath.delete(goalId)
}
placedRootEntry.goals.forEach((goal) => assertAcyclicContains(goal.id))

const [compositionProjectedHesseSekundarstufeTwoLk] =
  applyCompositionViewProjection(
    [placementProjectedCanonicalMath],
    hesseSekundarstufeTwoLkView,
  )
assert.ok(compositionProjectedHesseSekundarstufeTwoLk)

const [learnerFacingHesseSekundarstufeTwoLk] =
  normalizeLearnerProjectedEntries([
    compositionProjectedHesseSekundarstufeTwoLk,
  ])
assert.ok(learnerFacingHesseSekundarstufeTwoLk)

const learnerFacingGoalById = new Map(
  learnerFacingHesseSekundarstufeTwoLk.goals.map((goal) => [goal.id, goal] as const),
)
assert.equal(
  learnerFacingGoalById
    .get(hesseLkProjectionRegressionIds.orthogonalProjection)
    ?.requires.includes(hesseLkProjectionRegressionIds.projectionPrerequisite),
  true,
  'The learner-facing Hessen LK projection must retain the direct prerequisite of the orthogonal-projection goal.',
)
assert.ok(
  learnerFacingGoalById.has(hesseLkProjectionRegressionIds.projectionPrerequisite),
  'The direct orthogonal-projection prerequisite must be present in the projected structural lookup.',
)
// Two Hessen LK targets have a new preparation basis in the 17 December
// course. Keep the published edges and the current learner projection distinct.
for (const [target, previous, current] of [
  // Precise language builds on clarifying assumptions and terms.
  ['4a53a441-3c2a-53aa-8a1a-e08a6898e826', [
    'f0f9c084-631f-5c04-a1c2-93b6b548dd32', '9278bc5e-a77f-5f72-8636-0d0d3e3d32ae',
  ], ['50b9426f-ebec-526d-8b9d-e61d9707a46e']],
  // Reflecting a point in a plane uses a normal line and a linear equation.
  ['8cb5c712-9c58-5910-8c63-8c3736369b80', ['fac75b4a-4ec2-5d38-bbce-9b002c8a4904'], [
    '325771e1-602d-4bca-a199-a8f39a2d3dee', '66a96282-340d-5220-91a6-cc97e2ec2220',
    'effe43eb-cabe-56cb-a228-35887d7915c1',
  ]],
] as const) {
  assert.deepEqual(publishedMathGoalById.get(target)?.requires, previous, `${target}: published prerequisites`)
  assert(compositionViewExposesGoal([canonicalMathEntry], hesseSekundarstufeTwoLkView, target), target)
  assert.deepEqual(canonicalGoalById.get(target)?.requires, current, `${target}: canonical prerequisites`)
  assert.deepEqual(learnerFacingGoalById.get(target)?.requires, current, `${target}: Hessen LK prerequisites`)
  for (const id of [...previous, ...current]) {
    assert(learnerFacingGoalById.has(id), `${target}: missing goal in the Hessen LK lookup: ${id}`)
  }
}
// Direct edges that a certified two-edge path replaced: target, intermediary, prerequisite.
const hesseLkReplacedDirectEdges = [
  // Factorising undoes expanding, so expanding comes first (24 December 2026).
  ['2e40a879-b62e-5dbf-aa45-020c0625a902', '96c55cb6-d2c7-5145-8567-b5f570f55a8a', '74dc4b0d-a167-564c-bdc1-5cf510aee280'],
  // Atomic tail[521].
  ['508292f2-671b-4fd3-acbf-53d705e44693', 'efc3506a-5f35-4d77-9498-d70a091a470b', '4ac925cf-3862-4810-be2a-d92efff7d735'],
  // The distance of two lines first asks for their relative position (24 December 2026).
  ['509ae03b-96b1-4bb1-b015-b83d14569dae', '69beb31d-5d02-4505-9500-3ec81af86f1e', 'effe43eb-cabe-56cb-a228-35887d7915c1'],
] as const
hesseLkDirectPrerequisiteClosure.forEach(([targetGoalId, prerequisiteGoalId]) => {
  assert.equal(
    compositionViewExposesGoal(
      [canonicalMathEntry],
      hesseSekundarstufeTwoLkView,
      targetGoalId,
    ),
    true,
    `The reviewed Hessen LK target ${targetGoalId} must stay learner-facing.`,
  )
  const witness = hesseLkReplacedDirectEdges.find(
    ([target, , prerequisite]) => target === targetGoalId && prerequisite === prerequisiteGoalId,
  )
  if (witness) {
    // Every other pair of the closure remains directly authored.
    for (const [scope, goalById] of [
      ['canonical', canonicalGoalById],
      ['learner-facing Hessen LK', learnerFacingGoalById],
    ] as const) {
      assert.ok(goalById.has(witness[1]), `The ${scope} lookup must retain the certified intermediary.`)
      for (let index = 0; index < witness.length - 1; index += 1) {
        assert.equal(
          goalById.get(witness[index])?.requires.includes(witness[index + 1]),
          true,
          `The ${scope} graph must retain the literal prerequisite edge ${witness[index]} -> ${witness[index + 1]}.`,
        )
      }
    }
  } else {
    assert.equal(
      canonicalGoalById.get(targetGoalId)?.requires.includes(prerequisiteGoalId),
      true,
      `The reviewed canonical edge ${targetGoalId} -> ${prerequisiteGoalId} must stay explicit.`,
    )
  }
  assert.ok(
    learnerFacingGoalById.has(prerequisiteGoalId),
    `The direct prerequisite ${prerequisiteGoalId} of Hessen LK target ${targetGoalId} must remain in the projected structural lookup.`,
  )
})
assert.deepEqual(
  canonicalGoalById.get('e0c3359d-7d8a-4d01-a25e-a8cd5ebce90e')?.contains,
  ['6c26a00a-ad1e-59cc-93e2-a38e1683665c', 'a1c79897-6ded-57f8-bee1-2d365a5083c9'],
  'B032v must retain the old graph-properties ID as the cluster of its two atomic competencies.',
)
const quadraticGraphPrerequisiteIds = [
  'a8c42ee9-2898-4247-819f-c235032ac78a',
  '6c26a00a-ad1e-59cc-93e2-a38e1683665c',
  'a1c79897-6ded-57f8-bee1-2d365a5083c9',
  '7bff61c1-1a69-4991-97de-0cff764f507e',
].sort()
for (const [scope, goalById] of [
  ['canonical', canonicalGoalById],
  ['learner-facing Hessen LK', learnerFacingGoalById],
] as const) {
  for (const algebraGoalId of [
    'c65ecabf-d00b-4e2d-99ae-b64692325ffb',
    '39fa30f2-e1ae-5c36-be56-793b77906abb',
  ]) {
    assert.ok(goalById.has(algebraGoalId), `The ${scope} lookup must still expose the separate algebra goal ${algebraGoalId}.`)
  }
  assert.deepEqual(
    [...(goalById.get('29ce4053-b5c5-4a82-9ff0-3acc492284d8')?.requires ?? [])].sort(),
    quadraticGraphPrerequisiteIds,
    `The ${scope} quadratic-graph target must retain both B032v atoms, reading values from a graph, and choosing a representation.`,
  )
}
canonicalMathEntry.goals
  .filter((goal) => goal.contains.length === 0)
  .filter((goal) => compositionViewExposesGoal(
    [canonicalMathEntry],
    hesseSekundarstufeTwoLkView,
    goal.id,
  ))
  .forEach((goal) => {
    goal.requires.forEach((prerequisiteGoalId) => {
      assert.ok(
        learnerFacingGoalById.has(prerequisiteGoalId),
        `Every direct prerequisite of reviewed Hessen LK target ${goal.id} must be explicitly present in the projected structural lookup; missing ${prerequisiteGoalId}.`,
      )
    })
  })
assert.deepEqual(
  learnerFacingGoalById.get(hesseLkProjectionRegressionIds.reflectionArea)?.contains,
  [
    'fcd1d180-ddce-5408-8c5d-70e417b179e7',
    'a97c7cce-1343-5d04-926f-4a4f323b3c21',
    '985d5529-a586-50eb-bd7f-2db2be8906d1',
  ],
  'The reflection curricular area must remain a real subtree and must not become an opaque atomic frontier goal.',
)

const masteryAfterOrientation = new Map<string, number>([
  [hesseLkProjectionRegressionIds.orientation, 1],
])
const frontierAfterOrientation = learnerFacingHesseSekundarstufeTwoLk.goals
  .filter((goal) => compositionViewExposesGoal(
    [canonicalMathEntry],
    hesseSekundarstufeTwoLkView,
    goal.id,
  ))
  .filter((goal) => goal.contains.length === 0)
  .filter((goal) => (masteryAfterOrientation.get(goal.id) ?? 0) < 0.9)
  .filter((goal) => goal.requires.every((requirementId) => {
    const projectedRequirement = learnerFacingGoalById.get(requirementId)
    if (!projectedRequirement) return true
    return (masteryAfterOrientation.get(requirementId) ?? 0) >= 0.9
  }))
  .map((goal) => goal.id)

assert.equal(
  frontierAfterOrientation.includes(hesseLkProjectionRegressionIds.orthogonalProjection),
  false,
  'After completing only the Sek-II orientation, orthogonal projections must remain blocked by their projected prerequisite.',
)
assert.equal(
  frontierAfterOrientation.includes(hesseLkProjectionRegressionIds.reflectionArea),
  false,
  'After completing only the Sek-II orientation, a curricular-area cluster must never be offered as an atomic frontier goal.',
)
const learnerFacingMathRoot = learnerFacingHesseSekundarstufeTwoLk.goals.find(
  (goal) => (goal.tags ?? []).includes('root'),
)
assert.ok(learnerFacingMathRoot, 'The learner-facing mathematics root must remain present.')
assert.equal(
  learnerFacingMathRoot.contains.length,
  1,
  'The authored Sekundarstufe II view must replace broad placement fallback siblings.',
)
assert.equal(
  learnerFacingGoalById.get(learnerFacingMathRoot.contains[0])?.title,
  'Sekundarstufe II',
  'Hessen mathematics LK upper secondary must expose the reviewed Sek-II root.',
)
assert.equal(hesseSekundarstufeTwoLkView.scope.stage, 'SekII')
assert.equal(hesseSekundarstufeTwoLkView.scope.courseProfile, 'LK',
  'The learner-facing stage title must retain its explicit authored LK scope.')
const learnerFacingSekundarstufeTwoLk = learnerFacingGoalById.get(
  learnerFacingMathRoot.contains[0],
)
assert.ok(
  learnerFacingSekundarstufeTwoLk,
  'The reviewed Hessen mathematics LK upper-secondary root must remain addressable.',
)
const learnerFacingQ2Goals = learnerFacingSekundarstufeTwoLk.contains
  .map((goalId) => learnerFacingGoalById.get(goalId))
  .filter((goal): goal is UiGoal => goal?.title.startsWith('Q2:') === true)
assert.equal(
  learnerFacingQ2Goals.length,
  1,
  'The learner-facing Hessen mathematics LK upper-secondary tree must expose exactly one direct Q2 phase.',
)

const learnerFacingQ2DescendantIds = new Set<string>()
const pendingQ2GoalIds = [...learnerFacingQ2Goals[0].contains]
while (pendingQ2GoalIds.length > 0) {
  const goalId = pendingQ2GoalIds.pop()
  if (!goalId || learnerFacingQ2DescendantIds.has(goalId)) continue
  learnerFacingQ2DescendantIds.add(goalId)
  pendingQ2GoalIds.push(...(learnerFacingGoalById.get(goalId)?.contains ?? []))
}
[
  '3016ec37-1c2e-47db-83f5-e767923bc97e',
  'fcd1d180-ddce-5408-8c5d-70e417b179e7',
  'a97c7cce-1343-5d04-926f-4a4f323b3c21',
  '985d5529-a586-50eb-bd7f-2db2be8906d1',
].forEach((goalId) => {
  assert.equal(
    learnerFacingQ2DescendantIds.has(goalId),
    true,
    `Reviewed Hessen LK Q2 goal ${goalId} must remain below the single learner-facing Q2 phase.`,
  )
})

const learnerFacingEGoals = learnerFacingSekundarstufeTwoLk.contains
  .map((goalId) => learnerFacingGoalById.get(goalId))
  .filter((goal): goal is UiGoal => goal?.title === 'Einführungsphase')
assert.equal(learnerFacingEGoals.length, 1, 'The explicit Hessen LK view must retain exactly one E phase.')
const learnerFacingEDescendantIds = new Set<string>()
const pendingEGoalIds = [...learnerFacingEGoals[0].contains]
while (pendingEGoalIds.length > 0) {
  const goalId = pendingEGoalIds.pop()
  if (!goalId || learnerFacingEDescendantIds.has(goalId)) continue
  learnerFacingEDescendantIds.add(goalId)
  pendingEGoalIds.push(...(learnerFacingGoalById.get(goalId)?.contains ?? []))
}
// These existing LK targets are acquired in E because the selected Physics E
// goals need them. Their canonical sources and prerequisite semantics stay intact.
const hesseEarlyAcquisitionTargetIds = [
  'c15fe32d-1c83-4127-b1a4-9125af3d8f5d',
  'dbc13bb0-963b-49a8-a441-2183f4b64c8e',
  '31be24f0-3ab1-54d2-856d-fa9b7f36552f',
  '075f1ef2-6860-4b20-9df2-878157eb395e',
  'be0e8715-3c3a-5ffb-937a-0b6bce4f01d8',
  'fb7a4fa0-03b5-53b4-bd86-608480b748a1',
  '2ac2e902-a6ad-53c9-b139-d1c63d823023',
  '2afba4a2-287d-5e8f-aeee-a3bcf8652236',
  '94d63ad9-ae1c-5ff2-b05e-188a0f5ebec6',
  'b9bbd2a8-1379-5ffb-817f-41467d48abef',
  'e9114fc2-1a87-5ef5-8fa3-7ee4c9bbe0dd',
  '34604a97-0c64-5b06-81e2-6ac818732d60',
  '06ce2b1b-e888-5322-9ed9-dfc6d322956a',
  '3bf1ce9e-f4d3-502e-9d6e-94f7b7f697d4',
  '54541d08-61cc-5a6d-b6d9-d0270a7d1949',
  'ae5010cc-ea8d-5b14-aa4a-b0f2b5846a75',
  'cf48c918-f6c1-5429-8da6-14df43f2f550',
]
for (const goalId of hesseEarlyAcquisitionTargetIds) {
  assert(learnerFacingEDescendantIds.has(goalId), `Required early acquisition ${goalId} must be visible in E.`)
  assert(!learnerFacingQ2DescendantIds.has(goalId), `Early acquisition ${goalId} must not retain a duplicate Q2 placement.`)
}

const canonicalFallbackSiblingIds = [
  '6e28d5ad-5f18-4a26-8a9e-9ea7e50b0fbb',
  'ed631938-ad77-405e-ac25-b06d750b9c05',
  '4eefbd04-9e49-41ea-a087-9ad6ac71ec5a',
]
canonicalFallbackSiblingIds.forEach((goalId) => {
  assert.equal(
    learnerFacingMathRoot.contains.includes(goalId),
    false,
    `Canonical fallback goal ${goalId} must not remain a direct learner-facing sibling.`,
  )
  assert.equal(
    learnerFacingGoalById.has(goalId),
    true,
    `Projection must retain stable canonical goal ${goalId} outside the learner-facing tree.`,
  )
})
assert.equal(
  learnerFacingMathRoot.contains.some((goalId) =>
    learnerFacingGoalById.get(goalId)?.title === 'Sekundarstufe I'
  ),
  false,
  'An explicit upper-secondary scope must not expose a Sekundarstufe-I sibling.',
)


// The machine Memory gate must use the same authored role specificity as the
// learner projection: a broad target subtree cannot undo an explicit support role.
const memoryVisibilityDirectory = mkdtempSync(join(tmpdir(), 'skillpilot-memory-role-visibility-'))
try {
  const goal = (id: string, contains: string[] = [], tags: string[] = []): LearningGoal => ({
    id, title: id, description: id, weight: 1, contains, requires: [], tags,
  })
  const memoryGoals = new Map([
    goal('ALL', ['A', 'B', 'MA', 'MB']),
    goal('A'), goal('B'),
    goal('MA', [], ['memorization', 'srs-deck:fixture-deck']),
    goal('MB', [], ['memorization', 'srs-deck:fixture-deck']),
  ].map((item) => [item.id, item]))
  const requiredRecords = ['A', 'B'].map((goalId) => ({
    schemaVersion: 1 as const,
    reviewId: 'memory-role-fixture', ruleVersion: 'memory-card-review-v1',
    landscapeId: 'memory-role-fixture', goalId, fingerprint: 'unused-by-visibility-only',
    status: 'memory_required' as const, memoryUseful: true,
    memoryGoalIds: [`M${goalId}`], deckIds: ['fixture-deck'],
    reviewedAt: '2026-10-16T00:00:00.000Z', reviewer: 'fixture', reason: 'Required recall.',
  }))
  const checkMemoryRoles = (nodes: CompositionViewNode[]) => {
    const viewPath = join(memoryVisibilityDirectory, 'view.json')
    writeFileSync(viewPath, JSON.stringify({ rootNodes: nodes }))
    return collectMemoryVisibilityReport({
      schemaVersion: 1, reviewId: 'memory-role-fixture', ruleVersion: 'memory-card-review-v1',
      landscapeId: 'memory-role-fixture', landscapePath: 'unused', reviewPath: 'unused',
      visibilityScopes: [{ label: 'Memory role fixture', viewPath }],
      scope: { label: 'Fixture', leafGoalIds: ['A', 'B', 'MA', 'MB'] },
    }, memoryGoals, requiredRecords)
  }
  for (const reverse of [false, true]) {
    const nodes: CompositionViewNode[] = [
      { kind: 'canonicalSubtree', goalId: 'ALL', projectionRole: 'target' },
      { kind: 'goalEntry', goalId: 'A', projectionRole: 'prerequisiteOnly' },
    ]
    const report = checkMemoryRoles(reverse ? nodes.reverse() : nodes)
    assert.equal(report.checkedMemoryRequiredGoals, 1,
      'Memory QS must exclude a direct prerequisiteOnly override inside a broad target subtree, in either order.')
    assert.equal(report.missingVisibleMemoryGoals, 0)
    assert.deepEqual(report.errors, [])
  }
  const targetOverride: CompositionViewNode[] = [
    { kind: 'canonicalSubtree', goalId: 'ALL', projectionRole: 'prerequisiteOnly' },
    { kind: 'goalEntry', goalId: 'A', projectionRole: 'target' },
  ]
  for (const reverse of [false, true]) {
    const report = checkMemoryRoles(reverse ? [...targetOverride].reverse() : targetOverride)
    assert.equal(report.checkedMemoryRequiredGoals, 1)
    assert.equal(report.missingVisibleMemoryGoals, 1,
      'A real target override still requires its own visible memory support.')
    assert.equal(report.errors.length, 1)
    assert.match(report.errors[0], /A.*none of its referenced memoryGoalIds is visible/)
  }
  const supported = checkMemoryRoles([
    ...targetOverride,
    { kind: 'goalEntry', goalId: 'MA', projectionRole: 'target' },
  ])
  assert.equal(supported.checkedMemoryRequiredGoals, 1)
  assert.equal(supported.missingVisibleMemoryGoals, 0)
  assert.deepEqual(supported.errors, [])
  const hiddenMemory = checkMemoryRoles([
    { kind: 'canonicalSubtree', goalId: 'ALL', projectionRole: 'target' },
    { kind: 'goalEntry', goalId: 'MA', projectionRole: 'prerequisiteOnly' },
  ])
  assert.equal(hiddenMemory.checkedMemoryRequiredGoals, 2)
  assert.equal(hiddenMemory.missingVisibleMemoryGoals, 1,
    'A prerequisite-only memory node does not discharge a real target recall obligation.')
  assert.equal(hiddenMemory.errors.length, 1)

  // A broad authored subtree is still narrowed by the selected course. The
  // absent LK recall unit must fail in LK, without becoming a GK obligation.
  const scopedGoals = new Map([
    goal('COURSE_ALL', ['GK_ORIGIN', 'LK_ORIGIN', 'GK_MEMORY']),
    goal('GK_ORIGIN', [], ['GK']),
    goal('LK_ORIGIN', [], ['LK']),
    goal('GK_MEMORY', [], ['GK', 'memorization', 'srs-deck:fixture-deck']),
    goal('LK_MEMORY', [], ['LK', 'memorization', 'srs-deck:fixture-deck']),
  ].map((item) => [item.id, item]))
  const scopedRecords = ['GK', 'LK'].map((course) => ({
    ...requiredRecords[0], goalId: `${course}_ORIGIN`, memoryGoalIds: [`${course}_MEMORY`],
  }))
  const checkScopedMemory = (
    scope: CompositionView['scope'],
    nodes: CompositionViewNode[] = [{ kind: 'canonicalSubtree', goalId: 'COURSE_ALL' }],
    records = scopedRecords,
  ) => {
    const viewPath = join(memoryVisibilityDirectory, 'scoped-view.json')
    writeFileSync(viewPath, JSON.stringify({ rootNodes: nodes, scope }))
    return collectMemoryVisibilityReport({
      schemaVersion: 1, reviewId: 'memory-role-fixture', ruleVersion: 'memory-card-review-v1',
      landscapeId: 'memory-role-fixture', landscapePath: 'unused', reviewPath: 'unused',
      visibilityScopes: [{ label: 'Scoped Memory fixture', viewPath }],
      scope: { label: 'Fixture', leafGoalIds: [...scopedGoals.keys()] },
    }, scopedGoals, records)
  }
  const gkMemory = checkScopedMemory({ courseProfile: 'GK', stage: 'CrossStage' })
  assert.equal(gkMemory.checkedMemoryRequiredGoals, 1,
    'An LK-only content goal inside a broad subtree must not create a GK recall obligation.')
  assert.equal(gkMemory.missingVisibleMemoryGoals, 0)
  assert.deepEqual(gkMemory.errors, [])
  const lkMemory = checkScopedMemory({ courseProfile: 'LK', stage: 'SekII' })
  assert.equal(lkMemory.checkedMemoryRequiredGoals, 1)
  assert.equal(lkMemory.missingVisibleMemoryGoals, 1,
    'The missing LK recall unit must still block its actual LK content origin.')
  assert.match(lkMemory.errors[0], /LK_ORIGIN.*none of its referenced memoryGoalIds is visible/)
  const noCourseMemory = checkScopedMemory({ stage: 'SekII' })
  assert.equal(noCourseMemory.checkedMemoryRequiredGoals, 2,
    'Stage metadata is not a generic tag filter, and an unresolved course must retain both origins.')
  assert.equal(noCourseMemory.missingVisibleMemoryGoals, 1)
  const mismatchedSupport = checkScopedMemory({ courseProfile: 'GK' }, [
    { kind: 'goalEntry', goalId: 'GK_ORIGIN' },
    { kind: 'goalEntry', goalId: 'LK_MEMORY' },
  ], [{ ...scopedRecords[0], memoryGoalIds: ['LK_MEMORY'] }])
  assert.equal(mismatchedSupport.checkedMemoryRequiredGoals, 1)
  assert.equal(mismatchedSupport.missingVisibleMemoryGoals, 1,
    'An LK-only recall node must not discharge a real GK origin even if explicitly authored in the same view.')
  for (const reverse of [false, true]) {
    const nodes: CompositionViewNode[] = [
      { kind: 'canonicalSubtree', goalId: 'COURSE_ALL', projectionRole: 'target' },
      { kind: 'goalEntry', goalId: 'GK_ORIGIN', projectionRole: 'prerequisiteOnly' },
    ]
    const report = checkScopedMemory({ courseProfile: 'GK' }, reverse ? nodes.reverse() : nodes)
    assert.equal(report.checkedMemoryRequiredGoals, 0,
      'Course filtering must preserve a direct prerequisiteOnly override in either order.')
    assert.deepEqual(report.errors, [])
  }
} finally {
  rmSync(memoryVisibilityDirectory, { recursive: true, force: true })
}

console.log('Composition projection role and Memory visibility tests passed.')
