import { useEffect, useLayoutEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Map as MapIcon } from 'lucide-react'
import { BackLink } from '../components/BackLink'
import { LanguageToggle } from '../components/LanguageToggle'
import { ThemeToggle } from '../components/ThemeToggle'
import { GoalPathBoard } from '../components/goalPath/GoalPathBoard'
import { ShareGoalPath } from '../components/goalPath/ShareGoalPath'
import { plainMapTitle } from '../components/learningUnitMap/presentation'
import { useLanguage } from '../contexts/LanguageContext'
import { goalPathAddress, goalPathRoute, useGoalPath } from '../utils/goalPathSource'
import { useOwnGoalStates } from '../utils/ownGoalStates'
import { goalPathExamples, learnerMapAddress } from '../utils/publicLearningMap'
import './LearnerViewPresentation.css'

/**
 * The whole path to one goal under an address of its own, for everyone who gets the link. It needs no account and loads
 * only this path, not the catalogs. A learner signed in to this browser sees it as over their own map: with their
 * progress and the way back to their Cockpit (27 December 2026). The address never says anything about them.
 */
export function GoalPathView({ learnerId = '' }: { learnerId?: string }) {
  const location = useLocation(), navigate = useNavigate()
  const route = goalPathRoute(location.pathname), language = route?.language ?? 'de', name = route?.name ?? null
  const { language: shown, setLanguage, showLanguage } = useLanguage()
  const [attempt, setAttempt] = useState(0)
  const load = useGoalPath(name, language, attempt), path = load.status === 'ready' ? load.path : null
  const own = useOwnGoalStates(learnerId, path?.subjects.map(subject => subject.id) ?? []), signedIn = own !== null
  const label = (de: string, en: string) => language === 'en' ? en : de
  const title = path && plainMapTitle(path.goals.find(goal => goal.id === path.goalId)!.title)

  // The address names the language of this page. It is no choice, so it is not kept.
  useLayoutEffect(() => { if (shown !== language) showLanguage(language) }, [shown, language, showLanguage])
  // A short or changed address becomes the one that is shared.
  const address = path?.address
  useEffect(() => {
    if (address && address !== location.pathname) navigate(`${address}${location.search}`, { replace: true })
  }, [address, location.pathname, location.search, navigate])
  useEffect(() => {
    document.title = title ? `${label('Der ganze Weg zu', 'The whole path to')}: ${title} | SkillPilot` : `${label('Lernkarte', 'Learning map')} | SkillPilot`
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [title, language])

  const examples = goalPathExamples(language).filter(example => !path || !example.path.endsWith(path.goalId.slice(0, 8)))
  const others = examples.length > 0 && <><h3>{label('Weitere Wege', 'More paths')}</h3>
    <ul>{examples.map(example => <li key={example.path}><Link to={example.path}>{example.title}</Link></li>)}</ul></>
  return <div className="flex h-dvh flex-col bg-chat-bg text-text-primary" data-testid="goal-path-view" lang={language}>
    <header className="learner-learning-map-header gp-page-header">
      <BackLink destination={signedIn ? 'cockpit' : 'home'} testId="goal-path-home" />
      <h1 className="learner-learning-map-title"><MapIcon size={18} aria-hidden="true" />{label('Lernkarte', 'Learning map')}</h1>
      <div className="ml-auto flex shrink-0 items-center gap-1">
        <LanguageToggle onChoose={choice => { setLanguage(choice); navigate(goalPathAddress(path?.goalId ?? name?.slice(-8) ?? '', choice)) }} />
        <span className="flex max-[480px]:hidden"><ThemeToggle /></span>
      </div>
    </header>
    <main className="min-h-0 flex-1">
      {path && title ? <GoalPathBoard data={path} language={language} getState={own?.getState}
        canOpenGoal={own?.isInOwnCourse} onOpenGoal={own ? goalId => navigate(`/learner/${goalId}`) : undefined}
        onShowPath={goalId => navigate(goalPathAddress(goalId, language))}
        actions={<><ShareGoalPath address={path.address} title={title} language={language} />
          {own?.isInOwnCourse(path.goalId) ? <Link to={learnerMapAddress(path.goalId)} data-testid="goal-path-map"><MapIcon size={16} aria-hidden="true" />{label('In meiner Lernkarte zeigen', 'Show in my learning map')}</Link>
            : path.mapAddress && own !== undefined && <Link to={path.mapAddress} data-testid="goal-path-map"><MapIcon size={16} aria-hidden="true" />{label('In der Lernkarte zeigen', 'Show in the learning map')}</Link>}</>}
        footer={signedIn ? undefined : <><p>{label('Mit SkillPilot gehst du so einen Weg Schritt für Schritt: Ein KI-Coach erklärt, übt mit dir und prüft im Chat.',
          'With SkillPilot you walk such a path step by step: an AI coach explains, practises with you and tests you in chat.')}</p>
          <div className="gp-actions"><Link to="/" className="is-primary" data-testid="goal-path-start">{label('Lernen starten', 'Start learning')}</Link></div>{others}</>} />
        : load.status === 'loading' ? <div className="learner-map-status" role="status">{label('Weg wird geladen…', 'Loading the path…')}</div>
          : <div className="gp-missing" role={load.status === 'failed' ? 'alert' : undefined} data-testid="goal-path-missing">
            <h2>{load.status === 'failed' ? label('Der Weg konnte nicht geladen werden.', 'The path could not be loaded.')
              : label('Diesen Weg gibt es nicht.', 'There is no such path.')}</h2>
            {load.status === 'failed' ? <div className="gp-actions"><button type="button" onClick={() => setAttempt(value => value + 1)}>{label('Noch einmal versuchen', 'Try again')}</button></div>
              : <div className="gp-foot">{others}</div>}
          </div>}
    </main>
  </div>
}
