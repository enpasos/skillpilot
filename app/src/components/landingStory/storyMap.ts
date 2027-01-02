import { ARRIVAL, clamp, mix, NEXT_AT, NEXT_LANDING, NEXT_START, PAPER, planeAt, REACHED, REACHED_AT, ROUTE, routeShare, share, STEPS, TAKE_OFF, TOTAL, viewAt, world, type View } from './storyPath'
import { cardSprite, DARK, faint, glowSprite, GOLD, HAND, haloSprite, labelSprite, LIGHT, markSprite, nameSprite, paperPlane, shadowSprite, type Palette, type Picture, type Sprite } from './storySprites'
import { createStoryDust } from './storyDust'
import { isDark, savesData, type Stage } from './storyStage'
import { CARD_HEIGHT, CARD_WIDTH, STEP_X, STEP_Y, STORY_ARROWS, STORY_PATH, STORY_REGIONS, STORY_STEP, STORY_SURROUNDINGS, type StoryPoint } from './storyWorld'

const IMAGES = '/images/story/'

const cards = [...STORY_PATH, ...STORY_SURROUNDINGS]
const places = new Map(cards.map(card => [card.picture, card]))
/** From the edge of one card to the edge of the next one. */
const arrows = STORY_ARROWS.map(([from, to]) => {
  const a = world(places.get(from)!), b = world(places.get(to)!), dx = b.x - a.x, dy = b.y - a.y
  const inside = Math.min(CARD_WIDTH / 2 / Math.abs(dx || 1), CARD_HEIGHT / 2 / Math.abs(dy || 1)), end = 1 - inside - 10 / Math.hypot(dx, dy)
  return [{ x: a.x + dx * inside, y: a.y + dy * inside }, { x: a.x + dx * end, y: a.y + dy * end }] as const
})
/** What lies farther away is drawn first. */
const order = cards.map((card, index) => ({ index, ...world(card) })).sort((a, b) => a.y - b.y)

export const loadPicture = async (name: string) => {
  const image = new Image()
  image.decoding = 'async'; image.fetchPriority = 'low'; image.src = `${IMAGES}${name}.webp`
  await image.decode()
  return image
}

export type StoryMap = ReturnType<typeof createStoryMap>
/** The learning map with its cards, the route, the paper plane and the golden dust. `focus` is the middle of the view, as shares of the stage. */
export function createStoryMap(stage: Stage, { language, nextStep, focus: middle }: { language: 'de' | 'en'; nextStep: string; focus: () => StoryPoint }) {
  const { context, signal, flat } = stage
  let unit = 1, focus: StoryPoint = { x: 0, y: 0 }, owed = 0, time = 0
  let colours: Palette = LIGHT, plain: Sprite[] = [], reached: Sprite[] = [], halos: Sprite[] = [], names: Sprite[] = [], mark: Sprite, label: Sprite, shadow: Sprite
  const glow = glowSprite(), sheets: { small?: HTMLImageElement; path?: HTMLImageElement; surroundings?: HTMLImageElement } = {}
  const dust = createStoryDust(context), refresh = () => stage.refresh()

  const measure = () => {
    const { width, height, wide } = stage, { x, y } = middle()
    unit = wide ? clamp(Math.min(height / 760, width / 1500), .7, 1.5) : clamp(Math.min(width / 620, height / 390), .44, 1.25)
    focus = { x: width * x, y: height * y }
  }

  const pictureOf = (index: number): Picture | undefined => {
    const inPath = index < STORY_PATH.length, sheet = inPath ? sheets.path : sheets.surroundings
    const [source, columns, w, h, cell] = sheet ? [sheet, inPath ? 4 : 6, inPath ? 450 : 300, inPath ? 300 : 200, inPath ? index : index - STORY_PATH.length] : [sheets.small, 8, 84, 56, index]
    return source && { sheet: source, x: cell % columns * w, y: Math.floor(cell / columns) * h, width: w, height: h }
  }
  const density = () => clamp(unit * 1.05 * Math.min(2, window.devicePixelRatio || 1), .75, 1.7)
  /** All cards at once in their first version, or one of them as sharp as the screen shows it. */
  const paintCard = (index: number, sharp: boolean) => {
    const draft = (done: boolean) => cardSprite(cards[index], cards[index].title[language], colours, sharp ? density() : .5, pictureOf(index), shadow, done)
    plain[index] = draft(false)
    if (index <= STORY_STEP) reached[index] = draft(true)
  }
  const paintDrafts = () => cards.forEach((_, index) => paintCard(index, false))
  let sharpening = 0
  /** One card at a time, so that the flight goes on evenly. */
  const sharpen = async (from: number, to: number) => {
    const turn = sharpening
    for (let index = from; index < to && turn === sharpening && !signal.aborted; index++) {
      await new Promise(resolve => setTimeout(resolve, 24))
      if (turn === sharpening && !signal.aborted) paintCard(index, true)
    }
    refresh()
  }
  const paintNames = () => { names = STORY_REGIONS.map(({ look, title }) => nameSprite(title[language], colours.looks[look])) }
  const paintAll = () => {
    colours = isDark() ? DARK : LIGHT
    sharpening++
    shadow = shadowSprite(colours); plain = []; reached = []
    paintDrafts(); paintNames()
    halos = STORY_REGIONS.map(({ look }) => haloSprite(colours.looks[look])); mark = markSprite(colours, density()); label = labelSprite(nextStep, density())
  }

  /** A surface keeps the letters it was painted with, so the names are written again once the handwriting is there. */
  const loadHand = () => document.fonts.load(`700 156px ${HAND}`).then(() => { if (!signal.aborted) { paintNames(); refresh() } }, () => undefined)
  /** First one small sheet with all cards, then the sharp ones, the path before its surroundings. */
  const loadCards = async () => {
    try {
      sheets.small = await loadPicture('cards-small')
      if (signal.aborted) return
      paintDrafts(); refresh()
      if (savesData()) { void sharpen(0, cards.length); return }
      for (const [name, from, to] of [['path', 0, STORY_PATH.length], ['surroundings', STORY_PATH.length, cards.length]] as const) {
        sheets[name] = await loadPicture(`cards-${name}`)
        await sharpen(from, to)
      }
    } catch { /* The map keeps the pictures that it has. */ }
  }
  /** Draws a picture that lies on the ground. A card is small beside its distance, so a slanted picture of it is enough. */
  const lay = (picture: Sprite, place: StoryPoint, view: View, scale = 1, alpha = 1, w = picture.width, h = picture.height) => {
    const { width, height, ratio } = stage, middle = view.project(place)
    const reach = Math.max(w, h) * middle.near * scale
    if (middle.x < -reach || middle.x > width + reach || middle.y < -reach || middle.y > height + reach) return
    const left = view.project({ x: place.x - w / 2, y: place.y }), right = view.project({ x: place.x + w / 2, y: place.y })
    const top = view.project({ x: place.x, y: place.y - h / 2 }), bottom = view.project({ x: place.x, y: place.y + h / 2 })
    const needed = middle.near * scale * ratio * w / picture.width
    let level = 0
    while (level < picture.levels.length - 1 && picture.density / 2 ** (level + 1) >= needed * .92) level++
    context.setTransform(ratio * scale * (right.x - left.x) / w, ratio * scale * (right.y - left.y) / w, ratio * scale * (bottom.x - top.x) / h, ratio * scale * (bottom.y - top.y) / h, ratio * middle.x, ratio * middle.y)
    context.globalAlpha = alpha
    context.drawImage(picture.levels[level], -w / 2, -h / 2, w, h)
  }
  const drawGround = (view: View) => {
    const { width, height } = stage
    STORY_REGIONS.forEach((region, index) => lay(halos[index], world(region), view, 1, 1, region.width * STEP_X, region.height * STEP_Y))
    flat()
    context.fillStyle = colours.dot
    context.beginPath()
    const startX = Math.floor((view.x - 2300) / 100) * 100, startY = Math.floor((view.y - 1700) / 100) * 100
    for (let x = startX; x < startX + 4600; x += 100) for (let y = startY; y < startY + 2700; y += 100) {
      const { x: px, y: py, near } = view.project({ x, y })
      if (px < 0 || px > width || py < 0 || py > height) continue
      const size = Math.max(.7, 3.1 * near)
      context.rect(px - size, py - size * .7, 2 * size, 1.4 * size)
    }
    context.fill()
    STORY_REGIONS.forEach((region, index) => lay(names[index], world(region.label), view))
    flat()
    context.lineCap = 'round'; context.lineJoin = 'round'
    context.strokeStyle = colours.arrow; context.fillStyle = colours.arrow
    for (const [from, to] of arrows) {
      const a = view.project(from), b = view.project(to), angle = Math.atan2(b.y - a.y, b.x - a.x), size = 15 * b.near
      context.lineWidth = 6 * b.near
      context.beginPath(); context.moveTo(a.x, a.y); context.lineTo(b.x - Math.cos(angle) * size, b.y - Math.sin(angle) * size); context.stroke()
      context.beginPath(); context.moveTo(b.x, b.y)
      for (const side of [-1, 1]) context.lineTo(b.x - Math.cos(angle) * size * 1.5 + Math.sin(angle) * size * .8 * side, b.y - Math.sin(angle) * size * 1.5 - Math.cos(angle) * size * .8 * side)
      context.fill()
    }
    // The route lies there as a dotted line and turns golden where it has been flown.
    const flown = routeShare(time), points = ROUTE.samples.map(sample => view.project(sample))
    context.fillStyle = colours.route
    context.beginPath()
    for (let part = 0; part < 1; part += .0085) { const { x, y, near } = view.project(ROUTE.point(part)); context.moveTo(x + 5 * near, y); context.arc(x, y, 5 * near, 0, Math.PI * 2) }
    context.fill()
    if (flown > 0) {
      const end = view.project(ROUTE.point(flown)), alpha = 1 - share(time, TOTAL - 1.4, TOTAL - .2)
      for (const [size, tone] of [[24, faint('#ffd45e', .38 * alpha)], [12, faint(GOLD, alpha)]] as const) {
        context.strokeStyle = tone; context.lineWidth = size * end.near
        context.beginPath(); context.moveTo(points[0].x, points[0].y)
        for (let index = 1; index < points.length && ROUTE.shares[index] < flown; index++) context.lineTo(points[index].x, points[index].y)
        context.lineTo(end.x, end.y); context.stroke()
      }
    }
  }

  /** Something appears a little too large and settles. */
  const pop = (age: number) => age <= 0 ? 0 : 1 - Math.exp(-7 * age) * Math.cos(9 * age)
  const drawCards = (view: View) => {
    const leaving = 1 - share(time, TOTAL - 1.1, TOTAL - .1)
    for (const { index, ...place } of order) {
      const since = time - (REACHED_AT[index] ?? Infinity), next = NEXT_AT[index], shining = next && time >= next[0] && time < next[1] ? pop(time - next[0]) * leaving : 0
      const scale = 1 + .08 * shining
      if (shining > 0) lay(glow, place, view, scale, Math.min(1, shining))
      if (since < .4 || leaving < 1) lay(plain[index], place, view, scale)
      if (since > 0 && reached[index]) lay(reached[index], place, view, scale, Math.min(share(since, 0, .3), leaving))
      if (since > 0 && Number.isFinite(since)) lay(mark, { x: place.x + CARD_WIDTH / 2 - 8, y: place.y - CARD_HEIGHT / 2 + 8 }, view, pop(since) * leaving || .001)
      if (shining > 0) lay(label, { x: place.x, y: place.y + CARD_HEIGHT / 2 + 16 }, view, shining * scale)
    }
    flat()
  }

  /** A folded sheet of paper in the colours of the sign of SkillPilot. */
  const drawPlane = (view: View) => {
    if (time < TAKE_OFF) return
    const here = planeAt(time), later = planeAt(time + .06), earlier = planeAt(time - .06)
    const place = view.project(here, here.h), ahead = view.project(later, later.h), behind = view.project(earlier, earlier.h), shade = view.project(here)
    const rest = clamp(1 - Math.hypot(ahead.x - behind.x, ahead.y - behind.y) / 5), flown = Math.atan2(ahead.y - behind.y, ahead.x - behind.x)
    const angle = rest > 0 ? mix(Math.abs(flown) > 2 ? -.35 : flown, -.35, rest) : flown, size = unit * mix(.86, 1.3, clamp((view.closeness - .4) / .5))
    if (time < PAPER) {
      context.lineCap = 'round'; context.strokeStyle = '#f9b81f'
      let from = place
      for (let back = 1; back < 22; back++) {
        const moment = time - back * .05
        if (moment < TAKE_OFF) break
        const past = planeAt(moment), to = view.project(past, past.h)
        context.globalAlpha = .6 * (1 - back / 22); context.lineWidth = 5 * unit * (1 - back / 26)
        context.beginPath(); context.moveTo(from.x, from.y); context.lineTo(to.x, to.y); context.stroke()
        from = to
      }
    }
    context.globalAlpha = .2; context.fillStyle = '#1d2b36'
    context.beginPath(); context.ellipse(shade.x, shade.y, 27 * size, 9 * size, angle, 0, Math.PI * 2); context.fill()
    context.globalAlpha = 1
    context.save()
    context.translate(place.x, place.y); context.rotate(angle); context.scale(size, Math.cos(angle) < 0 ? -size : size)
    paperPlane(context)
    context.restore()
  }

  /** Dust falls behind the plane and on a step that is reached. */
  const scatter = (before: number, now: number, seconds: number) => {
    time = now
    const flying = (time > TAKE_OFF && time < ARRIVAL) || (time > NEXT_START && time < NEXT_LANDING), plane = planeAt(time), over = time < PAPER || time >= REACHED
    for (owed = Math.min(40, owed + seconds * (flying ? 58 : 14)); owed >= 1; owed--) if (over) dust.sprinkle(plane, 16, flying ? 26 : 34)
    for (const [moment, step, count, speed] of [[ARRIVAL, STORY_STEP, 26, 120], [REACHED, STORY_STEP, 70, 260], [NEXT_LANDING, STORY_STEP + 1, 26, 120]] as const)
      if (before < moment && time >= moment) dust.sprinkle({ ...STEPS[step], h: 40 }, 115, speed, count)
    dust.settle(seconds)
  }

  /** The step opens like a circle that grows out of its card, and closes again. */
  const through = (view: View, open: number, paint: () => void) => {
    const { width, height } = stage, { x, y } = view.project(STEPS[STORY_STEP]), radius = open * open * Math.hypot(Math.max(x, width - x), Math.max(y, height - y)) * 1.02
    context.save()
    context.beginPath()
    if (open < 1) context.arc(x, y, radius, 0, Math.PI * 2)
    else context.rect(0, 0, width, height)
    context.clip()
    context.fillStyle = colours.ground; context.fillRect(0, 0, width, height)
    paint()
    context.restore()
    if (open < 1) for (const [thick, tone] of [[18, faint('#ffd45e', .35)], [6, '#ffd45e']] as const) {
      context.globalAlpha = Math.min(1, (1 - open) * 3); context.strokeStyle = tone; context.lineWidth = thick
      context.beginPath(); context.arc(x, y, radius, 0, Math.PI * 2); context.stroke()
    }
    context.globalAlpha = 1
  }

  return {
    measure, scatter, through,
    load: () => Promise.all([loadHand(), loadCards()]),
    ground: () => colours.ground,
    /** Paints everything for the light or the dark page. */
    paint() { paintAll() },
    sharpen() { void sharpen(0, cards.length) },
    clear() { dust.clear(); owed = 0 },
    viewAt(now: number) { time = now; return viewAt(now, unit, focus) },
    draw(view: View) { drawGround(view); drawCards(view); drawPlane(view); dust.draw(view.project) },
  }
}
