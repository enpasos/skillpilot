import { useEffect, type RefObject } from 'react'
import { useReactFlow, type Viewport } from '@xyflow/react'

const MARGIN = 28
/** Rounding at the edges of the board. */
const SLACK = 8
/** Smaller steps come from a touchpad, which already moves smoothly. */
const WHEEL_STEP = 40

/** One axis of a wheel move: up to the edge of the board and no further, and always back from outside. */
function moveAxis(now: number, delta: number, start: number, end: number): number {
  const fits = end >= start - SLACK
  if (fits && now >= start - SLACK && now <= end + SLACK) return now
  return delta > 0 ? Math.max(Math.min(now, start, end), now - delta) : Math.min(Math.max(now, start), now - delta)
}

/**
 * The wheel moves the map like a page; with Shift, Ctrl or a pinch on the touchpad it changes the size at the
 * pointer. It never changes the level: in and out of a unit leads only a click.
 */
export function useMapWheel(surface: RefObject<HTMLElement | null>, active: boolean, reducedMotion: boolean, topMargin: number) {
  const flow = useReactFlow()
  useEffect(() => {
    const element = surface.current
    if (!element || !active) return
    let target: Viewport | null = null
    let frame = 0
    const stop = () => {
      cancelAnimationFrame(frame)
      frame = 0
      target = null
    }
    const step = () => {
      if (!target) return
      const current = flow.getViewport()
      const dx = target.x - current.x, dy = target.y - current.y, dz = target.zoom - current.zoom
      const arrived = reducedMotion || (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5 && Math.abs(dz) < 0.001)
      const share = arrived ? 1 : 0.35
      void flow.setViewport({ x: current.x + dx * share, y: current.y + dy * share, zoom: current.zoom + dz * share }, { duration: 0 })
      if (arrived) stop()
      else frame = requestAnimationFrame(step)
    }
    const wheel = (event: WheelEvent) => {
      // The rails to other units have their own scroll bars.
      if (event.target instanceof Element && event.target.closest('.lum-connections')) return
      event.preventDefault()
      event.stopPropagation()
      const unit = event.deltaMode === 1 ? 33 : event.deltaMode === 2 ? element.clientHeight * 0.9 : 1
      let dx = event.deltaX * unit, dy = event.deltaY * unit
      const view = target ?? flow.getViewport()
      const board = flow.getNodesBounds(flow.getNodes())
      const width = element.clientWidth, height = element.clientHeight
      if (event.shiftKey || event.ctrlKey || event.metaKey) {
        // With Shift some browsers report the turn as a sideways move; a pinch arrives as small steps with Ctrl.
        const delta = dy || dx
        const pinch = event.ctrlKey && Math.abs(delta) < WHEEL_STEP
        const whole = Math.min(1, width / (board.width + 60), height / (board.height + 60))
        const zoom = Math.min(2.5, Math.max(whole * 0.8, view.zoom * 2 ** (-delta * (pinch ? 0.01 : 0.002))))
        const box = element.getBoundingClientRect()
        const x = event.clientX - box.left, y = event.clientY - box.top
        target = { zoom, x: x - (x - view.x) * zoom / view.zoom, y: y - (y - view.y) * zoom / view.zoom }
      } else {
        const top = topMargin - board.y * view.zoom, bottom = height - MARGIN - (board.y + board.height) * view.zoom
        const left = MARGIN - board.x * view.zoom, right = width - MARGIN - (board.x + board.width) * view.zoom
        // Where only the width runs out of the window, the wheel leads along the board.
        if (!dx && bottom >= top - SLACK && right < left - SLACK) { dx = dy; dy = 0 }
        target = { zoom: view.zoom, x: dx ? moveAxis(view.x, dx, left, right) : view.x, y: dy ? moveAxis(view.y, dy, top, bottom) : view.y }
      }
      if (Math.abs(dy || dx) < WHEEL_STEP) {
        void flow.setViewport(target, { duration: 0 })
        stop()
      } else if (!frame) frame = requestAnimationFrame(step)
    }
    element.addEventListener('wheel', wheel, { capture: true, passive: false })
    element.addEventListener('pointerdown', stop, true)
    return () => {
      stop()
      element.removeEventListener('wheel', wheel, true)
      element.removeEventListener('pointerdown', stop, true)
    }
  }, [surface, active, reducedMotion, topMargin, flow])
}
