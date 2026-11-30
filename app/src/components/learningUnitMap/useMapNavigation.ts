import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from 'react'
import { getViewportForBounds, useReactFlow, useStoreApi, type OnMove, type Viewport } from '@xyflow/react'
import type { LearningMapFixture } from './types'
import { defaultMapScopePath, mapEntryPath, validMapScopePath } from './mapEntryPath'
import { NODE_HEIGHT, NODE_WIDTH } from './layoutTypes'

type Phase = 'idle' | 'leaving' | 'entering'
type Gesture = { direction: number; at: number }

/** Camera history belongs to a scope, never to its individual visible nodes. */
export function useMapNavigation(fixture: LearningMapFixture, reducedMotion: boolean,
  layoutScopeKey?: string | null, direction = 'RIGHT', initialScopeId?: string, active = true,
  focusBoundaryRef?: RefObject<HTMLElement | null>, focusSurfaceRef?: RefObject<HTMLElement | null>,
  overviewScopes?: ReadonlySet<string>, onScopeEnter?: (scopeId: string) => void) {
  const flow = useReactFlow()
  const store = useStoreApi()
  // Until the learner navigates, the map follows the fixture's start board (the root, or the
  // single top-level declared unit of a course); going up from there reaches the root.
  const [requestedPath, setPath] = useState<string[] | null>(() => {
    const requested = initialScopeId ? mapEntryPath(fixture, initialScopeId) : null
    return requested && fixture.entries[requested[requested.length - 1]]?.children?.length ? requested : null
  })
  // Validate synchronously: a projection may temporarily omit the current scope.
  // Retain its saved path/cameras so an unchanged scope can return after hydration.
  const path = useMemo(() => validMapScopePath(fixture, requestedPath ?? defaultMapScopePath(fixture)), [fixture, requestedPath])
  const [phase, setPhase] = useState<Phase>('entering')
  const [zoom, setZoom] = useState(1)
  const cameras = useRef(new Map<string, Viewport>())
  const initialZooms = useRef(new Map<string, number>())
  const busy = useRef(true)
  const epoch = useRef(0)
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const armed = useRef(true)
  const unlockAt = useRef(0)
  const lastGesture = useRef<Gesture>({ direction: 0, at: 0 })
  const restoreMapFocus = useRef(false)
  const scopeId = path[path.length - 1]
  const viewKey = `${scopeId}:${direction}`
  const overview = overviewScopes?.has(scopeId) === true
  const layoutReady = active && (layoutScopeKey === undefined || layoutScopeKey === viewKey)
  const cameraTarget = useMemo(() => layoutReady ? { fixture, viewKey, overview, reducedMotion } : null,
    [layoutReady, fixture, viewKey, overview, reducedMotion])
  const [placedTarget, setPlacedTarget] = useState<typeof cameraTarget>(null)

  useEffect(() => {
    const version = ++epoch.current
    if (!cameraTarget) {
      busy.current = true
      return
    }
    const { fixture, viewKey, overview, reducedMotion } = cameraTarget
    let innerFrame = 0
    const frame = requestAnimationFrame(() => {
      setPhase('entering')
      innerFrame = requestAnimationFrame(async () => {
        const saved = cameras.current.get(viewKey)
        if (saved) await flow.setViewport(saved, { duration: 0 })
        else {
          const nodes = flow.getNodes()
          const { width, height } = store.getState()
          const introductionId = fixture.entries[scopeId]?.orientationGoalId
          const introduction = introductionId ? flow.getNode(introductionId) : undefined
          const overviewWouldCrop = introduction && width > 0 && height > 0
            && getViewportForBounds(flow.getNodesBounds(nodes), width, height, 0, 1.1, 0.2).zoom < 0.35
          const anchor = window.matchMedia('(max-width: 760px)').matches || (!overview && nodes.length > 16) || overviewWouldCrop
          const first = anchor && (introduction ?? nodes.find(node => fixture.entries[node.id]?.children?.length) ?? nodes[0])
          if (first) {
            const centerX = first.position.x + (first.width ?? NODE_WIDTH) / 2
            const centerY = first.position.y + (first.height ?? NODE_HEIGHT) / 2
            if (introduction || (nodes.length > 16 && width > 760)) {
              await flow.setViewport(direction === 'RIGHT'
                ? { x: 36 - first.position.x, y: height / 2 - centerY, zoom: 1 }
                : { x: width / 2 - centerX, y: 36 - first.position.y, zoom: 1 }, { duration: 0 })
            } else await flow.setCenter(centerX, centerY, { zoom: 1, duration: 0 })
          } else await flow.fitView({ padding: 0.2, minZoom: 0.35, maxZoom: 1.1, duration: 0 })
        }
        if (version !== epoch.current) return
        cameras.current.set(viewKey, flow.getViewport())
        if (!initialZooms.current.has(viewKey)) initialZooms.current.set(viewKey, flow.getZoom())
        setZoom(flow.getZoom())
        timer.current = setTimeout(() => {
          if (version !== epoch.current) return
          if (restoreMapFocus.current && active) {
            const focused = document.activeElement
            // A removed map node must not strand keyboard navigation on body.
            // A learner who moved to the original answer/settings keeps focus.
            if (!focused || focused === document.body || !focused.isConnected) {
              focusSurfaceRef?.current?.focus({ preventScroll: true })
            }
          }
          restoreMapFocus.current = false
          busy.current = false
          setPlacedTarget(cameraTarget)
          setPhase('idle')
        }, reducedMotion ? 0 : 150)
      })
    })
    return () => {
      cancelAnimationFrame(frame)
      cancelAnimationFrame(innerFrame)
      clearTimeout(timer.current)
    }
  }, [cameraTarget, flow, store, direction, scopeId, active, focusSurfaceRef])

  const navigate = useCallback((nextPath: string[], towardId?: string, explicit = true) => {
    if (busy.current || nextPath[nextPath.length - 1] === scopeId) return
    if (explicit) onScopeEnter?.(nextPath[nextPath.length - 1])
    restoreMapFocus.current = !!focusBoundaryRef?.current?.contains(document.activeElement)
    cameras.current.set(viewKey, flow.getViewport())
    busy.current = true
    armed.current = false
    unlockAt.current = performance.now() + 750
    setPhase('leaving')
    if (towardId && !reducedMotion) {
      const node = flow.getNode(towardId)
      if (node) void flow.setCenter(node.position.x + (node.width ?? NODE_WIDTH) / 2,
        node.position.y + (node.height ?? NODE_HEIGHT) / 2, {
        zoom: Math.min(2.5, flow.getZoom() * 1.3), duration: 160,
      })
    }
    timer.current = setTimeout(() => {
      setPhase('entering')
      setPath(nextPath)
    }, reducedMotion ? 0 : 170)
  }, [flow, reducedMotion, scopeId, viewKey, focusBoundaryRef, onScopeEnter])

  const enter = useCallback((id: string) => {
    const entry = fixture.entries[id]
    if (!entry?.children?.length
      || !fixture.entries[scopeId]?.children?.includes(id)) return
    navigate([...path, id], id)
  }, [fixture, navigate, path, scopeId])

  const goToDepth = useCallback((depth: number) => {
    if (depth >= 0 && depth < path.length - 1) navigate(path.slice(0, depth + 1))
  }, [navigate, path])

  const goUp = useCallback(() => goToDepth(path.length - 2), [goToDepth, path.length])

  const goToScope = useCallback((id: string) => {
    const targetPath = mapEntryPath(fixture, id)
    if (targetPath && fixture.entries[id]?.children?.length) navigate(targetPath, undefined, false)
  }, [fixture, navigate])

  const recordGesture = useCallback((direction: number) => {
    const now = performance.now()
    // A new gesture after a quiet gap is required after every semantic transition.
    // Momentum from one wheel/pinch gesture can therefore never cascade down levels.
    if (now - lastGesture.current.at > 220 && now >= unlockAt.current) armed.current = true
    lastGesture.current = { direction, at: now }
  }, [])

  const onMove: OnMove = useCallback((_event, viewport) => {
    if (!active) return
    setZoom(viewport.zoom)
    if (!busy.current) cameras.current.set(viewKey, viewport)
  }, [active, viewKey])

  const considerSemanticZoom = useCallback((viewport: Viewport, targetId: string | null) => {
    const gesture = lastGesture.current
    if (busy.current || !armed.current || performance.now() < unlockAt.current
      || performance.now() - gesture.at > 240) return
    const base = initialZooms.current.get(viewKey) ?? 1
    if (gesture.direction > 0 && viewport.zoom >= Math.max(1.5, base * 1.65) && targetId) {
      const target = fixture.entries[targetId]
      if (target?.children?.length) enter(targetId)
    } else if (gesture.direction < 0 && path.length > 1 && viewport.zoom <= Math.max(0.18, base * 0.52)) {
      goUp()
    }
  }, [enter, fixture, goUp, path.length, viewKey])

  return { path, scopeId, phase, zoom, enter, goUp, goToDepth, goToScope, recordGesture,
    onMove, considerSemanticZoom, isTransitioning: phase !== 'idle' || !cameraTarget || placedTarget !== cameraTarget }
}
