import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

// The caller must compare this ledger digest with the bytes it actually reads.
export function getReviewedGoalVisualizationEditionSha256(repoRoot, subject, goalId, publicUrl) {
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/u.test(subject)
    || !/^[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}$/u.test(goalId)) return undefined

  const prefix = `/assets/goal-visualizations/${subject}/${goalId}/${goalId}.`
  if (!publicUrl.startsWith(prefix)
    || !/^[a-z0-9]+(?:-[a-z0-9]+)*-[0-9]{8}\.png$/u.test(publicUrl.slice(prefix.length))) return undefined

  const ledgerPath = resolve(repoRoot, 'curricula/DE/Gymnasium/quality/goal-visualization-qa', `${subject}.qa.json`)
  let ledger
  try {
    ledger = JSON.parse(readFileSync(ledgerPath, 'utf8'))
  } catch (error) {
    if (error?.code === 'ENOENT' || error instanceof SyntaxError) return undefined
    throw error
  }
  if (ledger?.schemaVersion !== 1 || ledger.subject !== subject || !Array.isArray(ledger.records)) return undefined

  const matches = ledger.records.filter(row => row?.goalId === goalId && row.imageUrl === publicUrl)
  if (matches.length !== 1) return undefined
  const [record] = matches
  if (record.subject !== subject || record.visualizationState !== 'available'
    || typeof record.assetSha256 !== 'string' || !/^sha256:[0-9a-f]{64}$/u.test(record.assetSha256)) return undefined
  return record.assetSha256.slice('sha256:'.length)
}
