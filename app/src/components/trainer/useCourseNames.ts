import { useCallback, useEffect, useMemo, useState } from 'react'
import type { LandscapeEntry } from '../../hooks/useLandscapes'
import type { ClassSession } from '../../trainerTypes'
import { CANONICAL_GYMNASIUM_ROOT_ID, getCurriculumDisplayTitle } from '../../utils/curriculumDisplay'
import type { LabelLanguage } from '../../utils/filterLabels'
import { fetchLandscapeClosureEntries } from '../../utils/landscapeClosure'
import { schoolSubjectTitle } from '../../utils/publicLearningMap'
import { knownSubjectName, subjectName } from '../../utils/subjectName'

type Names = Readonly<Record<string, string>>

/** The names that a list of curricula or a loaded curriculum brings along. A curriculum has its full title, a part of it the short one. */
function namesIn(entries: readonly LandscapeEntry[], isCurriculum: (landscapeId: string) => boolean, language: LabelLanguage): Names {
  return Object.fromEntries(entries.flatMap(({ meta }) => {
    const { curriculumId, subjectQuality } = meta as typeof meta & { curriculumId?: string; subjectQuality?: readonly { landscapeId?: string; subject?: string }[] }
    const id = meta.landscapeId || curriculumId || ''
    const name = isCurriculum(id) ? getCurriculumDisplayTitle({ curriculumId: id, title: meta.title, description: meta.description, subject: meta.subject, language }) : subjectName(meta, language)
    return [...(subjectQuality ?? []).map(part => [part.landscapeId, part.subject]), [id, name]].filter(([key, value]) => key && value)
  }))
}

/**
 * The names of the subjects and curricula in the courses. Almost all stand in the list of curricula, which is small. Only a course in
 * a part of another curriculum needs that curriculum, and the whole Gymnasium with its many megabytes is not loaded for a name.
 */
export function useCourseNames(courses: readonly ClassSession[], entries: readonly LandscapeEntry[], listsCurricula: boolean, language: LabelLanguage) {
  const [known, setKnown] = useState<Readonly<Record<string, Names>>>({}), [read, setRead] = useState<readonly LandscapeEntry[]>()
  // A name stays known when the page goes on to a course and the list makes room for its curriculum.
  if (read !== entries) {
    setRead(entries)
    setKnown({ ...known, [language]: { ...known[language], ...namesIn(entries, id => listsCurricula || courses.some(course => (course.rootLandscapeId ?? course.landscapeId) === id), language) } })
  }
  const names = useMemo(() => known[language] ?? {}, [known, language])

  const missing = !listsCurricula || !entries.length ? '' : [...new Set(courses.filter(({ landscapeId, rootLandscapeId }) => rootLandscapeId && !knownSubjectName(landscapeId, language) && !names[landscapeId]
    && (rootLandscapeId !== CANONICAL_GYMNASIUM_ROOT_ID || !schoolSubjectTitle('68a8ac50-f5f5-4e24-8aa9-5e408ca01ced', language))).map(({ rootLandscapeId }) => rootLandscapeId))].sort().join(' ')
  useEffect(() => {
    if (!missing) return
    const controller = new AbortController()
    for (const rootId of missing.split(' ')) {
      fetchLandscapeClosureEntries(rootId, language, controller.signal)
        .then(closure => setKnown(before => ({ ...before, [language]: { ...before[language], ...namesIn(closure, id => id === rootId, language) } })))
        .catch(error => { if (!controller.signal.aborted) console.warn('Could not load the names of a curriculum', error) })
    }
    return () => controller.abort()
  }, [language, missing])

  return useCallback((landscapeId: string) => knownSubjectName(landscapeId, language) ?? names[landscapeId] ?? '', [language, names])
}
