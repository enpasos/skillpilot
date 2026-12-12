/// <reference types="node" />

import { readFileSync } from 'node:fs'

import { GOAL_BOOK_PDF_URL, PHYSICS_GOAL_BOOK_PDF_URL } from '../utils/goalBookRuntime'
import { goalBookRoute } from '../utils/goalBookPublicationRegistry'
import { WORKBENCH_REVIEW_LINK_DEFINITIONS } from './workbenchReviewLinks'

const ensure = (condition: boolean, message: string): void => {
  if (!condition) throw new Error(message)
}

for (const language of ['de', 'en'] as const) {
  const reviewTools = WORKBENCH_REVIEW_LINK_DEFINITIONS[language]

  ensure(reviewTools.length === 4, `${language}: expected exactly four subject-specific review entries`)

  const webEntry = reviewTools.find((tool) => tool.path === '/lernzielbuch')
  ensure(webEntry !== undefined, `${language}: missing learning-goal book web entry`)
  ensure(webEntry?.download !== true, `${language}: web entry must use SPA navigation`)

  const pdfEntry = reviewTools.find((tool) => tool.path === GOAL_BOOK_PDF_URL)
  ensure(pdfEntry !== undefined, `${language}: missing learning-goal book PDF entry`)
  ensure(pdfEntry?.download === true, `${language}: PDF entry must be a download`)

  const physicsWebEntry = reviewTools.find(
    (tool) => tool.path === goalBookRoute('de-gym-physik-bundesweit'),
  )
  ensure(physicsWebEntry !== undefined, `${language}: missing physics learning-goal book web entry`)
  ensure(physicsWebEntry?.download !== true, `${language}: physics web entry must use SPA navigation`)

  const physicsPdfEntry = reviewTools.find((tool) => tool.path === PHYSICS_GOAL_BOOK_PDF_URL)
  ensure(physicsPdfEntry !== undefined, `${language}: missing physics learning-goal book PDF entry`)
  ensure(physicsPdfEntry?.download === true, `${language}: physics PDF entry must be a download`)

  ensure(
    reviewTools.every((tool) => !tool.path.startsWith('/api/')),
    `${language}: review entries must remain read-only public routes`,
  )
}

const publicLandingPanelsSource = readFileSync(
  new URL('../components/PublicLandingPanels.tsx', import.meta.url),
  'utf8',
)
const publicSitemap = readFileSync(
  new URL('../../public/sitemap.xml', import.meta.url),
  'utf8',
)

ensure(
  /const PUBLIC_GOAL_BOOK_PROMOTION_ENABLED = true/u.test(publicLandingPanelsSource),
  'the explicit product-owner decision must expose the read-only learning-goal book on the public start page',
)
ensure(
  !publicSitemap.includes('https://skillpilot.com/lernzielbuch'),
  'the scoped start-page decision must not silently expand into a sitemap change',
)

// The Workbench and the standalone server share the home and learning-flow snapshots.
const workbenchSource = readFileSync(new URL('./WorkbenchView.tsx', import.meta.url), 'utf8')
const devServerSource = readFileSync(new URL('../../vite.config.ts', import.meta.url), 'utf8')
ensure(
  devServerSource.includes("PROGRESS_DASHBOARD_SCRIPT_PATH, '--refresh', '--working-tree'"),
  'the Workbench must refresh both snapshots with separate evidence for the working tree',
)
ensure(
  (workbenchSource.match(/path: '\/__progress-dashboard\/',[^}]*serverPage: true/gu) ?? []).length === 2,
  'the Workbench must list the progress dashboard in German and English as a page of the dev server',
)
ensure(
  devServerSource.includes("requestUrl.pathname.slice('/__progress-dashboard'.length)"),
  'the dev server must resolve dashboard routes under the Workbench link',
)
for (const route of ['/', '/data.json', '/lernfluss/', '/lernfluss/data.json']) {
  ensure(
    devServerSource.includes(`route === '${route}'`),
    `the dev server must answer /__progress-dashboard${route}`,
  )
}
ensure(
  devServerSource.includes("progressDashboardAnswer(route === '/lernfluss/data.json')")
    && devServerSource.includes("detail ? 'flow.json' : 'home.json'")
    && devServerSource.includes("route === '/' ? 'progress-dashboard-home.html' : 'progress-dashboard.html'"),
  'each dashboard page must receive its own snapshot',
)

console.log('Public and Workbench learning-goal book links passed')
