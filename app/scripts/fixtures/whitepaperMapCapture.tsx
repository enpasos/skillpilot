/* eslint-disable react-refresh/only-export-components */
import { useState } from 'react'
import { createRoot } from 'react-dom/client'

import '../../src/index.css'
import '../../src/views/LearnerViewPresentation.css'
import mathematicsCatalog from '../../../curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_MATHEMATIK.de.json'
import physicsCatalog from '../../../curricula/DE/Gymnasium/canonical/DE_DEU_S_GYM_CANONICAL_PHYSIK.de.json'
import mathematicsView from '../../../curricula/DE/Gymnasium/composition-views/mathematik/de-de-gk.view.json'
import physicsView from '../../../curricula/DE/Gymnasium/composition-views/physik/de-de-gym-physics-gk.view.json'
import LearnerGoalNavigationMap from '../../src/components/learningUnitMap/LearnerGoalNavigationMap'
import type { UiGoal } from '../../src/goalTypes'
import { prepareLandscapeEntries } from '../../src/hooks/useLandscapes'
import type { SkillLandscape } from '../../src/landscapeTypes'
import type { CompositionView } from '../../src/utils/authoring/compositionViewAuthoring'
import { applyCompositionViewProjection } from '../../src/utils/compositionViewRuntime'
import { buildLearnerNavigationProjection, normalizeLearnerProjectedEntries } from '../../src/utils/learnerTreeProjection'
import { buildDirectChildrenMap } from '../../src/utils/treeProjectionRuntime'

// The learning map of the Whitepaper figures: Physics and Mathematics of the shared basic course,
// which belongs to no federal state, projected from the repository's catalogs and views the way the board-order
// report does it (scripts/reportBoardOrder.ts). No backend and no learner: the learning state is
// the demonstration state that scripts/captureWhitepaperMap.ts names in the address.
const query = new URLSearchParams(location.search)
const language = query.get('lang') === 'en' ? 'en' : 'de'
const done = new Set((query.get('done') ?? '').split(',').filter(Boolean))

type Localized = { title: string; titleEn?: string; description?: string; descriptionEn?: string }
type ViewNode = { label?: string; labelEn?: string; children?: ViewNode[] }
const english = <T extends Localized>(entry: T): T => language === 'en'
  ? { ...entry, title: entry.titleEn ?? entry.title, description: entry.descriptionEn ?? entry.description } : entry

/** An English session reads the authored English text where one exists, else the main field. */
function localized(catalogSource: unknown, viewSource: unknown): { catalog: SkillLandscape; view: CompositionView } {
  const source = catalogSource as SkillLandscape & Localized & { goals: (Localized & { tags?: string[] })[] }
  const catalog = { ...english(source), goals: source.goals.map(english) } as unknown as SkillLandscape
  // The view's root section carries the subject's name and is shown as the subject itself.
  const subjectNames = new Map(source.goals.filter(goal => goal.tags?.includes('root')).map(goal => [goal.title, english(goal).title]))
  const label = (node: ViewNode): ViewNode => ({
    ...node,
    ...(language === 'en' && node.label ? { label: node.labelEn ?? subjectNames.get(node.label) ?? node.label } : {}),
    ...(node.children ? { children: node.children.map(label) } : {}),
  })
  const view = viewSource as { rootNodes: ViewNode[] }
  return { catalog, view: { ...view, rootNodes: view.rootNodes.map(label) } as unknown as CompositionView }
}

const subjects = [localized(physicsCatalog, physicsView), localized(mathematicsCatalog, mathematicsView)]
const canonical = prepareLandscapeEntries(subjects.map(subject => subject.catalog))
const projected = normalizeLearnerProjectedEntries(
  subjects.reduce((entries, subject) => applyCompositionViewProjection(entries, subject.view), canonical))
const goals = new Map(projected.flatMap(entry => entry.goals as UiGoal[]).map(goal => [goal.id, goal]))
const { childrenByParent: visibleChildrenByParent, navigationGoals: goalIndexAll } =
  buildLearnerNavigationProjection(goals, buildDirectChildrenMap(goals))
const rootGoals = [...goalIndexAll.values()].filter(goal => goal.tags?.includes('root'))
const visibleGoalIds = new Set<string>()
const visit = (id: string) => {
  if (visibleGoalIds.has(id)) return
  visibleGoalIds.add(id)
  for (const child of visibleChildrenByParent.get(id) ?? []) visit(child)
}
rootGoals.forEach(goal => visit(goal.id))
const canonicalGoalSources = canonical.map(entry => ({ goals: entry.goals as UiGoal[], meta: entry.meta }))

function Capture() {
  const [selected, setSelected] = useState(query.get('selected') ?? '')
  return <div data-testid="whitepaper-map-capture" style={{ height: '100vh', position: 'relative' }}>
    <LearnerGoalNavigationMap rootGoals={rootGoals} goalIndexAll={goalIndexAll} canonicalGoalSources={canonicalGoalSources}
      visibleGoalIds={visibleGoalIds} visibleChildrenByParent={visibleChildrenByParent} useRawGoalTitles
      selectedGoalId={selected} activeGoalId={query.get('active')} getMastery={id => done.has(id) ? 1 : 0}
      completionWaivers={new Map()} onSelectGoal={setSelected} active language={language}
      onReturnToTree={() => { /* Static capture: the map is the whole page. */ }} />
  </div>
}

document.documentElement.lang = language
createRoot(document.getElementById('root')!).render(<Capture />)
