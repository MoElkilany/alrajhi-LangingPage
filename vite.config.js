import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // When served by Laravel from /dist/index.html, assets should be absolute
  // so deep-links like /about still load /dist/assets/... correctly.
  base: '/dist/',
  plugins: [react(), tailwindcss()],
})