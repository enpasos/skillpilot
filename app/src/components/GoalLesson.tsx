import { useEffect, useState } from 'react'
import { MathText } from './MathText'

/** The lesson of the opened goal: what the coach teaches from, with the worked example. */
export const GoalLesson = (props: { goalId: string; language: 'de' | 'en' }) => <ScopedGoalLesson key={props.goalId} {...props} />

const ScopedGoalLesson = ({ goalId, language }: { goalId: string; language: 'de' | 'en' }) => {
  const [lesson, setLesson] = useState<Record<'de' | 'en', string> | null>(null)
  useEffect(() => {
    const controller = new AbortController()
    const apiBase = (import.meta.env.VITE_API_BASE ?? '').replace(/\/+$/, '')
    void fetch(`${apiBase}/api/ui/goal-lessons/${encodeURIComponent(goalId)}`, { signal: controller.signal })
      .then(response => response.status === 200 ? response.json() : null)
      .then(value => { if (!controller.signal.aborted) setLesson(value) })
      .catch(() => { /* The goal, its coach and its assessment work without the lesson. */ })
    return () => controller.abort()
  }, [goalId])
  if (!lesson) return null
  return <details className="mt-3 text-sm text-text-primary" data-testid="goal-lesson">
    <summary className="cursor-pointer font-semibold">{language === 'en' ? 'Explanation with an example' : 'Erklärung mit Beispiel'}</summary>
    <div className="mt-2 whitespace-pre-line leading-relaxed"><MathText text={lesson[language]} /></div>
  </details>
}
