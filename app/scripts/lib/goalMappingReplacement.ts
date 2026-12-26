/**
 * A row-by-row reading of an official source replaces the earlier mappings of exactly the source goals it
 * decides. The earlier files stay as they are: they keep their own history and the goal IDs of retired
 * landscapes, which no reading decides. A file declares this with `replacesEarlierMappings: true`.
 *
 * A reading can also rest on a new extraction that lists every binding row of a source which an earlier
 * extraction held only as a few summaries. The rows then have goal IDs of their own, so the reading names the
 * earlier source landscapes in `replacesSourceLandscapeIds` and replaces their mappings as a whole.
 */
interface ReplaceableMappingFile {
  sourceLandscapeId?: string
  replacesEarlierMappings?: boolean
  replacesSourceLandscapeIds?: string[]
  mappings?: Array<{ legacyGoalId?: string }>
  decisions?: Array<{ sourceGoalId?: string }>
}

export function applyMappingReplacements<T extends ReplaceableMappingFile>(files: readonly T[]): T[] {
  const replaced = new Set<string>()
  const replacedLandscapes = new Set<string>()
  files.filter((file) => file.replacesEarlierMappings === true).forEach((file) => {
    file.replacesSourceLandscapeIds?.forEach((landscapeId) => replacedLandscapes.add(landscapeId))
    file.mappings?.forEach(({ legacyGoalId }) => { if (legacyGoalId) replaced.add(legacyGoalId) })
    file.decisions?.forEach(({ sourceGoalId }) => { if (sourceGoalId) replaced.add(sourceGoalId) })
  })
  if (replaced.size === 0 && replacedLandscapes.size === 0) return [...files]
  return files.flatMap((file) => {
    if (file.replacesEarlierMappings === true) return [file]
    if (file.sourceLandscapeId && replacedLandscapes.has(file.sourceLandscapeId)) return []
    const mappings = file.mappings?.filter(({ legacyGoalId }) => !legacyGoalId || !replaced.has(legacyGoalId))
    const decisions = file.decisions?.filter(({ sourceGoalId }) => !sourceGoalId || !replaced.has(sourceGoalId))
    if (mappings?.length === file.mappings?.length && decisions?.length === file.decisions?.length) return [file]
    if (!mappings?.length && !decisions?.length) return []
    return [{ ...file, ...(mappings ? { mappings } : {}), ...(decisions ? { decisions } : {}) }]
  })
}
