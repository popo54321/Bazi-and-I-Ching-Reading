/// <reference types="vitest/config" />
import { execSync } from 'node:child_process'
import { readFileSync, writeFileSync } from 'node:fs'
import { join, resolve } from 'node:path'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'

/** The name the test version shows on a home screen (HANDOVER "Test version (next)"). */
const TEST_NAME = 'Holy Moo (test)'

/**
 * Test version only (`vite build --mode next`): the installed app's name in the web
 * manifest and on iPhone home screens says "Holy Moo (test)", so Po can tell it from
 * the live app. The manifest's start_url, scope and id stay "./", which puts them at
 * /Destiny-Atlas/next/ where the test version is served.
 */
function testVersionNames(): Plugin {
  let outDir = 'dist'
  return {
    name: 'test-version-names',
    configResolved(c) {
      outDir = resolve(c.root, c.build.outDir)
    },
    transformIndexHtml(html) {
      return html.replace('<meta name="apple-mobile-web-app-title" content="Holy Moo" />', `<meta name="apple-mobile-web-app-title" content="${TEST_NAME}" />`)
    },
    writeBundle() {
      const file = join(outDir, 'manifest.webmanifest')
      const manifest = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>
      writeFileSync(file, JSON.stringify({ ...manifest, name: TEST_NAME, short_name: TEST_NAME }, null, 2) + '\n')
    },
  }
}

/** When and from which commit this build was made: shown in "App and updates", and compared with version.json. */
function buildStamp(): { time: string; commit: string } {
  let commit = (process.env.GITHUB_SHA ?? '').slice(0, 7)
  if (!commit) {
    try {
      commit = execSync('git rev-parse --short=7 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
    } catch {
      commit = 'dev'
    }
  }
  return { time: new Date().toISOString(), commit }
}

/**
 * Writes version.json next to index.html: the build's stamp. "Check for a new version"
 * (src/install/updates.ts) fetches it and compares it with the stamp built into the page.
 */
function versionFile(stamp: { time: string; commit: string }): Plugin {
  let outDir = 'dist'
  return {
    name: 'version-file',
    apply: 'build',
    configResolved(c) {
      outDir = resolve(c.root, c.build.outDir)
    },
    writeBundle() {
      writeFileSync(join(outDir, 'version.json'), JSON.stringify(stamp) + '\n')
    },
  }
}

// https://vite.dev/config/
// base './' keeps asset paths relative, so the build works on GitHub Pages
// (served from /Destiny-Atlas/, and the test version from /Destiny-Atlas/next/)
// and on any other static host.
export default defineConfig(({ mode }) => {
  const next = loadEnv(mode, process.cwd(), 'VITE_').VITE_CHANNEL === 'next'
  const stamp = buildStamp()
  return {
    base: './',
    define: { __BUILD__: JSON.stringify(stamp) },
    plugins: [react(), versionFile(stamp), ...(next ? [testVersionNames()] : [])],
    // Several Thai and golden tests read hundreds of charts. On the 4-core CI runner they take
    // about 5 s, right at Vitest's default limit, so they failed by chance. 30 s gives room.
    test: { testTimeout: 30_000 },
  }
})
