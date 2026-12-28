import { ARRIVAL, clamp, COACH, DONE, ease, LENGTHS, mix, NEXT_AT, NEXT_LANDING, NEXT_START, OPENING, PAPER, planeAt, REACHED, REACHED_AT, ROUTE, routeShare, share, STARTS, STEPS, STILLS, TAKE_OFF, TOTAL, viewAt, world, type View } from './storyPath'
import { cardSprite, DARK, faint, glowSprite, GOLD, haloSprite, labelSprite, LIGHT, markSprite, nameSprite, shadowSprite, type Palette, type Picture, type Sprite } from './storySprites'
import { CARD_HEIGHT, CARD_WIDTH, STEP_X, STEP_Y, STORY_ARROWS, STORY_PATH, STORY_REGIONS, STORY_SCENES, STORY_STEP, STORY_SURROUNDINGS, type StoryPoint } from './storyWorld'

type Dust = { x: number; y: number; h: number; vx: number; vy: number; age: number; life: number; size: number; star: boolean; tone: string; photo: boolean }
type Photo = { image: HTMLImageElement; ready: boolean; failed: boolean; left: number; width: number; part: StoryPoint; centre: StoryPoint }

const IMAGES = '/images/story/', DUST = ['#ffd45e', '#f5b301', '#ffe9a8', '#f08c00']
/** Places in the photos, as shares of their width and height: the result in the notebook, the bubble and the robot. */
const RESULT = [{ x: .5953, y: .6694 }, { x: .7127, y: .675 }], BUBBLE = { x: .6053, y: .1785, width: .1083, height: .1137 }, ROBOT = { x: .7117, y: .218 }
/** A line that has not delivered the photos after this many seconds gets the story without them. */
const PATIENCE = 6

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

export interface StoryFlight {
  play(): void
  pause(): void
  show(scene: number, playing: boolean): void
  destroy(): void
}

interface StoryOptions {
  language: 'de' | 'en'
  nextStep: string
  /** What the coach says where the photo speaks another language. */
  bubble?: string
  onScene: (scene: number) => void
  track: () => HTMLElement | null
}

/** Flies through the story. Everything follows from one time, so that it can stop and jump. */
export function createStoryFlight(canvas: HTMLCanvasElement, { language, nextStep, bubble, onScene, track }: StoryOptions): StoryFlight {
  const context = canvas.getContext('2d')!, saving = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData === true
  const controller = new AbortController(), { signal } = controller
  let width = 1, height = 1, ratio = 1, unit = 1, wide = false, focus: StoryPoint = { x: 0, y: 0 }
  let time = 0, scene = -1, playing = false, frame = 0, last = 0, visible = true, waited = 0
  let dust: Dust[] = [], owed = 0, slow = 0, sharpness = 1
  let colours: Palette = LIGHT, plain: Sprite[] = [], reached: Sprite[] = [], halos: Sprite[] = [], names: Sprite[] = [], mark: Sprite, label: Sprite, shadow: Sprite
  const glow = glowSprite(), sheets: { small?: HTMLImageElement; path?: HTMLImageElement; surroundings?: HTMLImageElement } = {}

  const measure = () => {
    width = canvas.clientWidth || 1; height = canvas.clientHeight || 1; wide = window.matchMedia('(min-width: 1024px)').matches
    // A larger screen gets no more pixels than the graphics of a small laptop can fill sixty times a second.
    ratio = Math.min(2, window.devicePixelRatio || 1, Math.sqrt(3.2e6 / (width * height))) * sharpness
    unit = wide ? clamp(Math.min(height / 760, width / 1500), .7, 1.5) : clamp(width / 620, .5, 1.25)
    focus = { x: width * (wide ? .69 : .5), y: height * (wide ? .47 : .44) }
    canvas.width = Math.round(width * ratio); canvas.height = Math.round(height * ratio)
    paper.left = wide ? .23 : 0; paper.width = 1 - paper.left; paper.part = wide ? { x: .5, y: .38 } : { x: .5, y: .55 }
    coach.left = wide ? .25 : 0; coach.width = 1 - coach.left; coach.part = wide ? { x: 0, y: .5 } : { x: 1, y: .5 }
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
    colours = document.documentElement.classList.contains('dark') ? DARK : LIGHT
    sharpening++
    shadow = shadowSprite(colours); plain = []; reached = []
    paintDrafts(); paintNames()
    halos = STORY_REGIONS.map(({ look }) => haloSprite(colours.looks[look])); mark = markSprite(colours, density()); label = labelSprite(nextStep, density())
  }

  const load = async (name: string) => {
    const image = new Image()
    image.decoding = 'async'; image.fetchPriority = 'low'; image.src = `${IMAGES}${name}.webp`
    await image.decode()
    return image
  }
  /** First one small sheet with all cards, then the sharp ones, the path before its surroundings. */
  const loadCards = async () => {
    try {
      sheets.small = await load('cards-small')
      if (signal.aborted) return
      paintDrafts(); refresh()
      if (saving) { void sharpen(0, cards.length); return }
      for (const [name, from, to] of [['path', 0, STORY_PATH.length], ['surroundings', STORY_PATH.length, cards.length]] as const) {
        sheets[name] = await load(`cards-${name}`)
        await sharpen(from, to)
      }
    } catch { /* The map keeps the pictures that it has. */ }
  }
  const photo = (centre: StoryPoint): Photo => ({ image: new Image(), ready: false, failed: false, left: 0, width: 1, part: { x: .5, y: .5 }, centre })
  const paper = photo({ x: .66, y: .58 }), coach = photo({ x: .62, y: .34 })
  let photosAsked = false
  const loadPhotos = () => {
    if (photosAsked) return
    photosAsked = true
    const small = saving || width * ratio < 900 ? '-small' : ''
    for (const [entry, name] of [[paper, 'paper'], [coach, 'coach']] as const) {
      entry.failed = false
      load(name + small).then(image => { entry.image = image; entry.ready = true; refresh() }, () => { entry.failed = true; photosAsked = false })
    }
  }
  const photosReady = () => paper.ready && coach.ready

  /** Draws a picture that lies on the ground. A card is small beside its distance, so a slanted picture of it is enough. */
  const lay = (picture: Sprite, place: StoryPoint, view: View, scale = 1, alpha = 1, w = picture.width, h = picture.height) => {
    const middle = view.project(place)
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
  const flat = () => { context.setTransform(ratio, 0, 0, ratio, 0, 0); context.globalAlpha = 1 }

  const drawGround = (view: View) => {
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
    for (const [tone, ...points] of [['#b45309', 40, 0, -17, -2, -24, 15, -10, 5], ['#fde08a', 40, 0, -32, -25, -17, -2], ['#f59e0b', 40, 0, -10, 5, -30, 21], ['#fff3c9', 40, 0, -32, -25, -27, -18]] as [string, ...number[]][]) {
      context.fillStyle = tone; context.beginPath()
      for (let index = 0; index < points.length; index += 2) context.lineTo(points[index], points[index + 1])
      context.closePath(); context.fill()
    }
    context.restore()
  }

  const sprinkle = (place: Partial<Dust> & StoryPoint, spread: number, speed: number) => {
    const angle = Math.random() * Math.PI * 2, force = Math.random()
    dust.push({ h: 0, photo: false, ...place, x: place.x + Math.cos(angle) * spread * force, y: place.y + Math.sin(angle) * spread * force,
      vx: Math.cos(angle) * speed * force, vy: Math.sin(angle) * speed * force, age: 0, life: .9 + Math.random() * 1.4,
      size: .8 + Math.random() * 2.2, star: Math.random() < .3, tone: DUST[Math.floor(Math.random() * DUST.length)] })
  }
  /** Dust falls behind the plane, on a step that is reached, along the result in the notebook and around the coach. */
  const scatter = (before: number, seconds: number) => {
    const flying = (time > TAKE_OFF && time < ARRIVAL) || (time > NEXT_START && time < NEXT_LANDING), plane = planeAt(time)
    for (owed = Math.min(40, owed + seconds * (flying ? 58 : 14)); owed >= 1; owed--) {
      if (time >= PAPER + 1.7 && time < PAPER + 2.8) {
        const part = share(time, PAPER + 1.7, PAPER + 2.6), place = inPhoto(paper, PAPER, { x: mix(RESULT[0].x, RESULT[1].x, part), y: mix(RESULT[0].y, RESULT[1].y, part) })
        for (let count = 0; count < 4; count++) sprinkle({ ...place, photo: true }, 5, 26)
      } else if (time >= COACH + .8 && time < DONE - .4) sprinkle({ ...inPhoto(coach, COACH, ROBOT), photo: true }, coach.width * width * .07, 9)
      else if (time < PAPER || time >= REACHED) sprinkle(plane, 16, flying ? 26 : 34)
    }
    for (const [moment, step, count, speed] of [[ARRIVAL, STORY_STEP, 26, 120], [REACHED, STORY_STEP, 70, 260], [NEXT_LANDING, STORY_STEP + 1, 26, 120]] as const)
      if (before < moment && time >= moment) for (let grain = 0; grain < count; grain++) sprinkle({ ...STEPS[step], h: 40 }, 115, speed)
    dust = dust.filter(grain => {
      const slowing = Math.exp(-1.3 * seconds)
      grain.age += seconds; grain.x += grain.vx * seconds; grain.y += grain.vy * seconds + (grain.photo ? 9 * seconds : 0)
      grain.vx *= slowing; grain.vy *= slowing; grain.h = Math.max(0, grain.h - 32 * seconds)
      return grain.age < grain.life
    })
  }
  const drawDust = (view: View, inPhotos: boolean) => {
    for (const grain of dust) {
      if (grain.photo !== inPhotos) continue
      const place = grain.photo ? { x: grain.x, y: grain.y, near: .8 } : view.project(grain, grain.h)
      const part = grain.age / grain.life, size = grain.size * (.7 + place.near)
      context.globalAlpha = Math.min(1, part * 8) * (1 - part) * (.75 + .25 * Math.sin(grain.age * 14 + grain.size * 9))
      context.fillStyle = grain.tone
      context.beginPath()
      if (grain.star) for (let corner = 0; corner < 8; corner++) {
        const radius = size * (corner % 2 ? .5 : 2.6), angle = corner * Math.PI / 4
        context.lineTo(place.x + Math.cos(angle) * radius, place.y + Math.sin(angle) * radius)
      } else context.arc(place.x, place.y, size, 0, Math.PI * 2)
      context.fill()
    }
    context.globalAlpha = 1
  }

  /** A photo fills its part of the stage and comes slowly closer. */
  const frameOf = ({ image, left, width: part, part: cut, centre }: Photo, start: number) => {
    const boxWidth = part * width, natural = { width: image.naturalWidth || 1, height: image.naturalHeight || 1 }, zoom = 1.015 + .055 * share(time, start, start + 7.5)
    const scale = Math.max(boxWidth / natural.width, height / natural.height), w = natural.width * scale, h = natural.height * scale
    const x = left * width + (boxWidth - w) * cut.x, y = (height - h) * cut.y, middle = { x: left * width + boxWidth * centre.x, y: height * centre.y }
    return { x: middle.x + (x - middle.x) * zoom, y: middle.y + (y - middle.y) * zoom, width: w * zoom, height: h * zoom }
  }
  const inPhoto = (entry: Photo, start: number, { x, y }: StoryPoint) => { const box = frameOf(entry, start); return { x: box.x + x * box.width, y: box.y + y * box.height } }
  const drawPhoto = (entry: Photo, start: number, alpha: number) => {
    const box = frameOf(entry, start)
    context.save()
    context.globalAlpha = alpha
    context.beginPath(); context.rect(entry.left * width, 0, entry.width * width, height); context.clip()
    context.drawImage(entry.image, box.x, box.y, box.width, box.height)
    context.restore()
  }
  /** The step opens into the photo and closes again: a circle that grows out of its card. */
  const photosOpen = () => !photosReady() || time < PAPER || time >= DONE + OPENING ? 0 : time < DONE ? ease(share(time, PAPER, PAPER + OPENING)) : 1 - ease(share(time, DONE, DONE + OPENING))
  const drawPhotos = (view: View, open: number) => {
    const middle = view.project(STEPS[STORY_STEP]), radius = open * open * Math.hypot(Math.max(middle.x, width - middle.x), Math.max(middle.y, height - middle.y)) * 1.02
    const talking = ease(share(time, COACH, COACH + .8))
    context.save()
    context.beginPath()
    if (open < 1) context.arc(middle.x, middle.y, radius, 0, Math.PI * 2)
    else context.rect(0, 0, width, height)
    context.clip()
    context.fillStyle = colours.ground; context.fillRect(0, 0, width, height)
    if (talking < 1) drawPhoto(paper, PAPER, 1)
    if (talking > 0) {
      context.globalAlpha = talking; context.fillStyle = colours.ground; context.fillRect(0, 0, width, height); context.globalAlpha = 1
      drawPhoto(coach, COACH, talking)
      if (bubble) drawBubble(bubble, talking)
    }
    const line = share(time, PAPER + 1.7, PAPER + 2.6), faded = 1 - share(time, COACH, COACH + .5)
    if (line > 0 && faded > 0) {
      const [from, to] = RESULT.map(point => inPhoto(paper, PAPER, point)), size = frameOf(paper, PAPER).width / 1448
      context.lineCap = 'round'
      for (const [thick, tone] of [[13, faint('#ffd45e', .4 * faded)], [5, faint('#f9b81f', .95 * faded)]] as const) {
        context.strokeStyle = tone; context.lineWidth = thick * size
        context.beginPath(); context.moveTo(from.x, from.y); context.lineTo(mix(from.x, to.x, line), mix(from.y, to.y, line)); context.stroke()
      }
    }
    context.restore()
    if (open < 1) for (const [thick, tone] of [[18, faint('#ffd45e', .35)], [6, '#ffd45e']] as const) {
      context.globalAlpha = Math.min(1, (1 - open) * 3); context.strokeStyle = tone; context.lineWidth = thick
      context.beginPath(); context.arc(middle.x, middle.y, radius, 0, Math.PI * 2); context.stroke()
    }
    context.globalAlpha = 1
  }
  const drawBubble = (text: string, alpha: number) => {
    const box = frameOf(coach, COACH), w = BUBBLE.width * box.width, h = BUBBLE.height * box.height, x = box.x + BUBBLE.x * box.width, y = box.y + BUBBLE.y * box.height, size = w * .108
    context.save()
    context.globalAlpha = alpha; context.fillStyle = '#e4ecf8'
    context.beginPath(); context.roundRect(x - w / 2, y - h / 2, w, h, w * .07); context.fill()
    context.fillStyle = '#263041'; context.font = `500 ${size}px 'Segoe UI', system-ui, sans-serif`; context.textBaseline = 'middle'
    text.split('\n').forEach((line, index, all) => context.fillText(line, x - w / 2 + w * .08, y + (index - (all.length - 1) / 2) * size * 1.35))
    context.restore()
  }

  const draw = () => {
    const view = viewAt(time, unit, focus), open = photosOpen()
    flat(); context.clearRect(0, 0, width, height)
    if (open < 1) { drawGround(view); drawCards(view); drawPlane(view); drawDust(view, false) }
    if (open > 0) { drawPhotos(view, open); drawDust(view, true) }
    const current = STARTS.filter(start => time >= start).length - 1
    if (current !== scene) { scene = current; onScene(current) }
    track()?.style.setProperty('--story-progress', share(time, STARTS[current], STARTS[current] + LENGTHS[STORY_SCENES[current]]).toFixed(3))
  }
  const refresh = () => { if (!frame && !signal.aborted) draw() }

  /** A device that cannot keep up draws fewer pixels. The time goes on, so the story never turns into slow motion. */
  const keepUp = (seconds: number) => {
    slow = clamp(slow + (seconds > .026 ? 1 : -1), 0, 40)
    if (slow === 40 && sharpness > .5) { sharpness *= .8; slow = 0; measure() }
  }
  const tick = (now: number) => {
    frame = 0
    if (!playing || !visible) return
    const seconds = clamp((now - last) / 1000, 0, .25), before = time
    last = now
    keepUp(seconds)
    if (time > 1.5 || photosReady()) loadPhotos()
    const next = time + seconds, withPhotos = next >= PAPER && time < DONE + OPENING
    if (withPhotos && !photosReady() && time < DONE) {
      // The plane waits at the step for the photos. A slow line gets the story without them.
      waited += seconds
      if (paper.failed || coach.failed || waited > PATIENCE) { time = DONE + OPENING * .5; waited = 0 } else if (time < PAPER) time = PAPER - .001
    } else { time = next; waited = 0 }
    if (time >= TOTAL) { time -= TOTAL; dust = [] }
    scatter(before, seconds)
    draw()
    frame = requestAnimationFrame(tick)
  }
  const run = () => { if (playing && visible && !frame) { last = performance.now(); frame = requestAnimationFrame(tick) } }
  /** A still picture has its dust too. */
  const settle = (moment: number) => {
    dust = []; owed = 0
    for (time = Math.max(0, moment - 1.4); time < moment; time += .04) scatter(time - .04, .04)
    time = moment
    draw()
  }

  const resized = new ResizeObserver(() => { measure(); refresh() })
  let inView = true
  const look = () => { visible = inView && !document.hidden; run() }
  const seen = new IntersectionObserver(([entry]) => { inView = entry.isIntersecting; look() })
  const themed = new MutationObserver(() => { if ((document.documentElement.classList.contains('dark') ? DARK : LIGHT) !== colours) { paintAll(); refresh(); void sharpen(0, cards.length) } })
  resized.observe(canvas); seen.observe(canvas); themed.observe(document.documentElement, { attributeFilter: ['class'] })
  document.addEventListener('visibilitychange', look, { signal })
  measure(); paintAll()
  void document.fonts.load(`700 156px Caveat`).then(() => { if (!signal.aborted) { paintNames(); refresh() } })
  // The words and the buttons of the page come first.
  if (document.readyState === 'complete') void loadCards()
  else window.addEventListener('load', () => void loadCards(), { once: true, signal })

  return {
    play() { playing = true; run() },
    pause() { playing = false },
    show(next, play) {
      if (next === 2 || next === 3) loadPhotos()
      playing = play
      if (play) { time = STARTS[next] + .001; waited = 0; dust = []; draw(); run() } else settle(STILLS[next])
    },
    destroy() {
      playing = false; controller.abort(); cancelAnimationFrame(frame); resized.disconnect(); seen.disconnect(); themed.disconnect()
    },
  }
}

