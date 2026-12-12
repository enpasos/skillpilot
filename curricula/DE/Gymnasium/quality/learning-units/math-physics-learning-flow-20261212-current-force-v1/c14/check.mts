// SPDX-License-Identifier: Apache-2.0
// Verify current-first C14 order on the original and the relocated six files.
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync,readdirSync} from 'node:fs'
import {isDeepStrictEqual} from 'node:util'
import {auditTransitiveMinimality} from '../../../../../../../app/scripts/auditTransitiveMinimality.ts'
import {loadCanonicalCatalog} from '../../../../../../../app/scripts/deriveKnowledgeContext.ts'
import {KnowledgeContextIndex} from '../../../../../../../app/scripts/lib/knowledgeContext.ts'
import {mergeViewUnitProjections} from '../../../../../../../app/src/utils/compositionViewUnits.ts'
import {checkViewLearningUnits,projectSourceViewUnitsBoth,inProfileMergeOrder} from '../../../../../../../app/scripts/lib/viewLearningUnits.ts'
import type { SkillLandscape } from '../../../../../../../app/src/landscapeTypes.ts'

const root=''
const base='curricula/DE/Gymnasium/'
const receipt=JSON.parse(readFileSync(root+base+'quality/learning-units/math-physics-learning-flow-20261212-current-force-v1/c14/reference-place-successor.actual.json','utf8'))
const sha=s=>createHash('sha256').update(s).digest('hex')
const catalog=loadCanonicalCatalog()
const physics=catalog.find(g=>g.subject==='Physik')!
const model=new KnowledgeContextIndex(catalog)
const audit=auditTransitiveMinimality(catalog,catalog.map(g=>g.landscapeId))
assert.deepEqual(audit.findings,[])
assert.deepEqual(audit.atomicNormalFormFindings,[])
assert.deepEqual(audit.explicitTypeMismatchFindings,[])
const keys=[...model.graph.atomicKeys(physics.landscapeId)].sort()
assert.equal(sha(JSON.stringify(keys.map(k=>[k,[...model.securedKeys(k)].sort()]))),receipt.knowledgeSha256)
const dir=base+'composition-views/physik/'
const files=readdirSync(root+dir).filter(f=>f.endsWith('.view.json')).sort().map(f=>dir+f)
assert.equal(files.length,90)
const after=files.map(f=>JSON.parse(readFileSync(root+f,'utf8')))
const before=structuredClone(after)
assert.equal(receipt.views.length,6)
for(const row of receipt.views){
 const b=before[files.indexOf(row.path)]
 assert.equal(b.viewId,row.viewId)
 const raw=readFileSync(root+row.path,'utf8')
 assert.equal(sha(raw),row.currentSha256)
 const lines=raw.match(/[^\n]*\n/g)!
 for(const h of [...row.reverseLineHunks].reverse()){
  assert.deepEqual(lines.slice(h.newStart,h.newStart+h.newLines.length),h.newLines)
  lines.splice(h.newStart,h.newLines.length,...h.oldLines)
 }
 const prev=lines.join('')
 assert.equal(sha(prev),row.previousSha256)
 before[files.indexOf(row.path)]=JSON.parse(prev)
}
const measure=views=>checkViewLearningUnits(views,new Map([[physics.landscapeId,physics as SkillLandscape]]),model.graph,undefined,{catalogs:[{subject:'physik',landscape:physics as SkillLandscape}]})
const a=measure(before),b=measure(after)
const reversals=ids=>new Set(ids.flatMap((id,i)=>model.graph.directAtomicRequires(physics.landscapeId+':'+id).filter(k=>ids.indexOf(k.split(':').at(-1)!)>i).map(k=>k+'>'+id)))
const code=k=>k.split(':').at(-1)!.slice(0,8)
const index=(ids,k)=>ids.findIndex(id=>code(id)===k)
const facts=p=>p.units.map(u=>({id:u.id,opening:u.openingGoalId,parent:u.parentUnitId,after:[...u.after].sort(),children:[...u.childUnitIds].sort(),orientation:u.orientationGoalIds})).sort((a,b)=>a.id.localeCompare(b.id))
const places=p=>new Map(p.units.flatMap(u=>[...u.ownGoalIds.map(id=>[id,'target:'+u.id]),...u.preparationGoalIds.map(id=>[id,'preparation:'+u.id])]))
// The post-placement merge intentionally carries no targetOrder. Rebuild only the
// pre-placement order for the changed pairs, using the backend's LK-first merge.
// Compare actual task and preparation homes on the final projection below.
const affected = new Set(receipt.views.map(v=>v.viewId))
function order(views,r) {
 if(r.viewIds.length!==2 || !r.viewIds.some(v=>affected.has(v)))return r.projection.targetOrder??[]
 const pair=inProfileMergeOrder(views.filter(v=>r.viewIds.includes(v.viewId)))
 assert.equal(pair.length,2)
 const merged=mergeViewUnitProjections(pair.map(v=>projectSourceViewUnitsBoth(physics as SkillLandscape,v,{graph:model.graph}).authored))
 const targets=merged.targetOrder!
 assert.deepEqual(new Set(targets),new Set([...r.projection.units.flatMap(u=>u.ownGoalIds),...r.projection.goalIdsOutsideUnits]))
 return targets
}
const changed=[]
const summary={count:a.configurations.length,merged:0,single:0,regularPairs:0,lateBefore:0,lateAfter:0,reportUnchanged:isDeepStrictEqual(a.report,b.report),changes:changed}
assert.equal(a.configurations.length,128)
assert.equal(b.configurations.length,128)
for(const [i,r] of a.configurations.entries()){
 const s=b.configurations[i]
 assert.equal(s.label,r.label)
 const prior=r.projection,now=s.projection
 const x=order(before,r),y=order(after,s)
 const single=r.viewIds.length===1&&!r.label.includes(':stored ')&&!r.label.startsWith('catalog:')
 if(single)summary.single++
 if(r.viewIds.length===2)summary.merged++
 if(single&&index(x,'bbee4c52')>=0&&index(x,'c6355a22')>=0){
  summary.regularPairs++
  if(index(x,'bbee4c52')>index(x,'c6355a22'))summary.lateBefore++
  if(index(y,'bbee4c52')>index(y,'c6355a22'))summary.lateAfter++
 }
 assert.deepEqual(new Set(y),new Set(x))
 assert.equal(x.length,y.length)
 assert.deepEqual(facts(prior),facts(now),r.label)
 assert.deepEqual(prior.goalIdsOutsideUnits,now.goalIdsOutsideUnits)
 const old=places(prior),current=places(now)
 assert.deepEqual(new Set(old.keys()),new Set(current.keys()))
 const moved=[...old.keys()].filter(k=>old.get(k)!==current.get(k)).map(code).sort()
 if(isDeepStrictEqual(x,y)){
  assert.deepEqual(moved,[],r.label)
  assert.deepEqual(prior,now,r.label)
  continue
 }
 const previousReversals=reversals(x),nowReversals=reversals(y)
 const added=[...nowReversals].filter(k=>!previousReversals.has(k))
 assert.deepEqual(added,[],r.label)
 const sn=r.viewIds.some(v=>v.startsWith('de-sn-'))
 const sekii=r.viewIds.some(v=>v.includes('-sekii-'))
 assert(r.viewIds.every(id=>receipt.views.some(v=>v.viewId===id)),r.label)
 assert.deepEqual(moved,sn?(sekii?['28884133','bbee4c52','dc7dd287']:['28884133','bbee4c52']):[],r.label)
 assert(index(y,'bbee4c52')>=0&&index(y,'bbee4c52')<index(y,'106417ed')&&index(y,'106417ed')<index(y,'c6355a22')&&index(y,'c6355a22')<index(y,'d9d0fc38'),r.label)
 changed.push({label:r.label,views:r.viewIds,moved,added,removed:[...previousReversals].filter(k=>!nowReversals.has(k)),indices:x.filter((t,i)=>y[i]!==t).length})
}
assert.deepEqual([summary.single,summary.merged,summary.regularPairs,summary.lateBefore,summary.lateAfter,summary.changes.length],
 [90,36,68,6,0,9])
assert.deepEqual(changed.map(v=>v.indices),[12,16,105,137,132,165,11,35,38])
assert.deepEqual(changed.flatMap(v=>v.removed),[])
// Saxony's two existing large sections exchange a single ordinary goal. Keep every
// other byte of each finding, including the configuration, unit and severity.
const key=row=>JSON.stringify(row)
const diff=(a,b)=>{const seen=new Set(a.map(key));return b.filter(k=>!seen.has(key(k)))}
const added=diff(a.report,b.report),removed=diff(b.report,a.report)
assert.equal(added.length,12)
assert.equal(removed.length,12)
const changes=removed.map(row=>{
 assert.equal(row.level,2)
 assert.equal(row.rule,'aboveEightGoals')
 assert(row.configuration.startsWith('de-sn-'))
 const field='physics-sn-q11-topic-ab144bb3aa87'
 assert([field,'physics-sn-q11-topic-c4407de522ff'].includes(row.unitId))
 const delta=row.unitId===field?1:-1
 const from=Number(row.message.match(/owns (\d+) ordinary goals/)![1])
 const to=from+delta
 const message=row.message.replace('owns '+from+' ordinary goals','owns '+to+' ordinary goals')
 const expected={...row,message}
 assert.equal(added.filter(k=>isDeepStrictEqual(k,expected)).length,1)
 return {configuration:row.configuration,unitId:row.unitId,from,to}
})
const fatal=a.report.filter(r=>r.level===1).length
assert.equal(fatal,0)
assert.equal(a.report.length,b.report.length)
console.log(JSON.stringify({...summary,findings:{before:a.report.length,after:b.report.length,fatal,changes}},null,2))
