import { fileURLToPath, URL } from 'node:url'

import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { cityPagesPlugin } from './vite-plugin-city-pages.js'

// https://vitejs.dev/config/
export default defineConfig({
  appType: 'mpa',
  plugins: [vue(), cityPagesPlugin()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  test: {
    environment: 'node',
    include: ['src/**/*.{test,spec}.{js,mjs,cjs}']
  }
})
