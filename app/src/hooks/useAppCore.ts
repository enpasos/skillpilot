import React, { useMemo, useCallback, useEffect } from 'react'
import { useNavigate, useSearchParams, useLocation, matchRoutes } from 'react-router-dom'
import type { UiGoal as Goal, ExternalRequirement } from '../goalTypes'
import { shortKeyFromId } from '../shortKey'
import { useLandscapes } from './useLandscapes'
import { useLearnerScopedLandscapes } from './useLearnerScopedLandscapes'
import { useCompetenceGraph } from './useCompetenceGraph'
import { useBreadcrumbs } from './useBreadcrumbs'
import { useGoalIndex } from './useGoalIndex'
import { useLearnerProgress } from './useLearnerProgress'
import { useMasteryCalculation } from './useMasteryCalculation'
import { useLanguage } from '../contexts/LanguageContext'
import { goalMatchesFilter, isWildcardFilter, splitFilterIds } from '../utils/goalFilters'
import { applyGoalPlacementProjection } from '../utils/goalPlacementProjection'
import { getDisplayFiltersForLandscapeSelection } from '../utils/landscapeFilterOptions'
import { isLatestAddress } from '../utils/trainerAddress'
import { normalizeTrainerLandscapeId } from '../utils/trainerLandscapeContext'
import { placeLearnerTreeUnits, selectCatalogUnitLandscapeIds } from '../utils/catalogUnitsByRule'
import { CANONICAL_GYMNASIUM_ROOT_ID } from '../utils/curriculumDisplay'
import { getGoalNavigationSearch, getStoredLandscapeIdForRole, normalizeLearnerLandscapeId } from '../utils/learnerProfile'
import {
  applyMatchedCompositionRouteGoalProjection,
  findSplitTopicSection,
  applyCompositionViewProjection,
  deriveRuntimeGoalPlacementFilters,
  deriveRuntimeCompositionScope,
  isLearnerViewCandidate,
  planLearnerCompositionRequest,
  resolveLearnerCompositionRequest,
  selectCompositionManagedLandscapeIds,
  shouldApplyLearnerPlacementFallback,
} from '../utils/compositionViewRuntime'
import { loadLearnerProfile } from '../utils/learnerProfileRequest'
import { normalizeCompositionView } from '../utils/authoring/compositionViewAuthoring'
import { normalizeJurisdictionCode } from '../utils/jurisdictionMetadata'
import { useRuntimeCurriculumCatalog } from './useRuntimeCurriculumCatalog'
import { shouldSyncRouteStateToUrl } from '../utils/rootRoutePolicy'
import {
  findRuntimeRootLandscapeId,
  resolveLearnerRuntimeOfferingId,
  resolveExplicitRuntimeOfferingId,
  resolveRuntimeApiHref,
  selectRuntimeLandscapeId,
} from '../utils/runtimeCurriculumCatalog'

type Role = 'learner' | 'trainer' | 'explorer'
const DEFAULT_ACTIVE_FILTER = 'all'
const EMPTY_LANDSCAPES: ReturnType<typeof useLandscapes>['landscapeEntries'] = []
type ActiveFilterDimension = 'jurisdiction' | 'courseProfile' | 'durationModel' | 'generic'
const COURSE_FILTER_VALUES = new Set(['GK', 'LK', 'GK+LK'])

const getActiveFilterDimension = (filterId?: string): ActiveFilterDimension => {
  const normalized = (filterId ?? '').trim().toUpperCase()
  if (normalizeJurisdictionCode(normalized)) return 'jurisdiction'
  if (COURSE_FILTER_VALUES.has(normalized)) return 'courseProfile'
  if (normalized === 'G8' || normalized === 'G9') return 'durationModel'
  return 'generic'
}

const normalizeSingleActiveFilter = (
  value: string | null | undefined,
  availableFilters: { id: string }[],
): string | null => {
  const raw = value?.trim()
  if (!raw) return null
  if (isWildcardFilter(raw)) return DEFAULT_ACTIVE_FILTER

  const jurisdictionFilterId = normalizeJurisdictionCode(raw)
  if (jurisdictionFilterId) return jurisdictionFilterId

  const normalized = raw.toUpperCase()
  if (COURSE_FILTER_VALUES.has(normalized)) return normalized
  if (normalized === 'G8' || normalized === 'G9') return normalized

  const exactFilter = availableFilters.find((filter) => filter.id === raw)
  if (exactFilter) return exactFilter.id
  const caseInsensitiveFilter = availableFilters.find((filter) => filter.id.toUpperCase() === normalized)
  return caseInsensitiveFilter?.id ?? null
}

const normalizeActiveFilterList = (
  value: string | string[] | null | undefined,
  availableFilters: { id: string }[],
) => {
  const filters: string[] = []

  splitFilterIds(value ?? undefined).forEach((rawFilter) => {
    const normalizedFilter = normalizeSingleActiveFilter(rawFilter, availableFilters)
    if (!normalizedFilter || isWildcardFilter(normalizedFilter)) return

    const dimension = getActiveFilterDimension(normalizedFilter)
    const existingIndex = filters.findIndex((filter) => getActiveFilterDimension(filter) === dimension)
    if (existingIndex >= 0) {
      filters.splice(existingIndex, 1)
    }
    filters.push(normalizedFilter)
  })

  return filters
}

const serializeActiveFilters = (
  filters: string[],
  availableFilters: { id: string }[],
) => {
  const normalizedFilters = normalizeActiveFilterList(filters, availableFilters)
  return normalizedFilters.length > 0 ? normalizedFilters.join(',') : DEFAULT_ACTIVE_FILTER
}

const normalizeActiveFilter = (
  value: string | string[] | null | undefined,
  availableFilters: { id: string }[],
) => {
  const wildcardFilterId = availableFilters.find((filter) => isWildcardFilter(filter.id))?.id ?? DEFAULT_ACTIVE_FILTER
  const normalizedFilters = normalizeActiveFilterList(value, availableFilters)
  return normalizedFilters.length > 0 ? normalizedFilters.join(',') : wildcardFilterId
}

const getFilterParams = (params: URLSearchParams) => splitFilterIds(params.getAll('f'))

const hasExplicitPersonalCurriculumScope = (value?: string | null): boolean => {
  if (!value) return false
  try {
    const parsed = JSON.parse(value)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return false
    const nested = (parsed as Record<string, unknown>).personalCurriculum
    const config = nested && typeof nested === 'object' && !Array.isArray(nested)
      ? nested as Record<string, unknown>
      : parsed as Record<string, unknown>
    return Object.values(config).some((entry) => {
      if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return false
      const record = entry as Record<string, unknown>
      return record.selected === true
        || (typeof record.filterId === 'string' && record.filterId.trim().length > 0)
        || (typeof record.durationModel === 'string' && record.durationModel.trim().length > 0)
        || (typeof record.stage === 'string' && record.stage.trim().length > 0)
    })
  } catch {
    return false
  }
}

const readPersonalCurriculumOfferingId = (
  value: string | null | undefined,
  landscapeId: string,
): string | undefined => {
  if (!value) return undefined
  try {
    const parsed = JSON.parse(value)
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return undefined
    const nested = (parsed as Record<string, unknown>).personalCurriculum
    const config = nested && typeof nested === 'object' && !Array.isArray(nested)
      ? nested as Record<string, unknown>
      : parsed as Record<string, unknown>
    const entry = config[landscapeId]
    if (!entry || typeof entry !== 'object' || Array.isArray(entry)) return undefined
    const offeringId = (entry as Record<string, unknown>).offeringId
    return typeof offeringId === 'string' && offeringId.trim().length > 0 ? offeringId.trim() : undefined
  } catch {
    return undefined
  }
}

const replaceFilterDimension = ({
  currentFilter,
  nextFilter,
  dimension,
  availableFilters,
}: {
  currentFilter: string
  nextFilter: string
  dimension?: ActiveFilterDimension
  availableFilters: { id: string }[]
}) => {
  const currentFilters = normalizeActiveFilterList(currentFilter, availableFilters)
  const normalizedNext = normalizeSingleActiveFilter(nextFilter, availableFilters)
  const targetDimension = dimension ?? getActiveFilterDimension(normalizedNext ?? nextFilter)
  const filtersWithoutDimension = currentFilters.filter(
    (filter) => getActiveFilterDimension(filter) !== targetDimension,
  )

  if (!normalizedNext || isWildcardFilter(normalizedNext)) {
    return serializeActiveFilters(filtersWithoutDimension, availableFilters)
  }

  return serializeActiveFilters([...filtersWithoutDimension, normalizedNext], availableFilters)
}

interface AppCoreOptions {
  role: Role
  setLearnerMeta: (meta: { lastUpdated: string }) => void
  enabled?: boolean
  /** „Lernkarte erkunden“ of a school course: the Personal Curriculum of a visitor, who then sees that course's view. */
  guestCurriculum?: string | null
}

interface PendingTrainerNavigation {
  url: string
  landscapeId: string
  filter: string
}

const normalizeTrainerFilterForSync = (value: string) => {
  const filters = splitFilterIds(value)
    .filter((filter) => !isWildcardFilter(filter))
    .map((filter) => {
      const jurisdiction = normalizeJurisdictionCode(filter)
      if (jurisdiction) return jurisdiction
      const normalized = filter.trim().toUpperCase()
      if (COURSE_FILTER_VALUES.has(normalized) || normalized === 'G8' || normalized === 'G9') {
        return normalized
      }
      return filter.trim()
    })
    .filter(Boolean)
  return filters.length > 0 ? filters.join(',') : DEFAULT_ACTIVE_FILTER
}

const trainerFiltersMatch = (left: string, right: string) =>
  normalizeTrainerFilterForSync(left) === normalizeTrainerFilterForSync(right)

const normalizeLandscapeIdForRole = (landscapeId: string | null, role: Role) => {
  if (!landscapeId) return ''
  if (role === 'trainer') {
    return normalizeTrainerLandscapeId(landscapeId)
  }
  return normalizeLearnerLandscapeId(landscapeId)
}

export function useAppCore({
  role,
  setLearnerMeta,
  skillpilotId,
  enabled = true,
  guestCurriculum = null,
}: AppCoreOptions & { skillpilotId: string }) {
  const navigate = useNavigate()
  const location = useLocation()
  const runtimeCatalogState = useRuntimeCurriculumCatalog({ enabled })
  // This hook runs above Routes. Read the same decoded parameter as the routed
  // view, including ordinary encoded deep links to composition structure IDs.
  const goalId = matchRoutes([{ path: '/:view/:goalId?' }], location.pathname)?.[0]?.params.goalId
  const [searchParams, setSearchParams] = useSearchParams()
  const pendingSearchRef = React.useRef<string | null>(null)
  const pendingSelectedGoalNavigationRef = React.useRef<string | null>(null)
  const pendingTrainerNavigationRef = React.useRef<PendingTrainerNavigation | null>(null)
  const pendingLandscapeFromUrlRef = React.useRef<string | null>(null)
  const pendingFilterFromUrlRef = React.useRef<string | null>(null)
  const currentSearchString = location.search.startsWith('?') ? location.search.slice(1) : location.search

  const replaceSearchParamsIfNeeded = useCallback((next: URLSearchParams) => {
    if (!shouldSyncRouteStateToUrl(location.pathname)) {
      pendingSearchRef.current = null
      return
    }
    const nextString = next.toString()
    if (nextString === currentSearchString) {
      pendingSearchRef.current = null
      return
    }
    if (pendingSearchRef.current === nextString) {
      return
    }
    pendingSearchRef.current = nextString
    // The entry stays the same one, so it keeps what it knows, for example where its way back leads.
    setSearchParams(next, { replace: true, state: location.state })
  }, [currentSearchString, location.pathname, location.state, setSearchParams])

  // Manage selectedLandscapeId state here
  const [selectedLandscapeId, setSelectedLandscapeId] = React.useState<string>(() => {
    return normalizeLandscapeIdForRole(searchParams.get('l') || getStoredLandscapeIdForRole(role), role)
  })

  useEffect(() => {
    if (runtimeCatalogState.mode !== 'package') return
    const normalized = selectRuntimeLandscapeId(
      runtimeCatalogState.catalog,
      selectedLandscapeId,
      { allowImplicitRoot: role !== 'trainer' },
    )
    if (normalized !== selectedLandscapeId) setSelectedLandscapeId(normalized)
  }, [role, runtimeCatalogState, selectedLandscapeId])

  useEffect(() => {
    if (pendingSearchRef.current === currentSearchString) {
      pendingSearchRef.current = null
    }
  }, [currentSearchString])

  // Sync from URL if it changes externally
  useEffect(() => {
    const rawFromUrl = searchParams.get('l')
    if (!rawFromUrl && role === 'trainer') {
      // Most pages of the trainer area need no curriculum, and their address names none.
      if (selectedLandscapeId) {
        pendingLandscapeFromUrlRef.current = ''
        setSelectedLandscapeId('')
      }
      return
    }
    if (!rawFromUrl) {
      const stored = normalizeLandscapeIdForRole(getStoredLandscapeIdForRole(role), role)
      if (!selectedLandscapeId && stored) {
        setSelectedLandscapeId(stored)
      }
      return
    }
    const fromUrl = normalizeLandscapeIdForRole(rawFromUrl, role)
    if (fromUrl !== selectedLandscapeId) {
      pendingLandscapeFromUrlRef.current = fromUrl
      setSelectedLandscapeId(fromUrl)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.search, role])

  // Update URL when selection changes
  useEffect(() => {
    if (pendingTrainerNavigationRef.current) {
      return
    }

    const pendingLandscapeFromUrl = pendingLandscapeFromUrlRef.current
    if (pendingLandscapeFromUrl !== null) {
      if (selectedLandscapeId !== pendingLandscapeFromUrl) {
        return
      }
      pendingLandscapeFromUrlRef.current = null
    }

    const currentParams = new URLSearchParams(currentSearchString)
    const current = currentParams.get('l')
    const next = new URLSearchParams(currentParams)
    if (!selectedLandscapeId) {
      if (!current) return
      next.delete('l')
      replaceSearchParamsIfNeeded(next)
      return
    }
    if (current === selectedLandscapeId) return
    next.set('l', selectedLandscapeId)
    replaceSearchParamsIfNeeded(next)
  }, [currentSearchString, replaceSearchParamsIfNeeded, selectedLandscapeId])

  const { language } = useLanguage()
  const localizedLanguage = language === 'en' ? 'en' : 'de'
  const [learnerProfile, setLearnerProfile] = React.useState<{
    key: string
    personalCurriculum: string | null
    error: Error | null
  } | null>(null)
  const [matchedCompositionViewsByLandscapeId, setMatchedCompositionViewsByLandscapeId] = React.useState<Record<string, Record<string, unknown>>>({})
  const [loadingMatchedCompositionViews, setLoadingMatchedCompositionViews] = React.useState(false)
  const [compositionViewError, setCompositionViewError] = React.useState<Error | null>(null)
  const [matchedCompositionRequestKey, setMatchedCompositionRequestKey] = React.useState('')
  // The landscapes whose view lookup answered "no view" (HTTP 204): a Gymnasium subject among them is delivered as its
  // catalog, whose clusters are its units (rule of 3 December 2026, catalogUnitsByRule.ts).
  const [noViewLandscapeIds, setNoViewLandscapeIds] = React.useState<string[]>([])

  const [learnerGraphRefreshToken, setLearnerGraphRefreshToken] = React.useState(0)
  const runtimeCatalogReady = runtimeCatalogState.mode === 'package' || runtimeCatalogState.mode === 'repository'
  // The canonical learner closure already carries root/subject metadata. Do
  // not additionally download every unselected subject's complete graph.
  // Canonical editor choices remain owned by the personalization-plan API.
  const scopedCanonicalLearner = role === 'learner' && !!skillpilotId
  const {
    landscapeEntries: publicLandscapeEntries,
    loadingLandscapes,
    landscapeError: loadedLandscapeError,
  } = useLandscapes(selectedLandscapeId, language, {
    enabled: enabled && runtimeCatalogReady && !scopedCanonicalLearner,
  })
  const {
    learnerScopedLandscapeEntries,
    loadingLearnerScopedLandscapes,
    learnerScopedLandscapeError,
  } = useLearnerScopedLandscapes(
    selectedLandscapeId,
    language,
    skillpilotId,
    { enabled: enabled && role === 'learner' && runtimeCatalogReady, refreshToken: learnerGraphRefreshToken },
  )
  const landscapeEntries = scopedCanonicalLearner ? learnerScopedLandscapeEntries : publicLandscapeEntries
  const learnerProfileKey = JSON.stringify([skillpilotId, learnerGraphRefreshToken])
  const needsLearnerProfile = enabled && role === 'learner' && !!skillpilotId
  const currentLearnerProfile = needsLearnerProfile && learnerProfile?.key === learnerProfileKey ? learnerProfile : null
  const learnerPersonalCurriculum = guestCurriculum ?? currentLearnerProfile?.personalCurriculum ?? null
  const treeRole = guestCurriculum ? 'learner' : role
  const loadingLearnerProfile = needsLearnerProfile && currentLearnerProfile === null
  const showLearnerTools = role !== 'explorer'

  const {
    currentLandscapeEntry,
    mastery,
    updateMasteryForCurrent,
    activeFilter,
    setActiveFilter,
    refreshMastery,
  } = useLearnerProgress({
    landscapeEntries,
    selectedLandscapeId,
    skillpilotId: enabled ? skillpilotId : '',
  })

  const graphSourceLandscapeEntries = useMemo(() => {
    if (role !== 'learner') {
      return landscapeEntries
    }
    if (loadingLearnerScopedLandscapes) {
      return EMPTY_LANDSCAPES
    }
    if (learnerScopedLandscapeEntries.length > 0) {
      return learnerScopedLandscapeEntries
    }
    if (learnerScopedLandscapeError) {
      return EMPTY_LANDSCAPES
    }
    return EMPTY_LANDSCAPES
  }, [
    landscapeEntries,
    learnerScopedLandscapeEntries,
    learnerScopedLandscapeError,
    loadingLearnerScopedLandscapes,
    role,
  ])

  const refreshLearnerGraphData = useCallback(() => {
    setLearnerGraphRefreshToken((current) => current + 1)
  }, [])

  useEffect(() => {
    if (!currentLandscapeEntry) return
    if (pendingSearchRef.current && pendingSearchRef.current !== currentSearchString) return
    const currentParams = new URLSearchParams(currentSearchString)
    const nextFilter = normalizeActiveFilter(getFilterParams(currentParams), currentLandscapeEntry.meta.filters ?? [])
    if (nextFilter !== activeFilter) {
      pendingFilterFromUrlRef.current = nextFilter
      setActiveFilter(nextFilter)
    }
  }, [activeFilter, currentLandscapeEntry, currentSearchString, setActiveFilter])

  useEffect(() => {
    if (!currentLandscapeEntry) return
    if (pendingTrainerNavigationRef.current) return
    const pendingFilterFromUrl = pendingFilterFromUrlRef.current
    if (pendingFilterFromUrl) {
      if (activeFilter !== pendingFilterFromUrl) {
        return
      }
      pendingFilterFromUrlRef.current = null
    }

    const availableFilters = currentLandscapeEntry.meta.filters ?? []
    const normalizedFilter = normalizeActiveFilter(activeFilter, availableFilters)
    if (normalizedFilter !== activeFilter) {
      setActiveFilter(normalizedFilter)
      return
    }

    const currentParams = new URLSearchParams(currentSearchString)
    const currentFilterParam = normalizeActiveFilter(getFilterParams(currentParams), availableFilters)
    const next = new URLSearchParams(currentParams)
    if (isWildcardFilter(normalizedFilter)) {
      if (!currentFilterParam) return
      next.delete('f')
    } else {
      if (currentFilterParam === normalizedFilter) return
      next.set('f', normalizedFilter)
    }
    replaceSearchParamsIfNeeded(next)
  }, [activeFilter, currentLandscapeEntry, currentSearchString, replaceSearchParamsIfNeeded, setActiveFilter])

  const handleFilterChange = useCallback((filter: string, dimension?: ActiveFilterDimension) => {
    if (!currentLandscapeEntry) {
      setActiveFilter(filter)
      return
    }

    const availableFilters = currentLandscapeEntry.meta.filters ?? []
    const normalizedFilter = replaceFilterDimension({
      currentFilter: activeFilter,
      nextFilter: filter,
      dimension,
      availableFilters,
    })
    if (normalizedFilter !== activeFilter) {
      setActiveFilter(normalizedFilter)
    }

    const currentParams = new URLSearchParams(currentSearchString)
    const next = new URLSearchParams(currentParams)
    if (isWildcardFilter(normalizedFilter)) {
      next.delete('f')
    } else {
      next.set('f', normalizedFilter)
    }
    replaceSearchParamsIfNeeded(next)
  }, [activeFilter, currentLandscapeEntry, currentSearchString, replaceSearchParamsIfNeeded, setActiveFilter])

  useEffect(() => {
    if (!enabled || role !== 'learner' || !skillpilotId) {
      return
    }

    const controller = new AbortController()
    const signal = controller.signal

    // The Cockpit reuses this request for its own first profile read.
    loadLearnerProfile(skillpilotId)
      .then((data) => {
        if (!signal.aborted) {
          setLearnerProfile({
            key: learnerProfileKey,
            personalCurriculum: typeof data.personalCurriculum === 'string' ? data.personalCurriculum : null,
            error: null,
          })
        }
      })
      .catch((error) => {
        if (signal.aborted) return
        console.warn('[useAppCore] Failed to load learner personal curriculum for composition views', error)
        setLearnerProfile({ key: learnerProfileKey, personalCurriculum: null, error: error instanceof Error ? error : new Error('Failed to load learner profile') })
      })

    return () => controller.abort()
  }, [enabled, learnerProfileKey, role, skillpilotId])

  const selectedOfferingId = searchParams.get('offering')
  const runtimeCompositionRequests = useMemo(() => {
    const requests = new Map<string, {
      scope: ReturnType<typeof deriveRuntimeCompositionScope>
      offeringId?: string
    }>()
    if (role === 'learner' && (loadingLearnerProfile || currentLearnerProfile?.error)) return requests
    graphSourceLandscapeEntries.forEach((entry) => {
      const rootLandscapeId = runtimeCatalogState.mode === 'package'
        ? findRuntimeRootLandscapeId(runtimeCatalogState.catalog, entry.meta.landscapeId)
        : undefined
      if (runtimeCatalogState.mode === 'repository') {
        // The learner's stored Personal Curriculum alone decides the lookup, as the backend decides the delivery; the
        // display filter does not. A landscape the backend looks up no view for is settled as "no view" without a lookup.
        const request = planLearnerCompositionRequest({
          landscapeId: entry.meta.landscapeId,
          frameworkId: entry.meta.frameworkId,
          curriculumId: selectedLandscapeId,
          learnerPersonalCurriculum,
        })
        if (request) requests.set(entry.meta.landscapeId, request)
        return
      }
      // A package's offering: the stored Personal Curriculum decides the scope; the display filter does not.
      const scope = deriveRuntimeCompositionScope({
        landscapeId: entry.meta.landscapeId,
        rootLandscapeId,
        scopeEnabled: runtimeCatalogState.mode === 'package',
        catalogJurisdictions: runtimeCatalogState.mode === 'package'
          ? runtimeCatalogState.catalog.offerings
              .filter((offering) => offering.landscapeId === entry.meta.landscapeId)
              .map((offering) => offering.scope.jurisdiction)
              .filter((jurisdiction): jurisdiction is string => typeof jurisdiction === 'string')
          : undefined,
        learnerPersonalCurriculum,
      })
      if (runtimeCatalogState.mode === 'package') {
        const catalogLandscape = runtimeCatalogState.catalog.landscapes.find(
          (candidate) => candidate.landscapeId === entry.meta.landscapeId,
        )
        if (!catalogLandscape) return
        const hasOfferings = runtimeCatalogState.catalog.offerings.some(
          (candidate) => candidate.landscapeId === entry.meta.landscapeId,
        )
        if (!hasOfferings && !catalogLandscape.defaultOfferingId) return
        const requestedScope = scope && hasExplicitPersonalCurriculumScope(learnerPersonalCurriculum)
          ? Object.entries(scope).reduce<Record<string, string>>((result, [key, value]) => {
              if (key !== 'landscapeId' && typeof value === 'string' && value.length > 0) {
                result[key] = value
              }
              return result
            }, {})
          : null
        const queryOfferingId = entry.meta.landscapeId === selectedLandscapeId
          ? selectedOfferingId
          : null
        const configuredOfferingId = queryOfferingId
          ?? readPersonalCurriculumOfferingId(learnerPersonalCurriculum, entry.meta.landscapeId)
        const explicitOfferingId = configuredOfferingId
          ? resolveExplicitRuntimeOfferingId(
              runtimeCatalogState.catalog,
              entry.meta.landscapeId,
              configuredOfferingId,
            )
          : undefined
        requests.set(entry.meta.landscapeId, {
          scope,
          offeringId: configuredOfferingId
            ? explicitOfferingId
            : resolveLearnerRuntimeOfferingId(
                runtimeCatalogState.catalog,
                entry.meta.landscapeId,
                requestedScope,
              ),
        })
      }
    })
    return requests
  }, [selectedOfferingId, graphSourceLandscapeEntries, learnerPersonalCurriculum, runtimeCatalogState, selectedLandscapeId, role, loadingLearnerProfile, currentLearnerProfile?.error])

  const compositionRequestKey = JSON.stringify([learnerProfileKey, [...runtimeCompositionRequests]])
  // The request set is rebuilt whenever one of its inputs gets a new identity.
  // Equal requests keep one identity here, so they neither reload their views
  // nor recompute the projected skill graph.
  const stableCompositionRequests = useMemo(
    () => new Map(JSON.parse(compositionRequestKey)[1] as [string, {
      scope: ReturnType<typeof deriveRuntimeCompositionScope>
      offeringId?: string
    }][]),
    [compositionRequestKey],
  )

  useEffect(() => {
    if (treeRole !== 'learner' || stableCompositionRequests.size === 0) {
      setMatchedCompositionViewsByLandscapeId((current) =>
        Object.keys(current).length === 0 ? current : {},
      )
      setNoViewLandscapeIds((current) => current.length === 0 ? current : [])
      setLoadingMatchedCompositionViews(false)
      setCompositionViewError(null)
      setMatchedCompositionRequestKey(compositionRequestKey)
      return
    }

    const controller = new AbortController()
    const signal = controller.signal
    const noView: string[] = []
    setLoadingMatchedCompositionViews(true)
    setCompositionViewError(null)
    void Promise.all(
      Array.from(stableCompositionRequests.entries()).map(async ([landscapeId, request]) => {
        if (runtimeCatalogState.mode === 'package') {
          if (!request.offeringId) {
            throw new Error(`No catalog offering matches the selected scope for ${landscapeId}`)
          }
          const href = `/api/ui/composition-views/offerings/${encodeURIComponent(request.offeringId)}`
          const res = await fetch(resolveRuntimeApiHref(runtimeCatalogState.apiBase, href), { signal })
          if (!res.ok) {
            throw new Error(`Failed to load catalog offering ${request.offeringId} (${res.status})`)
          }
          const data = await res.json()
          return [landscapeId, normalizeCompositionView(data)] as const
        }
        const answer = await resolveLearnerCompositionRequest(request, async (query) => {
          // Keep composition-view matching same-origin so local dev middleware and proxying
          // can serve the current repo state instead of bypassing it via an absolute API base.
          const res = await fetch(`/api/ui/composition-views/match?${new URLSearchParams(query).toString()}`, { signal })
          return { status: res.status, view: res.ok && res.status !== 204 ? await res.json() as Record<string, unknown> : undefined }
        })
        if (answer === 'noView') {
          noView.push(landscapeId)
          return null
        }
        return [landscapeId, normalizeCompositionView(answer.view)] as const
      }),
    )
      .then((matches) => {
        if (signal.aborted) return
        const next: Record<string, Record<string, unknown>> = {}
        matches.forEach((entry) => {
          if (!entry) return
          next[entry[0]] = entry[1]
        })
        setMatchedCompositionViewsByLandscapeId(next)
        setNoViewLandscapeIds(noView.sort())
        setLoadingMatchedCompositionViews(false)
        setCompositionViewError(null)
        setMatchedCompositionRequestKey(compositionRequestKey)
      })
      .catch((error) => {
        if (signal.aborted) return
        console.warn('[useAppCore] Failed to load matching composition views', error)
        setMatchedCompositionViewsByLandscapeId({})
        setNoViewLandscapeIds([])
        setLoadingMatchedCompositionViews(false)
        setCompositionViewError(error instanceof Error ? error : new Error('Failed to load composition view'))
        setMatchedCompositionRequestKey(compositionRequestKey)
      })

    return () => controller.abort()
  }, [treeRole, runtimeCatalogState, stableCompositionRequests, compositionRequestKey])

  const effectiveMatchedCompositionViewsByLandscapeId = useMemo(
    () => matchedCompositionViewsByLandscapeId,
    [matchedCompositionViewsByLandscapeId],
  )

  // Only the tree of a learner depends on the goal in the address. Elsewhere a click on a goal leaves every curriculum as it is.
  const learnerRouteGoalId = treeRole === 'learner' ? goalId : undefined
  const learnerTree = useMemo(() => {
    const compositionManagedLandscapeIds = selectCompositionManagedLandscapeIds(
      treeRole,
      stableCompositionRequests.keys(),
    )
    const rawEntriesWithMatchedCompositionView = graphSourceLandscapeEntries.filter((entry) =>
      !!effectiveMatchedCompositionViewsByLandscapeId[entry.meta.landscapeId],
    )
    // A Gymnasium subject the learner selected without a view for the learner's scope: the backend delivers its catalog,
    // whose clusters are its units by rule. Its entry joins the learner's tree as delivered (no placement heuristics). A
    // subject that only supplies prerequisites stays omitted: its delivered targets join the foundations below.
    const catalogUnitLandscapeIds = treeRole === 'learner'
      ? selectCatalogUnitLandscapeIds(graphSourceLandscapeEntries, noViewLandscapeIds, effectiveMatchedCompositionViewsByLandscapeId,
        graphSourceLandscapeEntries.map((entry) => entry.meta.landscapeId).filter((landscapeId) =>
          isLearnerViewCandidate(learnerPersonalCurriculum, landscapeId, selectedLandscapeId)))
      : []
    const rawEntriesWithoutView = graphSourceLandscapeEntries.filter((entry) =>
      catalogUnitLandscapeIds.includes(entry.meta.landscapeId),
    )
    const entriesNeedingPlacementProjection = graphSourceLandscapeEntries.filter((entry) => {
      const landscapeId = entry.meta.landscapeId
      // A learner scope managed by composition views is authoritative. While
      // loading, after a 204 "no match", and after a lookup error, omit the
      // broad canonical landscape instead of falling back to placement/title
      // heuristics (a Gymnasium subject after a 204 joins below as its catalog
      // units by rule).
      return shouldApplyLearnerPlacementFallback(
        landscapeId,
        compositionManagedLandscapeIds,
      )
    })

    const placementProjectedEntries = entriesNeedingPlacementProjection.map((entry) => (
      applyGoalPlacementProjection(
        [entry],
        deriveRuntimeGoalPlacementFilters({
          landscapeId: entry.meta.landscapeId,
          rootLandscapeId: runtimeCatalogState.mode === 'package'
            ? findRuntimeRootLandscapeId(runtimeCatalogState.catalog, entry.meta.landscapeId)
            : undefined,
          activeFilter,
          learnerPersonalCurriculum,
        }),
      )[0] ?? entry
    ))
    const projectedByLandscapeId = new Map<string, (typeof graphSourceLandscapeEntries)[number]>()

    placementProjectedEntries.forEach((entry) => {
      projectedByLandscapeId.set(entry.meta.landscapeId, entry)
    })

    rawEntriesWithMatchedCompositionView.forEach((entry) => {
      projectedByLandscapeId.set(entry.meta.landscapeId, entry)
    })

    rawEntriesWithoutView.forEach((entry) => {
      projectedByLandscapeId.set(entry.meta.landscapeId, entry)
    })

    const orderedProjectedEntries = graphSourceLandscapeEntries
      .map((entry) => projectedByLandscapeId.get(entry.meta.landscapeId))
      .filter((entry): entry is (typeof graphSourceLandscapeEntries)[number] => !!entry)

    const compositionProjectedEntries = Object.values(effectiveMatchedCompositionViewsByLandscapeId).reduce(
      (currentEntries, view) => applyCompositionViewProjection(currentEntries, view, treeRole === 'learner' ? language : undefined,
        graphSourceLandscapeEntries),
      orderedProjectedEntries,
    )
    if (treeRole !== 'learner') {
      return { entries: compositionProjectedEntries, shownSectionAbove: new Map<string, string | null>() }
    }

    const routeProjectedEntries = applyMatchedCompositionRouteGoalProjection(compositionProjectedEntries, learnerRouteGoalId)
    // A subject delivered without a view: one place for every goal and cluster, its clusters marked as sections (rules
    // 1 and 2 of 3 December 2026), before the Personal Curriculum keeps the first of several places. Legacy phase hints
    // never prune such a catalog: the Cockpit reads the tree the backend reads.
    // A task belongs to the unit of what it examines (rule of 3 December 2026): the last step of the learner's tree,
    // shared by the goal tree, the learner map and the focus picker. The trainer above gets the view as it is and
    // places the tasks itself (`trainerTree`). A section or catalog cluster the rules leave without a goal is not
    // shown; a focus or route on it reads as the nearest shown section above.
    const placed = placeLearnerTreeUnits(routeProjectedEntries, {
      catalogUnitLandscapeIds,
      learnerSourceEntries: graphSourceLandscapeEntries,
      language,
    })
    return { entries: placed.entries, shownSectionAbove: placed.shownSectionAbove }
  }, [
    activeFilter,
    effectiveMatchedCompositionViewsByLandscapeId,
    noViewLandscapeIds,
    graphSourceLandscapeEntries,
    learnerRouteGoalId,
    learnerPersonalCurriculum,
    language,
    treeRole,
    runtimeCatalogState,
    selectedLandscapeId,
    stableCompositionRequests,
  ])
  const projectedLandscapeEntries = learnerTree.entries
  /** The goal the Cockpit shows for an id: a section it does not show reads as the nearest shown section above. */
  const shownGoalIdOf = useCallback((id: string): string | undefined => {
    const above = learnerTree.shownSectionAbove.get(id)
    return above === undefined ? id : above ?? undefined
  }, [learnerTree])

  const projectedCurrentLandscapeEntry = useMemo(() => {
    const targetLandscapeId = currentLandscapeEntry?.meta.landscapeId ?? selectedLandscapeId
    return projectedLandscapeEntries.find((entry) => entry.meta.landscapeId === targetLandscapeId)
      ?? projectedLandscapeEntries[0]
      ?? null
  }, [currentLandscapeEntry, projectedLandscapeEntries, selectedLandscapeId])
  const currentLandscapeHasMatchedCompositionView = useMemo(() => {
    const targetLandscapeId = currentLandscapeEntry?.meta.landscapeId ?? selectedLandscapeId
    return !!(targetLandscapeId && effectiveMatchedCompositionViewsByLandscapeId[targetLandscapeId])
  }, [currentLandscapeEntry?.meta.landscapeId, effectiveMatchedCompositionViewsByLandscapeId, selectedLandscapeId])

  const goals = useMemo(() => projectedCurrentLandscapeEntry?.goals ?? [], [projectedCurrentLandscapeEntry])

  const allGoalsGlobal = useMemo(
    () => projectedLandscapeEntries.flatMap((entry) => entry.goals),
    [projectedLandscapeEntries],
  )
  const { goalIndexAll, parentMapAll, globalRootGoals } = useGoalIndex(allGoalsGlobal)
  const rawAllGoalsGlobal = useMemo(
    () => landscapeEntries.flatMap((entry) => entry.goals),
    [landscapeEntries],
  )
  const { goalIndexAll: selectionGoalIndexAll } = useGoalIndex(rawAllGoalsGlobal)

  const goalShortKeyMap = useMemo(() => {
    const map = new Map<string, string>()
    goals.forEach((goal) => map.set(goal.id, shortKeyFromId(goal.id)))
    return map
  }, [goals])

  const routeGoal = useMemo(() => {
    if (!goalId) return null
    return goalIndexAll.get(goalId) ?? selectionGoalIndexAll.get(goalId) ?? null
  }, [goalId, goalIndexAll, selectionGoalIndexAll])

  useEffect(() => {
    if (role !== 'learner') return
    const routeGoalLandscapeId = routeGoal?.landscapeId
    if (!goalId || !routeGoalLandscapeId) return
    const selectedIsRuntimeRoot = runtimeCatalogState.mode === 'package'
      ? runtimeCatalogState.catalog.rootLandscapeIds.includes(selectedLandscapeId)
      : selectedLandscapeId === CANONICAL_GYMNASIUM_ROOT_ID
    if (selectedIsRuntimeRoot) return
    if (goalIndexAll.has(goalId)) return
    if (routeGoalLandscapeId === selectedLandscapeId) return
    setSelectedLandscapeId(routeGoalLandscapeId)
  }, [goalId, goalIndexAll, role, routeGoal?.landscapeId, runtimeCatalogState, selectedLandscapeId])

  // Resolve only the navigation target. A stored focus still refers to
  // the original topic, not to everything taught in the enclosing section.
  const splitTopicSection = useMemo(() => {
    if (role !== 'learner' || !goalId || !routeGoal || shownGoalIdOf(goalId) !== goalId) return undefined
    return findSplitTopicSection(selectionGoalIndexAll.get(goalId) ?? routeGoal, goalIndexAll)
  }, [role, goalId, routeGoal, shownGoalIdOf, selectionGoalIndexAll, goalIndexAll])

  const currentGoal = useMemo(() => {
    if (splitTopicSection) return splitTopicSection
    if (goalId) {
      const shownId = shownGoalIdOf(goalId)
      const candidate = shownId === undefined ? undefined : goalIndexAll.get(shownId)
      if (candidate) return candidate
    }
    return goals[0] ?? null
  }, [goalId, goalIndexAll, goals, shownGoalIdOf, splitTopicSection])

  const currentGoalId = currentGoal?.id ?? ''

  useEffect(() => {
    pendingSelectedGoalNavigationRef.current = null
  }, [location.pathname, location.search])

  useEffect(() => {
    const pendingNavigation = pendingTrainerNavigationRef.current
    if (!pendingNavigation) return

    // Another page can be opened before this one is there. Then nothing is pending any more.
    if (isLatestAddress(pendingNavigation.url)) {
      const currentUrl = `${location.pathname}${location.search}`
      if (currentUrl !== pendingNavigation.url) return
      if (selectedLandscapeId !== pendingNavigation.landscapeId) return
      if (!trainerFiltersMatch(activeFilter, pendingNavigation.filter)) return
    }

    pendingTrainerNavigationRef.current = null
  }, [activeFilter, location.pathname, location.search, selectedLandscapeId])

  const { neighbors } = useCompetenceGraph(currentGoal, allGoalsGlobal)
  const matchedMathView = effectiveMatchedCompositionViewsByLandscapeId[selectedLandscapeId]
  const matchedMathScope = matchedMathView?.scope
  const bavarianMathCompositionView = currentLandscapeHasMatchedCompositionView
    && currentLandscapeEntry?.meta.subject === 'Mathematik'
    && matchedMathScope !== null
    && typeof matchedMathScope === 'object'
    && !Array.isArray(matchedMathScope)
    && (matchedMathScope as Record<string, unknown>).jurisdiction === 'DE-BY'
  const matchesActiveFilter = useCallback(
    (goal: Goal) => {
      return bavarianMathCompositionView || goalMatchesFilter(goal, activeFilter)
    },
    [activeFilter, bavarianMathCompositionView],
  )
  const filteredNeighbors = useMemo(
    () => ({
      containers: neighbors.containers.filter(matchesActiveFilter),
      children: neighbors.children.filter(matchesActiveFilter),
      requires: neighbors.requires.filter(matchesActiveFilter),
      inheritedRequires: neighbors.inheritedRequires.filter(matchesActiveFilter),
      effectiveRequires: neighbors.effectiveRequires.filter(matchesActiveFilter),
      directForward: neighbors.directForward.filter(matchesActiveFilter),
      inheritedForward: neighbors.inheritedForward.filter(matchesActiveFilter),
      forward: neighbors.forward.filter(matchesActiveFilter),
    }),
    [matchesActiveFilter, neighbors],
  )

  const externalRequires: ExternalRequirement[] = useMemo(() => {
    if (!currentGoal) return []
    const items: ExternalRequirement[] = []
    currentGoal.requires.forEach((ref: string) => {
      if (!ref.includes(':')) return
      const [landscapeId, goalId] = ref.split(':', 2)
      if (!landscapeId || !goalId) return
      const entry = landscapeEntries.find((e) => e.meta.landscapeId === landscapeId)
      if (!entry) return
      const target = entry.goals.find((g) => g.id === goalId)
      if (!target) return
      items.push({
        landscapeId,
        landscapeTitle: entry.meta.title,
        subject: entry.meta.subject,
        goalId,
        goalTitle: target.title,
      })
    })
    return items
  }, [currentGoal, landscapeEntries])

  const { getAggregatedMastery } = useMasteryCalculation(goalIndexAll, goalShortKeyMap)

  const getMasteryValue = useCallback(
    (goalId: string) => {
      return getAggregatedMastery(goalId, mastery)
    },
    [getAggregatedMastery, mastery],
  )

  const handleNavigateTo = (id: string) => {
    if (!id || id === currentGoalId) {
      console.warn('[useAppCore] Navigation aborted: Invalid ID or same as current')
      return
    }
    const path = location.pathname.split('/')
    const view = path[1]
    navigate(`/${view}/${id}?${getGoalNavigationSearch(searchParams, currentGoalId, id).toString()}`)
  }

  const handleSelectAbsolute = useCallback((id: string) => {
    if (!id) return
    const view = location.pathname.split('/')[1]
    const currentRouteGoalId = goalId ?? ''
    const nextSearch = getGoalNavigationSearch(searchParams, currentRouteGoalId, id).toString()
    const nextPath = `/${view}/${id}`
    const nextUrl = nextSearch ? `${nextPath}?${nextSearch}` : nextPath
    const currentUrl = `${location.pathname}${location.search}`

    // Selection is URL-driven. If the router already targets this goal, another navigate
    // is always redundant even if currentGoal is still resolving from async landscape data.
    if (currentRouteGoalId === id && currentUrl === nextUrl) {
      pendingSelectedGoalNavigationRef.current = null
      return
    }
    if (pendingSelectedGoalNavigationRef.current === nextUrl) {
      return
    }
    pendingSelectedGoalNavigationRef.current = nextUrl
    navigate(nextUrl)
  }, [goalId, navigate, location.pathname, location.search, searchParams])

  const handleNavigateToExternal = useCallback(
    (targetLandscapeId: string, targetGoalId: string) => {
      if (!targetGoalId) return
      const newSearchParams = getGoalNavigationSearch(searchParams, goalId, targetGoalId)
      // A loaded personal target belongs to the committed root even when its
      // canonical owner is an independently unselected subject.
      const loadedGoal = goalIndexAll.get(targetGoalId)
      const isPersonalTarget = loadedGoal?.personalCurriculumProjection?.revision === 'atomic-prerequisite-learning-v1'
        && loadedGoal.personalCurriculumProjection.role === 'target'
      const isLoadedCanonicalTarget = role === 'learner'
        && (selectedLandscapeId === CANONICAL_GYMNASIUM_ROOT_ID || isPersonalTarget)
        && loadedGoal?.landscapeId === targetLandscapeId
      if (!isLoadedCanonicalTarget) newSearchParams.set('l', targetLandscapeId)
      const view = location.pathname.split('/')[1]
      navigate(`/${view}/${targetGoalId}?${newSearchParams.toString()}`)
    },
    [navigate, location.pathname, searchParams, role, selectedLandscapeId, goalIndexAll, goalId],
  )

  const handleMasteryChange = (id: string, value: number) => {
    const goal = goalIndexAll.get(id)
    if (!goal || (goal.contains && goal.contains.length > 0)) {
      return
    }

    const clamped = Math.max(0, Math.min(1, value))
    const key = goalShortKeyMap.get(id) ?? shortKeyFromId(id)
    updateMasteryForCurrent((prev) => ({ ...prev, [key]: clamped }))
    setLearnerMeta({ lastUpdated: new Date().toISOString() })
  }

  const handleTrainerContextChange = React.useCallback(
    (
      lid: string,
      filter: string,
      // string = goal route, null = no goal, undefined = replace-only scope sync
      goalId: string | null | undefined,
      // `view` names the page of the course, null takes the name away.
      options?: { replace?: boolean; view?: string | null },
    ) => {
      const normalizedLandscapeId = normalizeLandscapeIdForRole(lid, role)
      if (normalizedLandscapeId !== selectedLandscapeId) {
        setSelectedLandscapeId(normalizedLandscapeId)
      }
      if (filter && filter !== activeFilter) {
        setActiveFilter(filter)
      }
      const newSearchParams = new URLSearchParams(location.search)
      if (normalizedLandscapeId) newSearchParams.set('l', normalizedLandscapeId)
      else newSearchParams.delete('l')
      if (filter && !isWildcardFilter(filter)) newSearchParams.set('f', filter)
      else newSearchParams.delete('f')
      if (options?.view) newSearchParams.set('view', options.view)
      else if (options?.view === null) newSearchParams.delete('view')

      const nextPath = goalId === undefined
        ? location.pathname
        : goalId
          ? `/trainer/${encodeURIComponent(goalId)}`
          : '/trainer'
      const nextSearch = newSearchParams.toString()
      const nextUrl = nextSearch ? `${nextPath}?${nextSearch}` : nextPath
      if (isLatestAddress(nextUrl)) return
      pendingTrainerNavigationRef.current = {
        url: nextUrl,
        landscapeId: normalizedLandscapeId,
        filter: filter || activeFilter,
      }
      // Only a changed search part is waited for. Another goal changes the path alone.
      pendingSearchRef.current = nextSearch === currentSearchString ? null : nextSearch
      navigate(nextUrl, { replace: goalId === undefined || options?.replace === true })
    },
    [activeFilter, currentSearchString, location.pathname, location.search, navigate, role, selectedLandscapeId, setActiveFilter],
  )

  const handleShareContext = useCallback(async (): Promise<'success' | 'error'> => {
    try {
      if (!navigator.clipboard?.writeText) {
        return 'error'
      }
      const url = new URL(window.location.href)
      await navigator.clipboard.writeText(url.toString())
      return 'success'
    } catch {
      return 'error'
    }
  }, [])
  const filteredRootGoals = useMemo(() => {
    const relevantRoots = globalRootGoals
    return relevantRoots.filter(matchesActiveFilter)
  }, [globalRootGoals, matchesActiveFilter])
  const availableFilters = useMemo(
    () => getDisplayFiltersForLandscapeSelection({
      filters: currentLandscapeEntry?.meta.filters,
      goals: currentLandscapeEntry?.goals ?? [],
      goalPlacements: currentLandscapeEntry?.meta.goalPlacements,
      language: localizedLanguage,
    }),
    [
      currentLandscapeEntry?.goals,
      currentLandscapeEntry?.meta.filters,
      currentLandscapeEntry?.meta.goalPlacements,
      localizedLanguage,
    ],
  )
  const breadcrumbRootGoals = filteredRootGoals.length > 0 ? filteredRootGoals : globalRootGoals

  const breadcrumbCrumbs = useBreadcrumbs({
    currentGoal,
    goalIndexAll,
    parentMapAll,
    globalRootGoals: breadcrumbRootGoals,
    useRawGoalTitles: currentLandscapeHasMatchedCompositionView,
    onNavigate: (goalId: string, landscapeId?: string) => {
      const newSearchParams = new URLSearchParams(searchParams)
      // Only switch landscape if the goal is NOT already loaded in the current context.
      // This prevents reloading the landscape (and showing the loading screen) 
      // when navigating between subjects that are already part of the current overview.
      if (landscapeId && !goalIndexAll.has(goalId)) {
        newSearchParams.set('l', landscapeId)
      }
      const view = location.pathname.split('/')[1]
      navigate(`/${view}/${goalId}?${newSearchParams.toString()}`)
    }
  })

  return {
    landscapeEntries,
    loadingLandscapes:
      runtimeCatalogState.mode === 'loading'
      || loadingLandscapes
      || loadingLearnerProfile
      || (role === 'learner' && !!selectedLandscapeId && loadingLearnerScopedLandscapes)
      || (treeRole === 'learner' && runtimeCompositionRequests.size > 0
        && (loadingMatchedCompositionViews || matchedCompositionRequestKey !== compositionRequestKey)),
    landscapeError:
      (runtimeCatalogState.mode === 'unavailable' ? runtimeCatalogState.error : null)
      ?? currentLearnerProfile?.error
      ?? learnerScopedLandscapeError
      ?? compositionViewError
      ?? loadedLandscapeError,
    runtimeCatalogState,
    runtimeRootLandscapeId: runtimeCatalogState.mode === 'package'
      ? findRuntimeRootLandscapeId(runtimeCatalogState.catalog, selectedLandscapeId)
      : undefined,
    showLearnerTools,
    selectedLandscapeId,
    currentRouteGoalId: splitTopicSection?.id ?? goalId ?? '',
    currentLandscapeEntry,
    currentLandscapeHasMatchedCompositionView,
    activeFilter,
    setActiveFilter,
    handleFilterChange,
    currentGoal,
    goalIndexAll,
    shownGoalIdOf,
    // Exposing source references builds no extra index on the default tree path.
    prerequisiteGoalSources: graphSourceLandscapeEntries,
    getMasteryValue,
    handleSelectAbsolute,
    handleTrainerContextChange,
    handleMasteryChange,
    breadcrumbRootGoals,
    breadcrumbCrumbs,
    filteredNeighbors,
    availableFilters,
    externalRequires,
    handleShareContext,
    handleNavigateTo,
    handleNavigateToExternal,
    goalShortKeyMap,
    selectionGoalIndexAll,
    setSelectedLandscapeId,
    refreshMastery,
    refreshLearnerGraphData,
    parentMapAll,
  }
}
