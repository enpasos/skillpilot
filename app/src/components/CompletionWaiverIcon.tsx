import React from 'react'
import { completionLabel, type CompletionTreeWaiver } from '../utils/levelCompletionApi'
import type { ResolvedMark } from './goalKindMarks'
import { GoalMark } from './GoalMark'
import { InlineMathText } from './InlineMathText'
import { TreeStatusTooltip } from './TreeStatusTooltip'

/** An assessment credit explains its mark (the open ring with the check) without changing individual mastery. */
export function CompletionWaiverIcon({ waiver, language, surface = 'tree', mark, size = 16, description }: {
  waiver: CompletionTreeWaiver
  language: 'de' | 'en'
  surface?: 'tree' | 'goal-card'
  /** The goal's mark; its name ("Prüfung, fachlich angerechnet") is the trigger's accessible name. */
  mark: ResolvedMark
  size?: number
  /** The trigger's accessible description: the learning focus region of the row. */
  description?: string
}): React.ReactElement | null {
  if (waiver.reason !== 'assessment') return null
  const en = language === 'en'
  const label = en ? 'Credited through assessment' : 'Fachlich angerechnet'
  return <TreeStatusTooltip
    label={mark.label}
    description={description}
    testId={`completion-${surface}-waiver`}
    triggerClassName="relative flex shrink-0 items-center justify-center rounded-sm before:absolute before:-inset-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500 focus-visible:ring-offset-2"
    content={<>
        <p className="font-semibold">{label}</p>
        <p className="mt-2">{language === 'en' ? 'Section: ' : 'Lernabschnitt: '}
          <InlineMathText text={completionLabel(waiver.sectionTitle, language)} />
        </p>
        {waiver.assessments.length > 0 && <p className="mt-2">
          {language === 'en' ? 'Passed assessments: ' : 'Bestandene Prüfungen: '}
          <InlineMathText text={waiver.assessments.map(a => completionLabel(a.title, language)).join('; ')} />
          {(waiver.assessmentCount ?? 0) > waiver.assessments.length
            ? (language === 'en'
              ? ` (+${waiver.assessmentCount! - waiver.assessments.length} more)`
              : ` (+${waiver.assessmentCount! - waiver.assessments.length} weitere)`)
            : null}
        </p>}
        <p className="mt-2">{en
          ? 'Passed assessments provide evidence for this goal in your learning plan. You can also practise it individually.'
          : 'Bestandene Prüfungen belegen dieses Ziel für deinen Lernplan. Du kannst es auch einzeln bearbeiten.'}</p>
    </>}
  >
    <GoalMark mark={mark} size={size} decorative testId={`completion-${surface}-credited-evidence`} />
  </TreeStatusTooltip>
}
