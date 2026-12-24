import { defineConfig } from 'vite'
import { flightServer } from './server.js'

function install(server) {
  const release = flightServer(server.middlewares)
  server.httpServer?.once('close', release)
}

export default defineConfig({
  plugins: [{ name: 'santa-flight', configureServer: install, configurePreviewServer: install }],
  server: { watch: { ignored: ['**/.santa/**', '**/countdown.json'] } },
  build: { rollupOptions: { input: ['index.html', 'dash/index.html'] } },
})
