import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Plus, TriangleAlert } from 'lucide-react'
import { CurriculumChampionTrialControls, type ChampionTrial } from './CurriculumChampionTrialControls'
import { CourseMaturityBadge, QualityStatusBadge } from './CurriculumQualityBadge'
import { CurriculumQualityFilter as QualityFilterControls } from './CurriculumQualityFilter'
import { getCurriculaChampionCopy, readChampionRoleErrorCode } from '../utils/curriculaChampionCopy'
import { getCurriculumQualityCopy } from '../utils/curriculumQualityPresentation'
import {
  filterCurriculaByQuality,
  getCurriculumQualityStatus,
  getCourseQualityProfile,
  type CurriculumQualityFilter,
  type CurriculumQualityProjection,
  type CurriculumQualityStatus,
} from '../utils/curriculumQualityStatus'

/** A Champion role as the backend lists it for its own account and in the public directory. */
export interface ChampionRole {
  id?: string
  trial?: ChampionTrial
  curriculumId: string
  topicId?: string | null
  topicTitle?: string | null
  topicTitleEn?: string | null
  githubId: string
  skillpilotIdMasked: string
  masteredCount: number
  totalTopicGoals?: number
  issuesCount: number
  pullRequestsCount: number
  registeredAt?: string
}

export interface ChampionRoleCurriculum extends CurriculumQualityProjection {
  curriculumId: string
  title: string
  titleEn?: string
  subjectQuality?: readonly (CurriculumQualityProjection & { landscapeId: string })[] | null
}

interface TopicSummary {
  id: string
  title: string
  titleEn?: string
}

type LearnerSource = { kind: 'device' } | { kind: 'role'; roleId: string } | { kind: 'other' }

interface Props {
  language: 'de' | 'en'
  access: 'loading' | 'ready' | 'signed_out' | 'error'
  roles: readonly ChampionRole[]
  curricula: readonly ChampionRoleCurriculum[]
  onSignIn: () => void
  /** Reloads the account's roles; a signed-out answer shows the sign-in again. */
  onReloadRoles: () => void | Promise<void>
  /** Reloads roles and the public directory after a change. */
  onChanged: () => void | Promise<void>
}

/** The same mask the backend shows publicly, so a device ID can be matched with a role. */
const maskSkillpilotId = (id: string) => id.length <= 5 ? id : `${id.slice(0, 5)}...`

const readDeviceSkillpilotId = (): string => {
  try {
    return (localStorage.getItem('skillpilot_id') ?? '').trim()
  } catch {
    return ''
  }
}

const buttonClass = 'rounded-lg border border-border-color px-3 py-2 text-sm font-medium text-text-primary transition-colors hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-white/5'
const primaryButtonClass = 'rounded-lg bg-sky-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-50'
const dangerButtonClass = 'rounded-lg border border-red-300 px-3 py-2 text-sm font-medium text-red-700 transition-colors hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-800 dark:text-red-300 dark:hover:bg-red-950/40'
const inputClass = 'w-full rounded-lg border border-border-color bg-white/80 px-3 py-2 text-sm text-text-primary dark:bg-slate-900/50'

/**
 * The Champion roles of the signed-in GitHub account: each role is shown on its own, ended on its
 * own and tried from its own card; a new role is taken on in three visible steps.
 */
export function ChampionRoleManager({ language, access, roles, curricula, onSignIn, onReloadRoles, onChanged }: Props) {
  const copy = getCurriculaChampionCopy(language)
  const qualityCopy = getCurriculumQualityCopy(language)
  const inFlight = useRef(false)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [endingRoleId, setEndingRoleId] = useState<string | null>(null)
  const [endError, setEndError] = useState<{ roleId: string; message: string } | null>(null)
  const [adding, setAdding] = useState(false)
  const [search, setSearch] = useState('')
  const [qualityFilter, setQualityFilter] = useState<CurriculumQualityFilter>('machine_qa')
  const [curriculumId, setCurriculumId] = useState('')
  const [topicId, setTopicId] = useState('')
  const [topics, setTopics] = useState<TopicSummary[]>([])
  const [learnerSource, setLearnerSource] = useState<LearnerSource>({ kind: 'other' })
  const [otherLearnerId, setOtherLearnerId] = useState('')
  const [addError, setAddError] = useState('')

  const curriculumById = useMemo(
    () => new Map(curricula.map((curriculum) => [curriculum.curriculumId, curriculum])),
    [curricula],
  )
  const curriculumTitle = (curriculum: ChampionRoleCurriculum | undefined) => curriculum
    ? (language === 'en' ? (curriculum.titleEn || curriculum.title) : curriculum.title)
    : copy.unknownCurriculum
  const topicTitle = (topic: { title?: string | null; titleEn?: string | null }) => (
    language === 'en' ? (topic.titleEn || topic.title) : topic.title
  ) ?? ''
  const roleScope = (role: ChampionRole) => role.topicId
    ? (topicTitle({ title: role.topicTitle, titleEn: role.topicTitleEn }) || null)
    : copy.entireCurriculum
  const roleTitle = (role: ChampionRole) => {
    const scope = roleScope(role)
    const title = curriculumTitle(curriculumById.get(role.curriculumId))
    return scope ? `${title} · ${scope}` : title
  }
  /** A role whose curriculum or scope has been removed tests nothing any more. */
  const isOutdated = (role: ChampionRole) => !curriculumById.has(role.curriculumId)
    || Boolean(role.topicId && !role.topicTitle)
  const roleQualityStatus = (role: ChampionRole): CurriculumQualityStatus | null => {
    const curriculum = curriculumById.get(role.curriculumId)
    const subject = role.topicId
      ? (curriculum?.subjectQuality ?? []).find((quality) => quality.landscapeId === role.topicId)
      : null
    return getCurriculumQualityStatus(subject ?? curriculum)
  }
  const githubId = roles[0]?.githubId ?? null

  // The learning records the account can name without typing an ID.
  const deviceSkillpilotId = useMemo(() => (adding ? readDeviceSkillpilotId() : ''), [adding])
  const deviceMask = deviceSkillpilotId ? maskSkillpilotId(deviceSkillpilotId) : ''
  const roleLearners = useMemo(() => {
    const byMask = new Map<string, ChampionRole[]>()
    for (const role of roles) {
      if (!role.id || role.skillpilotIdMasked === deviceMask) continue
      byMask.set(role.skillpilotIdMasked, [...(byMask.get(role.skillpilotIdMasked) ?? []), role])
    }
    return Array.from(byMask.entries()).map(([mask, sharing]) => ({ mask, role: sharing[0], more: sharing.length - 1 }))
  }, [deviceMask, roles])

  const openAddRole = () => {
    const deviceId = readDeviceSkillpilotId()
    const firstRole = roles.find((role) => role.id && role.skillpilotIdMasked !== maskSkillpilotId(deviceId))
    setLearnerSource(deviceId ? { kind: 'device' } : firstRole?.id ? { kind: 'role', roleId: firstRole.id } : { kind: 'other' })
    setCurriculumId('')
    setTopicId('')
    setTopics([])
    setSearch('')
    setQualityFilter('machine_qa')
    setOtherLearnerId('')
    setAddError('')
    setNotice('')
    setEndingRoleId(null)
    setAdding(true)
  }

  useEffect(() => {
    if (!adding || !curriculumId) {
      setTopics([])
      return
    }
    const controller = new AbortController()
    fetch(`/api/ui/curricula/${encodeURIComponent(curriculumId)}/topics`, { signal: controller.signal })
      .then((response) => response.ok ? response.json() : [])
      .then((loaded: unknown) => setTopics(Array.isArray(loaded) ? loaded as TopicSummary[] : []))
      .catch(() => { if (!controller.signal.aborted) setTopics([]) })
    return () => controller.abort()
  }, [adding, curriculumId])

  const qualityStatusAvailable = curricula.some((curriculum) => (
    getCurriculumQualityStatus(curriculum) !== null
    || (curriculum.subjectQuality ?? []).some((subject) => getCurriculumQualityStatus(subject) !== null)
  ))
  const effectiveQualityFilter = qualityStatusAvailable ? qualityFilter : 'all'
  const normalizedSearch = search.trim().toLocaleLowerCase(language)
  // The chosen curriculum always stays in the list: what is selected is what is visible.
  const curriculumChoices = filterCurriculaByQuality(curricula, effectiveQualityFilter, curriculumId || undefined)
    .filter((curriculum) => curriculum.curriculumId === curriculumId || !normalizedSearch
      || `${curriculum.title} ${curriculum.titleEn ?? ''}`.toLocaleLowerCase(language).includes(normalizedSearch))
    .sort((left, right) => curriculumTitle(left).localeCompare(curriculumTitle(right), language))
  const heldScopes = new Set(roles.filter((role) => role.curriculumId === curriculumId).map((role) => role.topicId ?? ''))
  const selectedCurriculum = curriculumById.get(curriculumId)
  const selectedTopic = topics.find((topic) => topic.id === topicId)
  const newRoleTitle = selectedCurriculum
    ? `${curriculumTitle(selectedCurriculum)} · ${selectedTopic ? topicTitle(selectedTopic) : copy.entireCurriculum}`
    : ''
  const learnerChosen = learnerSource.kind !== 'other' || otherLearnerId.trim().length > 0
  const canSubmit = Boolean(selectedCurriculum) && !heldScopes.has(topicId) && learnerChosen && !busy

  const runExclusive = async (action: () => Promise<void>) => {
    if (inFlight.current) return
    inFlight.current = true
    setBusy(true)
    try {
      await action()
    } finally {
      inFlight.current = false
      setBusy(false)
    }
  }

  const endRole = (role: ChampionRole) => runExclusive(async () => {
    if (!role.id) return
    const title = roleTitle(role)
    setEndError(null)
    setNotice('')
    try {
      const response = await fetch(`/api/ui/curricula/champions/${encodeURIComponent(role.id)}/end`, { method: 'POST' })
      if (response.status === 401) {
        setEndError({ roleId: role.id, message: copy.sessionExpired })
        await onReloadRoles()
        return
      }
      if (!response.ok) {
        const gone = await readChampionRoleErrorCode(response) === 'CHAMPION_ROLE_NOT_FOUND'
        if (gone) {
          setEndingRoleId(null)
          setNotice(copy.roleGone)
          await onChanged()
          return
        }
        setEndError({ roleId: role.id, message: copy.endRoleFailed })
        return
      }
      setEndingRoleId(null)
      setNotice(copy.roleEnded(title))
      await onChanged()
    } catch {
      setEndError({ roleId: role.id, message: copy.endRoleFailed })
    }
  })

  const addRole = (event: React.FormEvent) => {
    event.preventDefault()
    if (!canSubmit) return
    void runExclusive(async () => {
      setAddError('')
      try {
        const response = await fetch('/api/ui/curricula/champions/register', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            curriculumId,
            topicId: topicId || null,
            ...(learnerSource.kind === 'role'
              ? { learnerFromRoleId: learnerSource.roleId }
              : { skillpilotId: learnerSource.kind === 'device' ? deviceSkillpilotId : otherLearnerId.trim() }),
          }),
        })
        if (response.status === 401) {
          setAddError(copy.sessionExpired)
          await onReloadRoles()
          return
        }
        if (!response.ok) {
          const code = await readChampionRoleErrorCode(response)
          setAddError(code ? copy.errors[code] : copy.addRoleFailed)
          return
        }
        setAdding(false)
        setNotice(copy.roleAdded(newRoleTitle))
        await onChanged()
      } catch {
        setAddError(copy.addRoleFailed)
      }
    })
  }

  return (
    <section
      aria-labelledby="champion-roles-title"
      className="space-y-5 rounded-3xl border border-border-color bg-white/40 p-6 shadow-xl backdrop-blur-md dark:bg-slate-800/40 md:p-8"
    >
      <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between">
        <div>
          <h2 id="champion-roles-title" className="text-2xl font-semibold text-text-primary">{copy.rolesTitle}</h2>
          <p className="mt-2 text-text-secondary">{copy.rolesDescription}</p>
        </div>
        {access === 'ready' && (
          <span className="shrink-0 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-text-secondary dark:bg-slate-800">
            {copy.signedInAs(githubId)}
          </span>
        )}
      </div>

      {access === 'loading' && <p role="status" className="text-text-secondary">{copy.rolesLoading}</p>}
      {access === 'signed_out' && (
        <div className="space-y-4">
          <p className="text-text-secondary">{copy.rolesSignIn}</p>
          <button type="button" onClick={onSignIn} className="inline-flex items-center justify-center rounded-full bg-[#24292F] px-6 py-3 font-medium text-white transition-colors hover:bg-[#24292F]/90">
            {copy.connectWithGithub}
          </button>
          <a href="https://github.com/signup" target="_blank" rel="noopener noreferrer" className="block text-sm text-sky-700 underline underline-offset-4 dark:text-sky-300">
            {copy.createGithub}
          </a>
        </div>
      )}
      {access === 'error' && (
        <div className="space-y-3">
          <p role="alert" className="text-text-secondary">{copy.rolesLoadError}</p>
          <button type="button" onClick={() => void onReloadRoles()} className={buttonClass}>{copy.retry}</button>
        </div>
      )}

      {access === 'ready' && (
        <>
          {notice && (
            <p role="status" data-testid="champion-role-notice" className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-100">
              {notice}
            </p>
          )}
          {roles.length === 0
            ? <p className="text-text-secondary">{copy.noRoles}</p>
            : <p className="text-sm text-text-secondary">{copy.trialHint}</p>}
          <ul className="space-y-3" aria-label={copy.rolesTitle}>
            {roles.map((role) => {
              const outdated = isOutdated(role)
              const title = roleTitle(role)
              const confirming = Boolean(role.id) && endingRoleId === role.id
              const courseProfile = role.topicId || outdated ? null : getCourseQualityProfile(curriculumById.get(role.curriculumId))
              return (
                <li
                  key={role.id ?? `${role.curriculumId}:${role.topicId ?? ''}`}
                  data-testid="champion-role"
                  className={`rounded-2xl border p-4 ${outdated
                    ? 'border-amber-300 bg-amber-50/70 dark:border-amber-700 dark:bg-amber-950/20'
                    : 'border-border-color bg-white/70 dark:bg-slate-900/40'}`}
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <h3 className="flex flex-wrap items-center gap-2 font-semibold text-text-primary">
                        <span className="break-words">{title}</span>
                        {outdated
                          ? (
                            <span className="inline-flex items-center gap-1 rounded-full border border-amber-400 bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-900 dark:border-amber-600 dark:bg-amber-900/40 dark:text-amber-100">
                              <TriangleAlert size={14} aria-hidden="true" />{copy.outdatedBadge}
                            </span>
                          )
                          : <QualityStatusBadge status={roleQualityStatus(role)} language={language} />}
                        {courseProfile && <CourseMaturityBadge profile={courseProfile} language={language} />}
                      </h3>
                      <p className="mt-1 text-sm text-text-secondary">
                        {outdated
                          ? copy.outdatedExplanation
                          : `${copy.progress(role.masteredCount ?? 0, role.totalTopicGoals)} · ${copy.learnerId(role.skillpilotIdMasked)}`}
                      </p>
                    </div>
                    {role.id && !confirming && (
                      <button type="button" disabled={busy} className={`${dangerButtonClass} shrink-0 self-start`} onClick={() => {
                        setEndError(null)
                        setNotice('')
                        setEndingRoleId(role.id ?? null)
                      }}>
                        {copy.endRole}
                      </button>
                    )}
                  </div>
                  {confirming && (
                    <div role="group" aria-label={copy.endRoleConfirmGroup} className="mt-3 rounded-xl border border-red-200 bg-red-50/70 p-3 dark:border-red-900 dark:bg-red-950/30">
                      <p className="text-sm font-medium text-text-primary">{copy.endRoleQuestion(title)}</p>
                      <p className="mt-1 text-sm text-text-secondary">{copy.endRoleConsequence}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        <button type="button" disabled={busy} className="rounded-lg bg-red-700 px-3 py-2 text-sm font-medium text-white transition-colors hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-50" onClick={() => void endRole(role)}>
                          {copy.endRoleConfirm}
                        </button>
                        <button type="button" disabled={busy} className={buttonClass} onClick={() => { setEndingRoleId(null); setEndError(null) }}>
                          {copy.cancel}
                        </button>
                      </div>
                    </div>
                  )}
                  {endError && endError.roleId === role.id && (
                    <p role="alert" className="mt-3 text-sm text-red-700 dark:text-red-300">{endError.message}</p>
                  )}
                  {!outdated && role.id && role.trial && (
                    <div className="mt-3 border-t border-border-color pt-3">
                      <CurriculumChampionTrialControls
                        embedded
                        championId={role.id}
                        trial={role.trial}
                        language={language}
                        onAuthenticationRequired={onReloadRoles}
                        onChanged={onChanged}
                      />
                    </div>
                  )}
                </li>
              )
            })}
          </ul>

          {!adding && (
            <button type="button" onClick={openAddRole} className={`${primaryButtonClass} inline-flex items-center gap-2`}>
              <Plus size={16} aria-hidden="true" />{copy.addRole}
            </button>
          )}

          {adding && (
            <form onSubmit={addRole} aria-labelledby="champion-add-role-title" className="space-y-5 rounded-2xl border border-sky-200 bg-sky-50/60 p-4 dark:border-sky-900 dark:bg-sky-950/20 md:p-5">
              <h3 id="champion-add-role-title" className="text-lg font-semibold text-text-primary">{copy.addRoleTitle}</h3>

              <fieldset className="space-y-3">
                <legend className="text-sm font-semibold text-text-primary">{copy.curriculumStep}</legend>
                <div>
                  <div className="mb-1 text-[11px] uppercase tracking-wider text-text-secondary">{qualityCopy.filterLabel}</div>
                  <QualityFilterControls value={effectiveQualityFilter} onChange={setQualityFilter} language={language} disabled={busy} statusAvailable={qualityStatusAvailable} />
                </div>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  aria-label={copy.curriculumSearch}
                  placeholder={copy.curriculumSearchPlaceholder}
                  className={inputClass}
                />
                {curriculumChoices.length === 0
                  ? <p role="status" className="text-sm text-text-secondary">{copy.noCurriculumMatches}</p>
                  : (
                    <div role="radiogroup" aria-label={copy.curriculumListLabel} className="max-h-64 space-y-1 overflow-y-auto rounded-xl border border-border-color bg-white/80 p-1 dark:bg-slate-900/50">
                      {curriculumChoices.map((curriculum) => {
                        const held = roles.filter((role) => role.curriculumId === curriculum.curriculumId).length
                        const selected = curriculum.curriculumId === curriculumId
                        return (
                          <label key={curriculum.curriculumId} className={`flex cursor-pointer items-center gap-3 rounded-lg px-3 py-2 text-sm ${selected ? 'bg-sky-100 dark:bg-sky-900/40' : 'hover:bg-black/5 dark:hover:bg-white/5'}`}>
                            <input
                              type="radio"
                              name="champion-role-curriculum"
                              checked={selected}
                              disabled={busy}
                              onChange={() => { setCurriculumId(curriculum.curriculumId); setTopicId(''); setAddError('') }}
                              className="shrink-0 text-sky-600 focus:ring-sky-500"
                            />
                            <span className="min-w-0 flex-1">
                              <span className="block break-words font-medium text-text-primary">{curriculumTitle(curriculum)}</span>
                              {held > 0 && <span className="block text-xs text-text-secondary">{copy.rolesHeldHere(held)}</span>}
                            </span>
                            {curriculum.subjectQuality?.length
                              ? null
                              : <QualityStatusBadge status={getCurriculumQualityStatus(curriculum)} language={language} />}
                          </label>
                        )
                      })}
                    </div>
                  )}
              </fieldset>

              {selectedCurriculum && (
                <div className="space-y-2">
                  <label htmlFor="champion-role-scope" className="block text-sm font-semibold text-text-primary">{copy.scopeStep}</label>
                  <select
                    id="champion-role-scope"
                    value={topicId}
                    disabled={busy}
                    onChange={(event) => { setTopicId(event.target.value); setAddError('') }}
                    className={inputClass}
                  >
                    <option value="" disabled={heldScopes.has('')}>
                      {copy.entireCurriculum}{heldScopes.has('') ? ` (${copy.scopeHeld})` : ''}
                    </option>
                    {topics.map((topic) => (
                      <option key={topic.id} value={topic.id} disabled={heldScopes.has(topic.id)}>
                        {topicTitle(topic)}{heldScopes.has(topic.id) ? ` (${copy.scopeHeld})` : ''}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {selectedCurriculum && (
                <fieldset className="space-y-2">
                  <legend className="text-sm font-semibold text-text-primary">{copy.learnerStep}</legend>
                  <p className="text-sm text-text-secondary">{copy.learnerExplanation}</p>
                  {deviceSkillpilotId && (
                    <label className="flex cursor-pointer items-center gap-3 text-sm text-text-primary">
                      <input type="radio" name="champion-role-learner" disabled={busy} checked={learnerSource.kind === 'device'} onChange={() => setLearnerSource({ kind: 'device' })} />
                      {copy.learnerOfDevice(deviceMask)}
                    </label>
                  )}
                  {roleLearners.map(({ mask, role, more }) => (
                    <label key={mask} className="flex cursor-pointer items-center gap-3 text-sm text-text-primary">
                      <input
                        type="radio"
                        name="champion-role-learner"
                        disabled={busy}
                        checked={learnerSource.kind === 'role' && learnerSource.roleId === role.id}
                        onChange={() => role.id && setLearnerSource({ kind: 'role', roleId: role.id })}
                      />
                      {copy.learnerOfRole(roleTitle(role), more, mask)}
                    </label>
                  ))}
                  <label className="flex cursor-pointer items-center gap-3 text-sm text-text-primary">
                    <input type="radio" name="champion-role-learner" disabled={busy} checked={learnerSource.kind === 'other'} onChange={() => setLearnerSource({ kind: 'other' })} />
                    {copy.learnerOther}
                  </label>
                  {learnerSource.kind === 'other' && (
                    <div className="space-y-1 pl-7">
                      <input
                        value={otherLearnerId}
                        onChange={(event) => { setOtherLearnerId(event.target.value); setAddError('') }}
                        aria-label={copy.learnerOtherLabel}
                        placeholder={copy.learnerOtherPlaceholder}
                        autoComplete="off"
                        spellCheck={false}
                        className={inputClass}
                      />
                      <p className="text-xs text-text-secondary">{copy.learnerMissingHint}</p>
                    </div>
                  )}
                </fieldset>
              )}

              <p data-testid="champion-role-summary" className="text-sm font-medium text-text-primary">
                {selectedCurriculum ? copy.summary(newRoleTitle) : copy.summaryIncomplete}
              </p>
              {addError && <p role="alert" className="text-sm text-red-700 dark:text-red-300">{addError}</p>}
              <div className="flex flex-wrap gap-2">
                <button type="submit" disabled={!canSubmit} className={primaryButtonClass}>
                  {busy ? copy.submitting : copy.submit}
                </button>
                <button type="button" disabled={busy} className={buttonClass} onClick={() => { setAdding(false); setAddError('') }}>
                  {copy.cancel}
                </button>
              </div>
            </form>
          )}
        </>
      )}
    </section>
  )
}
