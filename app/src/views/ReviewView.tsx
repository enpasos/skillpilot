import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useParams } from 'react-router-dom'
import { LanguageToggle } from '../components/LanguageToggle'
import { ChatGptDesktopStart } from '../components/ChatGptDesktopStart'
import { TermsAcceptance } from '../components/TermsAcceptance'
import { prepareOrdinaryChatGptStart } from '../coachVariants/openAiMcp/ordinaryStart'
import { useLanguage } from '../contexts/LanguageContext'
import { hasAcceptedCurrentTerms } from '../utils/legalTermsAcceptance'
import {
  readReviewEntrance, reviewSamples, reviewSignIn, reviewTokenKey, SampleError,
  type ReviewCase, type ReviewEntrance, type ReviewSampleState, type SampleStep,
} from '../utils/reviewSample'

const button = 'rounded-full border border-border-color px-4 py-2 font-semibold disabled:opacity-50'
const field = 'mt-1 w-full rounded-md border border-border-color bg-white px-3 py-2 dark:bg-slate-950'

const errors: Record<SampleStep, [string, string]> = {
  create: ['The sample could not be created.', 'Das Beispielprofil konnte nicht erstellt werden.'],
  storage: ['The sample could not be saved in this tab.', 'Das Beispielprofil konnte in diesem Tab nicht gespeichert werden.'],
  curriculum: ['The curriculum could not be selected.', 'Das Curriculum konnte nicht gewählt werden.'],
  preferences: ['The learning preferences could not be set.', 'Die Lerneinstellungen konnten nicht gespeichert werden.'],
  personalize: ['The subject and course could not be configured.', 'Fach und Kurs konnten nicht eingerichtet werden.'],
  focus: ['The learning focus could not be set.', 'Der Lernfokus konnte nicht gesetzt werden.'],
  active: ['The goal in progress could not be set.', 'Das aktuelle Lernziel konnte nicht gesetzt werden.'],
  read: ['The saved sample state could not be verified.', 'Der gespeicherte Lernstand konnte nicht bestätigt werden.'],
  delete: ['The sample could not be deleted. Try again.', 'Das Beispielprofil konnte nicht gelöscht werden. Versuche es erneut.'],
}

type EntranceState = ReviewEntrance | { status: 'loading' | 'error' }

function CasePanel({ item, samples, checkAccess }: {
  item: ReviewCase
  samples: ReturnType<typeof reviewSamples>
  checkAccess: () => Promise<boolean>
}) {
  const { language } = useLanguage()
  const en = language === 'en'
  const [sample, setSample] = useState<ReviewSampleState | null>(null)
  const [failure, setFailure] = useState<SampleError | null>(null)
  const [busy, setBusy] = useState(true)
  const [terms, setTerms] = useState(() => hasAcceptedCurrentTerms(localStorage))
  const locked = useRef(false)
  const mounted = useRef(false)
  useEffect(() => {
    let current = true
    mounted.current = true
    samples.run('restore', item).then(state => {
      if (current) setSample(state)
    }).catch(error => {
      if (current) setFailure(error instanceof SampleError ? error : new SampleError('storage'))
    }).finally(() => { if (current) setBusy(false) })
    return () => { current = false; mounted.current = false }
  }, [samples, item])

  async function change(action: 'prepare' | 'reset' | 'delete') {
    if (locked.current) return
    locked.current = true
    setBusy(true)
    setFailure(null)
    setSample(null)
    try {
      if (!await checkAccess() || !mounted.current) return
      const result = await samples.run(action, item)
      if (mounted.current) setSample(result)
    } catch (error) {
      if (mounted.current) setFailure(error instanceof SampleError ? error : new SampleError('storage'))
    } finally {
      locked.current = false
      if (mounted.current) setBusy(false)
    }
  }

  async function start() {
    if (locked.current || !sample || !terms) return null
    locked.current = true
    setBusy(true)
    try {
      if (!await checkAccess() || !mounted.current) return null
      const saved = samples.stored(item.id)
      if (!saved?.ready) return null
      return await prepareOrdinaryChatGptStart({
        skillpilotId: saved.id, language: item.language, confirmationLanguage: language,
        selectCurriculum: () => item.recipe.curriculumId,
        eligibilityRuntime: samples.eligibility(item.id, question => window.confirm(question)),
        apiBase: '',
      })
    } finally {
      locked.current = false
      if (mounted.current) setBusy(false)
    }
  }

  let saved = false
  try { saved = Boolean(samples.stored(item.id)) } catch { /* The restore displays the storage error. */ }
  return <section className="space-y-4 rounded-2xl border border-border-color bg-chat-bg p-5" aria-busy={busy}>
    <h2 className="text-xl font-semibold">{item.id} · {en ? item.title : item.reviewPageDe.title}</h2>
    <p>{en ? item.preparedState : item.reviewPageDe.preparedState}</p>
    <p className="text-sm text-text-secondary">{en ? 'Chat language' : 'Sprache im Chat'} · {item.language === 'en' ? (en ? 'English' : 'Englisch') : (en ? 'German' : 'Deutsch')}</p>
    {busy && <p role="status">{en ? 'Working…' : 'Wird bearbeitet …'}</p>}
    {failure && <p role="alert">
      {errors[failure.step][en ? 0 : 1]}{' '}
      {failure.cleanupFailed && (en ? 'Cleanup also failed. Choose Delete this sample to retry.' : 'Auch das Aufräumen ist fehlgeschlagen. Wähle zum Wiederholen „Beispielprofil löschen“.')}
    </p>}
    {sample && <>
      <h3 className="font-semibold">{en ? 'Sample state at last read' : 'Lernstand beim letzten Abruf'}</h3>
      <dl className="grid gap-x-4 gap-y-2 sm:grid-cols-[auto_1fr]">
        <dt>{en ? 'Subject and course' : 'Fach und Kurs'}</dt><dd>{[sample.subject, sample.course].filter(Boolean).join(' · ')}</dd>
        <dt>{en ? 'Focus' : 'Lernfokus'}</dt><dd>{sample.focus.join(', ') || (en ? 'Whole curriculum' : 'Gesamtes Curriculum')}</dd>
        <dt>{en ? 'Goal in progress' : 'Aktuelles Lernziel'}</dt><dd>{sample.goal ?? (en ? 'None' : 'Keines')}</dd>
        <dt>AutoPilot</dt><dd>{sample.autoPilot ? (en ? 'On' : 'Ein') : (en ? 'Off' : 'Aus')}</dd>
      </dl>
      {terms ? <ChatGptDesktopStart mode="review" onPrepare={start} /> : <TermsAcceptance onAccepted={() => setTerms(true)} />}
    </>}
    <div className="flex flex-wrap gap-2">
      {saved ? <>
        <button type="button" className={button} disabled={busy} onClick={() => void change('reset')}>{en ? 'Start this case again' : 'Diesen Fall neu vorbereiten'}</button>
        <button type="button" className={button} disabled={busy} onClick={() => void change('delete')}>{en ? 'Delete this sample' : 'Beispielprofil löschen'}</button>
      </> : <button type="button" className={button} disabled={busy} onClick={() => void change('prepare')}>{en ? 'Prepare this sample' : 'Beispielprofil vorbereiten'}</button>}
    </div>
  </section>
}

function SignedIn({ entrance, checkAccess, onSignOut }: {
  entrance: Extract<ReviewEntrance, { status: 'signed-in' }>
  checkAccess: () => Promise<boolean>
  onSignOut: () => void
}) {
  const { language } = useLanguage()
  const en = language === 'en'
  const { caseId } = useParams()
  const [samples] = useState(() => reviewSamples(sessionStorage, entrance.entranceId))
  const [leaving, setLeaving] = useState(false)
  const selected = entrance.cases.find(item => item.id === caseId)
  async function signOut() {
    setLeaving(true)
    sessionStorage.removeItem(reviewTokenKey)
    await samples.forget(entrance.cases.map(item => item.id))
    onSignOut()
  }
  if (leaving) return <p role="status">{en ? 'Signing out…' : 'Abmeldung läuft …'}</p>
  return <>
    <nav aria-label={en ? 'Portal cases' : 'Portal-Fälle'}>
      <ul className="space-y-1">
        {entrance.cases.map(item => <li key={item.id}>
          <Link to={'/review/' + encodeURIComponent(item.id)} aria-current={selected?.id === item.id ? 'page' : undefined}
            className="text-sky-700 underline dark:text-sky-300">{item.id} · {en ? item.title : item.reviewPageDe.title}</Link>
        </li>)}
      </ul>
    </nav>
    <p className="text-sm">{en ? 'The three negative cases need no sample or learning session.' : 'Für die drei Negativfälle brauchst du weder ein Beispielprofil noch eine Lernsession.'}</p>
    {selected && <CasePanel key={selected.id} item={selected} samples={samples} checkAccess={checkAccess} />}
    {caseId && !selected && <p role="alert">{en ? 'Choose one of the five cases listed above.' : 'Wähle einen der fünf aufgeführten Fälle.'}</p>}
    <button className={button} onClick={signOut}>{en ? 'Sign out and forget samples in this tab' : 'Abmelden und Beispielprofile in diesem Tab vergessen'}</button>
  </>
}

export default function ReviewView() {
  const { language } = useLanguage()
  const en = language === 'en'
  const [entrance, setEntrance] = useState<EntranceState>({ status: 'loading' })
  const loadRevision = useRef(0)
  const [submitting, setSubmitting] = useState(false)
  const [loginError, setLoginError] = useState<'refused' | 'limited' | null>(null)
  useEffect(() => {
    for (const name of ['robots', 'googlebot']) document.querySelector(`meta[name="${name}"]`)?.setAttribute('content', 'noindex, nofollow')
    document.title = en ? 'Reviewer access | SkillPilot' : 'Review-Zugang | SkillPilot'
  }, [en])
  const checkAccess = useCallback(async (entranceId: string) => {
    try {
      const current = await readReviewEntrance(sessionStorage)
      if (current.status === 'signed-in' && current.entranceId === entranceId) return true
      setEntrance(current)
    } catch { setEntrance({ status: 'error' }) }
    return false
  }, [])

  const load = useCallback(async () => {
    const revision = ++loadRevision.current
    try {
      const current = await readReviewEntrance(sessionStorage)
      if (revision === loadRevision.current) setEntrance(current)
    } catch {
      if (revision === loadRevision.current) setEntrance({ status: 'error' })
    }
  }, [])
  useEffect(() => {
    void load()
    // The counter is no rendered node: raising it on unmount discards a load still in flight.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    return () => { loadRevision.current++ }
  }, [load])

  async function signIn(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (submitting) return
    const form = event.currentTarget
    const values = new FormData(form)
    form.reset()
    setLoginError(null)
    setSubmitting(true)
    try {
      const result = await reviewSignIn(sessionStorage, String(values.get('username') ?? ''), String(values.get('password') ?? ''))
      if (result === 'ok') await load()
      else if (result === 'unavailable') setEntrance({ status: 'unavailable' })
      else setLoginError(result)
    } catch { setEntrance({ status: 'error' }) }
    finally { setSubmitting(false) }
  }

  return <main className="mx-auto max-w-3xl space-y-6 p-5 text-text-primary sm:p-8">
    <header className="flex items-center justify-between gap-4">
      <h1 className="text-2xl font-bold">{en ? 'SkillPilot Coach reviewer access' : 'Review-Zugang für SkillPilot Coach'}</h1>
      <LanguageToggle />
    </header>
    {entrance.status === 'loading' && <p role="status">{en ? 'Checking access…' : 'Zugang wird geprüft …'}</p>}
    {entrance.status === 'unavailable' && <p role="status">{en ? 'The review entrance is not available.' : 'Der Review-Zugang ist nicht verfügbar.'}</p>}
    {entrance.status === 'error' && <div role="alert">
      <p>{en ? 'The review entrance could not be reached. Check the connection and allow tab storage.' : 'Der Review-Zugang konnte nicht geladen werden. Prüfe die Verbindung und erlaube den Tab-Speicher.'}</p>
      <button className={button} onClick={() => void load()}>{en ? 'Try again' : 'Erneut versuchen'}</button>
    </div>}
    {entrance.status === 'signed-out' && <form onSubmit={signIn} className="max-w-md space-y-4">
      <label className="block">{en ? 'Username' : 'Benutzername'}<input className={field} name="username" autoComplete="username" required /></label>
      <label className="block">{en ? 'Password' : 'Passwort'}<input className={field} name="password" type="password" autoComplete="current-password" required /></label>
      {loginError && <p role="alert">{loginError === 'limited'
        ? (en ? 'Too many sign-in attempts. Try again later.' : 'Zu viele Anmeldeversuche. Versuche es später erneut.')
        : (en ? 'The username or password was not accepted.' : 'Benutzername oder Passwort wurde nicht akzeptiert.')}</p>}
      <button className={button} disabled={submitting}>{en ? 'Sign in' : 'Anmelden'}</button>
    </form>}
    {entrance.status === 'signed-in' && <SignedIn key={entrance.entranceId} entrance={entrance}
      checkAccess={() => checkAccess(entrance.entranceId)} onSignOut={() => setEntrance({ status: 'signed-out' })} />}
  </main>
}
