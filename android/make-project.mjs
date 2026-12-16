// Writes the Android project for the Destiny Atlas app into android/build/twa,
// from twa-manifest.json, with Bubblewrap's own generator (@bubblewrap/core).
// No questions are asked, so it runs in GitHub Actions (.github/workflows/android.yml).
//
// Icons: twa-manifest.json names them by their path in public/ (for example
// "icons/icon-512.png"). This script serves public/ on a local port for the few
// seconds the generator needs, so the app gets the icons of this commit, not
// whatever is live on the site.
//
// Version: APP_VERSION_CODE (a whole number that must grow with every build) and
// APP_VERSION_NAME come from the environment; both default to 1.
import { createServer } from 'node:http'
import { readFile, rm, mkdir } from 'node:fs/promises'
import { dirname, extname, join, normalize } from 'node:path'
import { fileURLToPath } from 'node:url'
import { TwaGenerator, TwaManifest, ConsoleLog, fetchUtils } from '@bubblewrap/core'

const here = dirname(fileURLToPath(import.meta.url))
const publicDir = join(here, '..', 'public')
const outDir = join(here, 'build', 'twa')

const types = { '.png': 'image/png', '.svg': 'image/svg+xml' }

const server = createServer(async (req, res) => {
  const path = normalize(decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname)).replace(/^([/\\])+/, '')
  try {
    const body = await readFile(join(publicDir, path))
    res.writeHead(200, { 'Content-Type': types[extname(path)] ?? 'application/octet-stream' })
    res.end(body)
  } catch {
    res.writeHead(404)
    res.end()
  }
})
await new Promise((ok) => server.listen(0, '127.0.0.1', ok))
const address = server.address()
const base = `http://127.0.0.1:${typeof address === 'object' && address ? address.port : 0}/`

try {
  const json = JSON.parse(await readFile(join(here, 'twa-manifest.json'), 'utf8'))
  const local = (p) => (p && !/^https?:/.test(p) ? new URL(p, base).href : p)
  json.iconUrl = local(json.iconUrl)
  json.maskableIconUrl = local(json.maskableIconUrl)
  json.monochromeIconUrl = local(json.monochromeIconUrl)
  for (const s of json.shortcuts ?? []) s.chosenIconUrl = local(s.chosenIconUrl)
  const code = Number(process.env.APP_VERSION_CODE ?? '1')
  if (!Number.isInteger(code) || code < 1) throw new Error(`APP_VERSION_CODE must be a whole number above 0, not ${process.env.APP_VERSION_CODE}`)
  json.appVersionCode = code
  json.appVersion = process.env.APP_VERSION_NAME || String(code)

  const manifest = new TwaManifest(json)
  const problem = manifest.validate()
  if (problem) throw new Error(`twa-manifest.json: ${problem}`)

  fetchUtils.setFetchEngine('node-fetch') // plain HTTP to the local server
  await rm(outDir, { recursive: true, force: true })
  await mkdir(outDir, { recursive: true })
  await new TwaGenerator().createTwaProject(outDir, manifest, new ConsoleLog('make-project'))
  console.log(`Android project written to ${outDir} (version ${json.appVersion}, code ${code})`)
} finally {
  server.close()
}
