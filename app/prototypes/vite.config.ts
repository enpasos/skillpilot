import { createReadStream, existsSync, readFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// A goal card shows the preview of its idea comic. scripts/deploy_comics.py copies these previews into
// public/ when the site is built; this entry reads the same files where the comic sets keep them, so it
// works in a plain checkout. A preview that is missing there stays a 404.
const repositoryRoot = new URL('../../', import.meta.url)
const comicWebFolders = new Map((JSON.parse(readFileSync(new URL('scripts/config/comic-sets.json', repositoryRoot), 'utf8')) as { manifests: string[] })
  .manifests.map(path => {
    const manifest = new URL(path, repositoryRoot)
    const { courseSlug, unitSlug } = JSON.parse(readFileSync(manifest, 'utf8')) as { courseSlug: string; unitSlug: string }
    return [`${courseSlug}/${unitSlug}`, new URL('web/', manifest)] as const
  }))
const comicPreview = (pathname = '') => {
  const [, unit, name] = /^\/comics\/([a-z0-9-]+\/[a-z0-9-]+)\/([a-z0-9.-]+\.thumb\.webp)$/u.exec(pathname) ?? []
  const folder = comicWebFolders.get(unit)
  const file = folder && fileURLToPath(new URL(name, folder))
  return file && existsSync(file) ? file : undefined
}

// An isolated local entry: no production shell, curriculum plugins or API proxy.
export default defineConfig({
  root: fileURLToPath(new URL('..', import.meta.url)),
  appType: 'mpa',
  define: { 'import.meta.env.VITE_API_BASE': JSON.stringify('') },
  cacheDir: 'node_modules/.vite-learning-map',
  plugins: [react(), tailwindcss(), {
    name: 'learning-map-prototype-entry',
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        const pathname = request.url?.split('?')[0]
        if (pathname === '/' || pathname === '/index.html') {
          response.writeHead(302, { Location: '/prototypes/learning-map.html' })
          response.end()
          return
        }
        if (pathname === '/favicon.ico') {
          response.writeHead(204)
          response.end()
          return
        }
        const preview = comicPreview(pathname)
        if (preview) {
          response.writeHead(200, { 'Content-Type': 'image/webp' })
          createReadStream(preview).pipe(response)
          return
        }
        next()
      })
    },
  }],
  optimizeDeps: { entries: ['prototypes/learning-map.html', 'prototypes/cockpit.html', 'prototypes/full-cockpit.html'] },
  server: { host: '127.0.0.1', port: 5173, strictPort: true },
})
