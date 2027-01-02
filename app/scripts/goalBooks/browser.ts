// SPDX-License-Identifier: Apache-2.0
import { chromium } from 'playwright'

/** The browser that makes the pictures and the PDFs: the one of the locked Playwright, or the one that a server names (scripts/deploy.sh). */
export const openBrowser = () => chromium.launch({ executablePath: process.env.GOAL_BOOK_CHROMIUM_EXECUTABLE_PATH || undefined, args: ['--no-sandbox', '--disable-dev-shm-usage'] })
