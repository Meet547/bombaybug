import { resolve } from 'node:path'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

function siteServer() {
  async function install(server, allowLocal) {
    const { createStudio } = await import('./server/studio.js')
    const studio = createStudio({ allowLocal })
    server.middlewares.use((req, res, next) => {
      if (req.url === '/dashboard') {
        res.writeHead(302, { Location: '/dashboard/' }).end()
        return
      }
      return studio(req, res, next)
    })
  }
  return {
    name: 'bombay-bug-studio',
    configureServer: (server) => install(server, true),
    configurePreviewServer: (server) => install(server, false),
  }
}

export default defineConfig({
  plugins: [react(), siteServer()],
  publicDir: 'bombay-bug-react/public',
  server: { port: 5173 },
  build: {
    rollupOptions: {
      input: {
        site: resolve('index.html'),
        dashboard: resolve('dashboard/index.html'),
      },
    },
  },
})
