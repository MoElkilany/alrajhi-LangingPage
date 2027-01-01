import { copyFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

const OUT = 'dist-lobby'

/** The lobby's screen alone. Laravel's `display` view reads the manifest. */
export default defineConfig({
  // The live server serves the Laravel project root. Not "display": that is the page's own address.
  base: '/public/lobby/',
  publicDir: false,
  build: { outDir: OUT, manifest: 'manifest.json', rolldownOptions: { input: 'src/display/main.jsx' } },
  plugins: [
    react(),
    tailwindcss(),
    { name: 'logo', closeBundle: () => ['logoSVG.svg', 'favicon.svg'].forEach((file) => copyFileSync(`public/${file}`, `${OUT}/${file}`)) },
  ],
})
