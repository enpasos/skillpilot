// SPDX-License-Identifier: Apache-2.0
import type { AuthoredBlocks } from './authoredAssessmentReview'

/** Path B: the closing tasks of the five blocks from the distribution of winnings to the number of trials. */
export const winningsAndSuccessCounts: AuthoredBlocks = {
  parentId: 'c01b1ce9-a667-4a46-b251-ec33ae602b15',
  review: 'quality/learning-units/math-physics-learning-flow-20261218-path-b-v1/',
  material: 'materials/mathematik/winnings-and-success-counts.json',
  steps: [['A1', 4], ['A2', 4], ['A3', 4], ['B', 4], ['C', 4]],
  passingPoints: 17,
  tasks: [
    {
      blockId: '4c5ee925-1b2c-5301-b852-9ab30f86fc46', goalId: 'a1bafddc-2969-5211-8e2a-58f497b47f14',
      source: 'assessments/mathematik/harbour-raffle-20261222-v6/author-assessment.json',
      preparations: [
        'ce2eb0a8-8f4e-5a94-b81d-8d7502dccf9c', // observations and model
        '2a1158e5-d4ca-51d4-860c-f43bd5a86836', // paths
        'ee48e811-4c9c-5080-9836-8403fc9f0810', // products of fractions
      ],
    },
    {
      blockId: 'daa79c05-c226-5a30-bb36-e3cb29e738b5', goalId: 'bb6ff941-f449-560d-a15e-a5e11d0d67ee',
      source: 'assessments/mathematik/game-spread-20261218-v9/author-assessment.json',
    },
    {
      blockId: '46414402-7476-5573-aeee-0210944b58b5', goalId: '0bec15f2-3120-57c7-bc57-b92127998c35',
      source: 'assessments/mathematik/colour-patterns-20261218-v5/author-assessment.json',
    },
    {
      blockId: '5061ee84-ccf0-5b9d-a255-1717bc4f9b9e', goalId: 'da541e89-01bf-5d65-895d-c1bb86793e1f',
      source: 'assessments/mathematik/late-packets-20261218-v7/author-assessment.json',
      preparations: ['71d1fd4d-8471-5f25-94a0-4c531a74783c'], // disjoint events in part C
    },
    {
      blockId: '3b2c7b6c-e463-5ef2-9c33-a2b8f991146f', goalId: 'eabc6f4d-f079-54f8-a278-0abda01247f8',
      source: 'assessments/mathematik/seedling-trays-20261218-v7/author-assessment.json',
    },
  ],
}
