import { clamp } from './storyPath'

/** A canvas on which time runs. What it shows follows from the time alone, so that it can stop and jump. */
export interface Stage {
  readonly context: CanvasRenderingContext2D
  readonly signal: AbortSignal
  width: number
  height: number
  /** Points of the canvas for one point of the page. */
  ratio: number
  wide: boolean
  /** Draws in points of the page again. */
  flat(): void
  begin(): void
  play(): void
  pause(): void
  /** Draws the stage again while it stands still. */
  refresh(): void
  destroy(): void
}

interface StageWork {
  measured(): void
  /** The page changed between light and dark. */
  themed(): void
  /** Moves on by some seconds. */
  tick(seconds: number): void
  draw(): void
  /** The page is hidden or shown again. */
  seen?(visible: boolean): void
}

export const isDark = () => document.documentElement.classList.contains('dark')
export const savesData = () => (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true

export function createStage(canvas: HTMLCanvasElement, work: StageWork): Stage {
  const controller = new AbortController(), { signal } = controller
  let playing = false, frame = 0, last = 0, visible = true, inView = true, dark = isDark(), slow = 0, sharpness = 1

  const measure = () => {
    stage.width = canvas.clientWidth || 1; stage.height = canvas.clientHeight || 1; stage.wide = window.matchMedia('(min-width: 1024px)').matches
    // A larger screen gets no more pixels than the graphics of a small laptop can fill sixty times a second.
    stage.ratio = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(3.2e6 / (stage.width * stage.height))) * sharpness
    canvas.width = Math.round(stage.width * stage.ratio); canvas.height = Math.round(stage.height * stage.ratio)
    work.measured()
  }
  /** A device that cannot keep up draws fewer pixels. The time goes on, so the story never turns into slow motion. */
  const keepUp = (seconds: number) => {
    slow = clamp(slow + (seconds > .026 ? 1 : -1), 0, 40)
    if (slow === 40 && sharpness > .5) { sharpness *= .8; slow = 0; measure() }
  }
  const step = (now: number) => {
    frame = 0
    if (!playing || !visible) return
    const seconds = clamp((now - last) / 1000, 0, .25)
    last = now
    keepUp(seconds)
    work.tick(seconds)
    work.draw()
    if (playing) frame = requestAnimationFrame(step)
  }
  const run = () => { if (playing && visible && !frame) { last = performance.now(); frame = requestAnimationFrame(step) } }
  const look = () => {
    const now = inView && !document.hidden
    if (now !== visible) { visible = now; work.seen?.(visible) }
    run()
  }
  const resized = new ResizeObserver(() => { measure(); stage.refresh() })
  const seen = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; look() })
  const themed = new MutationObserver(() => { if (dark !== isDark()) { dark = isDark(); work.themed(); stage.refresh() } })

  const stage: Stage = {
    context: canvas.getContext('2d')!, signal, width: 1, height: 1, ratio: 1, wide: false,
    flat() { stage.context.setTransform(stage.ratio, 0, 0, stage.ratio, 0, 0); stage.context.globalAlpha = 1 },
    begin() {
      measure()
      resized.observe(canvas); seen.observe(canvas); themed.observe(document.documentElement, { attributeFilter: ['class'] })
      document.addEventListener('visibilitychange', look, { signal })
    },
    play() { playing = true; run() },
    pause() { playing = false },
    refresh() { if (!frame && !signal.aborted) work.draw() },
    destroy() {
      playing = false; controller.abort(); cancelAnimationFrame(frame); resized.disconnect(); seen.disconnect(); themed.disconnect()
    },
  }
  return stage
}
