import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  // Relative base makes the build work from a subfolder on cPanel
  // (e.g. public_html/landing/) without changing config.
  base: './',
  plugins: [react(), tailwindcss()],
})