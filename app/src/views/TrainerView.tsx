import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'
import { ArrowLeft } from 'lucide-react'
import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { BackLink } from '../components/BackLink'
import { ConfirmModal } from '../components/ConfirmModal'
import { TrainerClassFilePasswordDialog } from '../components/TrainerClassFilePasswordDialog'
import { CourseHead } from '../components/trainer/CourseHead'
import { CourseLearners } from '../components/trainer/CourseLearners'
import { CourseOverview } from '../components/trainer/CourseOverview'
import { CourseSetup } from '../components/trainer/CourseSetup'
import { LearnerKeys } from '../components/trainer/LearnerKeys'
import { TrainerFrame } from '../components/trainer/TrainerFrame'
import { courseCard, subjectCard, type CourseNames } from '../components/trainer/courseCard'
import { EVERYONE } from '../components/trainer/everyone'
import { readSetupEntry, setupState } from '../components/trainer/setupEntry'
import type { TrainerQuestion } from '../components/trainer/trainerQuestion'
import { useCourseNames } from '../components/trainer/useCourseNames'
import { useLearnerSetups } from '../components/trainer/useLearnerSetups'
import { useNewLearners, type PeopleChange } from '../components/trainer/useNewLearners'
import { useOpenCourse } from '../components/trainer/useOpenCourse'
import { useLanguage } from '../contexts/LanguageContext'
import { COURSE_PLAN_FILE_KIND } from '../coursePlanTypes'
import type { LandscapeEntry } from '../hooks/useLandscapes'
import { useLeaveWarning } from '../hooks/useLeaveWarning'
import type { ToastKind } from '../hooks/useToast'
import type { ClassSession, StudentMapping } from '../trainerTypes'
import type { CourseWish } from '../utils/courseWish'
import { resolveCurriculumOfferingSource } from '../utils/durationModel'
import { EXISTING_LEARNER_LINKING_ENABLED, isExistingLearnerClassSession, isExistingLearnerSessionDisabled, isLegacyLinkedSupervisionSession,
  selectExistingLearnerSubject } from '../utils/existingLearnerClass'
import { isWildcardFilter } from '../utils/goalFilters'
import { linkedCourse, readLinkedLearner } from '../utils/linkedLearner'
import type { RuntimeCurriculumCatalogState } from '../utils/runtimeCurriculumCatalog'
import { getLegacyTeacherCoursePlanStorageIds, getTeacherCoursePlanStorageId, teacherCoursePlanStoragePrefixForClass } from '../utils/teacherCoursePlanContext'
import { deleteTeacherCoursePlans, moveTeacherCoursePlan } from '../utils/localTeacherCoursePlan'
import { courseAddress, isLatestAddress, latestPage, trainerPage, type CourseView } from '../utils/trainerAddress'
import { classifyTrainerClassFileContent, decryptTrainerClassFileContent, downloadTrainerClassFile, encryptTrainerClassFileContent, MAX_TRAINER_CLASS_FILE_SIZE } from '../utils/trainerClassFile'
import { getTrainerClassFileCopy } from '../utils/trainerClassFileCopy'
import { getTrainerCopy } from '../utils/trainerCopy'
import { wishOfCourse } from '../utils/trainerCourse'
import { migrateTrainerClassSession } from '../utils/trainerLandscapeContext'
import { loadStoredCourses, onCoursesChangedElsewhere, storeCourses } from '../utils/trainerStorage'

// The plan and the learning goals bring a lot of code and the whole curriculum. The other pages are there without them.
const CourseWorkspace = lazy(() => import('../components/trainer/CourseWorkspace').then(module => ({ default: module.CourseWorkspace })))

interface TrainerViewProps {
  landscapeEntries: LandscapeEntry[]
  loadingLandscapes?: boolean
  landscapeError?: Error | null
  runtimeCatalogState: RuntimeCurriculumCatalogState
  onContextChange: (landscapeId: string, filter: string, goalId: string | null | undefined, options?: { replace?: boolean; view?: string | null }) => void
  routeGoalId: string
  currentLearnerId: string
  onSelectLearner: (id: string) => void
  goalShortKeyMap: Map<string, string>
  onNotify?: (kind: ToastKind, message: string) => void
}

type FileDialog = { mode: 'export'; course: ClassSession } | { mode: 'import'; content: string; fileName: string }

/** The filter that the address of a course names. */
function courseFilter({ landscapeId, rootLandscapeId, personalConfig, activeFilter }: ClassSession): string {
  const filters = [rootLandscapeId && personalConfig?.[rootLandscapeId]?.filterId, personalConfig?.[landscapeId]?.filterId, activeFilter]
  return filters.map(filter => filter?.trim()).find(filter => filter && !isWildcardFilter(filter)) ?? 'all'
}

/** The course of somebody with an own ID in one of the subjects that this ID has. Every other course has one subject and stays as it is. */
const inSubject = (course: ClassSession, subjectId: string | null) => subjectId ? selectExistingLearnerSubject(course, subjectId, []) : course

/** A plan lies under the answers of its course. When they change, it goes along, and only another subject has a plan of its own. */
const takePlansAlong = (before: ClassSession, next: ClassSession): boolean => {
  if (JSON.stringify(before.personalConfig) === JSON.stringify(next.personalConfig)) return true
  const subjects = isExistingLearnerClassSession(before) ? wishOfCourse(before).subjects ?? [] : [{ id: before.landscapeId }]
  return subjects.every(({ id }) => {
    const from = inSubject(before, id), to = inSubject(next, id)
    return from.landscapeId !== to.landscapeId || moveTeacherCoursePlan(getTeacherCoursePlanStorageId(from), getTeacherCoursePlanStorageId(to))
  })
}

/** The teacher's courses. They live in this browser; the server knows only the SkillPilot IDs of the learners. */
export function TrainerView({ landscapeEntries, loadingLandscapes = false, landscapeError = null, runtimeCatalogState, onContextChange, routeGoalId, currentLearnerId, onSelectLearner, goalShortKeyMap, onNotify }: TrainerViewProps) {
  const language = useLanguage().language === 'en' ? 'en' : 'de', copy = getTrainerCopy(language), fileCopy = useMemo(() => getTrainerClassFileCopy(language), [language])
  const location = useLocation(), navigate = useNavigate(), [search] = useSearchParams(), address = `${location.pathname}${location.search}`
  const [courses, setCourses] = useState(loadStoredCourses), coursesNow = useRef(courses)
  const [question, ask] = useState<TrainerQuestion>()
  const [fileDialog, setFileDialog] = useState<FileDialog>(), [isFileBusy, setFileBusy] = useState(false), [fileError, setFileError] = useState('')
  const [hasDraft, setHasDraft] = useState(false)
  const { setups, setUp } = useLearnerSetups(courses)
  const nameOf = useCourseNames(courses, landscapeEntries, !search.get('l'), language), names = useMemo(() => ({ language, nameOf } as const), [language, nameOf])
  const source = useMemo(() => resolveCurriculumOfferingSource(runtimeCatalogState), [runtimeCatalogState])

  /** A finished setup steps back to its first page and puts the course in its place. Meanwhile the course is shown already. */
  const [arrival, setArrival] = useState<{ view: 'learners' | 'keys'; address: string; state?: unknown }>()
  const page = arrival?.view ?? trainerPage(search, routeGoalId)
  const showsCourse = page !== 'courses' && page !== 'new', needsCurriculum = page === 'plan' || page === 'goals', subjectId = needsCurriculum ? search.get('l') : null
  const [activeId, setActiveId] = useOpenCourse(showsCourse, active => {
    const fitting = subjectId ? courses.filter(known => inSubject(known, subjectId).landscapeId === subjectId) : []
    return (fitting.find(({ id }) => id === active) ?? fitting[0])?.id ?? active
  })
  const stored = showsCourse ? courses.find(({ id }) => id === activeId) : undefined, isMissing = showsCourse && !stored
  const course = useMemo(() => stored && inSubject(stored, subjectId), [stored, subjectId])
  const learnerId = course?.students.length === 1 ? course.students[0].id : course?.students.some(({ id }) => id === currentLearnerId) ? currentLearnerId : EVERYONE

  /**
   * The courses as they are stored now. Every change starts from them, because they hold the SkillPilot IDs and another tab can have
   * changed them. A course without a change stays the same object, so nothing about it is read again.
   */
  const readCourses = useCallback(() => {
    const before = coursesNow.current
    return coursesNow.current = loadStoredCourses().map(course => before.find(other => JSON.stringify(other) === JSON.stringify(course)) ?? course)
  }, [])
  useEffect(() => onCoursesChangedElsewhere(() => setCourses(readCourses())), [readCourses])
  const save = useCallback((next: ClassSession[]) => {
    if (!storeCourses(next)) {
      onNotify?.('error', copy.saveFailed)
      return false
    }
    coursesNow.current = next
    setCourses(next)
    return true
  }, [copy.saveFailed, onNotify])
  const saveCourse = useCallback((changed: ClassSession) => {
    const all = readCourses(), before = all.find(({ id }) => id === changed.id)
    if (!save(all.map(other => other === before ? changed : other))) return false
    if (before && !takePlansAlong(before, changed)) onNotify?.('error', copy.planStays)
    return true
  }, [copy.planStays, onNotify, readCourses, save])
  useEffect(() => { if (isMissing && isLatestAddress(address)) navigate('/trainer', { replace: true }) }, [address, isMissing, navigate])
  // The subject that somebody with an own ID has looked at last is the one that the next visit shows.
  useEffect(() => { if (course && course !== stored) saveCourse(course) }, [course, saveCourse, stored])
  // A course can get another subject, and an old address can name one that no course has. Then the address follows the course.
  const isAstray = !!course && needsCurriculum && subjectId !== course.landscapeId
  useEffect(() => {
    if (!isAstray || !course || !isLatestAddress(address)) return
    const goalId = (page === 'goals' && routeGoalId) || null
    onContextChange(course.landscapeId, courseFilter(course), goalId, { view: goalId ? null : page, replace: true })
  }, [address, course, isAstray, onContextChange, page, routeGoalId])
  useEffect(() => {
    if (!arrival) return
    if (address === arrival.address) setArrival(undefined)
    else navigate(arrival.address, { replace: true, state: arrival.state })
  // The step back is done as soon as the history names another entry.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.key])

  // The tab of the browser and the list behind its back button. The name of a course stays out of them: it can name a person.
  const pageTitle = page === 'courses' ? copy.courses.title : page === 'new' ? copy.courses.start : page === 'edit' ? copy.setup.edit : page === 'keys' ? copy.keys.title : copy.course[page]
  useEffect(() => { document.title = `${pageTitle} | SkillPilot` }, [pageTitle])

  const guardLeave = (action: () => void) => hasDraft ? ask({ ...copy.unsaved, onConfirm: () => { setHasDraft(false); action() } }) : action()

  const show = (view: CourseView, of = course) => {
    if (!of || view === (arrival?.view ?? latestPage())) return
    guardLeave(() => {
      if (view === 'plan' || view === 'goals') onContextChange(of.landscapeId, courseFilter(of), null, { view })
      else navigate(courseAddress(view, search, of.landscapeId), view === 'edit' ? { state: setupState({ step: isExistingLearnerClassSession(of) ? 'linked' : 'who', depth: 0, returns: true }) }
        : view === 'keys' ? { state: { fromCourse: true } } : undefined)
    })
  }
  const open = (next: ClassSession) => {
    setActiveId(next.id)
    onSelectLearner(EVERYONE)
    navigate(courseAddress('learners', new URLSearchParams(), next.landscapeId))
    if (isExistingLearnerClassSession(next)) void readAgain(next)
  }
  /** The subjects of an own ID belong to the learner, so every visit reads them again. */
  const readAgain = async (linked: ClassSession) => {
    try {
      const profile = await readLinkedLearner(linked.students[0].id, language, linked), now = readCourses().find(({ id }) => id === linked.id)
      if (!isExistingLearnerClassSession(now) || now.students[0].id !== linked.students[0].id) return
      const fresh = linkedCourse(profile, { alias: now.students[0].name, title: now.name, known: now })
      if (JSON.stringify(fresh) !== JSON.stringify(now)) saveCourse(fresh)
    } catch (error) {
      console.warn('Could not refresh existing learner personalization', error)
      onNotify?.('error', error instanceof Error && error.message === 'learner-not-found' ? copy.linked.notFound : copy.linked.unreachable)
    }
  }

  const arrive = (view: 'learners' | 'keys', of: ClassSession, depth: number, state?: unknown) => {
    const next = courseAddress(view, new URLSearchParams(), of.landscapeId)
    if (!depth) return navigate(next, { replace: true, state })
    setArrival({ view, address: next, state })
    navigate(-depth)
  }
  const finishSetup = (changed: ClassSession, wish: CourseWish, depth: number) => {
    const before = readCourses().find(({ id }) => id === changed.id), isLinked = isExistingLearnerClassSession(changed)
    // One SkillPilot ID is one course, also when the teacher enters it a second time.
    const known = before || !isLinked ? undefined : coursesNow.current.find(other => isExistingLearnerClassSession(other) && other.students[0].id === changed.students[0].id)
    // Learners can have come into the course while the teacher was changing it.
    const next = known ? { ...changed, id: known.id } : before && !isLinked ? { ...changed, students: before.students } : changed
    if (!(before || known ? saveCourse(next) : save([...coursesNow.current, next]))) return false
    const ids = next.students.map(({ id }) => id), wishBefore = before && wishOfCourse(before)
    if (!isLinked && ids.length && JSON.stringify(wishBefore) !== JSON.stringify(wish)) setUp(ids, wish, wishBefore)
    setActiveId(next.id)
    if (before && readSetupEntry(location.state)?.returns) navigate(-depth - 1)
    else arrive(!before && !isLinked && ids.length ? 'keys' : 'learners', next, depth, before ? undefined : { isNew: true })
    return true
  }

  const remove = (gone: ClassSession) => ask({ title: copy.remove.title(gone.name), text: copy.remove.text, confirm: copy.remove.confirm, isRemoval: true, onConfirm: () => {
    const before = readCourses()
    if (!save(before.filter(({ id }) => id !== gone.id))) return
    if (!deleteTeacherCoursePlans({ exactPlanIds: getLegacyTeacherCoursePlanStorageIds(gone), planIdPrefixes: [teacherCoursePlanStoragePrefixForClass(gone.id)] }).ok) {
      save(before)
      onNotify?.('error', copy.remove.failed)
      return
    }
    setHasDraft(false)
    setActiveId(null)
    onSelectLearner(EVERYONE)
    navigate('/trainer', { replace: true })
  } })
  const changePeople = (change: PeopleChange, courseId = activeId) => {
    const now = readCourses().find(({ id }) => id === courseId)
    return !!now && saveCourse({ ...now, students: change(now.students) })
  }
  const newLearners = useNewLearners((courseId, change, id) => {
    if (!changePeople(change, courseId)) return false
    setUp([id], wishOfCourse(coursesNow.current.find(other => other.id === courseId)!))
    return true
  })
  // Closing the browser would lose what has been typed, or hand out an ID without a course.
  useLeaveWarning(hasDraft || newLearners.hasNames || Object.values(setups).includes('running'))
  const take = ({ id, name }: StudentMapping) => ask({ title: copy.people.takeTitle(name), text: copy.people.takeText, confirm: copy.people.takeConfirm, isRemoval: true, onConfirm: () => {
    changePeople(people => people.filter(other => other.id !== id))
  } })
  const setUpIds = (ids: readonly string[]) => { if (course) setUp(ids, wishOfCourse(course)) }

  const takeFile = (read: ClassSession, isOldFile: boolean) => {
    const refused = isLegacyLinkedSupervisionSession(read) ? copy.linked.oldCard : isExistingLearnerSessionDisabled(read, EXISTING_LEARNER_LINKING_ENABLED) ? copy.linked.notHere : undefined
    if (refused) return onNotify?.('error', refused)
    const next = migrateTrainerClassSession(read), knownCourse = () => readCourses().find(({ id }) => id === next.id)
    const put = () => {
      const known = knownCourse(), isLinked = [known, next].some(other => isExistingLearnerClassSession(other))
      // This browser can hold the only copy of an ID that came into the course after its file.
      const others = isLinked ? [] : known?.students.filter(({ id }) => !next.students.some(other => other.id === id)) ?? []
      if (known ? saveCourse({ ...next, students: [...next.students, ...others] }) : save([...coursesNow.current, next])) onNotify?.(isOldFile ? 'info' : 'success', isOldFile ? fileCopy.importedLegacy : fileCopy.imported)
    }
    if (knownCourse()) ask({ title: copy.replace.title(next.name), text: copy.replace.text, confirm: copy.replace.confirm, onConfirm: put })
    else put()
  }
  const readFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    try {
      if (file.size > MAX_TRAINER_CLASS_FILE_SIZE) throw new Error('trainer-class-file-too-large')
      const content = await file.text()
      if (content.includes(COURSE_PLAN_FILE_KIND)) return onNotify?.('error', fileCopy.importPlan)
      const read = classifyTrainerClassFileContent(content)
      if (read.kind !== 'encrypted') return takeFile(read.session, true)
      setFileError('')
      setFileDialog({ mode: 'import', content, fileName: file.name })
    } catch (error) {
      onNotify?.('error', (error as Error).message === 'linked-trainer-class-file-not-supported' ? copy.linked.oldCard : fileCopy.importInvalid)
    }
  }
  const finishFile = async (password: string) => {
    if (!fileDialog || isFileBusy) return
    setFileBusy(true)
    setFileError('')
    try {
      if (fileDialog.mode === 'export') {
        downloadTrainerClassFile(await encryptTrainerClassFileContent(fileDialog.course, password))
        onNotify?.('success', fileCopy.exported)
      } else takeFile(await decryptTrainerClassFileContent(fileDialog.content, password), false)
      setFileDialog(undefined)
    } catch (error) {
      setFileError((error as Error).message === 'browser-encryption-unavailable' ? fileCopy.dialog.encryptionUnavailable : fileDialog.mode === 'export' ? fileCopy.dialog.exportFailed : fileCopy.dialog.decryptFailed)
    }
    setFileBusy(false)
  }

  const back = (text: string, onClick: () => void) => <button type="button" className="ls-back" onClick={onClick}><ArrowLeft size={17} aria-hidden="true" />{text}</button>
  const toCourses = <BackLink destination="allClasses" className="ls-back" onClick={() => guardLeave(() => navigate('/trainer'))} />
  const entry = readSetupEntry(location.state)
  const content = () => {
    if (page === 'new' || (page === 'edit' && course)) {
      const wish = entry?.wish ?? (course && wishOfCourse(course)), part = entry?.part
      const allNames: CourseNames = part ? { language, nameOf: (id: string) => nameOf(id) || (id === wish?.subjects?.[0]?.id ? part : '') } : names
      const card = wish && (wish.subjects?.length || course || entry?.step === 'who') ? subjectCard(wish, allNames) : undefined
      return <TrainerFrame view="setup" look={card && (card.look ?? 'neutral')} top={entry?.depth ? back(copy.back.question, () => navigate(-1)) : course ? back(copy.back.course, () => entry?.returns ? navigate(-1) : arrive('learners', course, 0)) : toCourses}>
        <CourseSetup key={course?.id ?? 'new'} {...{ course, courses, copy, source }} names={allNames} entries={landscapeEntries} linkingEnabled={EXISTING_LEARNER_LINKING_ENABLED} onDone={finishSetup} />
      </TrainerFrame>
    }
    if (!course) return <TrainerFrame view="courses" top={<BackLink className="ls-back" />}>
      <CourseOverview {...{ courses, names, copy }} onOpen={open} onNew={() => navigate('/trainer?new=1', { state: setupState({ step: 'course', depth: 0 }) })} onFile={event => void readFile(event)} />
    </TrainerFrame>
    const look = courseCard(course, names).look ?? 'neutral', state = location.state as { isNew?: boolean; fromCourse?: boolean } | null
    if (page === 'keys') return <TrainerFrame view="keys" look={look} top={toCourses}>
      <LearnerKeys {...{ course, names, copy, setups }} isNew={!!(arrival?.state as typeof state ?? state)?.isNew} onSetUp={setUpIds} onCourse={() => state?.fromCourse ? navigate(-1) : arrive('learners', course, 0)} />
    </TrainerFrame>
    const subjects = isExistingLearnerClassSession(course) ? (wishOfCourse(course).subjects ?? []).map(({ id }) => ({ id, name: nameOf(id) })) : []
    const chooseSubject = (landscapeId: string, view: 'plan' | 'goals', choose = EVERYONE) => guardLeave(() => {
      onSelectLearner(choose)
      onContextChange(landscapeId, courseFilter(inSubject(course, landscapeId)), null, { view, replace: page === view })
    })
    return <TrainerFrame view={page} look={look} top={toCourses} onLeave={hasDraft ? guardLeave : undefined}>
      <CourseHead {...{ course, names, copy }} view={page as CourseView} onView={show} onEdit={() => show('edit')} onSave={() => { setFileError(''); setFileDialog({ mode: 'export', course }) }} onRemove={() => remove(course)} />
      {page === 'learners' ? <CourseLearners key={course.id} {...{ course, names, copy, setups }} form={newLearners.forms[course.id]} onForm={form => newLearners.setForm(course.id, form)} onAdd={() => void newLearners.add(course.id)} onSetUp={setUpIds} onKeys={() => show('keys')} onPeople={changePeople} onTake={take} onGoals={(id, landscapeId) => chooseSubject(landscapeId, 'goals', id)} />
        : <Suspense fallback={<p className="ls-opening" role="status">{copy.course.loading}</p>}>
          <CourseWorkspace key={course.id} {...{ course, copy, language, landscapeEntries, loadingLandscapes, landscapeError, runtimeCatalogState, routeGoalId, subjects, goalShortKeyMap, onSelectLearner, onNotify }}
            view={page as 'plan' | 'goals'} currentLearnerId={learnerId} onAsk={ask} onDraftStateChange={setHasDraft} onShowPlan={() => show('plan')} onSubject={id => chooseSubject(id, page as 'plan' | 'goals')}
            onShowGoal={(goalId, replace) => { if (!replace || isLatestAddress(address)) onContextChange(course.landscapeId, courseFilter(course), goalId, { replace, view: null }) }}
            onRememberGoal={goalId => { const now = readCourses().find(({ id }) => id === course.id); if (now && now.currentGoalId !== goalId) saveCourse({ ...now, currentGoalId: goalId }) }} />
        </Suspense>}
    </TrainerFrame>
  }

  return <>
    {content()}
    <ConfirmModal isOpen={!!question} title={question?.title ?? ''} confirmText={question?.confirm} isRemoval={question?.isRemoval} onClose={() => ask(undefined)} onConfirm={() => { ask(undefined); question?.onConfirm() }}>{question?.text}</ConfirmModal>
    {fileDialog && <TrainerClassFilePasswordDialog mode={fileDialog.mode} fileName={fileDialog.mode === 'import' ? fileDialog.fileName : undefined} busy={isFileBusy} error={fileError} copy={fileCopy.dialog}
      onClose={() => { if (!isFileBusy) setFileDialog(undefined) }} onClearError={() => setFileError('')} onSubmit={password => void finishFile(password)} />}
  </>
}
