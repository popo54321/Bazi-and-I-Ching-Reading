/// <reference types="vitest/config" />
import { execSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'
import { join, relative, resolve } from 'node:path'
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

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version: string
  /** The oldest Android app (APK) these files run in. Raise it when android/ or a Capacitor plugin changes. */
  config: { minNativeVersion: string }
}

interface Stamp {
  /** When the build was made, as an ISO time. */
  time: string
  /** The commit's short id, or "dev". */
  commit: string
  /** time and commit as one name that sorts by time, such as 20261217T095204-f775d11. The Android app keeps each build's files in a folder of this name. */
  build: string
}

/** When and from which commit this build was made: shown in "App and updates", and compared with version.json. */
function buildStamp(): Stamp {
  let commit = (process.env.GITHUB_SHA ?? '').slice(0, 7)
  if (!commit) {
    try {
      commit = execSync('git rev-parse --short=7 HEAD', { stdio: ['ignore', 'pipe', 'ignore'] }).toString().trim()
    } catch {
      commit = 'dev'
    }
  }
  const time = new Date().toISOString()
  return { time, commit, build: `${time.replace(/[-:]/g, '').slice(0, 15)}-${commit}` }
}

/**
 * Writes version.json next to index.html (HANDOVER "App and updates", "Android app"): the build's
 * stamp, the app version, the oldest Android app it runs in, and every file with its size and
 * fingerprint. "Check for a new version" compares the stamp; the Android app downloads the files
 * whose fingerprint changed and copies the rest from the files it already has.
 */
function versionFile(stamp: Stamp): Plugin {
  let outDir = 'dist'
  return {
    name: 'version-file',
    apply: 'build',
    configResolved(c) {
      outDir = resolve(c.root, c.build.outDir)
    },
    closeBundle() {
      const files: string[] = []
      const walk = (dir: string) => {
        for (const name of readdirSync(dir)) {
          const p = join(dir, name)
          if (statSync(p).isDirectory()) walk(p)
          else files.push(relative(outDir, p).split('\\').join('/'))
        }
      }
      walk(outDir)
      const list = files.filter((f) => f !== 'version.json' && !f.endsWith('.map')).sort()
      const manifest = {
        ...stamp,
        version: pkg.version,
        minNative: pkg.config.minNativeVersion,
        files: list.map((f) => {
          const body = readFileSync(join(outDir, f))
          return { path: f, size: body.length, hash: createHash('sha256').update(body).digest('hex').slice(0, 16) }
        }),
      }
      writeFileSync(join(outDir, 'version.json'), JSON.stringify(manifest) + '\n')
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
