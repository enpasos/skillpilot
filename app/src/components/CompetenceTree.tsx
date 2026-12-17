import React, { useState } from 'react'
import { Circle, CircleDot, Square, SquareX } from 'lucide-react'
import { useTranslation } from '../hooks/useTranslation'
import { useLanguage } from '../contexts/LanguageContext'
import { learnerGoalPresentationKind, type UiGoal } from '../goalTypes'
import { focusRegionLabel, resolveMarkState, type FocusRegion } from './goalKindMarks'
import { GoalMark } from './GoalMark'
import { buildSortedChildrenMap } from '../utils/learnerNavigation/treeSiblingOrder'
import type { LearningMapFixture } from './learningUnitMap/types'
import { isMastered, masteryColorClass } from '../goalUiUtils'
import { InlineMathText } from './InlineMathText'
import { plainMathText } from '../utils/plainMathText'
import type { CompletionTreeWaiver } from '../utils/levelCompletionApi'
import { CompletionWaiverIcon } from './CompletionWaiverIcon'
import { TreeCompletionProgressBar } from './TreeCompletionProgressBar'
import { buildTreeCompletionProgressMap, type TreeCompletionProgress } from '../utils/treeCompletionProgress'
import { isWildcardFilter } from '../utils/goalFilters'
import { isCourseProfileFilterId } from '../utils/personalCurriculumStageScope'
import { formatFilterDisplayLabel, formatJurisdictionScopedTitle, type LabelLanguage } from '../utils/filterLabels'
import { normalizeJurisdictionCode } from '../utils/jurisdictionMetadata'
import {
  buildGoalContainsClosure,
  buildRenderedScopeDescendantCountMap,
  buildRenderedScopeMarkerGoalIds,
} from '../utils/plannedScope'
import { buildFocusRegions, focusRegionOf, type FocusRegionMap } from '../utils/focusRegion'
import {
  buildVisibleChildrenMap,
  getAudienceGoalTitle,
  getRenderedChildIds,
  isSyntheticProgramUnit,
  type TreeAudience,
  type TreeStructureMode,
} from '../utils/treeProjectionRuntime'

const COURSE_PROFILE_SUFFIX_PATTERN = /\s+\((GK|LK|GK\+LK)\)$/u

const isSek2ProgramUnitTitle = (title: string) => {
  const normalizedTitle = title.trim()
  return normalizedTitle === 'Sekundarstufe II'
    || normalizedTitle.startsWith('Sekundarstufe II ')
    || normalizedTitle.startsWith('Kursstufe')
}

const isSek2ProgramUnit = (goal?: UiGoal) =>
  !!goal && isSyntheticProgramUnit(goal) && isSek2ProgramUnitTitle(goal.title)

const buildAggregatedMasteryMap = (
  allGoals: Map<string, UiGoal>,
  visibleChildrenByParent: Map<string, string[]>,
  getMastery: (goalId: string) => number,
) => {
  const totalsByGoalId = new Map<string, { masterySum: number; weightSum: number }>()
  const masteryByGoalId = new Map<string, number>()

  const computeTotals = (goalId: string, visiting: Set<string> = new Set()) => {
    const cached = totalsByGoalId.get(goalId)
    if (cached) return cached
    if (visiting.has(goalId)) return { masterySum: 0, weightSum: 0 }

    visiting.add(goalId)
    const goal = allGoals.get(goalId)
    if (!goal) return { masterySum: 0, weightSum: 0 }

    let masterySum = 0
    let weightSum = 0
    const hasStructuralChildren = (goal.contains ?? []).length > 0
    const visibleChildren = visibleChildrenByParent.get(goalId) ?? []

    if (!hasStructuralChildren) {
      const masteryValue = getMastery(goalId)
      const weight = goal.weight ?? 1
      masterySum = masteryValue * weight
      weightSum = weight
    } else {
      visibleChildren.forEach((childId) => {
        const childTotals = computeTotals(childId, new Set(visiting))
        masterySum += childTotals.masterySum
        weightSum += childTotals.weightSum
      })
    }

    visiting.delete(goalId)
    const totals = { masterySum, weightSum }
    totalsByGoalId.set(goalId, totals)
    masteryByGoalId.set(goalId, weightSum > 0 ? masterySum / weightSum : 0)
    return totals
  }

  allGoals.forEach((_, goalId) => {
    computeTotals(goalId)
  })

  return masteryByGoalId
}

interface TreeNodeProps {
  goalId: string
  allGoals: Map<string, UiGoal>
  getMastery: (goalId: string) => number
  visibleChildrenByParent: Map<string, string[]>
  sortedChildrenByParent: Map<string, string[]>
  masteryByGoalId: Map<string, number>
  completionProgressByGoalId?: Map<string, TreeCompletionProgress>
  completionSectionTitle?: CompletionTreeWaiver['sectionTitle']
  plannedGoals: Set<string>
  plannedScopeGoalIds: Set<string>
  plannedScopeDescendantCounts: Map<string, number>
  plannedScopeMarkerGoalIds: Set<string>
  onTogglePlan: (id: string) => void
  readOnly?: boolean
  onSelect: (id: string) => void
  selectedId: string
  depth?: number
  activeFilter?: string
  structureMode?: TreeStructureMode
  hideTechnicalStructureUi?: boolean
  allowClusterPlanning?: boolean

  aggregatedPlannedGoals?: Map<string, number>
  totalStudents?: number
  personalConfig?: Record<string, {
    selected: boolean
    filterId?: string
    durationModel?: string
    stage?: string
  }>
  hasActivePlan?: boolean
  isInPlannedSubtree?: boolean
  activeGoalId?: string
  expandedGoalIds?: Set<string>
  onToggleExpanded?: (goalId: string) => void
  forcedExpandedIds?: Set<string>
  frontierIds?: Set<string>
  parentGoalId?: string
  audience?: TreeAudience
  useRawGoalTitles?: boolean
  completionWaivers?: ReadonlyMap<string, CompletionTreeWaiver>
  /** Rows that are learning units on the learner map; other grouping rows are named as sections. */
  unitIds?: ReadonlySet<string>
  /** The learner's focus region of every row; the trainer's tree derives the region of its selection per row. */
  focusRegions?: FocusRegionMap
}

const formatFilterLabel = (filterId: string | undefined, language: LabelLanguage) => {
  if (!filterId) return undefined
  if (filterId === 'GK') return 'GK'
  if (filterId === 'LK') return 'LK'
  if (isWildcardFilter(filterId)) return 'GK+LK'
  if (normalizeJurisdictionCode(filterId)) {
    return formatFilterDisplayLabel(filterId, language)
  }
  return filterId
}

const TreeNode: React.FC<TreeNodeProps> = ({
  goalId,
  allGoals,
  getMastery,
  visibleChildrenByParent,
  sortedChildrenByParent,
  masteryByGoalId,
  completionProgressByGoalId,
  completionSectionTitle,
  plannedGoals,
  plannedScopeGoalIds,
  plannedScopeDescendantCounts,
  plannedScopeMarkerGoalIds,
  onTogglePlan,
  readOnly = false,
  onSelect,
  selectedId,
  depth = 0,
  activeFilter,
  structureMode = 'all',
  hideTechnicalStructureUi = false,
  allowClusterPlanning = true,
  aggregatedPlannedGoals,
  totalStudents,
  personalConfig,
  hasActivePlan = false,
  isInPlannedSubtree = false,
  activeGoalId,
  expandedGoalIds,
  onToggleExpanded,
  forcedExpandedIds,
  frontierIds,
  parentGoalId,
  audience = 'trainer',
  useRawGoalTitles = false,
  completionWaivers,
  unitIds,
  focusRegions,
}) => {
  const t = useTranslation()
  const { language } = useLanguage()
  const localizedLanguage = language === 'en' ? 'en' : 'de'
  const goal = allGoals.get(goalId)
  const parentGoal = parentGoalId ? allGoals.get(parentGoalId) : undefined
  // The learner's tree without a learner: the goals only, neither progress nor a focus to set.
  const browseOnly = audience === 'learner' && readOnly
  const learnerInitialExpandDepth = 5
  const shouldInitiallyExpand =
    audience === 'learner' && structureMode === 'content'
      ? depth < learnerInitialExpandDepth
      : depth < 1
  const [localIsExpanded, setLocalIsExpanded] = useState(shouldInitiallyExpand)
  const isExpansionControlled = audience === 'learner' && !!expandedGoalIds && !!onToggleExpanded

  React.useEffect(() => {
    if (isExpansionControlled) return
    if (shouldInitiallyExpand) {
      setLocalIsExpanded((current) => (current ? current : true))
    }
  }, [isExpansionControlled, shouldInitiallyExpand])

  // Force expansion if this ID is in the forced set
  React.useEffect(() => {
    if (isExpansionControlled) return
    if (forcedExpandedIds && forcedExpandedIds.has(goalId)) {
      setLocalIsExpanded(true)
    }
  }, [forcedExpandedIds, goalId, isExpansionControlled])

  if (!goal) return null

  const renderedChildren = getRenderedChildIds(
    goalId,
    allGoals,
    sortedChildrenByParent,
  )
  const mastery = masteryByGoalId.get(goalId) ?? 0
  const completionProgress = completionProgressByGoalId?.get(goalId)

  const hasStructuralChildren = (goal.contains ?? []).length > 0
  if (audience === 'learner' && hasStructuralChildren && renderedChildren.length === 0 && !goal.tags?.includes('root')) {
    return null
  }

  const isForcedExpanded = !!forcedExpandedIds?.has(goalId)
  const isExpanded = isExpansionControlled
    ? isForcedExpanded || expandedGoalIds.has(goalId)
    : isForcedExpanded || localIsExpanded
  const hasChildren = renderedChildren.length > 0
  const mastered = isMastered(mastery)
  const directEvidence = mastered && goal.type !== 'cluster' && !goal.contains.length
  const completionWaiver = audience === 'learner' && !hasChildren && !mastered
    ? completionWaivers?.get(goal.id)
    : undefined
  const isPlanned = plannedGoals.has(goal.id)
  const isLearnerFocusControl = audience === 'learner'
  const isInPlannedScope = plannedScopeGoalIds.has(goal.id)
  const isSelected = selectedId === goal.id
  const isSyntheticStructureNode = isSyntheticProgramUnit(goal)
  const isPresentationOnly = goal.personalCurriculumProjection?.presentationOnly === true
  const hidePlanControlForCluster = isPresentationOnly || (!allowClusterPlanning && hasChildren && !isPlanned)
  // Frontier highlighting is intentionally disabled (we only mark active goal + mastery).

  // Propagate: exact planned nodes start a subtree; hidden canonical scope roots
  // still mark their visible descendants through plannedScopeGoalIds.
  const selfInSubtree = isInPlannedSubtree || isPlanned || isInPlannedScope

  // Active Plan Strategy:
  const plannedCount = aggregatedPlannedGoals?.get(goal.id) ?? plannedScopeDescendantCounts.get(goal.id) ?? 0
  const hasPlannedGoalInRenderedSubtree = plannedCount > 0
  // The focus region by intensity alone (goal-marks.md, section 5): inside a strong title, outside a pale glyph and a
  // regular gray title; a row above the focus, and every row without a focus, looks as without a focus.
  const focusRegion: FocusRegion | undefined = focusRegions ? focusRegionOf(focusRegions, goal.id)
    : !hasActivePlan ? undefined : selfInSubtree ? 'inside' : hasPlannedGoalInRenderedSubtree ? undefined : 'outside'
  const focusDescription = audience === 'learner' && focusRegion ? focusRegionLabel(focusRegion, localizedLanguage) : undefined
  // One mark per row, as on the map: the glyph says the kind, colour and corner badge the state.
  const mark = hasChildren
    ? completionProgress && resolveMarkState({ kind: unitIds?.has(goal.id) ? 'unit' : 'cluster', language: localizedLanguage,
      counts: { total: completionProgress.totalCount, explicit: completionProgress.explicitCount, implicit: completionProgress.implicitCount,
        explicitRatio: completionProgress.explicitRatio, implicitRatio: completionProgress.implicitRatio }, focus: focusRegion })
    : resolveMarkState({ kind: learnerGoalPresentationKind(goal), language: localizedLanguage,
      evidence: { explicit: directEvidence, credited: completionWaiver?.reason === 'assessment' },
      active: activeGoalId === goal.id, focus: focusRegion })

  const showDescendantPlanMarker =
    !aggregatedPlannedGoals && !isPlanned && plannedScopeMarkerGoalIds.has(goal.id)

  const personalFilterId = (goal.landscapeId ? personalConfig?.[goal.landscapeId]?.filterId : undefined)
    ?? personalConfig?.[goal.id]?.filterId
  const parentLandscapeFilterId = parentGoal?.landscapeId ? personalConfig?.[parentGoal.landscapeId]?.filterId : undefined
  const effectiveFilterLabel = formatFilterLabel(
    personalFilterId && personalFilterId !== 'all'
      ? personalFilterId
      : (activeFilter && activeFilter !== 'all' ? activeFilter : undefined),
    localizedLanguage,
  )
  const jurisdictionRootFilterId =
    personalFilterId && normalizeJurisdictionCode(personalFilterId)
      ? personalFilterId
      : activeFilter && normalizeJurisdictionCode(activeFilter)
        ? activeFilter
        : undefined
  const hasSyntheticSek2Child = (goal.contains ?? []).some((childId) => isSek2ProgramUnit(allGoals.get(childId)))
  const shouldMoveCourseProfileToSek2 =
    depth === 1
    && !!effectiveFilterLabel
    && isCourseProfileFilterId(personalFilterId ?? activeFilter)
    && hasSyntheticSek2Child
  const inheritedSek2FilterLabel =
    isSek2ProgramUnit(goal)
      && isSyntheticStructureNode
      && !COURSE_PROFILE_SUFFIX_PATTERN.test(goal.title)
      && isCourseProfileFilterId(parentLandscapeFilterId)
      ? formatFilterLabel(parentLandscapeFilterId, localizedLanguage)
      : undefined
  const shouldShowFilterBadge = depth === 1 && !!effectiveFilterLabel && !shouldMoveCourseProfileToSek2
  const baseTitle = useRawGoalTitles
    ? goal.title
    : getAudienceGoalTitle(goal, parentGoal)
  const displayTitle = useRawGoalTitles
    ? baseTitle
    : (() => {
      const contextualTitle = formatJurisdictionScopedTitle(
        baseTitle,
        depth === 0 && goal.tags?.includes('root') ? jurisdictionRootFilterId : undefined,
        localizedLanguage,
      )
      return shouldShowFilterBadge
        ? `${contextualTitle} (${effectiveFilterLabel})`
        : inheritedSek2FilterLabel
          ? `${contextualTitle} (${inheritedSek2FilterLabel})`
          : contextualTitle
    })()

  return (
    <div className="">
      <div
        data-goal-id={goal.id}
        data-focus-region={focusRegion}
        tabIndex={-1}
        className={`flex items-center gap-2 py-1.5 px-2 rounded-md cursor-pointer transition-colors border border-transparent ${isSelected ? 'bg-sky-100 dark:bg-sky-900/40 border-sky-300 dark:border-sky-500/50' : 'hover:bg-slate-200 dark:hover:bg-slate-800/50'
          }`}
        style={{ paddingLeft: `${depth * 16 + 8}px` }}
        onClick={() => {
          if (isPresentationOnly) {
            if (isExpansionControlled) onToggleExpanded(goal.id)
            else setLocalIsExpanded((expanded) => !expanded)
          } else onSelect(goal.id)
        }}
      >
        <button
          type="button"
          aria-expanded={hasChildren ? isExpanded : undefined}
          aria-label={hasChildren
            ? `${displayTitle} ${localizedLanguage === 'en'
              ? (isExpanded ? 'collapse' : 'expand')
              : (isExpanded ? 'einklappen' : 'ausklappen')}`
            : undefined}
          onClick={(e) => {
            e.stopPropagation()
            if (isExpansionControlled) {
              onToggleExpanded(goal.id)
            } else {
              setLocalIsExpanded(!localIsExpanded)
            }
          }}
          className={`p-0.5 rounded hover:bg-slate-700 text-slate-400 w-4 h-4 flex items-center justify-center ${!hasChildren ? 'invisible' : ''
            }`}
        >
          <span className="text-[10px]">{isExpanded ? '▼' : '▶'}</span>
        </button>

        {hasChildren && !completionProgress && (
          <div
            className="w-12 h-1.5 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden flex-shrink-0"
            title={`${t.tooltips.progress}: ${(mastery * 100).toFixed(0)}%`}
          >
            <div
              className={`h-full ${masteryColorClass(mastery)}`}
              style={{ width: `${mastery * 100}%` }}
            />
          </div>
        )}

        {mark && (completionWaiver?.reason === 'assessment' ? (
          <span className="mr-1 flex shrink-0">
            <CompletionWaiverIcon waiver={completionWaiver} language={localizedLanguage} mark={mark} description={focusDescription} />
          </span>
        ) : (
          <GoalMark mark={mark} className="mr-1" testId={directEvidence ? 'completion-tree-direct-evidence' : undefined}
            description={focusDescription} />
        ))}

        <div className="min-w-0 flex-1">
          <InlineMathText
            text={displayTitle}
            title={plainMathText(displayTitle)}
            className={`block text-sm truncate transition-colors ${focusRegion === 'outside'
              ? 'focus-title-outside' // Outside the focus: regular and gray, at least 4.5:1
              : focusRegion === 'inside'
                ? 'focus-title-inside' // Inside the focus: strong, also for a goal with evidence
                : isPlanned
                  ? 'text-slate-900 dark:text-slate-100 font-medium' // Planned (Focus)
                  : mastered
                    ? 'text-slate-500 dark:text-slate-400' // Mastered (Normal Scope)
                    : 'text-slate-700 dark:text-slate-200' // Open (Normal Scope)
            }`}
          />
          {audience === 'learner' && parentGoal?.childNavigationSources?.get(goal.id)?.map(source =>
            <small key={source.id} className="block text-xs text-slate-500">{source.title}</small>)}
          {audience === 'learner' && goal.preparationSource && <small className="block text-xs text-slate-500">
            {goal.preparationSource.title}
          </small>}
        </div>

        {hasChildren && completionProgress && !browseOnly && (
          <TreeCompletionProgressBar
            progress={completionProgress}
            title={displayTitle}
            language={localizedLanguage}
            sectionTitle={completionSectionTitle}
          />
        )}

        {audience !== 'learner' && isSyntheticStructureNode && !hideTechnicalStructureUi && (
          <span
            className="px-1.5 py-0.5 rounded-full border border-slate-300 dark:border-slate-600 text-[10px] font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400"
            title={t.tooltips.projectedStructureReadOnly}
          >
            {t.tooltips.projectedStructureBadge}
          </span>
        )}

        {browseOnly ? null : aggregatedPlannedGoals ? (
          <div className="flex items-center gap-1 text-slate-500">
            {plannedCount > 0 && (
              <>
                <SquareX size={14} className="text-red-500" />
                <span className="text-xs">{plannedCount}</span>
              </>
            )}
          </div>
        ) : showDescendantPlanMarker ? (
          <div
            className={`flex items-center justify-center w-6 h-6 shrink-0 ${isLearnerFocusControl
              ? 'text-sky-600 dark:text-sky-400'
              : 'text-red-500'
              }`}
            role={isLearnerFocusControl ? 'img' : undefined}
            aria-label={isLearnerFocusControl ? t.tooltips.currentLearningFocus : undefined}
            title={isLearnerFocusControl ? t.tooltips.currentLearningFocus : undefined}
          >
            {isLearnerFocusControl ? <CircleDot size={16} /> : <SquareX size={16} />}
          </div>
        ) : hidePlanControlForCluster ? (
          <div className="w-6 h-6 shrink-0" aria-hidden="true" />
        ) : (
          readOnly || (audience !== 'learner' && isSyntheticStructureNode && !hideTechnicalStructureUi && !isPlanned) ? (
            <div
              className={`p-1 ${isPlanned ? 'text-red-400' : 'text-slate-300 dark:text-slate-600'}`}
              title={t.tooltips.legacyReadOnly}
            >
              {isPlanned ? <SquareX size={16} className="text-red-400" /> : <Square size={16} className="text-slate-300" />}
            </div>
          ) : (
            <button
              onClick={(e) => {
                e.stopPropagation()
                onTogglePlan(goal.id)
              }}
              aria-pressed={isPlanned}
              className={`p-1 rounded transition-colors ${isLearnerFocusControl
                ? isPlanned
                  ? 'text-sky-600 dark:text-sky-400 hover:bg-slate-200 dark:hover:bg-slate-700'
                  : 'text-slate-300 dark:text-slate-600 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-sky-600 dark:hover:text-sky-400'
                : isPlanned
                  ? 'text-red-500 hover:bg-slate-200 dark:hover:bg-slate-700'
                  : 'text-slate-300 dark:text-slate-600 hover:bg-slate-200 dark:hover:bg-slate-700 hover:text-red-500'
                }`}
              title={isLearnerFocusControl
                ? isPlanned
                  ? t.tooltips.currentLearningFocus
                  : t.tooltips.setLearningFocus
                : isPlanned
                  ? t.tooltips.removeFromList
                  : t.tooltips.addToList}
            >
              {isLearnerFocusControl
                ? isPlanned
                  ? <CircleDot size={16} />
                  : <Circle size={16} />
                : isPlanned
                  ? <SquareX size={16} />
                  : <Square size={16} />}
            </button>
          )
        )}
      </div>

      {
        isExpanded && hasChildren && (
          <div>
            {renderedChildren.map((childId) => (
              <TreeNode
                key={childId}
                goalId={childId}
                allGoals={allGoals}
                getMastery={getMastery}
                visibleChildrenByParent={visibleChildrenByParent}
                sortedChildrenByParent={sortedChildrenByParent}
                masteryByGoalId={masteryByGoalId}
                completionProgressByGoalId={completionProgressByGoalId}
                completionSectionTitle={completionSectionTitle}
                plannedGoals={plannedGoals}
                plannedScopeGoalIds={plannedScopeGoalIds}
                plannedScopeDescendantCounts={plannedScopeDescendantCounts}
                plannedScopeMarkerGoalIds={plannedScopeMarkerGoalIds}
                onTogglePlan={onTogglePlan}
                readOnly={readOnly}
                onSelect={onSelect}
                selectedId={selectedId}
                depth={depth + 1}
                activeFilter={activeFilter}
                structureMode={structureMode}
                hideTechnicalStructureUi={hideTechnicalStructureUi}
                allowClusterPlanning={allowClusterPlanning}
                aggregatedPlannedGoals={aggregatedPlannedGoals}
                totalStudents={totalStudents}
                personalConfig={personalConfig}
                hasActivePlan={hasActivePlan}
                isInPlannedSubtree={selfInSubtree}
                activeGoalId={activeGoalId}
                expandedGoalIds={expandedGoalIds}
                onToggleExpanded={onToggleExpanded}
                forcedExpandedIds={forcedExpandedIds}
                frontierIds={frontierIds}
                completionWaivers={completionWaivers}
                parentGoalId={goal.id}
                focusRegions={focusRegions}
                audience={audience}
                useRawGoalTitles={useRawGoalTitles}
                unitIds={unitIds}
              />
            ))}
          </div>
        )
      }
    </div >
  )
}

interface CompetenceTreeProps {
  rootGoals: UiGoal[]
  allGoals: Map<string, UiGoal>
  getMastery: (goalId: string) => number
  plannedGoals: Set<string>
  plannedScopeGoalIds?: Set<string>
  onTogglePlan: (id: string) => void
  readOnly?: boolean
  onSelect: (id: string) => void
  selectedId: string
  activeFilter?: string
  structureMode?: TreeStructureMode
  hideTechnicalStructureUi?: boolean
  allowClusterPlanning?: boolean

  aggregatedPlannedGoals?: Map<string, number>
  totalStudents?: number
  personalConfig?: Record<string, {
    selected: boolean
    filterId?: string
    durationModel?: string
    stage?: string
  }>
  rootLandscapeId?: string
  activeGoalId?: string
  expandedGoalIds?: Set<string>
  onToggleExpanded?: (goalId: string) => void
  forcedExpandedIds?: Set<string>
  frontierIds?: Set<string>
  audience?: TreeAudience
  visibleChildrenByParentOverride?: Map<string, string[]>
  unitFixture?: LearningMapFixture
  useRawGoalTitles?: boolean
  completionWaivers?: ReadonlyMap<string, CompletionTreeWaiver>
  /** The learner's completion counts when the host already computed them over the same goals and children. */
  completionProgressOverride?: Map<string, TreeCompletionProgress>
  /** The learner's focus region when the host already computed it over the same goals and children. */
  focusRegionsOverride?: FocusRegionMap
}

export const CompetenceTree: React.FC<CompetenceTreeProps> = ({
  rootGoals,
  activeFilter,
  personalConfig,
  rootLandscapeId,
  structureMode = 'all',
  audience = 'trainer',
  hideTechnicalStructureUi = false,
  allowClusterPlanning = true,
  visibleChildrenByParentOverride,
  unitFixture,
  plannedScopeGoalIds: plannedScopeGoalIdsOverride,
  useRawGoalTitles = false,
  completionProgressOverride,
  focusRegionsOverride,
  ...props
}) => {
  // We don't strictly filter root goals by activeFilter, because root goals usually represent 'Structure' (e.g. 'Fächer')
  // and might not have the specific tags (e.g. 'GK') that their children have.
  // We let TreeNode handle the filtering of children.
  const visibleRoots = rootGoals
  const hasActivePlan = props.plannedGoals.size > 0
  const visibleChildrenByParent = React.useMemo(
    () => visibleChildrenByParentOverride ?? buildVisibleChildrenMap(
      props.allGoals,
      activeFilter,
      personalConfig,
      structureMode,
      rootLandscapeId,
    ),
    [activeFilter, personalConfig, props.allGoals, rootLandscapeId, structureMode, visibleChildrenByParentOverride],
  )
  const sortedChildrenByParent = React.useMemo(
    () => buildSortedChildrenMap(visibleChildrenByParent, props.allGoals, audience, unitFixture),
    [audience, props.allGoals, visibleChildrenByParent, unitFixture],
  )
  const masteryByGoalId = React.useMemo(
    () => buildAggregatedMasteryMap(props.allGoals, visibleChildrenByParent, props.getMastery),
    [props.allGoals, props.getMastery, visibleChildrenByParent],
  )
  const completionProgressByGoalId = React.useMemo(
    () => audience !== 'learner' ? undefined : completionProgressOverride
      ?? buildTreeCompletionProgressMap(props.allGoals, visibleChildrenByParent, props.getMastery, props.completionWaivers),
    [audience, completionProgressOverride, props.allGoals, visibleChildrenByParent, props.getMastery, props.completionWaivers],
  )
  const completionSectionTitle = props.completionWaivers?.values().next().value?.sectionTitle
  const unitIds = React.useMemo(() => new Set(Object.values(unitFixture?.entries ?? {})
    .filter(entry => entry.kind === 'unit').map(entry => entry.id)), [unitFixture])
  const plannedScopeGoalIds = React.useMemo(
    () => plannedScopeGoalIdsOverride ?? buildGoalContainsClosure(props.plannedGoals, props.allGoals),
    [plannedScopeGoalIdsOverride, props.allGoals, props.plannedGoals],
  )
  const plannedScopeDescendantCounts = React.useMemo(
    () => buildRenderedScopeDescendantCountMap(props.allGoals, sortedChildrenByParent, plannedScopeGoalIds),
    [props.allGoals, plannedScopeGoalIds, sortedChildrenByParent],
  )
  const plannedScopeMarkerGoalIds = React.useMemo(
    () => buildRenderedScopeMarkerGoalIds(
      props.allGoals,
      sortedChildrenByParent,
      plannedScopeGoalIds,
      props.plannedGoals,
    ),
    [props.allGoals, props.plannedGoals, plannedScopeGoalIds, sortedChildrenByParent],
  )
  // A learner's focus region, with the rows that stand in for a focus the view does not show (the sky dot).
  const focusRegions = React.useMemo(
    () => audience !== 'learner' ? undefined : focusRegionsOverride
      ?? buildFocusRegions(visibleRoots.map(goal => goal.id), sortedChildrenByParent, plannedScopeGoalIds, plannedScopeMarkerGoalIds),
    [audience, focusRegionsOverride, visibleRoots, sortedChildrenByParent, plannedScopeGoalIds, plannedScopeMarkerGoalIds],
  )

  return (
    <div className="flex flex-col gap-1 overflow-y-auto max-h-full pr-2">
      {visibleRoots.map((g) => (
        <TreeNode
          key={g.id}
          goalId={g.id}
          visibleChildrenByParent={visibleChildrenByParent}
          sortedChildrenByParent={sortedChildrenByParent}
          masteryByGoalId={masteryByGoalId}
          completionProgressByGoalId={completionProgressByGoalId}
          completionSectionTitle={completionSectionTitle}
          plannedScopeGoalIds={plannedScopeGoalIds}
          plannedScopeDescendantCounts={plannedScopeDescendantCounts}
          plannedScopeMarkerGoalIds={plannedScopeMarkerGoalIds}
          activeFilter={activeFilter}
          structureMode={structureMode}
          hideTechnicalStructureUi={hideTechnicalStructureUi}
          allowClusterPlanning={allowClusterPlanning}
          personalConfig={personalConfig}
          hasActivePlan={hasActivePlan}
          isInPlannedSubtree={false}
          audience={audience}
          useRawGoalTitles={useRawGoalTitles}
          unitIds={unitIds}
          focusRegions={focusRegions}
          {...props}
        />
      ))}
    </div>
  )
}

export type { TreeAudience, TreeStructureMode } from '../utils/treeProjectionRuntime'
