import { useCallback, useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { loadActiveCourseId, loadCourseOfStep, storeActiveCourseId, storeCourseOfStep } from '../../utils/trainerStorage'

/**
 * The course that is open. Every step in the history of this tab keeps its own one, so the back button leads to the course that stood there,
 * and a reload keeps it although another tab has opened a different course. The address does not name the course: a reload would
 * send it to the server. `showsCourse` is false for a page that belongs to no course. `first` chooses for an address that
 * this tab has not shown yet.
 */
export function useOpenCourse(showsCourse: boolean, first: (active: string | null) => string | null): [string | null, (id: string | null) => void] {
  const { key, pathname, search } = useLocation(), step = key === 'default' ? `${pathname}${search}` : key
  const [open, setOpen] = useState<{ id: string | null; step?: string }>(() => ({ id: first(loadActiveCourseId()) }))
  if (open.step !== step) setOpen({ id: (showsCourse && loadCourseOfStep(step)) || open.id, step })
  const { id } = open
  useEffect(() => {
    storeActiveCourseId(id)
    if (id && showsCourse) storeCourseOfStep(step, id)
  }, [id, showsCourse, step])
  return [id, useCallback((next: string | null) => setOpen(now => ({ ...now, id: next })), [])]
}
