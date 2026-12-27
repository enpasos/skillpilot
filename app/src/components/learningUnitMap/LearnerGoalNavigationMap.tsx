import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { cardOriginGoalIds, type MemoryCardOriginFields } from '../../utils/memoryCardOrigins'
import { selectPracticeCards } from '../../utils/flashcardPractice'
import { getSrsFilterTagsForGoal } from '../../utils/srsTags'
import type { UiGoal } from '../../goalTypes'
import type { LearnerGoalNavigationMapProps } from '../../views/LearnerView'
import { buildTreeCompletionProgressMap } from '../../utils/treeCompletionProgress'
import { completionLabel } from '../../utils/levelCompletionApi'
import { LearningUnitMap } from './LearningUnitMap'
import { UNIT_MAP_DECK_ORIGINS, UNIT_MAP_LEARNING_MATERIALS } from '../../utils/learnerNavigation/learnerUnitMapPreviewSubjects'
import { filterLearnerUnitMapToSubjects, orderDecksByCardOrigins } from '../../utils/learnerNavigation/learnerUnitMapProjection'
import { learnerMapSubjectFilter, learnerUnitMapSubjectIds, MATHEMATICS_LANDSCAPE_ID, PHYSICS_LANDSCAPE_ID,
  UNIT_MAP_PREVIEW_SUBJECT_IDS } from '../../utils/learnerNavigation/learnerUnitMapPreview'
import { useLearnerUnitFixture } from '../../utils/learnerNavigation/useLearnerUnitFixture'
import type { LearningEntryProgress, LearningMapFixture } from './types'
import { courseClassification } from '../../utils/curriculumCategory'
import { publicMapNote } from '../../utils/publicLearningMap'
import { buildFocusRegions, focusRegionOf } from '../../utils/focusRegion'
import { GoalPathChip } from '../goalPath/GoalPathChip'
import { MapGoalPath } from '../goalPath/MapGoalPath'
import { GOAL_PATHS_AVAILABLE } from '../../utils/goalPathSource'
import { buildUnitAssessmentActions, buildUnitFlashcardActions, cardDeckIdsByScope, findUnitMaterialScopes, mapDeckGoalIds,
  placeUnitLearningResources, unitResourcePlacements, unitStudyScopeGoalId } from './unitLearningMaterialActions'

/** A course outside the two preview subjects is named by its own title. */
const subjectLabel = (landscapeId: string, english: boolean, courseTitles: ReadonlyMap<string, string>) =>
  landscapeId === MATHEMATICS_LANDSCAPE_ID ? english ? 'Mathematics' : 'Mathematik'
    : landscapeId === PHYSICS_LANDSCAPE_ID ? english ? 'Physics' : 'Physik'
      : courseTitles.get(landscapeId) ?? (english ? 'Course' : 'Kurs')

/** Lazy product adapter; the original GoalCard remains the only goal detail view. */
/** The course boxes on the top level name their subject and kind of course in place of the bare word „Kurs“. */
function withCourseClassification(fixture: LearningMapFixture, sources: LearnerGoalNavigationMapProps['canonicalGoalSources'],
  language: 'de' | 'en'): LearningMapFixture {
  const metas = new Map((sources ?? []).flatMap(({ meta }) => meta?.landscapeId ? [[meta.landscapeId, meta] as const] : []))
  const entries = { ...fixture.entries }
  let changed = false
  for (const id of fixture.entries[fixture.rootId]?.children ?? []) {
    const entry = entries[id]
    const meta = entry?.subjects?.length === 1 ? metas.get(entry.subjects[0]) : undefined
    const classification = meta && courseClassification(meta, language)
    if (!entry || !classification) continue
    entries[id] = { ...entry, eyebrow: classification }
    changed = true
  }
  return changed ? { ...fixture, entries } : fixture
}

export default function LearnerGoalNavigationMap(props: LearnerGoalNavigationMapProps) {
  const { goalIndexAll, visibleGoalIds,
    getMastery, completionWaivers, onPracticeFlashcards, getFlashcardSource, onOpenGoal, onRequestUnitStudy } = props
  const english = props.language === 'en'
  const baseFixture = useLearnerUnitFixture(props)
  const [hiddenSubjects, setHiddenSubjects] = useState<readonly string[]>([])
  // The whole path to a goal lies over the map until the learner goes back or chooses another goal outside of it.
  const [openedPath, setOpenedPath] = useState<{ goalId: string; selectedGoalId: string } | null>(null)
  const pathGoalId = openedPath?.selectedGoalId === props.selectedGoalId ? openedPath.goalId : null
  const openPath = useCallback((goalId: string) => setOpenedPath({ goalId, selectedGoalId: props.selectedGoalId }), [props.selectedGoalId])
  // The way back ends at the button it began with, as soon as the map shows it again.
  const leavesPath = useRef(false)
  const closePath = useCallback(() => { leavesPath.current = true; setOpenedPath(null) }, [])
  // A path leads through whole catalogs, also through goals the shown course leaves out.
  const catalogGoals = useMemo(() => new Map((props.canonicalGoalSources ?? []).flatMap(({ goals }) => goals.map(goal => [goal.id, goal] as const))),
    [props.canonicalGoalSources])
  const activeGoalId = props.activeGoalId
  const getPathState = useCallback((goalId: string) => getMastery(goalId) >= 1 ? 'own' as const : completionWaivers.has(goalId) ? 'credited' as const
    : goalId === activeGoalId ? 'active' as const : undefined, [getMastery, completionWaivers, activeGoalId])
  // The map covers Mathematics, Physics, courses that declare all their learning units and subjects whose view places
  // every delivered goal in exactly one unit (derived coverage complete); subjects are filters, not nodes.
  // Route selection can recreate the goal index; the covered subjects are kept as a key so
  // that an unchanged answer keeps the subject list, and with it the fixture object.
  const coveredKey = useMemo(() => learnerUnitMapSubjectIds(props.canonicalGoalSources, goalIndexAll).sort().join('\u0000'),
    [props.canonicalGoalSources, goalIndexAll])
  const courseTitles = useMemo(() => new Map((props.canonicalGoalSources ?? []).flatMap(({ meta }) =>
    meta?.landscapeId && meta.title ? [[meta.landscapeId, meta.title] as const] : [])), [props.canonicalGoalSources])
  const mapSubjects = useMemo(() => {
    const covered = new Set(coveredKey.split('\u0000'))
    return baseFixture.subjectIds.filter(id => covered.has(id))
  }, [baseFixture, coveredKey])
  const { shown: shownSubjects, preparation, locked } = useMemo(
    () => learnerMapSubjectFilter(mapSubjects, hiddenSubjects, props.canonicalGoalSources),
    [mapSubjects, hiddenSubjects, props.canonicalGoalSources])
  const progressFixture = useMemo(() => filterLearnerUnitMapToSubjects(baseFixture, new Set(shownSubjects)), [baseFixture, shownSubjects])
  const language = props.language ?? 'de'
  const canPracticeFlashcards = Boolean(onPracticeFlashcards)
  const bindings = useMemo(() => UNIT_MAP_LEARNING_MATERIALS.flatMap(material => {
    const scopes = findUnitMaterialScopes(material, progressFixture, goalIndexAll, visibleGoalIds)
    return scopes.size ? [{ material, scopes }] : []
  }), [progressFixture, goalIndexAll, visibleGoalIds])
  // Card practice follows the deck goals in the learner's scope (#85), not unit material files.
  const deckSources = useMemo(() => new Map(canPracticeFlashcards ? mapDeckGoalIds(progressFixture, visibleGoalIds, goalIndexAll).flatMap(id => {
    const deckGoal = goalIndexAll.get(id)
    const source = deckGoal && getFlashcardSource?.(deckGoal)
    return source ? [[id, source] as const] : []
  }) : []), [progressFixture, goalIndexAll, visibleGoalIds, canPracticeFlashcards, getFlashcardSource])
  // Avoid refetching when a render or language change yields the same authorized deck URLs.
  const sourceList = JSON.stringify([...new Set(deckSources.values())].sort())
  const [decks, setDecks] = useState<ReadonlyMap<string, MemoryCardOriginFields[]>>(new Map())
  const loadedDeckSources = useRef(new Set<string>())
  useEffect(() => {
    const controller = new AbortController()
    const sources = (JSON.parse(sourceList) as string[]).filter(source => !loadedDeckSources.current.has(source))
    // One deck file per deck goal, never per unit. All decks arrive in one update, because
    // every new card action changes the board topology and repeats its layout.
    void Promise.all(sources.map(source => fetch(source, { cache: 'no-store', signal: controller.signal }).then(response => {
      if (!response.ok) throw new Error('Flashcard deck unavailable')
      return response.json()
    }).then(data => Array.isArray(data?.cards) ? [[source, data.cards as MemoryCardOriginFields[]] as const] : [])
      .catch(() => [] /* Full decks keep the normal learner-facing load and error handling. */))).then(loaded => {
      const found = loaded.flat()
      if (controller.signal.aborted || !found.length) return
      for (const [source] of found) loadedDeckSources.current.add(source)
      setDecks(previous => new Map([...previous, ...found]))
    })
    return () => controller.abort()
  }, [sourceList])
  // A deck follows on its board the units its cards come from (Graph Definition §11.5). Like the placement, the
  // origins pass through a key, so a refresh that rebuilds the goal index leaves the board and its layout alone.
  const cardOriginsKey = useMemo(() => JSON.stringify([...deckSources].flatMap(([id, source]) => {
    const cards = decks.get(source), deckGoal = goalIndexAll.get(id)
    if (!cards || !deckGoal) return []
    const allowed = UNIT_MAP_DECK_ORIGINS.find(rule => rule.deckId === id && rule.viewId === deckGoal.extendedData?.compositionViewId)?.goalIds
    const origins = [...new Set(selectPracticeCards(cards, getSrsFilterTagsForGoal(deckGoal)).flatMap(cardOriginGoalIds))]
      .filter(goalId => !allowed || allowed.includes(goalId))
    return origins.length ? [[id, origins]] : []
  })), [deckSources, decks, goalIndexAll])
  const cardOrigins = useMemo(() => new Map<string, string[]>(JSON.parse(cardOriginsKey)), [cardOriginsKey])
  const cardActions = useMemo(() => new Map([...deckSources].flatMap(([id, source]) => {
    const actions = buildUnitFlashcardActions(id, progressFixture, goalIndexAll, visibleGoalIds, decks.get(source), language)
    return actions.size ? [[id, actions] as const] : []
  })), [deckSources, progressFixture, goalIndexAll, visibleGoalIds, decks, language])
  const resources = useMemo(() => bindings.map(({ material, scopes }) => ({
    material, scopes,
    assessments: buildUnitAssessmentActions(material, progressFixture, goalIndexAll, visibleGoalIds, language, scopes),
  })), [bindings, progressFixture, goalIndexAll, visibleGoalIds, language])
  const materialScopes = useMemo(() => new Set(resources.flatMap(({ scopes }) => [...scopes])), [resources])
  // Route selection can recreate the goal index and its actions while the same resource nodes stay on the board.
  const placementKey = useMemo(() => {
    const cardDeckIds = cardDeckIdsByScope(cardActions)
    const cardScopes = new Set([...cardDeckIds.keys()].filter(scopeId => !materialScopes.has(scopeId)))
    return JSON.stringify([...resources.flatMap(({ material, scopes, assessments }) =>
      unitResourcePlacements({ material, scopes, cardDeckIds, assessments })),
    ...unitResourcePlacements({ scopes: cardScopes, cardDeckIds, assessments: new Map() })])
  }, [resources, cardActions, materialScopes])
  // Decks also follow their card goals on the unit boards that offer their cards, so the placement comes first.
  const placedFixture = useMemo(() => orderDecksByCardOrigins(placeUnitLearningResources(progressFixture, JSON.parse(placementKey)), cardOrigins),
    [progressFixture, placementKey, cardOrigins])
  // A visitor who has chosen nothing yet sees where each course belongs: subject and school, university or other.
  const fixture = useMemo(() => props.guest ? withCourseClassification(placedFixture, props.canonicalGoalSources, english ? 'en' : 'de')
    : placedFixture, [placedFixture, props.guest, props.canonicalGoalSources, english])
  const requestStudy = useCallback(async (scopeId: string, goalId: string) => {
    return !onRequestUnitStudy || await onRequestUnitStudy(unitStudyScopeGoalId(progressFixture, scopeId, goalId, goalIndexAll))
  }, [progressFixture, goalIndexAll, onRequestUnitStudy])
  const getGoalAction = useCallback((scopeId: string, id: string) => {
    const homeId = progressFixture.entryPaths?.[id]?.at(-2)
    const home = progressFixture.entries[id]?.sourceSections?.filter(source => source.kind !== 'canonicalSubtree').at(-1)?.title ?? (homeId && progressFixture.entries[homeId]?.title)
    const cards = cardActions.get(id)?.get(scopeId)
    if (cards && onPracticeFlashcards) {
      const open = async () => {
        if (await requestStudy(scopeId, id)) onPracticeFlashcards(cards)
      }
      // A deck keeps its name on every board; the line below says what it offers there (the whole deck or this unit's cards).
      // On another unit's board the deck's own title says which deck it is, also where a view labels it
      // shortly on its home ("Lernkarten"); its home keeps the view's label.
      const deckGoal = cards.goalIds ? goalIndexAll.get(id) : undefined
      const ownTitle = deckGoal?.extendedData?.compositionCanonicalTitle
      const deckTitle = (typeof ownTitle === 'string' && ownTitle) || deckGoal?.title || progressFixture.entries[id]?.title
      if (deckTitle) return { title: deckTitle, context: cards.title, label: `${cards.title}: ${deckTitle}`, open }
      return { title: cards.title, label: cards.title, open }
    }
    for (const { assessments } of resources) {
      const assessment = assessments.get(scopeId)
      if (assessment?.goalId === id && onOpenGoal) {
        const context = home && (english ? `Assessment from “${home}”` : `Prüfung aus „${home}“`)
        return { title: fixture.entries[id].title, context, label: assessment.title, open: () => onOpenGoal(id) }
      }
    }
  }, [resources, cardActions, english, fixture, progressFixture, goalIndexAll, onPracticeFlashcards, onOpenGoal, requestStudy])
  const progress = useMemo(() => {
    const fixture = progressFixture
    // Synthetic unit nodes stand in as clusters; only real goals count as atoms.
    const visibleGoals = new Map(Object.keys(fixture.entries).filter(id => id !== fixture.rootId).map(id => [id,
      goalIndexAll.get(id) ?? ({ id, title: fixture.entries[id].title, type: 'cluster', contains: [], weight: 1 } as unknown as UiGoal)] as const))
    const children = new Map(Object.values(fixture.entries).map(entry => [entry.id, entry.children ?? []]))
    const result: Record<string, LearningEntryProgress> = Object.create(null)
    const language = props.language ?? 'de'
    const scope = completionWaivers.values().next().value?.sectionTitle
    for (const [id, value] of buildTreeCompletionProgressMap(visibleGoals, children, getMastery, completionWaivers)) {
      result[id] = { total: value.totalCount, explicit: value.explicitCount, implicit: value.implicitCount,
        explicitRatio: value.explicitRatio, implicitRatio: value.implicitRatio,
        sectionTitle: scope ? completionLabel(scope, language) : undefined }
      const waiver = completionWaivers.get(id)
      if (waiver?.reason === 'assessment') result[id].waiverLabel = language === 'en'
        ? `Credited through assessment for this section: ${completionLabel(waiver.sectionTitle, language)}`
        : `Fachlich angerechnet für diesen Lernabschnitt: ${completionLabel(waiver.sectionTitle, language)}`
    }
    return result
  }, [progressFixture, goalIndexAll, getMastery, completionWaivers, props.language])
  // The tree's focus region, carried onto the map's own hierarchy: everything below an entry inside is inside, an
  // entry above one is drawn as without a focus. A goal the map does not show keeps its region from the tree.
  const treeRegions = props.focusRegions
  const getFocusRegion = useMemo(() => {
    if (!treeRegions?.size) return undefined
    const seeds = new Set([...treeRegions].flatMap(([id, region]) => region === 'inside' ? [id] : []))
    const children = new Map(Object.values(fixture.entries).map(entry => [entry.id, entry.children ?? []]))
    const regions = buildFocusRegions([fixture.rootId], children, seeds)
    return (id: string) => focusRegionOf(regions.has(id) ? regions : treeRegions, id)
  }, [fixture, treeRegions])
  // „Lernkarte erkunden“ starts above the course: there the selected course is its box, which has no goal ID of its own.
  const { startScopeId } = fixture
  const selectedEntryId = props.guest && startScopeId && !fixture.entries[props.selectedGoalId]
    && (!props.selectedGoalId || fixture.entryPaths?.[props.selectedGoalId]?.at(-2) === startScopeId) ? startScopeId : props.selectedGoalId
  // With only the course itself selected, the map of a learner opens on its own level.
  const command = useMemo(() => (!selectedEntryId || (!props.guest && selectedEntryId === startScopeId)) && !props.revealRequest ? null : ({ entryId: selectedEntryId,
    // This is the global reveal sequence, independent of ordinary selection.
    nonce: props.revealRequest?.nonce ?? 0,
    revealEntryId: props.revealRequest?.entryId,
  }), [props.guest, selectedEntryId, props.revealRequest, startScopeId])

  if (!baseFixture.entries[baseFixture.rootId].children?.length) return <div className="learner-map-status" role="status" data-testid="learner-map-empty">
    <p>{english ? 'No learning goals are visible in this curriculum view.' : 'In dieser Lehrplanansicht sind keine Lernziele sichtbar.'}</p>
    <button type="button" onClick={props.onReturnToTree}>{english ? 'Return to tree' : 'Zum Baum wechseln'}</button>
  </div>
  if (!mapSubjects.length) return <div className="learner-map-status" role="status" data-testid="learner-map-subjects-unavailable">
    {/* The package-consumer edition carries no preview subjects (src/packageConsumer). */}
    <p>{!UNIT_MAP_PREVIEW_SUBJECT_IDS.length
      ? english ? 'The learning map is not available in this edition. Your subjects are in the goal tree.'
        : 'Die Lernkarte ist in dieser Ausgabe nicht verfügbar. Deine Fächer findest du im Lernzielbaum.'
      : english ? 'For now, the learning map is available only for Mathematics and Physics at the Gymnasium and for subjects and courses in which every learning goal belongs to a unit. Your other subjects are in the goal tree.'
        : 'Die Lernkarte gibt es vorerst nur für Mathematik und Physik am Gymnasium und für Fächer und Kurse, in denen jedes Lernziel zu einer Einheit gehört. Deine anderen Fächer findest du im Lernzielbaum.'}</p>
    <button type="button" onClick={props.onReturnToTree}>{english ? 'Return to tree' : 'Zum Baum wechseln'}</button>
  </div>

  const toolbar = mapSubjects.length > 1 ? <div className="lum-subject-filter" role="group" aria-label={english ? 'Subjects in the map' : 'Fächer in der Karte'}
    data-testid="learner-map-subject-filter">
    {mapSubjects.map(subject => {
      const pressed = shownSubjects.includes(subject)
      const label = subjectLabel(subject, english, courseTitles)
      return <button key={subject} type="button" aria-pressed={pressed} data-subject-id={subject}
        disabled={subject === locked}
        title={subject === locked ? english ? 'At least one selected course stays visible.' : 'Mindestens ein gewählter Kurs bleibt sichtbar.' : undefined}
        onClick={() => setHiddenSubjects(current => pressed ? [...current, subject] : current.filter(id => id !== subject))}>
        {preparation.has(subject) ? english ? `Prerequisites from ${label}` : `Vorwissen aus ${label}` : label}
      </button>
    })}
  </div> : undefined

  const mapNote = props.guest ? publicMapNote(location.search, language) : undefined
  return <div className="learner-native-goal-map" data-testid="native-cockpit-map" data-map-view="units"
    data-selected-goal-id={props.selectedGoalId} data-map-active={props.active}>
    <div className="learner-goal-map-below" inert={!!pathGoalId}>
    <LearningUnitMap fixture={fixture} embedded active={props.active && !pathGoalId} headingMode="context"
      rootLabel={props.guest ? english ? 'Learning goals' : 'Lernziele' : english ? 'My learning goals' : 'Meine Lernziele'}
      // Looking around without signing in shows only courses whose map is finished; the visitor learns why there are few.
      rootNote={mapNote}
      language={props.language} learnerProgress={props.guest ? undefined : progress} activeGoalId={props.activeGoalId}
      getFocusRegion={getFocusRegion}
      initialScopeId={props.guest ? fixture.rootId : undefined}
      command={command} assessmentContext={props.assessmentContext}
      toolbar={toolbar} locationBarContainer={pathGoalId && props.locationBarContainer ? null : props.locationBarContainer}
      renderGoalAction={GOAL_PATHS_AVAILABLE ? goalId => <GoalPathChip goalId={goalId} goals={catalogGoals} language={language} onOpen={openPath} focusRef={leavesPath} /> : undefined}
      getGoalAction={getGoalAction} materialScopes={materialScopes}
      onEntrySelect={(goalId) => {
        const goal = goalIndexAll.get(goalId)
        if (goal && !goal.personalCurriculumProjection?.presentationOnly) props.onSelectGoal(goalId)
      }}
      onGoalOpen={props.onOpenGoal}
      onReturnToTree={props.onReturnToTree} onEscape={props.onEscape} />
    </div>
    {pathGoalId && <MapGoalPath goalId={pathGoalId} language={language} active={props.active} barContainer={props.locationBarContainer}
      note={mapNote?.unfinished ? mapNote.text : undefined} getState={props.guest ? undefined : getPathState}
      canOpenGoal={goalId => visibleGoalIds.has(goalId)} onShowPath={openPath} onClose={closePath}
      onOpenGoal={onOpenGoal && (goalId => { setOpenedPath(null); onOpenGoal(goalId) })} />}
  </div>
}
