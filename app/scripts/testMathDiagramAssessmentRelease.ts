// SPDX-License-Identifier: Apache-2.0
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {resolve} from 'node:path'
import type { LearningGoal } from '../src/landscapeTypes'

type GoalDocument = { goals: LearningGoal[] }
type FilePins = { files: { path: string; sha256: string; bytes: number }[] }
type Asset = { svg: string; png: string; svgSha256: string; pngSha256: string; solutionOnly: boolean; proposedPublicUrl: string }

const root=resolve(import.meta.dirname,'../..')
const quality='curricula/DE/Gymnasium/quality/assessment-review/mathematik/diagram-route-repair-20261115-v1'
const source='curricula/DE/Gymnasium/assessments/mathematik/seki/j7/diagram-route-repair-20261115-v1'
const read=<T>(path:string):T=>JSON.parse(readFileSync(resolve(root,path),'utf8')) as T
const sha=(path:string)=>'sha256:'+createHash('sha256').update(readFileSync(resolve(root,path))).digest('hex')
const canonical=read<GoalDocument>('curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json')
const byId=new Map(canonical.goals.map(g=>[g.id,g]))
const definitions=read<LearningGoal[]>(source+'/assessment-definitions.json')
const frozen=read<LearningGoal[]>(quality+'/frozen-review-v2/proposed/'+source+'/assessment-definitions.json')
const receipt=read<{ decision: string; humanApproval: boolean }>(quality+'/independent-review-v2/review-receipt.actual.json')
assert.equal(receipt.decision,'content_approved_for_integration')
assert.equal(receipt.humanApproval,false)
assert.equal(sha(quality+'/independent-review-v2/review.md'),
 'sha256:f4765ff1849799c2dd3bf69f26aa557ef10870f1729529723dec2deba2d7c901')
for(const version of ['v1','v2']) {
 const dir=quality+'/frozen-review-'+version
 const entry=read<FilePins>(dir+'/review-entry.json')
 for(const pin of entry.files) {
  assert.equal(sha(dir+'/'+pin.path),pin.sha256,`Changed immutable ${version} evidence: ${pin.path}`)
  assert.equal(readFileSync(resolve(root,dir,pin.path)).length,pin.bytes)
 }
}
const expected=[
 ['axes','f4fda40d-dca5-510b-bd6d-f7874b3d7b9b','80c232f1-8f72-5829-9dbe-5a610ccab3be',10],
 ['trends','d9c49084-084e-5142-859c-33c53403ccf1','496f16a0-c031-5753-b988-d6cd3cab595e',16],
 ['claims','c76fae5e-70e6-5f20-9abe-e9e790d95324','fcfbff12-bd03-52ec-b242-a693212b3d2b',8],
 ['correction','57bf531d-0920-5424-bef4-f704f5462477','d668c22d-caeb-5e91-8980-721c931a2bcf',12],
] as const
assert.equal(definitions.length,4)
const withoutReleaseMetadata=(g:LearningGoal)=>{
 const c=structuredClone(g)
 assert(c.examData)
 delete c.examData.reviewStatus;delete c.examData.reviewNote
 return c
}
for(const [key,id,covered,max] of expected) {
 const goal=byId.get(id),author=definitions.find(g=>g.id===id),approved=frozen.find(g=>g.id===id)
 assert(goal && author && approved, `Missing reviewed goal: ${id}`)
 assert.deepEqual(goal,author,`Source/runtime drift: ${key}`)
 assert.deepEqual(withoutReleaseMetadata(goal),withoutReleaseMetadata(approved),`Unreviewed content/rubric change: ${key}`)
 const e=goal.examData
 assert(e && approved.examData && e.reviewNote)
 assert.equal(e.reviewStatus,'released')
 assert.ok(e.reviewNote.includes(quality+'/independent-review-v2/review.md'))
 assert.deepEqual(goal.requires,[covered]);assert.deepEqual(e.coveredGoalIds,[covered])
 assert.equal(goal.extendedData?.applicabilityFromRequires,true)
 assert.equal(goal.extendedData?.applicabilityMappingInheritance,'boundary')
 assert.deepEqual(goal.applicability,byId.get(covered)?.applicability)
 assert.equal(e.scoring.maxPoints,max);assert.equal(e.scoring.passingPoints,max)
 assert.equal(e.scoring.steps.reduce((n,s)=>n+s.points,0),max)
 for(const step of e.scoring.steps) {
  assert.equal(step.points,2)
  assert.ok(max-1<e.scoring.passingPoints,'A partial essential criterion must not be compensated')
  for(const marker of ['2:','1:','0:'])assert.ok(step.description.includes(marker))
 }
 for(const field of ['taskContent','taskContentEn'] as const) {
  assert(e[field])
  assert.equal(e[field],approved.examData[field])
  assert.ok(!/passingPoints|Bestehensgrenze|General essential-criteria grading policy|Allgemeine Bewertung der Kernkriterien/u.test(e[field]),
   'Task fields must not expose evaluation material before submission')
 }
 for(const lang of ['de','en']) {
  const active=readFileSync(resolve(root,source,key+'.'+lang+'.md'),'utf8')
  const old=readFileSync(resolve(root,quality,'frozen-review-v2/proposed',source,key+'.'+lang+'.md'),'utf8')
  assert.equal(active,old.replace('DRAFT / needs_review · CC-BY-4.0 · SkillPilot',
    'Machine content review released · CC-BY-4.0 · SkillPilot'))
 }
}
const material=read<Asset[]>(quality+'/frozen-review-v2/asset-manifest.json')
const taskUrls=new Set<string>()
for(const goal of definitions)for(const field of ['taskContent','taskContentEn'] as const) {
 const body=goal.examData?.[field]
 assert(body)
 for(const m of body.matchAll(/!\[[^\]]*\]\(([^)]+)\)/gu))taskUrls.add(m[1])
}
for(const asset of material) {
 for(const format of ['svg','png'] as const) assert.equal(sha(asset[format].replace(/^proposed\//u,'')),asset[format==='svg'?'svgSha256':'pngSha256'])
 if(asset.solutionOnly)assert.equal(taskUrls.has(asset.proposedPublicUrl),false)
}
const input=read<GoalDocument>(quality+'/frozen-review-v1/inputs/current-four-goals-and-task5.json')
const originalTask5=input.goals.find((g)=>g.id==='af96c2fc-194e-55af-ac0f-8afda17bf3cd')
assert(originalTask5?.examData?.coveredGoalIds)
const expectedTask5=structuredClone(originalTask5)
assert(expectedTask5.examData?.coveredGoalIds)
const diagramId='d668c22d-caeb-5e91-8980-721c931a2bcf'
expectedTask5.requires=expectedTask5.requires.filter((id:string)=>id!==diagramId)
expectedTask5.examData.coveredGoalIds=expectedTask5.examData.coveredGoalIds.filter((id:string)=>id!==diagramId)
assert.deepEqual(byId.get(expectedTask5.id),expectedTask5,'Task5 must change only its false diagram prerequisite and coverage')
const originalParent=input.goals.find((g)=>g.id==='811d6d09-130e-47b2-aba8-a5c401fe3251')
assert(originalParent)
const parent=byId.get(originalParent.id)
assert(parent)
assert.deepEqual(parent.contains,[...originalParent.contains,...expected.map(([,id])=>id)])
assert.equal(parent.weight,13)
const semantic=read<{ counts: { curricularAtomic: number }; decisions: { goalId: string; semanticKind: string }[] }>('curricula/DE/Gymnasium/quality/release-model/mathematik.semantic-kinds.json')
// The 812 curricular atoms through the December extremum revision gain two separate
// goals for reading coordinates and interpreting translations in the complex plane
// and one for estimating an unknown proportion from a sample.
const complexGoals = ['b2fab23f-4b80-5f94-97a8-4e821a1bb642', 'f198e1c7-2c58-4c41-a444-7b3b4040b07e']
const proportionGoal = 'e712d450-9fd7-5f99-8148-4ae27f4f777e'
// Ten goals of grades 5 to 10 follow the standards for the Mittlerer Schulabschluss (27 December 2026).
const schoolLeavingGoals = [
  '6bf1f69b-a98d-5bda-b7fa-e9258be3b69e',
  '8965dbd2-ec7f-5f29-b10b-373f973c2446',
  'f63e01b5-2719-5f4b-8755-9faaee9e1743',
  '61220fea-42db-5ca7-93bb-24d465686d8a',
  '568eea29-1ac7-58a3-a8b6-a6e5a15eda49',
  '955c8fa3-0ad5-5881-adde-3d7657515a5b',
  '4b9c210b-efd8-5b26-a9ec-57a377c313c6',
  'e4b354d0-0479-5af0-8027-0801d2d858b4',
  'a7b647f1-3d7a-5a2b-9dcc-7439f3bebd6c',
  'c7f25a62-d617-543c-b392-99ca02c6e079',
]
for (const id of [...complexGoals, proportionGoal, ...schoolLeavingGoals]) {
  assert.equal(semantic.decisions.find(row => row.goalId === id)?.semanticKind, 'curricularAtomic')
}
assert.equal(semantic.counts.curricularAtomic, 812 + complexGoals.length + 1 + schoolLeavingGoals.length, 'Unexpected number of curricular Mathematics goals')
for(const [,id] of expected)assert.equal(semantic.decisions.find(d=>d.goalId===id)?.semanticKind,'practiceAssessment')
console.log('Math diagram assessment release guards passed: exact approved content/assets, essential scoring, task/solution separation and narrow Task5 correction.')
