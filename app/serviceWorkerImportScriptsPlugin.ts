import { readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import type { Plugin } from 'vite'

import { serviceWorkerImportScripts } from './serviceWorkerLifecyclePolicy'

/**
 * Writes the scripts the generated worker imports into every build.
 *
 * A worker whose import fails registers no handler at all: it stores nothing
 * and answers nothing. The scripts therefore do not live in `public/`, which
 * the package-consumer build does not copy: the build that names them in the
 * worker also writes them.
 */
export const serviceWorkerImportScriptsPlugin = (): Plugin => ({
  name: 'skillpilot-service-worker-import-scripts',
  apply: 'build',
  generateBundle() {
    for (const fileName of serviceWorkerImportScripts) {
      this.emitFile({
        type: 'asset',
        fileName,
        source: readFileSync(fileURLToPath(new URL(`./${fileName}`, import.meta.url))),
      })
    }
  },
})
