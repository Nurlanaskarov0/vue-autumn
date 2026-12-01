import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { createAuthApi } from './server/auth.js'

function attachAuth(server) {
  server.middlewares.use(createAuthApi())
}

export default defineConfig({
  base: './',
  plugins: [vue(), {
    name: 'taskly-auth-api',
    configureServer: attachAuth,
    configurePreviewServer: attachAuth,
  }],
})
