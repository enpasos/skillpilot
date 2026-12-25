/**
 * A row-by-row reading of an official source replaces the earlier mappings of exactly the source goals it
 * decides. The earlier files stay as they are: they keep their own history and the goal IDs of retired
 * landscapes, which no reading decides. A file declares this with `replacesEarlierMappings: true`.
 */
interface ReplaceableMappingFile {
  replacesEarlierMappings?: boolean
  mappings?: Array<{ legacyGoalId?: string }>
  decisions?: Array<{ sourceGoalId?: string }>
}

export function applyMappingReplacements<T extends ReplaceableMappingFile>(files: readonly T[]): T[] {
  const replaced = new Set<string>()
  files.filter((file) => file.replacesEarlierMappings === true).forEach((file) => {
    file.mappings?.forEach(({ legacyGoalId }) => { if (legacyGoalId) replaced.add(legacyGoalId) })
    file.decisions?.forEach(({ sourceGoalId }) => { if (sourceGoalId) replaced.add(sourceGoalId) })
  })
  if (replaced.size === 0) return [...files]
  return files.flatMap((file) => {
    if (file.replacesEarlierMappings === true) return [file]
    const mappings = file.mappings?.filter(({ legacyGoalId }) => !legacyGoalId || !replaced.has(legacyGoalId))
    const decisions = file.decisions?.filter(({ sourceGoalId }) => !sourceGoalId || !replaced.has(sourceGoalId))
    if (mappings?.length === file.mappings?.length && decisions?.length === file.decisions?.length) return [file]
    if (!mappings?.length && !decisions?.length) return []
    return [{ ...file, ...(mappings ? { mappings } : {}), ...(decisions ? { decisions } : {}) }]
  })
}
