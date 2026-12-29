import { lazy, Suspense, useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from 'react'
import { Check, ChevronDown, Target } from 'lucide-react'
import { buildGoalPath, pathClosure, placeGoals, type GoalPath, type GoalPathData } from '../../utils/goalPath'
import { MathText } from '../MathText'
import { plainMapTitle } from '../learningUnitMap/presentation'
import './goalPath.css'

/** Descriptions are Markdown; only the first opened goal loads what sets it. */
const Markdown = lazy(() => import('../GoalBookMarkdown').then(module => ({ default: module.GoalBookMarkdown })))

export type GoalPathState = 'own' | 'credited' | 'active'
type Props = {
  data: GoalPathData
  language: 'de' | 'en'
  /** What the learner has reached. Absent for a visitor. */
  getState?: (goalId: string) => GoalPathState | undefined
  /** Buttons below the title. */
  actions?: ReactNode
  /** A line below the numbers, such as the state of the map. */
  note?: ReactNode
  /** What follows below the last step. */
  footer?: ReactNode
  onShowPath?: (goalId: string) => void
  onOpenGoal?: (goalId: string) => void
  canOpenGoal?: (goalId: string) => boolean
}
type Light = { before: ReadonlySet<string>; after: ReadonlySet<string> } | null

/** How many goals one row of the picture holds beside the spine. */
const ROW_CAPACITY = 6
const WIDE = 900

/** Every subject keeps its colour on every path. The package-consumer edition has no paths and carries no repository curriculum IDs. */
const SUBJECT_COLOURS: Readonly<Record<string, number>> = import.meta.env?.MODE === 'package-consumer' ? {} : {
  '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a': 1, // Physics
  'c436b994-8f44-5134-b9f8-0c9f5d6a5ba0': 2, // Chemistry
  '08a43a1b-d97e-522c-9dfa-c950a493364e': 3, // Biology
  '605bdaf6-32d5-56fd-8d92-5a80c2fd2901': 4, // Economics
  '51b60137-46e8-5498-973e-ea38bb32f327': 4, // Politics and Economics, which shares the colour of its field
}
const subjectClass = (subject: string) => `gp-subject-${SUBJECT_COLOURS[subject] ?? 0}`
const lightClass = (light: Light, id: string) => !light ? '' : light.before.has(id) ? ' is-lit' : light.after.has(id) ? ' is-ahead' : ' is-dim'

function useSize(element: RefObject<HTMLElement | null>) {
  const [size, setSize] = useState<{ width: number; height: number } | null>(null)
  useLayoutEffect(() => {
    const target = element.current
    if (!target) return
    const update = () => setSize({ width: target.clientWidth, height: target.clientHeight })
    update()
    const observer = new ResizeObserver(update)
    observer.observe(target)
    return () => observer.disconnect()
  }, [element])
  return size
}

/** The whole path to one learning goal, from the first foundation down to the goal. It only shows; it writes nothing. */
export function GoalPathBoard({ data, language, getState, actions, note, footer, onShowPath, onOpenGoal, canOpenGoal }: Props) {
  const label = (de: string, en: string) => language === 'en' ? en : de
  const surface = useRef<HTMLDivElement>(null), list = useRef<HTMLDivElement>(null)
  const size = useSize(surface)
  const wide = !!size && size.width >= WIDE
  const path = useMemo(() => buildGoalPath(data, ROW_CAPACITY), [data])
  const [choice, setChoice] = useState<{ path: string; goal: string } | null>(null)
  const [hovered, setHovered] = useState<string | null>(null)
  const [opened, setOpened] = useState<{ path: string; steps: ReadonlySet<number> }>({ path: data.goalId, steps: new Set() })
  const openSteps = useMemo(() => opened.path === data.goalId ? opened.steps : new Set<number>(), [opened, data.goalId])
  const selected = choice?.path === data.goalId ? choice.goal : null
  const lit = hovered ?? selected
  const light = useMemo<Light>(() => path && lit && path.steps.has(lit)
    ? { before: pathClosure(lit, path.needs), after: pathClosure(lit, path.neededBy) } : null, [path, lit])
  const beside = useMemo(() => path ? path.spine.map((_, index) => [...path.steps.values()]
    .filter(step => !step.onSpine && step.spineStep === index).sort((a, b) => a.row - b.row || a.goal.id.localeCompare(b.goal.id))) : [], [path])

  useEffect(() => { for (const element of [surface.current, list.current]) element?.scrollTo({ top: 0 }) }, [data.goalId])
  const setSteps = useCallback((steps: ReadonlySet<number>) => setOpened({ path: data.goalId, steps }), [data.goalId])
  /** A goal chosen in the picture or as a link opens in the list, together with the step it stands behind. */
  const show = useCallback((goalId: string) => {
    const step = path?.steps.get(goalId)
    if (!step) return
    if (!step.onSpine) setSteps(new Set([...openSteps, step.spineStep]))
    setChoice({ path: data.goalId, goal: goalId })
    requestAnimationFrame(() => requestAnimationFrame(() => list.current?.querySelector(`[data-list-goal="${CSS.escape(goalId)}"]`)
      ?.scrollIntoView({ block: 'start', behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })))
  }, [path, openSteps, setSteps, data.goalId])

  if (!path) return null
  const leading = data.goals.filter(goal => goal.id !== data.goalId)
  const reached = getState ? leading.filter(goal => ['own', 'credited'].includes(getState(goal.id) ?? '')).length : 0
  const firstStage = path.bands.find(band => band.stage !== undefined)?.stage
  const start = firstStage === undefined || !data.timed ? '' : plainMapTitle(data.stages[firstStage].title)
  const withMore = beside.flatMap((steps, index) => steps.length ? [index] : [])
  const allOpen = withMore.length > 0 && withMore.every(index => openSteps.has(index))
  const stageOf = (row: number) => path.bands.find(band => row >= band.firstRow && row < band.firstRow + band.rows)?.stage

  const entry = (id: string) => {
    const { goal } = path.steps.get(id)!, open = selected === id
    return <div data-list-goal={id} className={`gp-entry${open ? ' is-open' : ''}`}>
      <button type="button" className="gp-entry-title" data-goal-id={id} aria-expanded={open}
        onClick={() => setChoice(open ? null : { path: data.goalId, goal: id })} onMouseEnter={() => setHovered(id)} onMouseLeave={() => setHovered(null)}>
        <Dot state={getState?.(id)} goal={id === data.goalId} /><span><MathText text={goal.title} /></span></button>
      {open && <GoalDetail data={data} path={path} language={language} goalId={id} getState={getState} onShow={show}
        onShowPath={onShowPath} onOpenGoal={onOpenGoal && (canOpenGoal?.(id) ?? true) ? onOpenGoal : undefined} />}
    </div>
  }

  return <div ref={surface} className={`gp ${wide ? 'gp--wide' : 'gp--narrow'}`} data-testid="goal-path" data-goal-id={data.goalId}>
    {size && size.width > 0 && (wide ? <PathPicture key={data.goalId} data={data} path={path} language={language} light={light} selected={selected} pointed={hovered}
      getState={getState} onPick={show} onHover={setHovered} width={Math.round(size.width * 0.55)} height={size.height} />
      : <PathPicture key={data.goalId} data={data} path={path} language={language} light={light} getState={getState} width={size.width} height={Math.round(Math.min(300, size.width * 0.52))} across />)}
    <div ref={list} className="gp-list">
      <header className="gp-head">
        <p className="gp-eyebrow">{label('Der ganze Weg zu', 'The whole path to')}</p>
        <h2><MathText text={path.goal.title} /></h2>
        <p className="gp-lead">{leading.length === 0
          ? label('Dieses Lernziel braucht kein anderes. Hier kann es losgehen.', 'This goal needs no other one. You can start right here.')
          : <><strong>{leading.length}</strong> {label(leading.length === 1 ? 'Lernziel führt' : 'Lernziele führen', leading.length === 1 ? 'learning goal leads' : 'learning goals lead')} {label('hierher.', 'here.')}{' '}
            {start ? label(`Der längste Weg beginnt in ${start} und hat`, `The longest path starts in ${start} and has`) : label('Der längste Weg hat', 'The longest path has')}{' '}
            <strong>{path.spine.length}</strong> {label('Schritte.', 'steps.')}</>}</p>
        <p className="gp-legend">
          {data.subjects.map(subject => {
            const count = leading.filter(goal => goal.subject === subject.id).length
            return count > 0 && <span key={subject.id} className={subjectClass(subject.id)}><i className="gp-dot" />{count} {subject.title}</span>
          })}
          {getState && leading.length > 0 && <span className="gp-reached"><i className="gp-dot"><Check size={9} strokeWidth={4} /></i>
            {label(`${reached} von ${leading.length} geschafft`, `${reached} of ${leading.length} reached`)}</span>}
        </p>
        {actions && <div className="gp-actions">{actions}</div>}
        {note && <p className="gp-note">{note}</p>}
      </header>
      {withMore.length > 0 && <button type="button" className="gp-more-all" aria-expanded={allOpen} onClick={() => setSteps(allOpen ? new Set() : new Set(withMore))}>
        {allOpen ? label('Nur den längsten Weg zeigen', 'Show only the longest path') : label(`Alle ${leading.length} Lernziele zeigen`, `Show all ${leading.length} goals`)}</button>}
      <ol>
        {path.spine.map((id, index) => {
          const { goal, row } = path.steps.get(id)!, stage = stageOf(row), more = beside[index], open = openSteps.has(index)
          const before = index ? stageOf(path.steps.get(path.spine[index - 1])!.row) : undefined
          return <li key={id} className={`gp-step ${subjectClass(goal.subject)}${id === data.goalId ? ' gp-step--target' : ''}`}>
            {stage !== undefined && stage !== before && <p className="gp-stage"><MathText text={data.stages[stage].title} /></p>}
            {more.length > 0 && <div className="gp-more">
              <button type="button" aria-expanded={open} onClick={() => setSteps(new Set(open ? [...openSteps].filter(step => step !== index) : [...openSteps, index]))}>
                <span className="gp-more-dots" aria-hidden="true">{more.slice(0, 5).map(step => <i key={step.goal.id} className={`gp-dot ${subjectClass(step.goal.subject)}${getState?.(step.goal.id) ? ` gp-dot--${getState(step.goal.id)}` : ''}`} />)}</span>
                {label(`${more.length} ${more.length === 1 ? 'weiteres' : 'weitere'} für diesen Schritt`, `${more.length} more for this step`)}<ChevronDown size={14} /></button>
              {open && <ul>{more.map(step => <li key={step.goal.id} className={`gp-side ${subjectClass(step.goal.subject)}`}>{entry(step.goal.id)}</li>)}</ul>}
            </div>}
            {entry(id)}
          </li>
        })}
      </ol>
      {footer && <footer className="gp-foot">{footer}</footer>}
    </div>
  </div>
}

function Dot({ state, goal }: { state?: GoalPathState; goal: boolean }) {
  return <i className={`gp-dot${state ? ` gp-dot--${state}` : ''}`} aria-hidden="true">
    {goal ? <Target size={18} strokeWidth={2.2} /> : state === 'own' || state === 'credited' ? <Check size={10} strokeWidth={4} /> : null}</i>
}

function GoalDetail({ data, path, language, goalId, getState, onShow, onShowPath, onOpenGoal }: Pick<Props, 'data' | 'language' | 'getState' | 'onShowPath' | 'onOpenGoal'>
  & { path: GoalPath; goalId: string; onShow: (goalId: string) => void }) {
  const label = (de: string, en: string) => language === 'en' ? en : de
  const { goal } = path.steps.get(goalId)!, before = pathClosure(goalId, path.needs).size - 1
  const subject = data.subjects.find(entry => entry.id === goal.subject)?.title
  const place = [subject, goal.stage === undefined ? undefined : data.stages[goal.stage].title, goal.unit].filter(Boolean).join(' · ')
  const state = getState?.(goalId)
  const links = (heading: string, ids: readonly string[]) => ids.length > 0 && <div className="gp-links"><h3>{heading}</h3>
    <ul>{ids.map(id => <li key={id} className={subjectClass(path.steps.get(id)!.goal.subject)}><button type="button" onClick={() => onShow(id)}>
      <Dot state={getState?.(id)} goal={false} /><span><MathText text={path.steps.get(id)!.goal.title} /></span></button></li>)}</ul></div>
  return <div className="gp-detail" data-testid="goal-path-detail">
    <p className="gp-place"><MathText text={place} /></p>
    {state && <p className={`gp-state gp-state--${state}`}>{state === 'own' ? label('Geschafft', 'Reached') : state === 'credited' ? label('Angerechnet', 'Credited') : label('Daran lernst du gerade', 'You are learning this now')}</p>}
    <Suspense fallback={<p><MathText text={goal.description} /></p>}><Markdown text={goal.description} className="gp-text" /></Suspense>
    {goal.image && <img src={goal.image.url} alt={goal.image.alt} loading="lazy" decoding="async" onError={event => { event.currentTarget.hidden = true }} />}
    {links(label('Braucht direkt', 'Directly needs'), path.needs.get(goalId)!)}
    {links(label('Hilft direkt bei', 'Directly helps with'), path.neededBy.get(goalId)!)}
    {(onOpenGoal || onShowPath) && <div className="gp-actions">
      {onOpenGoal && <button type="button" className="is-primary" onClick={() => onOpenGoal(goalId)}>{label('Lernziel öffnen', 'Open the goal')}</button>}
      {onShowPath && goalId !== data.goalId && before > 0 && <button type="button" onClick={() => onShowPath(goalId)}>
        {label(`Nur den Weg hierher zeigen (${before})`, `Show only the path to here (${before})`)}</button>}
    </div>}
  </div>
}

type Name = { id: string; x: number; y: number; toLeft: boolean }
const NAME_LENGTH = 318

/**
 * The names of the longest path that fit in full between the points, the last step of each stage first. The others stay
 * in the list; the one pointed at always shows.
 */
function namesThatFit(path: GoalPath, point: (id: string) => { x: number; y: number }, width: number, first: readonly string[]): Name[] {
  const points = [...path.steps.keys()].map(id => ({ id, ...point(id) })), boxes: { left: number; right: number; y: number }[] = [], names: Name[] = []
  const offset = 15
  for (const id of new Set([...first, ...path.spine])) {
    const { x, y } = point(id), length = plainMapTitle(path.steps.get(id)!.goal.title).length * 7.2
    if (id === path.goal.id || length > NAME_LENGTH) continue
    for (const toLeft of [false, true]) {
      const box = { left: toLeft ? x - offset - length : x + offset, right: toLeft ? x - offset : x + offset + length, y }
      if (box.left < 118 || box.right > width - 12 || boxes.some(other => Math.abs(other.y - y) < 17 && other.left < box.right && box.left < other.right)
        || points.some(other => other.id !== id && Math.abs(other.y - y) < 11 && other.x > box.left - 9 && other.x < box.right + 9)) continue
      boxes.push(box)
      names.push({ id, x: toLeft ? x - offset : x + offset, y, toLeft })
      break
    }
  }
  return names
}

const shortStage = (title: string) => plainMapTitle(title).split(/ · |: /)[0]

/**
 * The whole path at once: one point per goal, the longest path as the bright line. A wide screen reads it from top to
 * bottom beside the list; `across` runs from left to right, as a banner above the list of a phone and as preview picture.
 */
export function PathPicture({ data, path, language, light = null, selected = null, pointed = null, getState, onPick, onHover, width, height, across = false, stages = !across, inset: room }: Pick<Props, 'data' | 'language' | 'getState'>
  & { path: GoalPath; light?: Light; selected?: string | null; pointed?: string | null; onPick?: (goalId: string) => void; onHover?: (goalId: string | null) => void
    width: number; height: number; across?: boolean; stages?: boolean; inset?: { low: number; high: number } }) {
  const glow = useId().replace(/[^\w-]/g, '')
  const xs = useMemo(() => placeGoals(path, 0.17), [path])
  const scale = across ? Math.min(1, height / 420) : 1
  const inset = across ? { start: 26 * scale + 8, end: 54 * scale + 6, low: stages ? 54 : 16, high: 18, ...room } : { start: 34, end: 74, low: 118, high: 36 }
  const along = across ? width : height, cross = across ? height : width
  const middle = (inset.low + cross - inset.high) / 2, reach = Math.min(480, (cross - inset.low - inset.high) / 2)
  const units = path.rowCount - 1 + (path.bands.length - 1) * 0.7 + (path.rowCount > 1 ? 0.8 : 0)
  const rowSize = Math.min(96, (along - inset.start - inset.end) / Math.max(1, units))
  const start = inset.start + (along - inset.start - inset.end - rowSize * units) / 2
  const bandOf = (row: number) => path.bands.findIndex(band => row >= band.firstRow && row < band.firstRow + band.rows)
  const point = (id: string) => {
    const { row } = path.steps.get(id)!, there = middle + xs.get(id)! * reach
    const here = start + (row + bandOf(row) * 0.7 + (id === data.goalId && path.rowCount > 1 ? 0.8 : 0)) * rowSize
    return across ? { x: here, y: there } : { x: there, y: here }
  }
  const spineEdges = new Set(path.spine.slice(1).map((id, index) => `${path.spine[index]} ${id}`))
  const steps = [...path.steps.values()].sort((a, b) => a.row - b.row)
  const delay = (row: number): CSSProperties => ({ animationDelay: `${Math.round(row / path.rowCount * 1500)}ms` })
  const edges = steps.flatMap(({ goal, row }) => path.needs.get(goal.id)!.map(need => {
    const from = point(need), to = point(goal.id), bend = Math.min(110, (across ? to.x - from.x : to.y - from.y) * 0.5)
    return { key: `${need} ${goal.id}`, onSpine: spineEdges.has(`${need} ${goal.id}`), row, subject: subjectClass(path.steps.get(need)!.goal.subject),
      state: !light ? '' : light.before.has(goal.id) ? ' is-lit' : light.after.has(need) ? ' is-ahead' : ' is-dim',
      d: across ? `M${from.x} ${from.y}C${from.x + bend} ${from.y} ${to.x - bend} ${to.y} ${to.x} ${to.y}`
        : `M${from.x} ${from.y}C${from.x} ${from.y + bend} ${to.x} ${to.y - bend} ${to.x} ${to.y}` }
  }))
  const line = (edge: typeof edges[number]) => <path key={edge.key} d={edge.d} pathLength={1} style={delay(edge.row)}
    className={`gp-line${edge.onSpine ? ' gp-line--spine' : ''} ${edge.subject}${edge.state}`} />
  const names = across ? [] : namesThatFit(path, point, width, path.bands.flatMap(band =>
    path.spine.filter(id => { const { row } = path.steps.get(id)!; return row >= band.firstRow && row < band.firstRow + band.rows }).slice(-1)))
  const pointer = pointed && pointed !== data.goalId && path.steps.has(pointed) && onPick ? { id: pointed, ...point(pointed), toLeft: point(pointed).x > width / 2 } : null
  const size = (goalId: string, onSpine: boolean) => scale * (goalId === data.goalId ? 17 : onSpine ? 7.5 : Math.min(6.5, 3.6 + path.neededBy.get(goalId)!.length * 0.55))
  return <div className="gp-picture" data-testid="goal-path-picture" style={{ width, height }} onMouseLeave={() => onHover?.(null)}>
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} role="img"
      aria-label={language === 'en' ? `Picture of the path: ${path.steps.size} goals, from the first foundations to the goal. The list holds the same goals.`
        : `Bild des Weges: ${path.steps.size} Lernziele, von den ersten Grundlagen bis zum Ziel. Die Liste enthält dieselben Lernziele.`}>
      <defs><filter id={glow} filterUnits="userSpaceOnUse" x="0" y="0" width={width} height={height}><feGaussianBlur stdDeviation={6 * scale} /></filter></defs>
      {stages && path.bands.map((band, index) => {
        const edge = start + (band.firstRow + index * 0.7 - 0.85) * rowSize
        const title = band.stage !== undefined && shortStage(data.stages[band.stage].title)
        return <g key={index} className="gp-band">{index > 0 && <path d={across ? `M${edge} 16V${height - 16}` : `M24 ${edge}H${width - 24}`} />}
          {title && <text x={across ? edge + 10 : 24} y={across ? 30 : edge + 0.85 * rowSize + 4}>{title}</text>}</g>
      })}
      {edges.filter(edge => !edge.onSpine).map(line)}
      <g className="gp-glow" filter={`url(#${glow})`}>{edges.filter(edge => edge.onSpine).map(line)}</g>
      {edges.filter(edge => edge.onSpine).map(line)}
      {steps.map(({ goal, onSpine, row }) => {
        const { x, y } = point(goal.id), isGoal = goal.id === data.goalId, state = getState?.(goal.id), radius = size(goal.id, onSpine)
        return <g key={goal.id} data-picture-goal={goal.id} style={delay(row)}
          className={`gp-point ${subjectClass(goal.subject)}${onSpine ? ' gp-point--spine' : ''}${isGoal ? ' gp-point--target' : ''}${state ? ` gp-point--${state}` : ''}${selected === goal.id ? ' is-selected' : ''}${lightClass(light, goal.id)}`}
          onClick={() => onPick?.(goal.id)} onMouseEnter={() => onHover?.(goal.id)}>
          <circle className="gp-reach" cx={x} cy={y} r={Math.max(13, radius)} />
          {isGoal && <circle className="gp-halo" cx={x} cy={y} r={radius + 9 * scale} />}
          <circle className="gp-core" cx={x} cy={y} r={radius} />
          {isGoal && <Target x={x - 11 * scale} y={y - 11 * scale} size={22 * scale} strokeWidth={2} />}
        </g>
      })}
    </svg>
    {!across && <div className={`gp-names${light ? ' is-pointing' : ''}`} aria-hidden="true">
      <span className="is-target" style={{ top: point(data.goalId).y + 27, left: 24, right: 24, ...delay(path.rowCount) }}><MathText text={path.goal.title} /></span>
      {names.map(({ id, x, y, toLeft }) => <span key={id}
        style={{ top: y, ...toLeft ? { right: width - x } : { left: x }, ...delay(path.steps.get(id)!.row) }}><MathText text={path.steps.get(id)!.goal.title} /></span>)}
      {pointer && <span className="gp-pointed" style={{ top: Math.max(26, Math.min(height - 26, pointer.y)), ...pointer.toLeft ? { right: width - pointer.x + 18 } : { left: pointer.x + 18 } }}>
        <MathText text={path.steps.get(pointer.id)!.goal.title} /></span>}
    </div>}
  </div>
}
