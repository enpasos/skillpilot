import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

import tailwindcss from '@tailwindcss/vite'
import { chromium, type Browser, type Locator, type Page } from 'playwright'

import { FILM_COPY } from '../src/components/coachFilm/filmScript'
import { startViteTestServer } from './viteTestServer'

type Language = 'de' | 'en'
type LandingRole = 'learner' | 'trainer' | 'explorer'

// A zero duration does not cancel transitions that have already started.
const staticLayoutStyles = '*, *::before, *::after { transition: none !important; animation: none !important; }'

interface LanguageExpectation {
  access: string
  accessLink: string
  courses: string[]
  footerLabels: string[]
  imageCaption: string
  /** The five stations of the story, each with the beginning of the text that belongs to it. */
  scenes: [string, string][]
  landingPillLabels: string[]
  license: string
  panelHeadingLabels: string[]
  removedHeroLine: string
}

const expectedByLanguage: Record<Language, LanguageExpectation> = {
  de: {
    access: 'SkillPilot ist kostenlos und in der Beta. Zum Lernen brauchst du Claude Pro (Abo, ab 18 Jahren) oder ChatGPT Desktop (Windows).',
    accessLink: 'Zugänge vergleichen',
    courses: ['Mathematik', 'Physik', 'Chemie', 'Biologie', 'Wirtschaftswissenschaften', 'Politik und Wirtschaft', 'Lineare Algebra', 'Das Plancksche Strahlungsgesetz'],
    footerLabels: ['Statistiken', 'Nutzungsbedingungen', 'Datenschutz', 'Impressum'],
    imageCaption: 'KI-generiert',
    scenes: [['Karte', 'SkillPilot ist deine Lernkarte mit KI\u2011Coach: Du wählst ein Ziel'], ['Weg', 'Jeder Schritt baut auf dem auf'],
      ['Papier', 'Du rechnest selbst'], ['Coach', 'Im Gespräch oder im Chat'], ['Geschafft', 'Was du kannst, wird auf deiner Karte grün.']],
    landingPillLabels: ['Jetzt lernen', FILM_COPY.de.open, '5-Minuten-Quickstart', 'FAQ', 'Ideen-Comics', 'Lernzielbücher', 'Kurse planen', 'Whitepaper lesen', 'Anhören · 6 Min.', 'Mitmachen', 'Alle Kurse ansehen'],
    license: 'Offene Bildungsressourcen (OER) unter CC BY 4.0',
    panelHeadingLabels: ['Dein Lernen. Dein Tempo.', 'Was möchtest du lernen?', 'Für den Unterricht', 'Alles Wissen. Für jeden Menschen.'],
    removedHeroLine: 'So startest du in 5 Minuten',
  },
  en: {
    access: 'SkillPilot is free and in beta. To learn, you need Claude Pro (subscription, 18 and over) or ChatGPT Desktop (Windows).',
    accessLink: 'Compare access options',
    courses: ['Linear Algebra', 'Planck’s Radiation Law', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Economics', 'Politics and Economics'],
    footerLabels: ['Statistics', 'Terms of Use', 'Privacy', 'Imprint'],
    imageCaption: 'AI-generated',
    scenes: [['Map', 'SkillPilot is your learning map with an AI coach: you pick a goal'], ['Path', 'Every step builds on what you can already do.'],
      ['Paper', 'You work it out yourself'], ['Coach', 'Talking or typing'], ['Done', 'What you can do turns green on your map.']],
    landingPillLabels: ['Learn now', FILM_COPY.en.open, '5-minute quickstart', 'FAQ', 'Idea comics', 'Learning goal books', 'Plan courses', 'Read the whitepaper', 'Listen · 6 min', 'Get involved', 'See all courses'],
    license: 'Open educational resources (OER) under CC BY 4.0',
    panelHeadingLabels: ['Your learning. Your pace.', 'What would you like to learn?', 'For teaching', 'All knowledge. For everyone.'],
    removedHeroLine: 'Start in 5 minutes',
  },
}

const panelTestIds = [
  'public-landing-panel-learning',
  'public-landing-panel-courses',
  'public-landing-panel-teaching',
  'skillpilot-overview-entry',
] as const

const callbackActions: Array<{
  actionTestId: string
  /** The role that the button gives before the terms are accepted. Nobody is a teacher until then. */
  role: LandingRole | null
}> = [
  { actionTestId: 'public-landing-action-learning', role: 'learner' },
  { actionTestId: 'public-landing-action-course-planning', role: null },
]

/** In the order of `landingPillLabels`. The first two are the buttons of the story, the last one is a box among the courses. */
const landingPillActionTestIds = [
  'public-landing-action-learning',
  'public-landing-action-film',
  'public-landing-action-quickstart',
  'public-landing-action-faq',
  'public-landing-action-comics',
  'public-landing-action-goal-book',
  'public-landing-action-course-planning',
  'skillpilot-overview-format-whitepaper',
  'skillpilot-overview-format-audio',
  'public-landing-action-curriculum-champions',
  'public-landing-action-explorer',
] as const

const interactiveLandingPanels = [
  { actionTestId: 'public-landing-action-learning', panelTestId: 'public-landing-panel-learning' },
  { actionTestId: 'public-landing-action-course-planning', panelTestId: 'public-landing-panel-teaching' },
] as const

const COURSE_CHOICE = '/explorer?l=3bdc6a37-9468-50ab-aee4-0a6180db477b&map=courses'

const routeActions = (language: Language) => ([
  ['public-landing-action-quickstart', `/quickstart/${language}`],
  ['public-landing-action-faq', '/faq'],
  ['public-landing-action-explorer', COURSE_CHOICE],
  ['skillpilot-overview-format-audio', `/whitepaper/${language}?play=audio#audio`],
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

const assertPanelHeadings = async (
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
    assert.equal(await heading.locator('svg').count(), 0, `${language} ${viewport}: ${panelTestId} needs no sign beside its heading`)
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
    if (testId === 'public-landing-action-explorer') continue
    if (testId === 'public-landing-action-learning' || testId === 'public-landing-action-film') {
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
    assert(metrics.height >= 36, `${language} ${viewport}: ${testId} is large enough for a finger`)
    assert(
      Math.abs(metrics.height - referenceMetrics.height) <= 2,
      `${language} ${viewport}: ${testId} height ${metrics.height}px matches the other links and stays on one line`,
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
      testIds: ['skillpilot-overview-format-whitepaper', 'skillpilot-overview-format-audio', 'public-landing-action-curriculum-champions'],
    },
    {
      label: 'teaching',
      testIds: ['public-landing-action-comics', 'public-landing-action-goal-book', 'public-landing-action-course-planning'],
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
  assert(overviewGreen > overviewRed + 20 && overviewGreen > overviewBlue + 20,
    `${language} ${viewport}: overview actions now use the emerald green accent`)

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
    const [hero, courses, teaching, idea] = bounds
    assert(courses!.top >= hero!.bottom && teaching!.top >= courses!.bottom, `${language} ${viewport}: story, courses and cards follow each other`)
    assert(
      Math.abs(teaching!.top - idea!.top) <= 1 && Math.abs(teaching!.bottom - idea!.bottom) <= 1 && idea!.left >= teaching!.right,
      `${language} ${viewport}: the two cards form one row of the same height`,
    )
    assert(
      [hero!.left, courses!.left].every((left) => Math.abs(left - teaching!.left) <= 1)
        && [hero!.right, courses!.right].every((right) => Math.abs(right - idea!.right) <= 1),
      `${language} ${viewport}: every row has the full width`,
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

/** One box per finished subject and course, as in „Lernkarte erkunden“. */
const assertCourses = async (page: Page, language: Language, viewport: string) => {
  const label = `${language} ${viewport}`
  const boxes = page.getByTestId('public-landing-panel-courses').locator('a.lum-course')
  const shown = await boxes.evaluateAll((links) => links.map((link) => {
    const box = link.getBoundingClientRect(), name = link.querySelector('strong')!, range = document.createRange()
    range.selectNodeContents(name)
    const text = range.getBoundingClientRect(), sign = link.querySelector('.lum-course-sign')!
    return {
      name: name.textContent!.replaceAll('\u00ad', ''),
      href: link.getAttribute('href')!,
      fits: text.left >= box.left && text.right <= box.right && text.top >= box.top && text.bottom <= box.bottom,
      coloured: getComputedStyle(sign).backgroundImage.includes('gradient'),
    }
  }))
  assert.deepEqual(shown.map(({ name }) => name), expectedByLanguage[language].courses, `${label}: every finished subject and course has one box`)
  assert(shown.every(({ fits }) => fits), `${label}: every name fits its box: ${JSON.stringify(shown.filter(({ fits }) => !fits))}`)
  assert(shown.every(({ coloured }) => coloured), `${label}: the boxes carry the colours of their subjects`)
  const subjects = Array<string>(6).fill(COURSE_CHOICE)
  const university = ['/explorer?l=3bdc6a37-9468-50ab-aee4-0a6180db477b&map=1', '/explorer?l=aebed442-a0f3-593b-aaa4-8d8bd48c8218&map=1']
  assert.deepEqual(shown.map(({ href }) => href), language === 'en' ? [...university, ...subjects] : [...subjects, ...university],
    `${label}: a subject opens the choice of its courses, a single course its map; in English the university stands first`)
  const list = page.getByTestId('public-landing-panel-courses').locator('ul')
  assert(await list.evaluate((element) => {
    const last = element.lastElementChild!.getBoundingClientRect()
    return Math.abs(last.right - element.getBoundingClientRect().right) <= 1
  }), `${label}: the last box fills its row`)
}

/** The comics are shown, the licence is named, and neither asks another site for anything. */
const assertTeachingCard = async (page: Page, language: Language, viewport: string) => {
  const label = `${language} ${viewport}`
  assert.equal(normalizeText(await page.getByTestId('public-landing-license').innerText()), expectedByLanguage[language].license)
  const picture = page.getByTestId('public-landing-comics')
  assert.equal(await picture.getAttribute('href'), language === 'de' ? '/comics/de' : '/comics')
  assert.equal(await picture.getAttribute('tabindex'), '-1', `${label}: the keyboard meets the way to the comics once`)
  const sources = await picture.locator('img').evaluateAll((images) => images.map((image) => image.getAttribute('src')!))
  assert.equal(sources.length, 3, `${label}: three comics stand for the collection`)
  assert.equal(new Set(sources.map((source) => source.split('/')[2])).size, 3, `${label}: they come from three courses`)
  assert(sources.every((source) => source.endsWith(`.${language}.thumb.webp`)), `${label}: they speak the language of the page`)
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
      Math.abs(imageLayout.width / imageLayout.height - 16 / 9) <= 0.01,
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
    `${language} ${viewport}: the four audience panels keep their semantic order in one order`,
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

  await assertPanelHeadings(page, language, viewport)

  const accessNotice = page.getByTestId('public-landing-access-notice')
  assert.equal(await accessNotice.count(), 1, `${language}: one access notice is present`)
  assert.equal(normalizeText(await accessNotice.innerText()), `${expected.access} ${expected.accessLink}`,
    `${language}: one sentence says what a learner needs, the age limit included`)
  assert.equal(
    await page.getByTestId('public-landing-access-link').getAttribute('href'),
    '/faq/coach-setup',
    `${language}: the notice leads to the access comparison`,
  )

  const [learn, quickstart] = await Promise.all(
    ['learning', 'quickstart'].map((action) =>
      page.getByTestId(`public-landing-action-${action}`).boundingBox()),
  )
  assert(learn && quickstart, `${language}: the learning entry is visible alongside the other hero actions`)
  assert(quickstart.y >= learn.y + learn.height, `${language}: help links have a separate row`)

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
  const accessibleActionNames = await landing.locator('a:not([aria-hidden]), button').evaluateAll((elements) => (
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
  await assertCourses(page, language, viewport)
  await assertTeachingCard(page, language, viewport)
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

/** The comics are pages of their own. Every way back from them ends at the box that offers them, not at the top of the start page. */
async function assertWayBackFromComics(browser: Browser, baseUrl: string) {
  const startPage = new URL(baseUrl).pathname
  await Promise.all([{ width: 1_280, height: 768 }, { width: 375, height: 664 }].map(async (viewport) => {
    const context = await browser.newContext({ locale: 'de-DE', viewport })
    try {
      const page = await context.newPage()
      page.setDefaultTimeout(10_000)
      // As in a build, the styles are there before the page is drawn.
      await page.route((url) => url.pathname === startPage, async (route) => {
        const response = await route.fetch()
        await route.fulfill({ response, body: (await response.text()).replace('</head>', '<link rel="stylesheet" href="/src/index.css"></head>') })
      })
      await page.route('**/comics/de', (route) => route.fulfill({ contentType: 'text/html', body: `<a href="${startPage}#teaching">SkillPilot</a>` }))
      const box = page.getByTestId('public-landing-panel-teaching')
      const assertBoxInSight = async (way: string) => {
        await box.waitFor()
        await page.waitForLoadState('networkidle')
        const { top, bottom } = await box.evaluate((element) => element.getBoundingClientRect().toJSON() as DOMRect)
        assert(top >= 0 && bottom <= viewport.height, `${viewport.width} px, ${way}: the box for teachers is in sight, not at ${top} to ${bottom}`)
      }

      await page.goto(baseUrl)
      await box.waitFor()
      assert.equal(await page.evaluate(() => window.scrollY), 0, 'a first visit begins at the top')
      await page.getByTestId('public-landing-action-comics').click()
      await page.waitForURL('**/comics/de')
      await page.goBack()
      await assertBoxInSight('back button')
      await page.getByTestId('public-landing-comics').click()
      await page.waitForURL('**/comics/de')
      await page.getByRole('link', { name: 'SkillPilot' }).click()
      await assertBoxInSight('link of the comics')
    } finally {
      await context.close()
    }
  }))
}

const appRoot = fileURLToPath(new URL('../', import.meta.url))
// Whoever shares a link shows the idea: the page names one picture for both previews, and it is the one of the repository.
const file = (path: string) => readFileSync(fileURLToPath(new URL(`../../${path}`, import.meta.url)))
const previews = [...file('app/index.html').toString().matchAll(/<meta (?:property="og|name="twitter):image" content="([^"]+)">/gu)].map(([, address]) => address)
assert.deepEqual(previews, Array(2).fill('https://skillpilot.com/images/social-preview.png'))
assert(file('app/public/images/social-preview.png').equals(file('docs/readme/social-preview.png')), 'the copy of the preview picture is current')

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
  await assertWayBackFromComics(browser, baseUrl)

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
      await termsPage.setViewportSize({ width: 390, height: 664 })
      if (actionTestId === 'public-landing-action-learning') {
        const button = await termsPage.getByTestId(actionTestId).boundingBox()
        assert(button!.y + button!.height <= 640, `${language}: a phone shows the way into learning without scrolling, not at ${button!.y}`)
      }
      await termsPage.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight))
      await termsPage.getByTestId(actionTestId).click()
      const termsCheckbox = termsPage.locator('main input[type="checkbox"]')
      await termsCheckbox.waitFor()
      assert.equal(await termsPage.evaluate(() => window.scrollY), 0, `${language}: ${actionTestId} opens a view that begins at its top`)
      const acceptanceEnd = await termsPage.getByRole('button', { name: /^(?:Akzeptieren & Fortfahren|Accept & Continue)$/u }).evaluate(async (button) => {
        const entrances = document.getAnimations().filter((animation) => Number.isFinite(animation.effect?.getComputedTiming().endTime))
        await Promise.allSettled(entrances.map((animation) => animation.finished))
        return button.getBoundingClientRect().bottom
      })
      assert(acceptanceEnd > 0 && acceptanceEnd <= 664, `${language}: a phone shows the short terms with checkbox and button without scrolling, not down to ${acceptanceEnd}`)
      assert.deepEqual(
        [...new Set(await termsPage.evaluate(() => (
          (window as Window & { __sessionSetupRoleProbe?: LandingRole[] })
            .__sessionSetupRoleProbe ?? []
        )))],
        role ? [role] : [],
        `${language}: ${actionTestId} selects only the intended handler`,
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
        assert.equal(await page.locator('a.lum-course').count(), 0, `${language}: a standalone package names no course of the repository`)
        assert.equal(await page.getByTestId('public-landing-action-explorer').getAttribute('href'), '/?choose=explorer',
          `${language}: a standalone package leads to the choice of its curricula`)
        assert.equal(await page.getByTestId('public-landing-action-goal-book').count(), 0,
          `${language}: the original learning-goal-book promotion remains gated in package-consumer mode`)
        assert.equal(await page.getByTestId('public-landing-action-comics').count(), 0,
          `${language}: repository idea-comics promotion remains gated in package-consumer mode`)
        assert.equal(await page.getByTestId('public-landing-comics').count(), 0, `${language}: nor their pictures`)
        assert.equal(await page.getByTestId('public-landing-action-film').count(), 0,
          `${language}: standalone packages omit the repository-hosted film`)
        assert.equal(await page.getByTestId('public-landing-action-course-planning').count(), 1, `${language}: courses can still be planned`)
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
