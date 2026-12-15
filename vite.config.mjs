import { cpSync } from 'node:fs'
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

// Keep the existing calculator, importers and reports as classic scripts until
// each can be migrated independently. Only publish the compiled client.
export default defineConfig({
  publicDir: false, define: { 'process.env.NODE_ENV': JSON.stringify('production') },
  plugins: [vue(), {
    name: 'studyremit-static',
    writeBundle() {
      for (const path of ['index.html', 'js', 'styles', 'assets']) {
        cpSync('frontend/' + path, 'frontend/dist/' + path, { recursive: true })
      }
      cpSync('data/catalog/programs', 'frontend/dist/catalog/programs', { recursive: true })
    },
  }],
  build: {
    outDir: 'frontend/dist',
    lib: { entry: 'frontend/src/main.js', formats: ['es'], fileName: () => 'app.js', cssFileName: 'app' },
  },
})
