import { splitFilterIds } from './goalFilters'
import { normalizeJurisdictionCode } from './jurisdictionMetadata'
import type {
  GoalClassicSourceRoute,
  GoalSourceRationaleItem,
} from './sourceRationaleTypes'

type RepositoryPayloadSource = {
  /** The subject whose goals the file describes. The files are large, so a goal asks only the one of its own subject. */
  landscapeId: string
  publicPath: string
  statusPath?: string
}

const REPOSITORY_PAYLOAD_SOURCES: readonly RepositoryPayloadSource[] = [
  {
    landscapeId: '68a8ac50-f5f5-4e24-8aa9-5e408ca01ced',
    publicPath: '/data/goal-source-rationales-math-public.json',
    statusPath: 'docs/qa-ci/status/goal-source-rationales-mem-examples-plain.json',
  },
  {
    landscapeId: '7f6fc60c-9fcc-4cc2-b07e-f897a1d0338a',
    publicPath: '/data/goal-source-rationales-physics-public.json',
  },
]

const asRecord = (value: unknown): Record<string, unknown> | null => (
  value && typeof value === 'object' && !Array.isArray(value)
    ? value as Record<string, unknown>
    : null
)

const readString = (value: unknown): string | undefined => {
  if (typeof value !== 'string') return undefined
  const trimmed = value.trim()
  return trimmed.length > 0 ? trimmed : undefined
}

const readStringArray = (value: unknown): string[] => (
  Array.isArray(value)
    ? value.filter((entry): entry is string => typeof entry === 'string' && entry.trim().length > 0)
    : []
)

const decodeCommonHtmlEntities = (value?: string): string => (
  (value ?? '')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim()
)

const normalizeSourceRationaleItem = (rawItem: unknown): GoalSourceRationaleItem | null => {
  const item = asRecord(rawItem)
  const rawGoal = asRecord(item?.goal)
  const goalId = readString(rawGoal?.id)
  if (!item || !rawGoal || !goalId) return null

  const normalizeClassicRoute = (rawRoute: Record<string, unknown> | null): GoalClassicSourceRoute | undefined => {
    if (!rawRoute) return undefined
    const rawRouteSourceDocument = asRecord(rawRoute.sourceDocument)
    return {
      jurisdiction: normalizeJurisdictionCode(readString(rawRoute.jurisdiction)) ?? undefined,
      sourceRef: readString(rawRoute.sourceRef),
      sourceText: readString(rawRoute.sourceText),
      parentBulletText: readString(rawRoute.parentBulletText),
      sourceExtractionPath: readString(rawRoute.sourceExtractionPath),
      sourceDocument: rawRouteSourceDocument
        ? {
            title: readString(rawRouteSourceDocument.title),
            url: readString(rawRouteSourceDocument.url),
            path: readString(rawRouteSourceDocument.path),
          }
        : undefined,
      matchType: readString(rawRoute.matchType),
      rationale: readString(rawRoute.rationale),
    }
  }

  const rawAlternateClassicRoutes = Array.isArray(item.alternateClassicSourceRoutes)
    ? item.alternateClassicSourceRoutes
    : []
  const rawMemRoute = asRecord(item.memSparqlRoute)

  return {
    goal: {
      id: goalId,
      title: readString(rawGoal.title),
      description: readString(rawGoal.description),
      pathTitles: readStringArray(rawGoal.pathTitles),
    },
    classicSourceRoute: normalizeClassicRoute(asRecord(item.classicSourceRoute)),
    alternateClassicSourceRoutes: rawAlternateClassicRoutes
      .map((rawRoute) => normalizeClassicRoute(asRecord(rawRoute)))
      .filter((route): route is GoalClassicSourceRoute => Boolean(route)),
    memSparqlRoute: rawMemRoute
      ? {
          status: readString(rawMemRoute.status),
          jurisdiction: normalizeJurisdictionCode(readString(rawMemRoute.jurisdiction)) ?? undefined,
          endpoint: readString(rawMemRoute.endpoint),
          graphIri: readString(rawMemRoute.graphIri),
          planIri: readString(rawMemRoute.planIri),
          planLabel: readString(rawMemRoute.planLabel),
          yearLabel: readString(rawMemRoute.yearLabel),
          goalIri: readString(rawMemRoute.goalIri),
          goalLabel: decodeCommonHtmlEntities(readString(rawMemRoute.goalLabel)),
          notes: readString(rawMemRoute.notes),
        }
      : undefined,
  }
}

const selectSourceRationaleForFilter = (
  item: GoalSourceRationaleItem | undefined,
  activeFilter?: string,
): GoalSourceRationaleItem | null => {
  if (!item?.goal?.id) return null

  const activeJurisdiction = splitFilterIds(activeFilter)
    .map((filterId) => normalizeJurisdictionCode(filterId))
    .find((jurisdiction) => !!jurisdiction)
  const usableMemRoute = item.memSparqlRoute?.status === 'mem_sparql_consistent'
    ? item.memSparqlRoute
    : undefined
  if (!activeJurisdiction) {
    return { ...item, memSparqlRoute: usableMemRoute }
  }

  const routes = [
    item.classicSourceRoute,
    ...(item.alternateClassicSourceRoutes ?? []),
  ].filter((route): route is GoalClassicSourceRoute => Boolean(route))
  const selectedClassicRoute = routes.find(
    (route) => normalizeJurisdictionCode(route.jurisdiction) === activeJurisdiction,
  )
  if (!selectedClassicRoute) return null

  const memRouteJurisdiction = normalizeJurisdictionCode(usableMemRoute?.jurisdiction)
  const memRouteMatchesFilter = Boolean(usableMemRoute) && (
    memRouteJurisdiction === activeJurisdiction
    || (!memRouteJurisdiction && normalizeJurisdictionCode(selectedClassicRoute.jurisdiction) === activeJurisdiction)
  )

  return {
    ...item,
    classicSourceRoute: selectedClassicRoute,
    memSparqlRoute: memRouteMatchesFilter ? usableMemRoute : undefined,
  }
}

const loadRepositoryPayload = async (
  source: RepositoryPayloadSource,
): Promise<Record<string, unknown> | null> => {
  try {
    const publicResponse = await fetch(source.publicPath)
    if (publicResponse.ok) return asRecord(await publicResponse.json())
  } catch {
    // Local quality-dashboard fallback remains available in repository development mode.
  }

  if (!source.statusPath) return null
  try {
    const params = new URLSearchParams({ path: source.statusPath })
    const localResponse = await fetch(`/__quality-dashboard/file?${params.toString()}`)
    if (!localResponse.ok) return null
    return asRecord(await localResponse.json())
  } catch {
    return null
  }
}

const repositoryIndexes = new Map<string, Promise<Map<string, GoalSourceRationaleItem>>>()

const loadRepositoryIndex = (source: RepositoryPayloadSource): Promise<Map<string, GoalSourceRationaleItem>> => {
  const loaded = repositoryIndexes.get(source.landscapeId)
  if (loaded) return loaded
  const loading = loadRepositoryPayload(source)
    .then((payload) => {
      const index = new Map<string, GoalSourceRationaleItem>()
      const rawItems = Array.isArray(payload?.items) ? payload.items : []
      rawItems.forEach((rawItem) => {
        const item = normalizeSourceRationaleItem(rawItem)
        if (item?.goal?.id && !index.has(item.goal.id)) index.set(item.goal.id, item)
      })
      return index
    })
    .catch(() => new Map<string, GoalSourceRationaleItem>())
  repositoryIndexes.set(source.landscapeId, loading)
  return loading
}

/** Repository compatibility only. Package mode must never import or invoke this loader. */
export const loadRepositoryGoalSourceRationale = async (
  goal: { id: string; landscapeId?: string },
  activeFilter?: string,
): Promise<GoalSourceRationaleItem | null> => {
  const source = REPOSITORY_PAYLOAD_SOURCES.find(({ landscapeId }) => landscapeId === goal.landscapeId)
  if (!source) return null
  const index = await loadRepositoryIndex(source)
  return selectSourceRationaleForFilter(index.get(goal.id), activeFilter)
}

export const resetRepositoryGoalSourceRationaleCacheForTests = (): void => {
  repositoryIndexes.clear()
}
