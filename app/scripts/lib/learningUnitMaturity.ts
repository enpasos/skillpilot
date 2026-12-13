// SPDX-License-Identifier: Apache-2.0
/** The central decision consumes native, current reviews and the independently enumerated offer. */
export interface ExpectedUnit {
  unitId: string
  parentUnitId?: string | null
  understandingGoalIds: string[]
  structuralGroup: boolean
  ownGoalIds: string[]
  childUnitIds: string[]
  assessmentIds: string[]
}
export interface ExpectedOffering {
  projectionSha256: string
  offeringId: string
  landscapeId: string
  units: ExpectedUnit[]
}
export interface AuditedOffering {
  projectionSha256: string
  offeringId: string
  landscapeId: string
  outsideUnitGoalIds: string[]
  outsideUnitAssessments: unknown[]
  units: {
    unitId: string
    parentUnitId?: string | null
    ownGoalIds: string[]
    childUnitIds: string[]
    assessments: { goalId: string; reviewStatus: string | null; readyForHardCheck: boolean }[]
    review?: {
      unitId: string
      role: string
      didacticReview: string
      teaching: { state: string }
      firstUse: { state: string }
      assessments: { state: string }
      learnerFeedback: { state: string }
      walks: { mode: string; state: string }[]
      childUnitIds: string[]
      openChildUnitIds: string[]
    }
  }[]
}
export interface ScopeBaseline {
  currentM7: boolean
  expectedGoalIds: string[]
  verifiedGoalIds: string[]
}

function sameIds(actual: readonly string[], expected: readonly string[]): boolean {
  const expectedSet = new Set(expected)
  return expectedSet.size === expected.length && new Set(actual).size === actual.length
    && actual.length === expected.length && actual.every(id => expectedSet.has(id))
}

/** A repeated descendant, disconnected cycle or duplicated atomic placement invalidates the offer. */
function validTree(units: ExpectedUnit[]): boolean {
  const byId = new Map(units.map(unit => [unit.unitId, unit]))
  const reached = new Set<string>()
  const pending = units.filter(unit => !unit.parentUnitId)
  const owners = new Set<string>()
  if (!pending.length || byId.size !== units.length) return false
  while (pending.length) {
    const unit = pending.pop()!
    if (reached.has(unit.unitId) || !unit.unitId || (!unit.ownGoalIds.length && !unit.childUnitIds.length)) return false
    reached.add(unit.unitId)
    for (const id of unit.ownGoalIds) {
      if (!id || owners.has(id)) return false
      owners.add(id)
    }
    if (![...unit.assessmentIds, ...unit.understandingGoalIds].every(id => unit.ownGoalIds.includes(id))) return false
    if (new Set(unit.understandingGoalIds).size !== unit.understandingGoalIds.length) return false
    for (const id of unit.childUnitIds) {
      const child = byId.get(id)
      if (!child || child.parentUnitId !== unit.unitId) return false
      pending.push(child)
    }
  }
  return reached.size === units.length
}

export function evaluateOfferingCoverage(landscapeId: string,
  expected: ExpectedOffering[], audited: AuditedOffering[]) {
  const validatedOfferings: string[] = []
  const openOfferingIds: string[] = []
  const openUnits: { offeringId: string; unitIds: string[] }[] = []
  const correctScope = !!landscapeId && expected.length > 0 && expected.every(o => !!o.offeringId && o.landscapeId === landscapeId)
    && new Set(expected.map(o => o.offeringId)).size === expected.length
    && audited.every(o => o.landscapeId === landscapeId && expected.some(e => e.offeringId === o.offeringId))
    && new Set(audited.map(o => o.offeringId)).size === audited.length
  for (const offer of expected) {
    const evidence = audited.find(o => o.offeringId === offer.offeringId)
    if (!validTree(offer.units) || !evidence || !/^sha256:[0-9a-f]{64}$/.test(offer.projectionSha256)
        || evidence.projectionSha256 !== offer.projectionSha256 || evidence.outsideUnitAssessments.length || evidence.outsideUnitGoalIds.length
        || !sameIds(evidence.units.map(u => u.unitId), offer.units.map(u => u.unitId))) {
      openOfferingIds.push(offer.offeringId)
      if (evidence) openUnits.push({ offeringId: offer.offeringId, unitIds: offer.units.map(unit => unit.unitId).sort() })
      continue
    }
    const missing: string[] = []
    for (const unit of offer.units) {
      const row = evidence.units.find(u => u.unitId === unit.unitId)!
      const review = row.review
      const children = unit.childUnitIds
      const role = unit.structuralGroup ? 'structuralGroup' : children.length ? 'includesChildUnits' : 'teachingUnit'
      const actions = unit.structuralGroup ? 'notApplicable' : 'verified'
      if ((row.parentUnitId ?? null) !== (unit.parentUnitId ?? null)
          || !sameIds(row.ownGoalIds, unit.ownGoalIds)
          || row.ownGoalIds.some((id, i) => id !== unit.ownGoalIds[i])
          || row.childUnitIds.length !== children.length || row.childUnitIds.some((id, i) => id !== children[i])
          || !sameIds(row.assessments.map(a => a.goalId), unit.assessmentIds)
          || row.assessments.some(a => a.reviewStatus !== 'released' || !a.readyForHardCheck)
          || !review || review.unitId !== unit.unitId || review.didacticReview !== 'accepted'
          || review.role !== role
          || (unit.structuralGroup ? !children.length || unit.assessmentIds.length > 0 : !unit.assessmentIds.length)
          || review.teaching.state !== 'verified' || review.firstUse.state !== actions
          || review.assessments.state !== actions || review.learnerFeedback.state !== actions
          || review.openChildUnitIds.length || !sameIds(review.childUnitIds, children)
          || !sameIds(review.walks.map(w => w.mode), ['manual', 'autopilot'])
          || review.walks.some(w => w.state !== 'verified')) missing.push(unit.unitId)
    }
    if (missing.length) {
      openOfferingIds.push(offer.offeringId)
      openUnits.push({ offeringId: offer.offeringId, unitIds: missing.sort() })
    } else validatedOfferings.push(offer.offeringId)
  }
  return { landscapeId, validatedOfferings: validatedOfferings.sort(), openOfferingIds: openOfferingIds.sort(),
    openUnits, fullScope: correctScope && !openOfferingIds.length }
}

export function evaluateUnitMaturity(landscapeId: string, baseline: ScopeBaseline,
  expected: ExpectedOffering[], audited: AuditedOffering[]) {
  const coverage = evaluateOfferingCoverage(landscapeId, expected, audited)
  const scopedUnderstanding = [...new Set(expected.flatMap(offer => offer.units.flatMap(unit => unit.understandingGoalIds)))]
  const baselineReady = baseline.expectedGoalIds.every(id => typeof id === 'string' && id.trim().length > 0)
    && sameIds(scopedUnderstanding, baseline.expectedGoalIds) && baseline.currentM7 && baseline.expectedGoalIds.length > 0
    && sameIds(baseline.verifiedGoalIds, baseline.expectedGoalIds)
  return { ...coverage, baselineReady, awardedM8: baselineReady && coverage.fullScope }
}
