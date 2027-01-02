import { ArrowLeft, ArrowRight, BookOpen, ChevronDown, GraduationCap, Lightbulb, LoaderCircle, MessageSquareText, MonitorPlay, Printer } from 'lucide-react'
import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { bookAddress, cardTitle, hasLand, landsOf, LANDS, pageUrl, shortId, sourcesUrl, type BlockCard, type BookContents, type BookPage, type BookSources, type Land, type Language, type PageBlock, type PageGoal, type PageTask, type PartCard, type Place, type SectionCard } from '../../utils/goalBook'
import { goalBookFeedbackUrl, requestCurrentGoalBookFeedbackBinding } from '../../utils/goalBookFeedback'
import { goalBookDefinitionForLanguage } from '../../utils/goalBookPublicationRegistry'
import { LEARNER_START_PATH } from '../../utils/publicLearningMap'
import { GoalBookMarkdown } from '../GoalBookMarkdown'
import { InlineMathText } from '../InlineMathText'
import { bookCopy, landCount, landName } from './bookCopy'
import { measureFormulas } from './formulaWidths'
import { useBookFile } from './useBookFile'

/** The place of a goal in the official curricula: the passage of the reader's state at once, all others after a click. */
function Curriculum({ goal, sourceUrl, land, language }: { goal: PageGoal; sourceUrl: string; land?: Land; language: Language }) {
  const copy = bookCopy[language], [open, setOpen] = useState(false)
  const { value: sources } = useBookFile<BookSources>(open || land ? sourceUrl : undefined), passages = sources?.goals[shortId(goal.id)] ?? []
  // A curriculum is named once, with all its passages.
  const passagesOf = (one: Land) => {
    const places = new Map<number, { direct: boolean; places: string[] }>()
    for (const [land, document, place, direct] of passages) if (LANDS[land] === one) {
      if (!places.has(document)) places.set(document, { direct: Boolean(direct), places: [] })
      if (place) places.get(document)!.places.push(place)
    }
    return [...places].map(([document, found]) => <span key={document} className="book-passage">
      <a href={sources!.documents[document].url} target="_blank" rel="noopener noreferrer">{sources!.documents[document].title}</a>{found.places.length > 0 && `, ${found.places.join(' · ')}`}{!found.direct && <i> ({copy.topic})</i>}</span>)
  }
  const here = land && hasLand(goal.lands, land) && passagesOf(land)
  return <>
    {land && (here ? <p className="book-here"><b>{landName(land, language)}</b>{here.length ? here : sources && <span className="book-passage">{copy.noPassage}</span>}</p>
      : <p className="book-here"><b>{copy.notHere(landName(land, language))}</b></p>)}
    <details className="book-curriculum" onToggle={event => setOpen(event.currentTarget.open)}>
      <summary>{copy.curriculum(landCount(goal.lands))}<ChevronDown size={15} aria-hidden="true" /></summary>
      <div>
        {sources && landsOf(goal.lands).map(one => <p key={one}><b>{landName(one, language)}</b>{passagesOf(one).length ? passagesOf(one) : <span className="book-passage">{copy.noPassage}</span>}</p>)}
        {goal.standard && <p>{goal.standard}</p>}
        <p><b>{copy.goalId}</b><code>{goal.id}</code></p>
      </div>
    </details>
  </>
}

/** Leads to the form for feedback, with the edition and the text that the reader saw. */
function Feedback({ goal, book, language }: { goal: PageGoal | PageTask; book: BookContents; language: Language }) {
  const copy = bookCopy[language], navigate = useNavigate(), [state, setState] = useState<'ready' | 'working' | 'failed'>('ready')
  const give = async () => {
    setState('working')
    try { navigate(goalBookFeedbackUrl(await requestCurrentGoalBookFeedbackBinding({ bookId: goalBookDefinitionForLanguage(book.landscapeId, language)!.bookId, goalId: goal.id }))) } catch { setState('failed') }
  }
  return <span className="book-feedback">
    <button type="button" onClick={give} disabled={state === 'working'} aria-label={`${copy.feedback}: ${goal.title}`}>
      {state === 'working' ? <LoaderCircle size={15} className="animate-spin" aria-hidden="true" /> : <MessageSquareText size={15} aria-hidden="true" />}{state === 'working' ? copy.feedbackWorking : copy.feedback}</button>
    {state === 'failed' && <span role="alert">{copy.feedbackFailed}</span>}
  </span>
}

/** Lectures of somebody else that explain the same, each passage with the time at which it begins. */
function Lectures({ goal, language }: { goal: PageGoal; language: Language }) {
  const copy = bookCopy[language], lectures = goal.lectures ?? []
  return lectures.length > 0 && <p className="book-comic"><MonitorPlay size={16} aria-hidden="true" /><span>{copy[lectures.some(({ passages }) => passages.length) ? 'lectures' : 'practice'](lectures[0].from)}: {lectures.map((lecture, index) => <span key={lecture.url}>
    {index > 0 && ' · '}<a href={lecture.url} target="_blank" rel="noopener noreferrer"><InlineMathText text={lecture.title} /></a>{lecture.passages.map(({ at, url }) => <span key={url}>, <a href={url} target="_blank" rel="noopener noreferrer">{copy.lectureAt(at)}</a></span>)}</span>)}</span></p>
}

type GoalProps = { goal: PageGoal; book: BookContents; sourceUrl: string; land?: Land; language: Language; paper?: boolean; /** The page carries the title already. */ alone?: boolean }

function Goal({ goal, book, sourceUrl, land, language, paper, alone }: GoalProps) {
  const copy = bookCopy[language], [large, setLarge] = useState(false), curriculum = book.curricula && !alone
  const picture = <img src={goal.picture} alt={goal.alt} loading={paper ? 'eager' : 'lazy'} decoding="async" />
  return <article id={`goal-${goal.id}`} className="book-goal" data-plain={!goal.picture || undefined} data-large={large || undefined} data-absent={curriculum && !hasLand(goal.lands, land) || undefined}>
    {goal.picture && (paper ? <span className="book-picture">{picture}</span>
      : <button type="button" className="book-picture" aria-label={`${large ? copy.shrink : copy.enlarge}: ${goal.title}`} onClick={() => setLarge(!large)}>{picture}</button>)}
    <div>
      {!alone && <h4><InlineMathText text={goal.title} /></h4>}
      <GoalBookMarkdown text={goal.text} className="book-text" />
      {goal.comic && <p className="book-comic"><BookOpen size={16} aria-hidden="true" /><span>{copy.comic}: <a href={goal.comic.path}><InlineMathText text={goal.comic.title} /></a> · <a href={goal.comic.sheet}>{copy.sheet}</a>{paper && <small>skillpilot.com{goal.comic.path}</small>}</span></p>}
      <Lectures goal={goal} language={language} />
      {!paper && <footer>{curriculum && <Curriculum goal={goal} sourceUrl={sourceUrl} land={land} language={language} />}<Feedback goal={goal} book={book} language={language} /></footer>}
      {!alone && <p className="book-on-paper">{curriculum && <>{copy.curriculum(landCount(goal.lands))}<br /></>}{copy.goalId} {goal.id}</p>}
    </div>
  </article>
}

function Task({ task, book, language, paper }: { task: PageTask; book: BookContents; language: Language; paper?: boolean }) {
  const copy = bookCopy[language], [read, setRead] = useState(false), open = paper || read, id = `aufgabe-${shortId(task.id)}`
  return <article id={`goal-${task.id}`} className="book-task">
    <header><h4><InlineMathText text={task.title} /></h4><p>{copy.points(task.points, task.pass)}</p></header>
    <div id={id} className="book-task-text" data-open={open || undefined} inert={!open}><GoalBookMarkdown text={task.text} className="book-text" /></div>
    {!paper && <footer><button type="button" aria-expanded={open} aria-controls={id} onClick={() => setRead(!read)}>{open ? copy.closeTask : copy.readTask}<ChevronDown size={17} aria-hidden="true" /></button>{open && <Feedback goal={task} book={book} language={language} />}</footer>}
  </article>
}

/** Goals of other blocks or the blocks that follow, each with the place where it stands. */
function Places({ title, places, book, land, language, goals }: { title: string; places: readonly Place[]; book: string; land?: Land; language: Language; goals: boolean }) {
  const [all, setAll] = useState(false), shown = all || places.length < 8 ? places.length : 6
  if (!places.length) return null
  return <section className="book-places" data-places={goals ? 'before' : 'after'}>
    <h3>{title}</h3>
    <ul>
      {places.map((place, index) => <li key={place.id} data-rest={index >= shown || undefined}><Link to={bookAddress({ book: place.book ?? book, land, ...goals ? { goal: place.id } : { block: place.id } })}><InlineMathText text={place.title} /></Link><small>{place.where}</small></li>)}
      {shown < places.length && <li data-more><button type="button" onClick={() => setAll(true)}>{bookCopy[language].more(places.length - shown, goals)}</button></li>}
    </ul>
  </section>
}

type Shown = { book: BookContents; part: PartCard; card: BlockCard; block?: PageBlock; land?: Land; language: Language; paper?: boolean }

/** How a building block begins: its name, its question and its idea. */
export function BlockOpening({ card, block, language }: Shown) {
  const copy = bookCopy[language]
  return <header className="book-opening">
    <h2>{card.number && <small>{card.number} </small>}<InlineMathText text={card.title} /></h2>
    {card.question && <p className="book-question"><InlineMathText text={card.question} /></p>}
    {card.level && <p className="book-marks"><b data-level={card.level}>{copy.levels[card.level]}</b></p>}
    {card.paper && <p>{copy.paper(card.paper.minutes, card.paper.choose, card.tasks)}</p>}
    {card.kind === 'states' && <p>{copy.singleLands}</p>}
    {block?.idea && <p className="book-idea"><Lightbulb size={24} aria-hidden="true" /><span><b>{copy.idea}</b><InlineMathText text={block.idea} /></span></p>}
  </header>
}

/** From this length on a text explains its goal and does not only name it. On paper it then has both columns for itself. */
const LONG_TEXT = 900

/** What follows, the same on the screen and on paper: what a learner brings along, the goals with their pictures and the closing task. */
export function BlockBody({ book, part, card, block, land, language, paper }: Shown & { block: PageBlock }) {
  const copy = bookCopy[language], sourceUrl = sourcesUrl(book.bookId, part.id)
  if (card.kind === 'opening') return block.goals.map(one => <Goal key={one.id} goal={one} {...{ book, sourceUrl, language, paper }} alone />)
  return <>
    <Places title={copy.before} places={block.needs} book={book.bookId} land={land} language={language} goals />
    {block.goals.length > 0 && <section aria-labelledby={`lernziele-${card.id}`}>
      <h3 id={`lernziele-${card.id}`}>{card.kind === 'states' ? copy.singleTitle : copy.goalsTitle}</h3>
      <div className="book-goals" data-long={block.goals.some(({ text }) => text.length > LONG_TEXT) || undefined}>{block.goals.map(one => <Goal key={one.id} goal={one} {...{ book, sourceUrl, land, language, paper }} />)}</div>
    </section>}
    {block.tasks.length > 0 && <section aria-labelledby={`aufgaben-${card.id}`}>
      <h3 id={`aufgaben-${card.id}`}>{block.goals.length && block.tasks.length === 1 ? copy.taskTitle : copy.tasksTitle}</h3>
      <div className="book-tasks">{block.tasks.map(task => <Task key={task.id} {...{ task, book, language, paper }} />)}</div>
    </section>}
  </>
}

/** A building block on a page of its own, with the way to the blocks around it and to the coach. */
export function BookBlock({ book, part, section, card, goal, land, language, neighbours }: {
  book: BookContents; part: PartCard; section: SectionCard; card: BlockCard; goal?: string; land?: Land; language: Language
  neighbours: { previous?: BlockCard; next?: BlockCard }
}) {
  const copy = bookCopy[language], { value: page, failed, retry } = useBookFile<BookPage>(pageUrl(book.bookId, part.id, language)), block = page?.blocks.find(({ id }) => id === card.id)
  const drawn = block !== undefined, sheet = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const measure = () => { if (sheet.current) measureFormulas(sheet.current) }
    measure()
    void document.fonts.ready.then(measure)
  }, [card.id, drawn])
  useEffect(() => {
    const place = drawn && goal && document.querySelector<HTMLElement>(`[id^="goal-${goal}"]`)
    if (place) place.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [card.id, goal, drawn])
  const folder = [...section.path ?? [], ...section.title ? [section.title] : []]
  const turn = (to: BlockCard | undefined, way: 'previous' | 'next') => to && <Link className="book-turn" data-way={way} to={bookAddress({ book: book.bookId, block: to.id, land })}>
    {way === 'previous' && <ArrowLeft size={18} aria-hidden="true" />}<span><small>{copy[way]}</small><InlineMathText text={cardTitle(to)} /></span>{way === 'next' && <ArrowRight size={18} aria-hidden="true" />}</Link>
  return <div ref={sheet} className="book-sheet" data-testid="book-block">
    <nav className="book-way" aria-label="Breadcrumb">
      <Link to={`${bookAddress({ book: book.bookId, part: part.id, land })}#baustein-${shortId(card.id)}`}><ArrowLeft size={16} aria-hidden="true" />{part.title}</Link>{folder.map(step => <span key={step}>{step}</span>)}
    </nav>
    <BlockOpening {...{ book, part, card, block, language }} />
    {!block ? failed ? <p className="ls-error">{copy.failed} <button type="button" onClick={retry}>{copy.retry}</button></p> : <p className="ls-opening"><LoaderCircle size={20} className="animate-spin" aria-hidden="true" />{copy.opening}</p> : <>
      <BlockBody {...{ book, part, card, block, land, language }} />
      <Places title={copy.after} places={block.leadsTo} book={book.bookId} land={land} language={language} goals={false} />
      <div className="book-actions">
        <Link className="ls-next" to={`${LEARNER_START_PATH}&l=${book.landscapeId}${part.stage === 'SekI' ? '&course=seki' : card.level === 'lk' ? '&course=lk' : ''}`}><GraduationCap size={18} aria-hidden="true" />{copy.learn}</Link>
        <button type="button" className="ls-pill" onClick={() => window.print()}><Printer size={17} aria-hidden="true" />{copy.print}</button>
      </div>
      <nav className="book-turns" aria-label={copy.register}>{turn(neighbours.previous, 'previous')}{turn(neighbours.next, 'next')}</nav>
    </>}
  </div>
}
