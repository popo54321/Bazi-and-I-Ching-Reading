/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
// base './' keeps asset paths relative, so the build works on GitHub Pages
// (served from /Destiny-Atlas/) and on any other static host.
export default defineConfig({
  base: './',
  plugins: [react()],
  // Several Thai and golden tests read hundreds of charts. On the 4-core CI runner they take
  // about 5 s, right at Vitest's default limit, so they failed by chance. 30 s gives room.
  test: { testTimeout: 30_000 },
})
