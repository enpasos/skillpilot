import { useEffect, useId, useMemo, useRef, useState, type ReactNode } from 'react'
import { AlertTriangle, ChevronDown, ChevronRight, Search, X } from 'lucide-react'
import type { UiGoal } from '../goalTypes'
import { InlineMathText } from './InlineMathText'
import {
  buildCoursePlanTopicTree,
  analyzeCoursePlanTaskCoverage,
  filterCoursePlanTopicTree,
  findCoursePlanMatchingTasks,
  resolveCoursePlanTopicSelection,
  setCoursePlanTopicSelected,
  type CoursePlanTopicTreeNode,
} from '../utils/coursePlanTopicSelection'
import { plainMathText } from '../utils/plainMathText'

const DE = {
  focus: { title: 'Lernziele auswählen', search: 'Lernziel oder Thema suchen …', empty: 'Wähle ein oder mehrere Lernziele aus.' },
  learning: { title: 'Themen auswählen', search: 'Thema suchen …', empty: 'Wähle ein oder mehrere Themen aus.' },
  searchLabel: 'Themen durchsuchen',
  nothing: 'Keine passenden Themen gefunden.',
  tree: 'Themen und Lernziele',
  open: 'aufklappen', close: 'einklappen', select: 'auswählen', remove: 'entfernen',
  fullView: 'Diesen Themenbereich in der vollständigen Ansicht auswählen.',
  planned: 'eingeplant', partly: 'teils eingeplant',
  selection: 'Deine Auswahl',
  clear: 'Auswahl aufheben',
  goals: (count: number): string => count === 1 ? 'Lernziel' : 'Lernziele',
  tasks: (count: number) => `${count} ${count === 1 ? 'Aufgabe' : 'Aufgaben'}`,
  unavailable: 'Im aktuellen Kurs nicht verfügbar. Bitte Auswahl prüfen.',
  view: 'Lernziele ansehen',
  matching: 'Passende Aufgaben',
  matchingText: 'Angekreuzte Aufgaben gehören zum Lernfokus.',
  addTask: 'in den Lernfokus aufnehmen',
}
const EN: typeof DE = {
  focus: { title: 'Select learning goals', search: 'Search goals or topics …', empty: 'Select one or more learning goals.' },
  learning: { title: 'Select topics', search: 'Search topics …', empty: 'Select one or more topics.' },
  searchLabel: 'Search topics',
  nothing: 'No matching topics found.',
  tree: 'Topics and learning goals',
  open: 'expand', close: 'collapse', select: 'select', remove: 'remove',
  fullView: 'Select this topic in the full view.',
  planned: 'planned', partly: 'partly planned',
  selection: 'Your selection',
  clear: 'Clear selection',
  goals: count => count === 1 ? 'learning goal' : 'learning goals',
  tasks: count => `${count} ${count === 1 ? 'task' : 'tasks'}`,
  unavailable: 'Unavailable in the current course. Please check the selection.',
  view: 'View learning goals',
  matching: 'Matching tasks',
  matchingText: 'Ticked tasks belong to the learning focus.',
  addTask: 'add to the learning focus',
}

export interface CoursePlanTopicPickerProps {
  goals: ReadonlyMap<string, UiGoal>
  referenceGoals?: ReadonlyMap<string, UiGoal>
  visibleChildrenByParent?: ReadonlyMap<string, readonly string[]>
  selectedGoalIds: readonly string[]
  /** What other sections of the plan hold already. */
  plannedGoalIds?: ReadonlySet<string>
  onChange: (goalIds: string[]) => void
  language: 'de' | 'en'
  disabled?: boolean
  /**
   * A learning section plans topics. A learning focus is a free selection of single goals and
   * topics; it also offers the assessment tasks that belong to the selection.
   */
  variant?: 'focus' | 'learning'
}

function TopicCheckbox({ checked, mixed, disabled, label, onChange }: {
  checked: boolean
  mixed: boolean
  disabled: boolean
  label: string
  onChange: () => void
}) {
  const ref = useRef<HTMLInputElement>(null)
  useEffect(() => { if (ref.current) ref.current.indeterminate = mixed }, [mixed])
  return <input ref={ref} type="checkbox" checked={checked} aria-checked={mixed ? 'mixed' : checked} disabled={disabled} aria-label={label} onChange={onChange} />
}

/** What is open at first: everything above the first real choice, and the way to what is chosen already. */
const openAtFirst = (tree: readonly CoursePlanTopicTreeNode[], chosen: ReadonlySet<string>) => {
  const open = new Set<string>()
  for (let level = tree; level.length === 1 && level[0].children.length; level = level[0].children) open.add(level[0].goalId)
  const visit = (node: CoursePlanTopicTreeNode): boolean => {
    const isInside = node.children.map(visit).some(Boolean)
    if (isInside) open.add(node.goalId)
    return isInside || chosen.has(node.goalId)
  }
  tree.forEach(visit)
  return open
}

export function CoursePlanTopicPicker({
  goals, referenceGoals, visibleChildrenByParent, selectedGoalIds, plannedGoalIds, onChange, language, disabled = false,
  variant = 'focus',
}: CoursePlanTopicPickerProps) {
  const forFocus = variant === 'focus', prefix = useId(), words = language === 'de' ? DE : EN, own = words[variant]
  const [query, setQuery] = useState('')
  const [expanded, setExpanded] = useState<ReadonlyMap<string, boolean>>(new Map())
  const [chosenAtFirst] = useState(() => new Set(selectedGoalIds))
  const searching = query.trim().length > 0
  const tree = useMemo(() => buildCoursePlanTopicTree(goals, visibleChildrenByParent), [goals, visibleChildrenByParent])
  const openFirst = useMemo(() => openAtFirst(tree, chosenAtFirst), [chosenAtFirst, tree])
  const filteredTree = useMemo(() => filterCoursePlanTopicTree(tree, query, goals, language), [tree, query, goals, language])
  const resolution = useMemo(() => resolveCoursePlanTopicSelection(selectedGoalIds, goals, visibleChildrenByParent),
    [selectedGoalIds, goals, visibleChildrenByParent])
  const selectedAtoms = useMemo(() => new Set(resolution.atomicGoalIds), [resolution])
  const invalidIds = useMemo(() => new Set(resolution.invalidGoalIds), [resolution])
  const nodeResolutions = useMemo(() => new Map([...goals.keys()].map((id) => [
    id, resolveCoursePlanTopicSelection([id], goals, visibleChildrenByParent),
  ])), [goals, visibleChildrenByParent])
  const tasks = useMemo(() => findCoursePlanMatchingTasks(selectedGoalIds, goals, visibleChildrenByParent, referenceGoals),
    [selectedGoalIds, goals, visibleChildrenByParent, referenceGoals])
  const coverage = useMemo(() => analyzeCoursePlanTaskCoverage(selectedGoalIds, goals, visibleChildrenByParent, referenceGoals),
    [selectedGoalIds, goals, visibleChildrenByParent, referenceGoals])
  const selectedTasks = new Set(coverage.taskGoalIds)
  const availableTasks = [...new Map([...tasks, ...coverage.taskGoalIds.flatMap((id) => goals.get(id) ?? [])]
    .map((goal) => [goal.id, goal])).values()]
  const selectedRoots = [...new Set(selectedGoalIds)], count = coverage.topicGoalIds.length
  const changeSelection = (id: string, selected: boolean) => {
    const roots = setCoursePlanTopicSelected(selectedGoalIds, id, selected, goals, visibleChildrenByParent)
    if (!forFocus && selected) {
      // A learning section whose whole content is the ticked topic names that topic itself, also
      // where it is a section of the course structure: the plan then reads as the teacher chose it.
      const ticked = nodeResolutions.get(id)
      const chosen = new Set(resolveCoursePlanTopicSelection(roots, goals, visibleChildrenByParent).atomicGoalIds)
      if (ticked && ticked.invalidGoalIds.length === 0 && ticked.atomicGoalIds.length === chosen.size
        && ticked.atomicGoalIds.every((atom) => chosen.has(atom))) {
        onChange([id])
        return
      }
    }
    onChange(roots)
  }

  function renderNode(node: CoursePlanTopicTreeNode, depth = 0): ReactNode {
    const goal = goals.get(node.goalId)
    if (!goal) return null
    const nodeResolution = nodeResolutions.get(goal.id), atoms = nodeResolution?.atomicGoalIds ?? []
    const checked = atoms.length > 0 && atoms.every((id) => selectedAtoms.has(id))
    const mixed = !checked && atoms.some((id) => selectedAtoms.has(id))
    const hasChildren = node.children.length > 0, open = searching || (expanded.get(goal.id) ?? openFirst.has(goal.id))
    const pathOnly = !node.selectable, unavailable = atoms.length === 0 || Boolean(nodeResolution?.invalidGoalIds.length)
    const planned = plannedGoalIds ? atoms.filter((id) => plannedGoalIds.has(id)).length : 0, name = plainMathText(goal.title)
    return <li key={goal.id} data-topic-goal-id={goal.id}>
      <div data-checked={checked || undefined} style={{ paddingLeft: `${Math.min(depth, 5) * 14}px` }}>
        {hasChildren ? <button type="button" disabled={disabled || searching} aria-label={`${name} ${open ? words.close : words.open}`}
          aria-expanded={open} aria-controls={`${prefix}-children-${goal.id}`} onClick={() => setExpanded((current) => new Map(current).set(goal.id, !open))}>
          {open ? <ChevronDown size={16} aria-hidden="true" /> : <ChevronRight size={16} aria-hidden="true" />}
        </button> : <span aria-hidden="true" />}
        <label title={pathOnly ? words.fullView : undefined}>
          <TopicCheckbox checked={checked} mixed={mixed} disabled={disabled || pathOnly || unavailable} label={`${name} ${words.select}`} onChange={() => changeSelection(goal.id, !checked)} />
          <InlineMathText className={hasChildren ? 'font-semibold' : undefined} text={goal.title} />
          <small>{planned > 0 && (planned === atoms.length ? `${words.planned} · ` : <span>{words.partly} · </span>)}{atoms.length}</small>
        </label>
      </div>
      {hasChildren && open && <ul id={`${prefix}-children-${goal.id}`}>{node.children.map((child) => renderNode(child, depth + 1))}</ul>}
    </li>
  }

  return <div className="tr-picker" data-testid="course-plan-topic-picker">
    <section aria-labelledby={`${prefix}-topics`}>
      <h4 id={`${prefix}-topics`}>{own.title}</h4>
      <label className="tr-picker-search">
        <Search size={17} aria-hidden="true" />
        <input type="search" value={query} disabled={disabled} onChange={(event) => setQuery(event.target.value)} aria-label={words.searchLabel} placeholder={own.search} />
      </label>
      <div className="tr-picker-tree">
        {filteredTree.length > 0 ? <ul aria-label={words.tree}>{filteredTree.map((node) => renderNode(node))}</ul> : <p>{words.nothing}</p>}
      </div>
    </section>

    <aside aria-labelledby={`${prefix}-selection`}>
      <h4 id={`${prefix}-selection`}>{words.selection}</h4>
      <p className={selectedRoots.length ? 'tr-picker-count' : undefined} aria-live="polite" aria-atomic="true">{selectedRoots.length ? <><strong>{count}</strong> {words.goals(count)}{forFocus && coverage.taskGoalIds.length > 0 && ` · ${words.tasks(coverage.taskGoalIds.length)}`}</> : own.empty}</p>
      {selectedRoots.length > 0 && <ul className="tr-picker-chosen">{selectedRoots.map((id) => {
        const invalid = invalidIds.has(id), title = goals.get(id)?.title ?? id
        return <li key={id} data-invalid={invalid || undefined}>
          {invalid && <AlertTriangle size={15} aria-hidden="true" />}
          <span><InlineMathText text={title} />{invalid && <small>{words.unavailable}</small>}</span>
          <button type="button" disabled={disabled} onClick={() => changeSelection(id, false)} aria-label={`${plainMathText(title)} ${words.remove}`}><X size={16} aria-hidden="true" /></button>
        </li>
      })}</ul>}
      {selectedRoots.length > 1 && <p className="ls-links"><button type="button" disabled={disabled} onClick={() => onChange([])}>{words.clear}</button></p>}
      {count > 0 && <details className="ls-more"><summary>{words.view}<ChevronDown size={16} aria-hidden="true" /></summary>
        <ul>{coverage.topicGoalIds.map((id) => <li key={id}><InlineMathText text={goals.get(id)?.title ?? id} /></li>)}</ul>
      </details>}
      {forFocus && availableTasks.length > 0 && <section aria-labelledby={`${prefix}-tasks`} data-testid="course-plan-focus-tasks">
        <h4 id={`${prefix}-tasks`}>{words.matching}</h4>
        <ul>{availableTasks.map((task) => <li key={task.id}><label><input type="checkbox" disabled={disabled} checked={selectedTasks.has(task.id)} aria-label={`${plainMathText(task.title)} ${words.addTask}`} onChange={(event) => changeSelection(task.id, event.target.checked)} /><InlineMathText text={task.title} /></label></li>)}</ul>
        <p>{words.matchingText}</p>
      </section>}
    </aside>
  </div>
}
