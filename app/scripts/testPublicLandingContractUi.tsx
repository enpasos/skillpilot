import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import { chromium, type Browser, type Locator, type Page } from 'playwright'

import { startViteTestServer } from './viteTestServer'

type Language = 'de' | 'en'
type LandingRole = 'learner' | 'trainer' | 'explorer'

// A zero duration does not cancel transitions that have already started.
const staticLayoutStyles = '*, *::before, *::after { transition: none !important; animation: none !important; }'

interface LanguageExpectation {
  accessNotice: string
  accessSummary: string
  footerLabels: string[]
  imageCaption: string
  /** The five stations of the story, each with the beginning of the text that belongs to it. */
  scenes: [string, string][]
  landingPillLabels: string[]
  overviewTitle: string
  panelHeadingLabels: string[]
  removedHeroLine: string
  oer: {
    logoAlt: string
    licensingAction: string
  }
}

const expectedByLanguage: Record<Language, LanguageExpectation> = {
  de: {
    accessNotice: 'SkillPilot ist kostenlos. Die Lern-Beta läuft mit Claude Pro im Browser und in der Claude-App, auch mit Voice-Mode. Das SkillPilot-Plugin für ChatGPT Desktop steht ebenfalls als Beta bereit. Gemini erproben wir in kontrollierten Tests mit separat eingerichteter Testverbindung; ein öffentlicher Zugang ist noch nicht eingerichtet.',
    accessSummary: 'Mit Claude lernen – auch in der App und mit Voice-Mode. ChatGPT Desktop ist als Beta verfügbar. Gemini wird in einem kontrollierten Betatest erprobt; ein öffentlicher Zugang ist noch nicht eingerichtet.',
    footerLabels: ['Statistiken', 'Nutzungsbedingungen', 'Datenschutz', 'Impressum'],
    imageCaption: 'KI-generiert',
    scenes: [['Karte', 'Mathematik, Physik, Chemie, Biologie: Auf der Lernkarte hat jedes Ziel'], ['Weg', 'Jeder Schritt baut auf dem auf'],
      ['Papier', 'Du rechnest selbst'], ['Coach', 'Im Gespräch oder im Chat'], ['Geschafft', 'Was du kannst, wird auf deiner Karte grün.']],
    landingPillLabels: [
      'Jetzt lernen',
      'So lernst du mit dem Coach · 7 Min.',
      '5-Minuten-Quickstart',
      'FAQ',
      'Kursorganisation öffnen',
      'Physik-Lernkarte ansehen · 1 Min.',
      'Lernkarte erkunden',
      'Lernzielbuch',
      'Ideen-Comics',
      'Curriculum-Champion werden',
    ],
    overviewTitle: 'SkillPilot im Überblick',
    panelHeadingLabels: [
      'Dein Lernen. Dein Tempo.',
      'SkillPilot im Überblick',
      'Kurse planen',
      'Curricula & Lernziele',
    ],
    removedHeroLine: 'So startest du in 5 Minuten',
    oer: {
      logoAlt: 'Globales Logo für Open Educational Resources (OER)',
      licensingAction: 'Logo & Lizenz',
    },
  },
  en: {
    accessNotice: 'SkillPilot is free. The learning beta runs with Claude Pro in your browser and the Claude app, including voice mode. The SkillPilot plugin for ChatGPT Desktop is also available as a beta. We are trying Gemini in controlled tests with a separately configured test connection; public access is not yet set up.',
    accessSummary: 'Learn with Claude – including the app and voice mode. ChatGPT Desktop is available as a beta. Gemini is being tried in a controlled beta test; public access is not yet set up.',
    footerLabels: ['Statistics', 'Terms of Use', 'Privacy', 'Imprint'],
    imageCaption: 'AI-generated',
    scenes: [['Map', 'Mathematics, physics, chemistry, biology: every goal has its place'], ['Path', 'Every step builds on what you can already do.'],
      ['Paper', 'You work it out yourself'], ['Coach', 'Talking or typing'], ['Done', 'What you can do turns green on your map.']],
    landingPillLabels: [
      'Learn now',
      'Watch a coaching session · 6 min',
      '5-minute quickstart',
      'FAQ',
      'Open course organization',
      'Watch the physics map tour · 1 min',
      'Explore the learning map',
      'Learning goal book',
      'Idea comics',
      'Become a Curriculum Champion',
    ],
    overviewTitle: 'SkillPilot at a glance',
    panelHeadingLabels: [
      'Your learning. Your pace.',
      'SkillPilot at a glance',
      'Plan courses',
      'Curricula & learning goals',
    ],
    removedHeroLine: 'Start in 5 minutes',
    oer: {
      logoAlt: 'Global Open Educational Resources (OER) logo',
      licensingAction: 'Logo & license',
    },
  },
}

const panelTestIds = [
  'public-landing-panel-learning',
  'skillpilot-overview-entry',
  'public-landing-panel-teaching',
  'public-landing-panel-curricula',
] as const

const callbackActions: Array<{
  actionTestId: string
  role: LandingRole
}> = [
  { actionTestId: 'public-landing-action-learning', role: 'learner' },
  { actionTestId: 'public-landing-action-course-planning', role: 'trainer' },
]

const landingPillActionTestIds = [
  'public-landing-action-learning',
  'public-landing-action-coaching-video',
  'public-landing-action-quickstart',
  'public-landing-action-faq',
  'public-landing-action-course-planning',
  'public-landing-action-map-video',
  'public-landing-action-explorer',
  'public-landing-action-goal-book',
  'public-landing-action-comics',
  'public-landing-action-curriculum-champions',
] as const

const filmActionTestIds = [
  'public-landing-action-coaching-video',
  'public-landing-action-map-video',
  'skillpilot-overview-format-video',
] as const

const interactiveLandingPanels = [
  {
    actionTestId: 'public-landing-action-learning',
    panelTestId: 'public-landing-panel-learning',
  },
  {
    actionTestId: 'public-landing-action-course-planning',
    panelTestId: 'public-landing-panel-teaching',
  },
  {
    actionTestId: 'public-landing-action-explorer',
    panelTestId: 'public-landing-panel-curricula',
  },
] as const

const routeActions = (language: Language) => ([
  ['public-landing-action-coaching-video', `/coaching/${language}`],
  ['public-landing-action-quickstart', `/quickstart/${language}`],
  ['public-landing-action-faq', '/faq'],
  ['public-landing-action-map-video', `/learning-map/${language}`],
  ['public-landing-action-explorer', '/explorer?l=3bdc6a37-9468-50ab-aee4-0a6180db477b&map=courses'],
  ['skillpilot-overview-format-audio', `/whitepaper/${language}?play=audio#audio`],
  ['skillpilot-overview-format-video', `/presentation/${language}`],
  ['skillpilot-overview-format-whitepaper', `/whitepaper/${language}#whitepaper`],
  ['public-landing-action-goal-book', '/lernzielbuch'],
  ['public-landing-action-comics', language === 'de' ? '/comics/de' : '/comics'],
  ['public-landing-action-curriculum-champions', '/curricula'],
] as const)

const normalizeText = (value: string | null) => value?.replace(/\s+/gu, ' ').trim() ?? ''

interface PillVisualMetrics {
  backgroundColor: string
  borderColor: string
  borderRadius: string
  color: string
  columnGap: string
  fontSize: string
  fontWeight: string
  height: number
  iconHeight: number
  iconColor: string
  iconWidth: number
  lineHeight: string
  paddingBottom: string
  paddingTop: string
  textLineCount: number
}

interface PanelVisualState {
  borderColor: string
  boxShadow: string
  headingColor: string
}

const readPillVisualMetrics = (action: Locator): Promise<PillVisualMetrics> => (
  action.evaluate((element) => {
    const actionStyle = getComputedStyle(element)
    const icon = element.querySelector<SVGElement>('svg[aria-hidden="true"]')
    const colorValues = [
      actionStyle.backgroundColor,
      actionStyle.borderTopColor,
      actionStyle.color,
      icon ? getComputedStyle(icon).color : actionStyle.color,
    ]
    const srgbValues: string[] = []
    for (const value of colorValues) {
      const canvas = document.createElement('canvas')
      canvas.width = 1
      canvas.height = 1
      const context = canvas.getContext('2d')
      if (!context) {
        srgbValues.push(value)
        continue
      }
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = value
      context.fillRect(0, 0, 1, 1)
      const [red, green, blue] = context.getImageData(0, 0, 1, 1).data
      srgbValues.push(`rgb(${red}, ${green}, ${blue})`)
    }
    const actionBounds = element.getBoundingClientRect()
    const iconBounds = icon?.getBoundingClientRect()
    const label = element.querySelector('span')
    const labelRange = document.createRange()
    labelRange.selectNodeContents(label ?? element)
    const textLineCount = new Set([...labelRange.getClientRects()]
      .filter((rect) => rect.width > 0 && rect.height > 0)
      .map((rect) => Math.round(rect.top))).size
    return {
      backgroundColor: srgbValues[0]!,
      borderColor: srgbValues[1]!,
      borderRadius: actionStyle.borderRadius,
      color: srgbValues[2]!,
      columnGap: actionStyle.columnGap,
      fontSize: actionStyle.fontSize,
      fontWeight: actionStyle.fontWeight,
      height: actionBounds.height,
      iconHeight: iconBounds?.height ?? 0,
      iconColor: srgbValues[3]!,
      iconWidth: iconBounds?.width ?? 0,
      lineHeight: actionStyle.lineHeight,
      paddingBottom: actionStyle.paddingBottom,
      paddingTop: actionStyle.paddingTop,
      textLineCount,
    }
  })
)

const readPanelVisualState = (panel: Locator): Promise<PanelVisualState> => (
  panel.evaluate((element) => {
    const panelStyle = getComputedStyle(element)
    const heading = element.querySelector<HTMLElement>('h2, h3')
    if (!heading) {
      throw new Error('Interactive landing panel has no heading')
    }
    const colorValues = [panelStyle.borderTopColor, getComputedStyle(heading).color]
    const srgbValues: string[] = []
    for (const value of colorValues) {
      const canvas = document.createElement('canvas')
      canvas.width = 1
      canvas.height = 1
      const context = canvas.getContext('2d')
      if (!context) {
        srgbValues.push(value)
        continue
      }
      context.clearRect(0, 0, 1, 1)
      context.fillStyle = value
      context.fillRect(0, 0, 1, 1)
      const [red, green, blue] = context.getImageData(0, 0, 1, 1).data
      srgbValues.push(`rgb(${red}, ${green}, ${blue})`)
    }
    return {
      borderColor: srgbValues[0]!,
      boxShadow: panelStyle.boxShadow,
      headingColor: srgbValues[1]!,
    }
  })
)

const parseRgb = (value: string): [number, number, number] => {
  const channels = value.match(/[\d.]+/gu)?.slice(0, 3).map(Number)
  assert.equal(channels?.length, 3, `expected a computed RGB color, received ${value}`)
  return channels as [number, number, number]
}

const colorDistance = (left: string, right: string) => {
  const leftRgb = parseRgb(left)
  const rightRgb = parseRgb(right)
  return Math.hypot(...leftRgb.map((channel, index) => channel - rightRgb[index]!))
}

const relativeLuminance = (value: string) => {
  const channels = parseRgb(value).map((channel) => {
    const normalized = channel / 255
    return normalized <= 0.04045
      ? normalized / 12.92
      : ((normalized + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * channels[0]! + 0.7152 * channels[1]! + 0.0722 * channels[2]!
}

const contrastRatio = (foreground: string, background: string) => {
  const values = [relativeLuminance(foreground), relativeLuminance(background)]
    .sort((left, right) => right - left)
  return (values[0]! + 0.05) / (values[1]! + 0.05)
}

const isChromaticColor = (value: string) => {
  const channels = parseRgb(value)
  return Math.max(...channels) - Math.min(...channels) >= 20
}

const assertPanelHeadingIcons = async (
  page: Page,
  language: Language,
  viewport: string,
) => {
  const expected = expectedByLanguage[language]
  for (const [index, panelTestId] of panelTestIds.entries()) {
    const heading = page.getByTestId(panelTestId).locator('h2')
    assert.equal(
      normalizeText(await heading.innerText()),
      expected.panelHeadingLabels[index],
      `${language} ${viewport}: ${panelTestId} keeps its visible localized heading`,
    )
    const iconState = await heading.evaluate((element) => {
      const icons = [...element.querySelectorAll<SVGElement>('svg[aria-hidden="true"]')]
      return icons.map((icon) => {
        const bounds = icon.getBoundingClientRect()
        const style = getComputedStyle(icon)
        return {
          height: bounds.height,
          visible: style.display !== 'none'
            && style.visibility !== 'hidden'
            && Number(style.opacity) > 0,
          width: bounds.width,
        }
      })
    })
    assert.equal(
      iconState.length,
      panelTestId === 'public-landing-panel-learning' ? 0 : 1,
      `${language} ${viewport}: the hero title is unadorned and secondary headings keep one decorative icon`,
    )
    if (panelTestId === 'public-landing-panel-learning') continue
    assert(
      iconState[0]!.visible && iconState[0]!.width > 0 && iconState[0]!.height > 0,
      `${language} ${viewport}: ${panelTestId} heading icon is visibly rendered`,
    )
  }
}

const assertPillContentAndSizing = async (
  page: Page,
  language: Language,
  viewport: string,
) => {
  const expected = expectedByLanguage[language]
  const referenceAction = page.getByTestId('skillpilot-overview-format-audio')
  const referenceMetrics = await readPillVisualMetrics(referenceAction)

  assert(referenceMetrics.height > 0, `${language} ${viewport}: overview reference pill is visible`)
  assert(referenceMetrics.iconHeight > 0, `${language} ${viewport}: overview reference icon is visible`)

  for (const [index, testId] of landingPillActionTestIds.entries()) {
    const action = page.getByTestId(testId)
    const content = await action.evaluate((element) => {
      const visibleIcons = [...element.querySelectorAll<SVGElement>('svg[aria-hidden="true"]')]
        .filter((icon) => {
          const bounds = icon.getBoundingClientRect()
          const style = getComputedStyle(icon)
          return bounds.width > 0
            && bounds.height > 0
            && style.display !== 'none'
            && style.visibility !== 'hidden'
        })
      const visibleTextParts: string[] = []
      const walker = document.createTreeWalker(element, NodeFilter.SHOW_TEXT)
      let textNode = walker.nextNode()
      while (textNode) {
        const value = textNode.textContent?.replace(/\s+/gu, ' ').trim() ?? ''
        const parent = textNode.parentElement
        if (value && parent && !parent.closest('svg')) {
          const style = getComputedStyle(parent)
          const range = document.createRange()
          range.selectNodeContents(textNode)
          const bounds = range.getBoundingClientRect()
          if (
            bounds.width > 0
            && bounds.height > 0
            && style.display !== 'none'
            && style.visibility !== 'hidden'
          ) {
            visibleTextParts.push(value)
          }
        }
        textNode = walker.nextNode()
      }
      return {
        iconCount: visibleIcons.length,
        visibleText: visibleTextParts.join(' ').replace(/\s+/gu, ' ').trim(),
      }
    })
    assert.equal(
      content.iconCount,
      1,
      `${language} ${viewport}: ${testId} has one visible decorative icon`,
    )
    assert.equal(
      content.visibleText,
      expected.landingPillLabels[index],
      `${language} ${viewport}: ${testId} keeps its localized visible text beside the icon`,
    )

    const metrics = await readPillVisualMetrics(action)
    if (testId === 'public-landing-action-learning' || testId === 'public-landing-action-coaching-video') {
      assert(
        metrics.height >= 44,
        `${language} ${viewport}: ${testId} has a touch-friendly height of at least 44px`,
      )
      assert(
        Number.parseFloat(metrics.fontSize) >= 14,
        `${language} ${viewport}: ${testId} uses readable, prominent text`,
      )
      assert(
        metrics.iconHeight > 0 && metrics.iconWidth > 0,
        `${language} ${viewport}: ${testId} keeps its visible decorative icon`,
      )
      continue
    }
    const inCurricula = await action.evaluate((element) => Boolean(
      element.closest('[data-testid="public-landing-panel-curricula"]'),
    ))
    const lineCount = inCurricula ? metrics.textLineCount : 1
    assert(lineCount >= 1 && lineCount <= 2,
      `${language} ${viewport}: ${testId} stays readable in at most two lines inside the narrower curricula column`)
    const expectedHeight = referenceMetrics.height + (lineCount - 1) * Number.parseFloat(metrics.lineHeight)
    assert(
      Math.abs(metrics.height - expectedHeight) <= 2,
      `${language} ${viewport}: ${testId} height ${metrics.height}px matches the ${lineCount}-line pill height ${expectedHeight}px without extra padding`,
    )
    assert(
      Math.abs(metrics.iconHeight - referenceMetrics.iconHeight) <= 2
        && Math.abs(metrics.iconWidth - referenceMetrics.iconWidth) <= 2,
      `${language} ${viewport}: ${testId} icon size matches the overview pill icon`,
    )
    assert.deepEqual(
      {
        borderRadius: metrics.borderRadius,
        columnGap: metrics.columnGap,
        fontSize: metrics.fontSize,
        fontWeight: metrics.fontWeight,
        lineHeight: metrics.lineHeight,
        paddingBottom: metrics.paddingBottom,
        paddingTop: metrics.paddingTop,
      },
      {
        borderRadius: referenceMetrics.borderRadius,
        columnGap: referenceMetrics.columnGap,
        fontSize: referenceMetrics.fontSize,
        fontWeight: referenceMetrics.fontWeight,
        lineHeight: referenceMetrics.lineHeight,
        paddingBottom: referenceMetrics.paddingBottom,
        paddingTop: referenceMetrics.paddingTop,
      },
      `${language} ${viewport}: ${testId} shares the overview pill geometry and typography`,
    )
  }

  const secondaryActionGroups = [
    {
      label: 'learning',
      testIds: ['public-landing-action-quickstart', 'public-landing-action-faq'],
    },
    {
      label: 'overview',
      testIds: [
        'skillpilot-overview-format-audio',
        'skillpilot-overview-format-video',
        'skillpilot-overview-format-whitepaper',
        'skillpilot-overview-disclosure-toggle',
      ],
    },
    {
      label: 'teaching',
      testIds: ['public-landing-action-course-planning'],
    },
    {
      label: 'curricula',
      testIds: [
        'public-landing-action-map-video',
        'public-landing-action-explorer',
        'public-landing-action-goal-book',
        'public-landing-action-comics',
        'public-landing-action-curriculum-champions',
      ],
    },
  ] as const
  const restingPalettes: Array<Pick<PillVisualMetrics, 'backgroundColor' | 'borderColor' | 'color'>> = []
  const restingIconColors: string[] = []
  for (const group of secondaryActionGroups) {
    const groupMetrics = await Promise.all(
      group.testIds.map((testId) => readPillVisualMetrics(page.getByTestId(testId))),
    )
    const restingPalette = {
      backgroundColor: groupMetrics[0]!.backgroundColor,
      borderColor: groupMetrics[0]!.borderColor,
      color: groupMetrics[0]!.color,
    }
    restingPalettes.push(restingPalette)
    restingIconColors.push(groupMetrics[0]!.iconColor)
    for (const metrics of groupMetrics) {
      assert.deepEqual(
        {
          backgroundColor: metrics.backgroundColor,
          borderColor: metrics.borderColor,
          color: metrics.color,
        },
        restingPalette,
        `${language} ${viewport}: ${group.label} actions share one calm resting treatment`,
      )
      assert(
        contrastRatio(metrics.color, metrics.backgroundColor) >= 4.5,
        `${language} ${viewport}: ${group.label} action text keeps AA contrast`,
      )
      assert.equal(
        metrics.iconColor,
        groupMetrics[0]!.iconColor,
        `${language} ${viewport}: ${group.label} actions share their quiet icon accent`,
      )
    }
  }
  assert.equal(
    new Set(restingPalettes.map((palette) => JSON.stringify(palette))).size,
    1,
    `${language} ${viewport}: secondary actions stay neutral until interaction`,
  )
  assert.equal(
    new Set(restingIconColors).size,
    secondaryActionGroups.length,
    `${language} ${viewport}: panel identity remains visible through distinct icon accents`,
  )
  const [overviewRed, overviewGreen, overviewBlue] = parseRgb(restingIconColors[1]!)
  const [curriculaRed, , curriculaBlue] = parseRgb(restingIconColors[3]!)
  assert(overviewGreen > overviewRed + 20 && overviewGreen > overviewBlue + 20,
    `${language} ${viewport}: overview actions now use the emerald green accent`)
  assert(curriculaBlue > curriculaRed + 20,
    `${language} ${viewport}: curricula actions use the blue accent matching the OER logo`)

  const hoverPalettes: Array<Pick<PillVisualMetrics, 'backgroundColor' | 'borderColor' | 'color'>> = []
  for (const [index, group] of secondaryActionGroups.entries()) {
    await page.mouse.move(1, 1)
    const action = page.getByTestId(group.testIds[0])
    await action.hover()
    const hovered = await readPillVisualMetrics(action)
    const resting = restingPalettes[index]!
    assert.notDeepEqual(
      {
        backgroundColor: hovered.backgroundColor,
        borderColor: hovered.borderColor,
        color: hovered.color,
      },
      resting,
      `${language} ${viewport}: ${group.label} action reveals its accent on hover`,
    )
    assert(
      contrastRatio(hovered.color, hovered.backgroundColor) >= 4.5,
      `${language} ${viewport}: ${group.label} hover action text keeps AA contrast`,
    )
    hoverPalettes.push({
      backgroundColor: hovered.backgroundColor,
      borderColor: hovered.borderColor,
      color: hovered.color,
    })
  }
  assert.equal(
    new Set(hoverPalettes.map((palette) => JSON.stringify(palette))).size,
    secondaryActionGroups.length,
    `${language} ${viewport}: every audience panel reveals its own action accent on hover`,
  )
  await page.mouse.move(1, 1)

  const primaryMetrics = await readPillVisualMetrics(
    page.getByTestId('public-landing-action-learning'),
  )
  const [primaryRed, primaryGreen, primaryBlue] = parseRgb(primaryMetrics.backgroundColor)
  assert(primaryRed > primaryGreen + 20 && primaryRed > primaryBlue + 20,
    `${language} ${viewport}: the learning hero's primary action uses the warm amber accent`)
  const learningSecondaryMetrics = await readPillVisualMetrics(
    page.getByTestId('public-landing-action-quickstart'),
  )
  assert.notEqual(
    primaryMetrics.backgroundColor,
    learningSecondaryMetrics.backgroundColor,
    `${language} ${viewport}: the primary learning action stands out against secondary pills`,
  )
  assert.notEqual(
    primaryMetrics.borderColor,
    learningSecondaryMetrics.borderColor,
    `${language} ${viewport}: the primary learning action has its own accent border`,
  )
  assert.notEqual(
    primaryMetrics.color,
    learningSecondaryMetrics.color,
    `${language} ${viewport}: the primary learning action has contrasting foreground text`,
  )
  assert(
    contrastRatio(primaryMetrics.color, primaryMetrics.backgroundColor) >= 4.5,
    `${language} ${viewport}: the primary learning action keeps AA text contrast`,
  )
  const primaryAction = page.getByTestId('public-landing-action-learning')
  await primaryAction.hover()
  const hoveredPrimaryMetrics = await readPillVisualMetrics(primaryAction)
  assert.notEqual(
    hoveredPrimaryMetrics.backgroundColor,
    primaryMetrics.backgroundColor,
    `${language} ${viewport}: the primary action visibly reacts on hover`,
  )
  assert(
    contrastRatio(hoveredPrimaryMetrics.color, hoveredPrimaryMetrics.backgroundColor) >= 4.5,
    `${language} ${viewport}: the primary action keeps AA text contrast on hover`,
  )
  await page.mouse.move(1, 1)
}

const assertPanelInteractionFeel = async (
  page: Page,
  language: Language,
  viewport: string,
) => {
  const resetInteraction = async () => {
    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur())
    await page.mouse.move(1, 1)
  }
  const assertReactiveState = (
    base: PanelVisualState,
    active: PanelVisualState,
    label: string,
  ) => {
    assert.notEqual(active.borderColor, base.borderColor, `${label}: panel border reacts`)
    assert.notEqual(active.headingColor, base.headingColor, `${label}: panel heading reacts`)
    assert.notEqual(active.boxShadow, base.boxShadow, `${label}: panel shadow reacts`)
    assert(
      isChromaticColor(active.borderColor),
      `${label}: active border ${active.borderColor} is chromatic`,
    )
    assert(
      isChromaticColor(active.headingColor),
      `${label}: active heading ${active.headingColor} is chromatic`,
    )
    assert.notEqual(active.boxShadow, 'none', `${label}: active panel has a visible shadow`)
  }
  const assertAccentReaction = (
    base: PanelVisualState,
    active: PanelVisualState,
    label: string,
  ) => {
    assert.notEqual(active.borderColor, base.borderColor, `${label}: panel border reacts`)
    assert.notEqual(active.headingColor, base.headingColor, `${label}: panel heading reacts`)
    assert(
      isChromaticColor(active.borderColor),
      `${label}: active border ${active.borderColor} is chromatic`,
    )
    assert(
      isChromaticColor(active.headingColor),
      `${label}: active heading ${active.headingColor} is chromatic`,
    )
  }
  const assertPairwiseDistinctAccents = (
    states: Array<{ panelTestId: string; visual: PanelVisualState }>,
    stateLabel: string,
  ) => {
    for (let leftIndex = 0; leftIndex < states.length; leftIndex += 1) {
      for (let rightIndex = leftIndex + 1; rightIndex < states.length; rightIndex += 1) {
        const left = states[leftIndex]!
        const right = states[rightIndex]!
        assert(
          colorDistance(left.visual.borderColor, right.visual.borderColor) >= 40,
          `${language} ${viewport}: ${left.panelTestId} and ${right.panelTestId} have distinguishable ${stateLabel} border accents`,
        )
        assert(
          colorDistance(left.visual.headingColor, right.visual.headingColor) >= 40,
          `${language} ${viewport}: ${left.panelTestId} and ${right.panelTestId} have distinguishable ${stateLabel} heading accents`,
        )
      }
    }
  }

  await resetInteraction()
  const overviewPanel = page.getByTestId('skillpilot-overview-entry')
  const overviewBase = await readPanelVisualState(overviewPanel)
  await overviewPanel.hover()
  const overviewHover = await readPanelVisualState(overviewPanel)
  assertReactiveState(
    overviewBase,
    overviewHover,
    `${language} ${viewport}: overview hover reference`,
  )
  const hoverAccentStates = [{
    panelTestId: 'skillpilot-overview-entry',
    visual: overviewHover,
  }]

  await resetInteraction()
  await page.getByTestId('skillpilot-overview-format-audio').focus()
  const overviewFocusWithin = await readPanelVisualState(overviewPanel)
  assertAccentReaction(
    overviewBase,
    overviewFocusWithin,
    `${language} ${viewport}: overview focus-within`,
  )
  const focusAccentStates = [{
    panelTestId: 'skillpilot-overview-entry',
    visual: overviewFocusWithin,
  }]

  for (const { actionTestId, panelTestId } of interactiveLandingPanels) {
    await resetInteraction()
    const panel = page.getByTestId(panelTestId)
    const base = await readPanelVisualState(panel)

    await panel.hover()
    const hover = await readPanelVisualState(panel)
    assertReactiveState(base, hover, `${language} ${viewport}: ${panelTestId} hover`)
    if (panelTestId === 'public-landing-panel-learning') {
      const background = await panel.evaluate((element) => getComputedStyle(element).backgroundColor)
      assert(
        contrastRatio(hover.headingColor, background) >= 3,
        `${language} ${viewport}: the warm hero heading keeps AA large-text contrast`,
      )
    }
    assert.equal(
      hover.boxShadow,
      overviewHover.boxShadow,
      `${language} ${viewport}: ${panelTestId} hover uses the overview panel shadow`,
    )
    hoverAccentStates.push({ panelTestId, visual: hover })

    await resetInteraction()
    await page.getByTestId(actionTestId).focus()
    const focusWithin = await readPanelVisualState(panel)
    assertReactiveState(base, focusWithin, `${language} ${viewport}: ${panelTestId} focus-within`)
    assert.equal(
      focusWithin.boxShadow,
      overviewHover.boxShadow,
      `${language} ${viewport}: ${panelTestId} keyboard focus uses the overview panel shadow`,
    )
    focusAccentStates.push({ panelTestId, visual: focusWithin })
  }

  assertPairwiseDistinctAccents(hoverAccentStates, 'hover')
  assertPairwiseDistinctAccents(focusAccentStates, 'focus')

  await resetInteraction()
}

const assertNoHorizontalOverflow = async (page: Page, message: string) => {
  const overflow = await page.evaluate(() => ({
    bodyClientWidth: document.body.clientWidth,
    bodyScrollWidth: document.body.scrollWidth,
    documentClientWidth: document.documentElement.clientWidth,
    documentScrollWidth: document.documentElement.scrollWidth,
    overflowingElements: [...document.querySelectorAll<HTMLElement>('body *')]
      .map((element) => {
        const bounds = element.getBoundingClientRect()
        return {
          className: element.className,
          left: bounds.left,
          right: bounds.right,
          tagName: element.tagName,
          testId: element.dataset.testid ?? null,
        }
      })
      .filter(({ left, right }) => left < -1 || right > document.documentElement.clientWidth + 1)
      .slice(0, 8),
  }))
  assert(
    overflow.documentScrollWidth <= overflow.documentClientWidth
      && overflow.bodyScrollWidth <= overflow.bodyClientWidth,
    `${message}: ${JSON.stringify(overflow)}`,
  )
}

const assertPanelLayout = async (page: Page, language: Language, viewport: string) => {
  const bounds = await Promise.all(panelTestIds.map((testId) => (
    page.getByTestId(testId).evaluate((element) => {
      const rect = element.getBoundingClientRect()
      return {
        bottom: rect.bottom,
        left: rect.left,
        right: rect.right,
        top: rect.top,
      }
    })
  )))

  const desktop = await page.evaluate(() => window.matchMedia('(min-width: 1024px)').matches)
  if (desktop) {
    const [hero, ...secondaryPanels] = bounds
    assert(
      secondaryPanels.every((panel) => panel.top >= hero!.bottom - 1),
      `${language} ${viewport}: secondary panels begin below the full-width learning hero`,
    )
    assert(
      secondaryPanels.every((panel, index) => (
        Math.abs(panel.top - secondaryPanels[0]!.top) <= 1
        && Math.abs((panel.right - panel.left)
          - (secondaryPanels[0]!.right - secondaryPanels[0]!.left)) <= 1
        && (index === 0 || panel.left >= secondaryPanels[index - 1]!.right)
      )),
      `${language} ${viewport}: three equal-width secondary panels form one ordered desktop row`,
    )
    assert(
      Math.abs(hero!.left - secondaryPanels[0]!.left) <= 1
        && Math.abs(hero!.right - secondaryPanels.at(-1)!.right) <= 1,
      `${language} ${viewport}: the hero spans the complete secondary panel row`,
    )
  } else {
    assert(
      bounds.every((bound, index) => (
        index === 0
        || (
          bound.top > bounds[index - 1]!.top
          && bound.top >= bounds[index - 1]!.bottom - 1
        )
      )),
      `${language} ${viewport}: the hero and secondary panels form an ordered vertical sequence`,
    )
    assert(
      bounds.every((bound) => (
        Math.abs(bound.left - bounds[0]!.left) <= 1
        && Math.abs(bound.right - bounds[0]!.right) <= 1
      )),
      `${language} ${viewport}: stacked panels share one aligned width`,
    )
  }
  await assertNoHorizontalOverflow(
    page,
    `${language} ${viewport}: the landing page has no horizontal overflow`,
  )
}

const assertOerBadge = async (page: Page, language: Language, viewport: string) => {
  const label = `${language} ${viewport}: OER`
  const expected = expectedByLanguage[language].oer
  const badge = page.getByTestId('public-landing-oer')
  assert.equal(await badge.count(), 1, `${label}: one integrated logo area is present`)
  assert.equal(await badge.evaluate((element) => element.tagName.toLowerCase()), 'figure')
  assert.equal(normalizeText(await badge.innerText()), expected.licensingAction,
    `${label}: the homepage logo has only its short attribution link, not another content section`)
  assert.equal(await badge.locator('h2, h3, p').count(), 0,
    `${label}: the logo adds no heading or explanatory paragraph to the landing page`)
  assert.equal(await badge.locator('button, input, iframe').count(), 0,
    `${label}: this is information and navigation, not another setup or third-party embed`)

  assert.equal(await badge.locator('a').count(), 1)
  const attribution = badge.getByTestId('public-landing-oer-licensing')
  assert.equal(await attribution.evaluate((element) => element.tagName.toLowerCase()), 'a')
  assert.equal(normalizeText(await attribution.innerText()), expected.licensingAction)
  assert.equal(await attribution.getAttribute('href'), '/legal#oer-logo',
    `${label}: attribution is one click away at the specific local legal section`)
  assert(await attribution.isVisible(), `${label}: the attribution link remains visibly discoverable`)

  await badge.scrollIntoViewIfNeeded()
  const logo = badge.getByTestId('public-landing-oer-logo')
  const image = await logo.evaluate(async (element) => {
    if (!(element instanceof HTMLImageElement)) throw new Error('OER logo must be an image')
    await element.decode()
    const bounds = element.getBoundingClientRect()
    return {
      alt: element.alt,
      height: element.naturalHeight,
      width: element.naturalWidth,
      source: element.getAttribute('src'),
      sameOrigin: new URL(element.currentSrc).origin === window.location.origin,
      renderedRatio: bounds.width / bounds.height,
      renderedWidth: bounds.width,
      visible: bounds.width > 0 && bounds.height > 0,
      filter: getComputedStyle(element).filter,
    }
  })
  assert.deepEqual({ alt: image.alt, height: image.height, width: image.width, source: image.source }, {
    alt: expected.logoAlt, height: 221, width: 330, source: '/assets/third-party/oer/global-oer-logo.png',
  }, `${label}: the attributed original logo is hosted locally with its actual dimensions`)
  assert(image.sameOrigin && image.visible, `${label}: the logo loads locally and visibly`)
  assert(Math.abs(image.renderedRatio - 330 / 221) < 0.01, `${label}: the complete logo is not distorted`)
  assert(image.renderedWidth > 100,
    `${label}: the original logo is prominent enough to read inside the curricula panel`)
  assert.equal(image.filter, 'none', `${label}: the original logo is not recolored in either theme`)

  const layout = await badge.evaluate((element) => {
    const rect = element.getBoundingClientRect()
    const panel = element.closest('[data-testid="public-landing-panel-curricula"]')
    if (!panel) throw new Error('OER logo must be inside the curricula panel')
    const panelRect = panel.getBoundingClientRect()
    const content = panel.querySelector('[data-testid="public-landing-curricula-content"]')!
    const contentRect = content.getBoundingClientRect()
    const heading = content.querySelector('h2')!
    const headingTextRange = document.createRange()
    headingTextRange.selectNodeContents(heading)
    const headingTextRect = headingTextRange.getBoundingClientRect()
    const columnLayout = window.innerWidth >= 480
    const imageRect = element.querySelector('img')!.getBoundingClientRect()
    const captionRect = element.querySelector('span')!.getBoundingClientRect()
    const controlsFit = [...content.querySelectorAll('button, a')].every((control) => {
      const controlRect = control.getBoundingClientRect()
      return controlRect.left >= contentRect.left && controlRect.right <= contentRect.right
        && controlRect.top >= contentRect.top && controlRect.bottom <= contentRect.bottom
    })
    return {
      insidePanel: rect.left >= panelRect.left && rect.right <= panelRect.right
        && rect.top >= panelRect.top && rect.bottom <= panelRect.bottom,
      adjacentContent: element.parentElement === content.parentElement,
      noContentOverlap: columnLayout ? contentRect.right <= rect.left + 1 : contentRect.bottom <= rect.top + 1,
      fillsPanelEdge: columnLayout
        ? Math.abs(rect.top - panelRect.top) <= 1 && Math.abs(rect.bottom - panelRect.bottom) <= 1
          && Math.abs(rect.right - panelRect.right) <= 1
        : Math.abs(rect.left - panelRect.left) <= 1 && Math.abs(rect.right - panelRect.right) <= 1
          && rect.height >= 176 && Math.abs(rect.bottom - panelRect.bottom) <= 1,
      noHeadingTextOverflow: headingTextRect.left >= contentRect.left && headingTextRect.right <= contentRect.right,
      controlsFit,
      imageFits: imageRect.left >= rect.left && imageRect.right <= rect.right
        && imageRect.top >= rect.top && imageRect.bottom <= captionRect.top + 1,
    }
  })
  assert.deepEqual(layout, {
    insidePanel: true, adjacentContent: true, noContentOverlap: true, fillsPanelEdge: true,
    noHeadingTextOverflow: true, controlsFit: true, imageFits: true,
  }, `${label}: the logo fills the panel-height desktop column or the full-width mobile area without content overlap`)
  await assertNoHorizontalOverflow(page, `${label}: the integrated image area does not introduce horizontal overflow`)
}

const STORY_SCENES = ['map', 'path', 'paper', 'coach', 'done'] as const

/** The story stands still here. `testLandingStory.ts` lets it run. */
const assertStory = async (page: Page, language: Language, viewport: string) => {
  const label = `${language} ${viewport}`
  const story = page.getByTestId('public-landing-story')
  const controls = page.getByTestId('public-landing-scene-controls')
  const stations = controls.getByRole('group').getByRole('button')
  const toggle = page.getByTestId('public-landing-story-toggle')
  const description = page.locator('.public-landing-hero-description')
  const { scenes } = expectedByLanguage[language]
  const assertScene = async (index: number) => {
    await page.waitForFunction((scene) => (
      document.querySelector('[data-testid="public-landing-story"]')?.getAttribute('data-scene') === scene
    ), STORY_SCENES[index])
    assert.deepEqual(
      await stations.evaluateAll((buttons) => buttons.map((button) => button.getAttribute('aria-pressed'))),
      STORY_SCENES.map((_, station) => String(station === index)),
      `${label}: exactly the station of the visible scene is pressed`,
    )
    const text = normalizeText(await description.innerText())
    assert(text.startsWith(scenes[index]![1]), `${label}: the text belongs to ${STORY_SCENES[index]}, got ${text}`)
  }
  const layout = () => page.evaluate(() => (
    [
      '.story',
      '.public-landing-hero-title',
      '[data-testid="public-landing-action-learning"]',
    ].map((selector) => {
      const bounds = document.querySelector(selector)!.getBoundingClientRect()
      return [bounds.left + window.scrollX, bounds.top + window.scrollY, bounds.width, bounds.height]
    })
  ))
  const baseline = await layout()
  const assertStableLayout = async (stage: string) => {
    const current = await layout()
    assert(
      current.every((bounds, index) => bounds.every((value, dimension) => (
        Math.abs(value - baseline[index]![dimension]!) <= 1
      ))),
      `${label} (${stage}): the story never shifts the stage, the headline or the primary action; `
        + `baseline=${JSON.stringify(baseline)}, current=${JSON.stringify(current)}`,
    )
  }

  assert((await controls.getByRole('group').getAttribute('aria-label'))?.trim(), `${label}: the stations have an accessible group name`)
  assert.deepEqual(
    await stations.allTextContents().then((values) => values.map(normalizeText)),
    scenes.map(([name]) => name),
    `${label}: every scene has its station`,
  )
  for (const station of await stations.all()) {
    assert.equal(await station.getAttribute('type'), 'button')
    assert((await station.boundingBox())!.height >= 44, `${label}: every station is a touch-friendly target`)
  }
  assert((await toggle.getAttribute('aria-label'))?.trim(), `${label}: whoever wants calm can stop the story`)
  assert.equal(await page.locator('.public-landing-image-caption').count(), 1)

  for (const [index, scene] of STORY_SCENES.entries()) {
    await page.getByTestId(`public-landing-story-${scene}`).click()
    await assertScene(index)
    await assertStableLayout(scene)
    const action = page.getByTestId('public-landing-story-action')
    const target = scene === 'path' ? (language === 'de' ? /^\/weg\/.+-4acca6ef$/u : /^\/path\/.+-4acca6ef$/u)
      : scene === 'map' || scene === 'done' ? /^\/explorer\?/u : null
    assert.equal(await action.count(), target ? 1 : 0, `${label}: ${scene} leads on where there is something to see`)
    if (target) assert.match((await action.getAttribute('href'))!, target)
    assert.equal(await story.evaluate((element) => {
      const frame = element.getBoundingClientRect()
      return [...element.querySelectorAll('.story-corner > *')].every((part) => {
        const bounds = part.getBoundingClientRect()
        return bounds.left >= frame.left && bounds.right <= frame.right && bounds.top >= frame.top && bounds.bottom <= frame.bottom
      })
    }), true, `${label}: the action and the AI notice of ${scene} stay on the stage`)
  }

  const station = (scene: typeof STORY_SCENES[number]) => page.getByTestId(`public-landing-story-${scene}`)
  await station('done').press('ArrowRight')
  await assertScene(0)
  assert(await station('map').evaluate((element) => element === document.activeElement), `${label}: the focus goes along with the arrow keys`)
  await station('map').press('ArrowLeft')
  await assertScene(4)
  await station('coach').focus()
  await station('coach').press('Enter')
  await assertScene(3)

  const pointer = async (endX: number, endY: number, cancel = false, isPrimary = true) => {
    const start = { pointerId: 41, pointerType: 'touch', isPrimary, clientX: 180, clientY: 100 }
    await story.dispatchEvent('pointerdown', start)
    if (cancel) await story.dispatchEvent('pointercancel', start)
    await story.dispatchEvent('pointerup', { ...start, clientX: endX, clientY: endY })
  }
  assert(
    (await story.evaluate((element) => getComputedStyle(element).touchAction)).includes('pan-y'),
    `${label}: the stage permits ordinary vertical touch scrolling`,
  )
  await pointer(65, 110)
  await assertScene(4)
  await pointer(290, 100)
  await assertScene(3)
  for (const [x, y, cancel, primary] of [[190, 240], [80, 230], [65, 110, true], [65, 110, false, false]] as [number, number, boolean?, boolean?][]) {
    await pointer(x, y, cancel, primary)
    await assertScene(3)
  }
  await station('map').click()
  await assertScene(0)
  await assertStableLayout('keyboard and pointer selection')
}

const assertLandingContract = async (page: Page, language: Language, viewport: string) => {
  const expected = expectedByLanguage[language]
  const landing = page.getByTestId('public-landing-panels')
  await landing.waitFor()
  // Everything below looks at a page that stands still.
  await page.getByTestId('public-landing-story-toggle').click()
  assert.equal(await page.getByTestId('public-landing-story').getAttribute('data-playing'), 'false')
  await page.getByTestId('public-landing-story-map').click()
  await page.evaluate(() => document.fonts.ready)
  const titleTypography = await landing.locator('.public-landing-hero-title').evaluate((element) => {
    const style = getComputedStyle(element)
    return {
      fontFamily: style.fontFamily,
      fontLoaded: document.fonts.check('700 38px "Caveat"'),
      fontSize: parseFloat(style.fontSize),
    }
  })
  assert(titleTypography.fontFamily.includes('Caveat') && titleTypography.fontLoaded,
    `${language} ${viewport}: the locally hosted handwritten title font loads`)
  assert(titleTypography.fontSize >= 24,
    `${language} ${viewport}: the handwritten hero heading remains large, readable text`)

  const stage = page.getByTestId('public-landing-story').locator('canvas')
  assert.equal(await stage.count(), 1, `${language} ${viewport}: the story is drawn on one stage`)
  assert.equal(await stage.getAttribute('aria-hidden'), 'true', `${language} ${viewport}: the text beside the stage says what it shows`)
  const imageCaption = landing.locator('.public-landing-image-caption')
  assert.equal(await imageCaption.count(), 1, `${language} ${viewport}: one contextual image disclosure is present`)
  assert.equal(normalizeText(await imageCaption.innerText()), expected.imageCaption)
  assert(await imageCaption.isVisible(), `${language} ${viewport}: the localized AI image notice is visible`)
  const imageLayout = await stage.evaluate((element) => {
    const image = element.getBoundingClientRect()
    const hero = element.closest('article')!
    const visual = hero.querySelector('.story')!
    const frame = visual.getBoundingClientRect()
    const title = hero.querySelector('h2')!.getBoundingClientRect()
    const caption = hero.querySelector('.public-landing-image-caption')!.getBoundingClientRect()
    return {
      captionInsideImage: caption.top >= image.top && caption.bottom <= image.bottom
        && caption.left >= image.left && caption.right <= image.right,
      height: image.height,
      imageAboveTitle: frame.bottom <= title.top,
      position: getComputedStyle(visual).position,
      width: image.width,
    }
  })
  assert(imageLayout.width > 0 && imageLayout.height > 0, `${language} ${viewport}: the stage has visible dimensions`)
  assert(imageLayout.captionInsideImage, `${language} ${viewport}: the AI disclosure stays directly on the stage`)
  const desktop = await page.evaluate(() => window.matchMedia('(min-width: 1024px)').matches)
  if (desktop) {
    assert.equal(
      imageLayout.position,
      'absolute',
      `${language} ${viewport}: the stage is the background of the desktop hero`,
    )
  } else {
    assert(
      !['absolute', 'fixed'].includes(imageLayout.position),
      `${language} ${viewport}: the stage has its own place in the document flow of a phone`,
    )
    assert(
      Math.abs(imageLayout.width / imageLayout.height - 4 / 3) <= 0.01,
      `${language} ${viewport}: phones and tablets keep the shape of the stage`,
    )
    assert(imageLayout.imageAboveTitle, `${language} ${viewport}: mobile title and actions are below the stage`)
  }
  await assertStory(page, language, viewport)

  assert.equal(
    await page.evaluate(() => document.documentElement.lang),
    language,
    `${language} ${viewport}: the document language follows the selected UI language`,
  )
  assert.equal(
    normalizeText(await page.locator('body').innerText()).includes(expected.removedHeroLine),
    false,
    `${language} ${viewport}: the redundant five-minute hero line is completely absent`,
  )
  assert.deepEqual(
    await landing.locator(':scope > [data-testid]').evaluateAll((elements) => (
      elements.map((element) => element.getAttribute('data-testid'))
    )),
    [...panelTestIds],
    `${language} ${viewport}: the four audience panels keep their semantic order without an extra OER strip`,
  )

  for (const panelTestId of panelTestIds) {
    const panel = page.getByTestId(panelTestId)
    assert.equal(await panel.count(), 1, `${language}: ${panelTestId} is unique`)
    assert.equal(
      await panel.evaluate((element) => ['a', 'button'].includes(element.tagName.toLowerCase())),
      false,
      `${language}: ${panelTestId} is not one enclosing interaction`,
    )
    assert.equal(
      await panel.locator('h2').count(),
      1,
      `${language}: ${panelTestId} is one level-two section below the page heading`,
    )
  }

  assert.equal(
    await page.getByTestId('skillpilot-overview-heading').textContent().then(normalizeText),
    expected.overviewTitle,
    `${language}: the unchanged overview receives the active language`,
  )
  await assertPanelHeadingIcons(page, language, viewport)

  const accessNotice = page.getByTestId('public-landing-access-notice')
  assert.equal(await accessNotice.count(), 1, `${language}: one compact access notice is present`)
  assert.equal(
    await accessNotice.evaluate((element) => element.tagName.toLowerCase()),
    'details',
    `${language}: the complete access explanation is progressively disclosed`,
  )
  assert.equal(
    await accessNotice.getAttribute('open'),
    null,
    `${language}: access details do not dominate the calm initial page`,
  )
  assert.equal(
    await accessNotice.locator(':scope > summary > span').first().textContent().then(normalizeText),
    expected.accessSummary,
    `${language}: the essential current availability remains visible without expanding details`,
  )
  assert.equal(
    normalizeText(await accessNotice.locator(':scope > div').textContent()).replace(
      language === 'de' ? 'Zugänge vergleichen' : 'Compare access options',
      '',
    ).trim(),
    expected.accessNotice,
    `${language}: the access notice states the current provider availability truthfully`,
  )
  assert.equal(
    await accessNotice.evaluate((notice) => (
      notice.closest('[data-testid="public-landing-panel-learning"]') !== null
    )),
    true,
    `${language}: the access notice remains attached to the learning entry`,
  )
  assert.equal(
    await page.getByTestId('public-landing-access-link').getAttribute('href'),
    '/faq/coach-setup',
    `${language}: the compact notice keeps the access comparison target`,
  )
  await accessNotice.locator(':scope > summary').click()
  assert.equal(
    await page.getByTestId('public-landing-access-link').isVisible(),
    true,
    `${language}: the complete access explanation and comparison action open on demand`,
  )

  assert.equal(
    await page.getByTestId('public-landing-curricula-content').getByRole('listitem').first().getByRole('link').getAttribute('data-testid'),
    'public-landing-action-map-video',
    `${language}: the video tour opens directly from the first action in the curricula card`,
  )

  const [learn, film, quickstart] = await Promise.all(
    ['learning', 'coaching-video', 'quickstart'].map((action) =>
      page.getByTestId(`public-landing-action-${action}`).boundingBox()),
  )
  assert(learn && film && quickstart, `${language}: the coaching entry is visible alongside the other hero actions`)
  if (page.viewportSize()!.width < 480) {
    assert(film.y >= learn.y + learn.height, `${language}: the film follows the primary action on phones`)
  } else if (page.viewportSize()!.width >= 600) {
    assert(film.x >= learn.x + learn.width && Math.abs(film.y - learn.y) < 2,
      `${language}: the film sits beside the primary action on wider screens`)
  }
  assert(quickstart.y >= film.y + film.height, `${language}: help links have a separate row`)

  const usesNewTab = page.viewportSize()!.width >= 1024
  const newTabNotice = language === 'de' ? 'Öffnet in einem neuen Tab' : 'Opens in a new tab'
  for (const testId of filmActionTestIds) {
    const link = page.getByTestId(testId)
    assert.equal(await link.getAttribute('target'), usesNewTab ? '_blank' : null)
    assert.equal(await link.getAttribute('rel'), usesNewTab ? 'noopener' : null)
    assert.equal(await link.getAttribute('title'), usesNewTab ? newTabNotice : null)
    assert.equal(await link.getAttribute('aria-description'), usesNewTab ? newTabNotice : null)
  }

  for (const [testId, expectedHref] of routeActions(language)) {
    const action = page.getByTestId(testId)
    assert.equal(await action.count(), 1, `${language}: ${testId} is unique`)
    assert.equal(
      await action.evaluate((element) => element.tagName.toLowerCase()),
      'a',
      `${language}: ${testId} is a real navigation link`,
    )
    assert.equal(
      await action.getAttribute('href'),
      expectedHref,
      `${language}: ${testId} has one unambiguous destination`,
    )
  }

  for (const { actionTestId } of callbackActions) {
    const action = page.getByTestId(actionTestId)
    assert.equal(await action.count(), 1, `${language}: ${actionTestId} is unique`)
    assert.equal(
      await action.evaluate((element) => element.tagName.toLowerCase()),
      'button',
      `${language}: ${actionTestId} is a callback button`,
    )
    assert.equal(await action.getAttribute('type'), 'button')
  }

  assert.equal(
    await landing.locator('a a, a button, button a, button button').count(),
    0,
    `${language}: landing interactions are never nested`,
  )
  const accessibleActionNames = await landing.locator('a, button').evaluateAll((elements) => (
    elements.map((element) => (
      element.getAttribute('aria-label') || element.textContent || ''
    ).replace(/\s+/gu, ' ').trim())
  ))
  assert(
    accessibleActionNames.every(Boolean),
    `${language}: every landing action has an accessible name`,
  )

  await assertPillContentAndSizing(page, language, viewport)
  await assertPanelInteractionFeel(page, language, viewport)

  const footer = page.getByTestId('public-landing-footer')
  assert.equal(await footer.count(), 1, `${language}: one public footer is present`)
  assert.deepEqual(
    await footer.locator('a').evaluateAll((links) => links.map((link) => ({
      href: link.getAttribute('href'),
      label: (link.textContent || '').replace(/\s+/gu, ' ').trim(),
    }))),
    [
      { href: '/stats', label: expected.footerLabels[0] },
      { href: '/legal', label: expected.footerLabels[1] },
      { href: '/privacy', label: expected.footerLabels[2] },
      { href: '/imprint', label: expected.footerLabels[3] },
    ],
    `${language}: the footer contains only the four agreed information and legal targets`,
  )

  await assertPanelLayout(page, language, viewport)
  await assertOerBadge(page, language, viewport)
}

async function assertStaticLayoutStylesCancelRunningTransitions(browser: Browser) {
  const page = await browser.newPage()
  try {
    await page.setContent('<div id="probe" style="width: 300px; transition: width 60s linear"></div>')
    await page.locator('#probe').evaluate((element) => {
      const probe = element as HTMLElement
      probe.getBoundingClientRect()
      probe.style.width = '200px'
    })
    await page.waitForFunction(() => document.getElementById('probe')!.getAnimations().length > 0)
    await page.addStyleTag({ content: staticLayoutStyles })
    assert.deepEqual(
      await page.locator('#probe').evaluate((element) => ({
        width: element.getBoundingClientRect().width,
        animations: element.getAnimations().length,
      })),
      { width: 200, animations: 0 },
      'layout measurements must use the final geometry even when a CSS transition is already running',
    )
  } finally {
    await page.close()
  }
}

/** A first visit follows the browser. Only a choice is stored, and from then on it counts. */
async function assertFirstVisitLanguage(browser: Browser, baseUrl: string) {
  for (const [locale, first, choice] of [['de-AT', 'de', 'en'], ['en-US', 'en', 'de'], ['fr-FR', 'en', 'de']] as const) {
    const context = await browser.newContext({ locale, viewport: { width: 1_280, height: 1_000 } })
    try {
      const page = await context.newPage()
      const assertLanguage = async (language: Language, stored: Language | null, message: string) => {
        assert.equal(normalizeText(await page.getByTestId('public-landing-action-learning').textContent()),
          expectedByLanguage[language].landingPillLabels[0], `${locale}: ${message}`)
        await page.waitForFunction((expected) => document.documentElement.lang === expected, language)
        assert.equal(await page.evaluate(() => localStorage.getItem('skillpilot_lang')), stored, `${locale}: ${message}`)
      }
      await page.goto(baseUrl)
      await assertLanguage(first, null, 'the first visit follows the browser and stores nothing')
      await page.getByRole('button', { name: choice.toUpperCase(), exact: true }).click()
      await assertLanguage(choice, choice, 'a choice is stored')
      await page.reload()
      await assertLanguage(choice, choice, 'the choice counts on the next visit')
    } finally {
      await context.close()
    }
  }
}

const appRoot = fileURLToPath(new URL('../', import.meta.url))
const oerLogoBytes = readFileSync(new URL('../public/assets/third-party/oer/global-oer-logo.png', import.meta.url))
assert.deepEqual([...oerLogoBytes.subarray(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10], 'the locally hosted logo is an actual PNG')
assert.equal(oerLogoBytes.readUInt32BE(16), 330)
assert.equal(oerLogoBytes.readUInt32BE(20), 221)
const server = await startViteTestServer(
  appRoot,
  'scripts/fixtures/sessionSetupCompletionUi.html',
  { plugins: [tailwindcss()] },
)

let browser: Browser | null = null

try {
  browser = await chromium.launch({
    headless: true,
    args: [
      '--disable-background-networking',
      '--disable-dev-shm-usage',
      '--disable-gpu',
      '--no-first-run',
      '--no-sandbox',
    ],
  })
  const baseUrl = `${server.baseUrl}/scripts/fixtures/sessionSetupCompletionUi.html`
  const viewportFailures: string[] = []

  await assertStaticLayoutStylesCancelRunningTransitions(browser)
  await assertFirstVisitLanguage(browser, baseUrl)

  const touchContext = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 844 } })
  try {
    const phone = await touchContext.newPage()
    await phone.goto(baseUrl)
    for (const viewport of [{ width: 390, height: 844 }, { width: 844, height: 390 }, { width: 1080, height: 600 }]) {
      await phone.setViewportSize(viewport)
      for (const testId of filmActionTestIds) {
        assert.equal(await phone.getByTestId(testId).getAttribute('target'), null,
          `touch devices keep ${testId} in the current tab at every orientation`)
      }
    }
  } finally {
    await touchContext.close()
  }

  for (const language of ['de', 'en'] as const) {
    for (const viewport of [
      { height: 900, label: 'small-mobile', width: 320 },
      { height: 900, label: 'mobile', width: 375 },
      { height: 1_000, label: 'tablet', width: 768 },
      { height: 1_000, label: 'desktop', width: 1_280 },
    ].flatMap((viewport) => (['light', 'dark'] as const).map((theme) => ({
      ...viewport,
      label: `${viewport.label}-${theme}`,
      theme,
    })))) {
      const context = await browser.newContext({
        locale: language === 'de' ? 'de-DE' : 'en-US',
        viewport: { height: viewport.height, width: viewport.width },
      })
      await context.addInitScript(({ language, theme }) => {
        localStorage.setItem('skillpilot_lang', language)
        localStorage.setItem('skillpilot_theme', theme)
      }, { language, theme: viewport.theme })
      const page = await context.newPage()
      const externalRequests: string[] = []
      page.on('request', (request) => {
        if (/^https?:/u.test(request.url()) && new URL(request.url()).origin !== new URL(server.baseUrl).origin) {
          externalRequests.push(request.url())
        }
      })
      page.setDefaultTimeout(10_000)
      await page.goto(baseUrl)
      await page.addStyleTag({ content: staticLayoutStyles })
      await page.addStyleTag({ url: `${server.baseUrl}/src/index.css` })
      try {
        assert(
          await page.locator('html').evaluate((element, theme) => element.classList.contains(theme), viewport.theme),
          `${language} ${viewport.label}: the requested color theme is active`,
        )
        await assertLandingContract(page, language, viewport.label)
        assert.deepEqual(externalRequests, [], `${language} ${viewport.label}: external source and license links do not cause third-party requests before being clicked`)
      } catch (error) {
        viewportFailures.push(`${language} ${viewport.label}: ${String(error)}`)
      } finally {
        await context.close()
      }
    }

    const termsContext = await browser.newContext({
      locale: language === 'de' ? 'de-DE' : 'en-US',
    })
    await termsContext.addInitScript((selectedLanguage) => {
      localStorage.setItem('skillpilot_lang', selectedLanguage)
    }, language)
    const termsPage = await termsContext.newPage()
    termsPage.setDefaultTimeout(10_000)

    for (const { actionTestId, role } of callbackActions) {
      await termsPage.goto(baseUrl)
      await termsPage.addStyleTag({ url: `${server.baseUrl}/src/index.css` })
      const initialUrl = termsPage.url()
      await termsPage.getByTestId(actionTestId).click()
      const termsCheckbox = termsPage.locator('form input[type="checkbox"]')
      await termsCheckbox.waitFor()
      assert.deepEqual(
        await termsPage.evaluate(() => (
          (window as Window & { __sessionSetupRoleProbe?: LandingRole[] })
            .__sessionSetupRoleProbe ?? []
        )),
        [role],
        `${language}: ${actionTestId} selects only the intended ${role} handler`,
      )
      assert.equal(
        termsPage.url(),
        initialUrl,
        `${language}: ${actionTestId} enters setup without a route detour`,
      )
      assert.equal(
        await termsPage.getByTestId('public-landing-panels').count(),
        0,
        `${language}: ${actionTestId} leaves the landing panels for the setup gate`,
      )
      assert.equal(
        await termsPage.getByTestId('public-landing-story').count(),
        0,
        `${language}: ${actionTestId} removes the story from setup forms`,
      )
      assert.equal(await termsPage.getByTestId('public-landing-scene-controls').count(), 0)
      assert.equal(await termsPage.getByTestId('public-landing-oer').count(), 0,
        `${language}: the OER logo also stays out of setup forms`)
      assert.equal(
        await termsCheckbox.count(),
        1,
        `${language}: ${actionTestId} reaches the shared Terms gate before role setup`,
      )
    }
    await termsContext.close()
  }

  const packageConsumerServer = await startViteTestServer(
    appRoot,
    'scripts/fixtures/sessionSetupCompletionUi.html',
    { mode: 'package-consumer', plugins: [tailwindcss()] },
  )
  try {
    for (const language of ['de', 'en'] as const) {
      const context = await browser.newContext({ viewport: { width: 375, height: 900 } })
      await context.addInitScript((selectedLanguage) => localStorage.setItem('skillpilot_lang', selectedLanguage), language)
      const page = await context.newPage()
      try {
        await page.goto(`${packageConsumerServer.baseUrl}/scripts/fixtures/sessionSetupCompletionUi.html`)
        await page.getByTestId('public-landing-panels').waitFor()
        await page.addStyleTag({ content: staticLayoutStyles })
        await page.addStyleTag({ url: `${packageConsumerServer.baseUrl}/src/index.css` })
        await assertOerBadge(page, language, 'package-consumer')
        assert.equal(await page.getByTestId('public-landing-action-goal-book').count(), 0,
          `${language}: the original learning-goal-book promotion remains gated in package-consumer mode`)
        assert.equal(await page.getByTestId('public-landing-action-comics').count(), 0,
          `${language}: repository idea-comics promotion remains gated in package-consumer mode`)
        assert.equal(await page.getByTestId('public-landing-action-coaching-video').count(), 0,
          `${language}: standalone packages omit the repository-hosted coaching film`)
        assert.equal(await page.getByTestId('public-landing-action-map-video').count(), 0,
          `${language}: standalone packages omit the repository-hosted tour`)
        assert.equal(await page.getByTestId('skillpilot-overview-format-video').getAttribute('href'), `/presentation/${language}`,
          `${language}: standalone packages keep the existing presentation entry`)
        assert.equal(await page.getByTestId('public-landing-action-learning').count(), 1,
          `${language}: package-consumer mode preserves the existing learning entry`)
      } finally {
        await context.close()
      }
    }
  } finally {
    await packageConsumerServer.close()
  }

  assert.deepEqual(viewportFailures, [], 'all localized hero layouts must satisfy the landing contract')
  console.log('Public landing contract UI tests passed')
} finally {
  try {
    await browser?.close()
  } finally {
    await server.close()
  }
}
