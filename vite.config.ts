import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// base './' keeps asset paths relative, so the build works on GitHub Pages
// (served from /Bazi-and-I-Ching-Reading/) and on any other static host.
export default defineConfig({
  base: './',
  plugins: [react()],
})
