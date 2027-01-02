/// <reference types="node" />

import { readFileSync } from 'node:fs'

const ensure = (condition: boolean, message: string): void => {
  if (!condition) throw new Error(message)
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
  /<Link to="\/lernzielbuch" data-testid="public-landing-action-goal-book"/u.test(publicLandingPanelsSource),
  'the explicit product-owner decision must expose the read-only learning-goal book on the public start page',
)
ensure(
  !publicSitemap.includes('https://skillpilot.com/lernzielbuch'),
  'the scoped start-page decision must not silently expand into a sitemap change',
)

const workbenchSource = readFileSync(new URL('./WorkbenchView.tsx', import.meta.url), 'utf8')
ensure((workbenchSource.match(/path: '\/lernzielbuch'/gu) ?? []).length === 2, 'the Workbench must lead to the learning goal books in German and English')

// The Workbench shows the page and the data of scripts/progress_dashboard.py.
const devServerSource = readFileSync(new URL('../../vite.config.ts', import.meta.url), 'utf8')
ensure(
  devServerSource.includes("PROGRESS_DASHBOARD_SCRIPT_PATH, '--json'")
    && devServerSource.includes("'scripts', 'config', 'progress-dashboard.html'"),
  'the Workbench must show the page of the dashboard script with the data it prints',
)
ensure(
  (workbenchSource.match(/path: '\/__progress-dashboard\/',[^}]*serverPage: true/gu) ?? []).length === 2,
  'the Workbench must list the progress dashboard in German and English as a page of the dev server',
)
ensure(
  devServerSource.includes("requestUrl.pathname.slice('/__progress-dashboard'.length)"),
  'the dev server must resolve dashboard routes under the Workbench link',
)
for (const route of ['/', '/data.json']) {
  ensure(
    devServerSource.includes(`route === '${route}'`),
    `the dev server must answer /__progress-dashboard${route}`,
  )
}

console.log('Public and Workbench learning-goal book links passed')
