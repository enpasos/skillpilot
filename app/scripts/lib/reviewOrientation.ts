// The same tools in the same order can still close the introduction a turn early.
// P2 already has a picture at the start. Only P1 starts without one.
export function orientationFindings(
  caseId: string,
  turns: ReadonlyArray<{ turn: string; calls: ReadonlyArray<{ tool: string }> }>,
): string[] {
  if (caseId !== 'P1' && caseId !== 'P2') return []
  const findings: string[] = []
  let saved = false
  let openingImage = false
  let successorImage = false
  for (const { turn, calls } of turns) {
    for (const { tool } of calls) {
      if (tool === 'set_skillpilot_mastery') {
        if (turn !== 'closure') findings.push(`turn ${turn}: orientation requires a separate closure reply`)
        else if (saved) findings.push('orientation saved more than once')
        else saved = true
      }
      if (tool === 'render_skillpilot_goal_visualization') {
        if (saved) successorImage = true
        else if (caseId === 'P1') findings.push(`turn ${turn}: successor image requested before saving the orientation`)
        else if (turn === 'start') openingImage = true
      }
    }
  }
  if (caseId === 'P2' && !openingImage) findings.push('missing opening image at start')
  if (saved && !successorImage) findings.push('missing successor image after saving')
  return findings
}
