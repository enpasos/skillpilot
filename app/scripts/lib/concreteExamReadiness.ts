// SPDX-License-Identifier: Apache-2.0
import type { LearningGoal } from '../../src/landscapeTypes'

function normalizeExamTextForInspection(value: unknown): string {
  return String(value ?? '')
    .toLocaleLowerCase('de')
    .normalize('NFKC')
    .replace(/ü/g, 'ue')
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ß/g, 'ss')
    .replace(/\s+/g, ' ')
    .trim()
}

function hasExamSubtaskMarkers(normalizedTask: string): boolean {
  return /(?:\b1\.|\ba\)|\baufgabe\s+1\b|\bteilaufgabe\b)/u.test(normalizedTask)
}

function hasScoringStructure(goal: LearningGoal): boolean {
  const scoring = goal.examData?.scoring
  return !!scoring
    && Number(scoring.maxPoints) > 0
    && Number(scoring.passingPoints) > 0
    && Array.isArray(scoring.steps)
    && scoring.steps.length > 0
    && scoring.steps.every((step) =>
      typeof step.id === 'string'
      && step.id.trim().length > 0
      && Number(step.points) > 0
      && typeof step.description === 'string'
      && step.description.trim().length > 0)
}

function hasBlockingExamReviewStatus(goal: LearningGoal): boolean {
  const status = String(goal.examData?.reviewStatus ?? '').trim().toLowerCase()
  return status.length > 0 && status !== 'released'
}

function isPlaceholderExamData(goal: LearningGoal): boolean {
  if (!goal.examData) return false
  const task = normalizeExamTextForInspection(goal.examData.taskContent)
  const solution = normalizeExamTextForInspection(goal.examData.solutionContent)
  if (/^eine materialgestuetzte j\d+[- ]uebungsaufgabe\b/u.test(task)) return true
  if (/^eine integrative sek[- ]i[- ]abschlussaufgabe\b/u.test(task)) return true
  if (task.includes('uebungsaufgabe verbindet') && !hasExamSubtaskMarkers(task)) return true
  return solution.startsWith('die loesung zeigt ')
    && !hasExamSubtaskMarkers(task)
    && !/\b\d+[,.]?\d*\b/u.test(task)
}

export function concreteExamReadinessIssues(goal: LearningGoal): string[] {
  if (!goal.examData) return ['missing examData']
  const issues: string[] = []
  if (hasBlockingExamReviewStatus(goal)) {
    issues.push(`reviewStatus=${String(goal.examData.reviewStatus)}`)
  }
  if (typeof goal.examData.taskContent !== 'string' || goal.examData.taskContent.trim().length === 0) {
    issues.push('missing taskContent')
  }
  if (typeof goal.examData.solutionContent !== 'string' || goal.examData.solutionContent.trim().length === 0) {
    issues.push('missing solutionContent')
  }
  if (!hasScoringStructure(goal)) {
    issues.push('incomplete scoring')
  }
  if (isPlaceholderExamData(goal)) {
    issues.push('placeholder examData')
  }
  return issues
}
