import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const laravel = 'http://localhost:8000'

export default defineConfig(({ command }) => ({
  // The live server serves the Laravel project root, so built files sit under /public/dist/.
  base: command === 'build' ? '/public/dist/' : '/',
  build: { manifest: 'manifest.json' },
  server: { proxy: { '/api': laravel, '/img': laravel, '/storage': laravel } },
  plugins: [react(), tailwindcss()],
}))
