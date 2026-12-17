// The Android app's own updates, without reinstalling (HANDOVER "Android app"), built like Money
// Tracking's. The app checks the live site's version.json, downloads the files of a newer build
// into its storage (web/<build>/), copying the files whose fingerprint has not changed, and then
// switches to them at a quiet moment: in the background, or just after the app was opened, so
// nothing being typed is lost. Saved people stay: the app's storage does not change.
// Only when the Android shell itself changed (version.json's minNative) is a new APK needed.
import { BUILD } from './updates.ts'
import { isNative } from './native.ts'
import { LIVE_WEB_APP } from './android.ts'

export interface SiteManifest {
  time: string
  commit: string
  build: string
  version: string
  minNative: string
  files: { path: string; size: number; hash: string }[]
}

export type NativeUpdateState = 'none' | 'downloading' | 'ready' | 'needsApk' | 'error'

const KEY_TRYING = 'holy-moo.update.trying'
const KEY_TRIES = 'holy-moo.update.tries'
const KEY_BAD = 'holy-moo.update.bad'
const KEY_CHECKED = 'holy-moo.update.checkedAt'
const KEY_UPDATED = 'holy-moo.update.updatedTo'
const ROOT = 'web'
/** In each downloaded folder: every file's fingerprint, so the next update can copy from it. */
const HASHES = 'files.json'
const PARALLEL = 6
const EVERY = 30 * 60_000

/** -1, 0 or 1, comparing x.y.z numerically. */
export function compareVersions(a: string, b: string): number {
  const pa = a.split('.').map((x) => parseInt(x, 10) || 0)
  const pb = b.split('.').map((x) => parseInt(x, 10) || 0)
  for (let i = 0; i < 3; i++) {
    const d = (pa[i] ?? 0) - (pb[i] ?? 0)
    if (d) return d < 0 ? -1 : 1
  }
  return 0
}

/** Should the site's build replace the running one? Build names sort by time. */
export function shouldUse(m: Pick<SiteManifest, 'build' | 'minNative'>, running: string, nativeVersion: string, bad: string[]): NativeUpdateState {
  if (!m.build || m.build <= running) return 'none'
  if (compareVersions(nativeVersion, m.minNative) < 0) return 'needsApk'
  if (bad.includes(m.build)) return 'none'
  return 'ready'
}

/** The downloaded build the app runs from, or null when it runs the files inside the APK. */
export function folderInUse(basePath: string): string | null {
  const m = basePath.replace(/\/+$/, '').match(new RegExp(`/${ROOT}/([^/]+)$`))
  return m ? m[1] : null
}

/** Old downloads are tidied away, but never the folder in use, and never one newer than the running build. */
export function canRemoveDownload(name: string, inUse: string | null, running: string): boolean {
  return name !== inUse && name <= running
}

function ls(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}
function lsSet(key: string, value: string | null): void {
  try {
    if (value === null) localStorage.removeItem(key)
    else localStorage.setItem(key, value)
  } catch {
    // Storage blocked: updates still work, without the safety notes.
  }
}
function badBuilds(): string[] {
  try {
    return JSON.parse(ls(KEY_BAD) ?? '[]') as string[]
  } catch {
    return []
  }
}

// ---------- state, for App and updates ----------

let state: NativeUpdateState = 'none'
let progress: { done: number; total: number } | null = null
let pending: string | null = null
const listeners = new Set<() => void>()
function notify() {
  listeners.forEach((fn) => fn())
}
function setState(s: NativeUpdateState) {
  state = s
  notify()
}
export function nativeUpdateState(): { state: NativeUpdateState; progress: { done: number; total: number } | null } {
  return { state, progress }
}
export function onNativeUpdate(fn: () => void): () => void {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

// ---------- quiet moments ----------

let background = false
let shownAt = Date.now()
/** Switch now if the app is in the background or was opened in the last 15 seconds. */
function canApplyNow(): boolean {
  return background || document.visibilityState === 'hidden' || Date.now() - shownAt < 15_000
}

async function fetchManifest(): Promise<SiteManifest> {
  const res = await fetch(`${LIVE_WEB_APP}version.json?t=${Date.now()}`, { cache: 'no-store' })
  if (!res.ok) throw new Error(`site answered ${res.status}`)
  return (await res.json()) as SiteManifest
}

/** At start-up: keep files that started fine, give up on files that never started, tidy old downloads. */
async function confirmRunningFiles(): Promise<void> {
  const { WebView } = await import('@capacitor/core')
  const { Filesystem, Directory } = await import('@capacitor/filesystem')
  const running = BUILD.build ?? ''
  const trying = ls(KEY_TRYING)
  if (trying && trying !== running) {
    const tries = Number(ls(KEY_TRIES) ?? '0') + 1
    lsSet(KEY_TRIES, String(tries))
    if (tries >= 2) {
      lsSet(KEY_BAD, JSON.stringify([...badBuilds(), trying]))
      lsSet(KEY_TRYING, null)
      lsSet(KEY_TRIES, null)
    }
  } else if (trying) {
    lsSet(KEY_TRYING, null)
    lsSet(KEY_TRIES, null)
  }
  const inUse = folderInUse((await WebView.getServerBasePath()).path)
  if (inUse) await WebView.persistServerBasePath()
  try {
    const { files } = await Filesystem.readdir({ path: ROOT, directory: Directory.Data })
    for (const f of files) {
      if (!canRemoveDownload(f.name, inUse, running)) continue
      await Filesystem.rmdir({ path: `${ROOT}/${f.name}`, directory: Directory.Data, recursive: true }).catch(() => undefined)
    }
  } catch {
    // Nothing downloaded yet.
  }
}

/** Looks for a newer build, downloads it in the background and switches at a quiet moment. */
export async function checkNativeUpdate(force = false): Promise<NativeUpdateState> {
  if (!isNative() || state === 'downloading') return state
  if (pending) {
    tryApplyNative(force)
    return 'ready'
  }
  if (!force && Date.now() - Number(ls(KEY_CHECKED) ?? '0') < EVERY) return state
  lsSet(KEY_CHECKED, String(Date.now()))
  try {
    const { App } = await import('@capacitor/app')
    const { WebView } = await import('@capacitor/core')
    const { Filesystem, Directory, Encoding } = await import('@capacitor/filesystem')
    const m = await fetchManifest()
    const verdict = shouldUse(m, BUILD.build ?? '', (await App.getInfo()).version, badBuilds())
    if (verdict !== 'ready') {
      setState(verdict)
      return verdict
    }
    setState('downloading')
    const dir = `${ROOT}/${m.build}`
    // Android's download ignores "recursive", so make every folder first.
    const folders = new Set([dir, ...m.files.map((f) => `${dir}/${f.path}`.replace(/\/[^/]*$/, ''))])
    for (const folder of [...folders].sort()) await Filesystem.mkdir({ path: folder, directory: Directory.Data, recursive: true }).catch(() => undefined)
    const prev = folderInUse((await WebView.getServerBasePath()).path)
    let prevHashes: Record<string, string> = {}
    if (prev) {
      try {
        const r = await Filesystem.readFile({ path: `${ROOT}/${prev}/${HASHES}`, directory: Directory.Data, encoding: Encoding.UTF8 })
        prevHashes = JSON.parse(typeof r.data === 'string' ? r.data : '{}') as Record<string, string>
      } catch {
        prevHashes = {}
      }
    }
    const total = m.files.reduce((s, f) => s + f.size, 0) || 1
    progress = { done: 0, total }
    notify()
    const one = async (f: SiteManifest['files'][number]) => {
      const path = `${dir}/${f.path}`
      const have = await Filesystem.stat({ path, directory: Directory.Data }).catch(() => null)
      if (!(have && have.size === f.size)) {
        let copied = false
        if (prev && prevHashes[f.path] === f.hash) {
          copied = await Filesystem.copy({ from: `${ROOT}/${prev}/${f.path}`, to: path, directory: Directory.Data, toDirectory: Directory.Data })
            .then(() => Filesystem.stat({ path, directory: Directory.Data }))
            .then((s) => s.size === f.size)
            .catch(() => false)
        }
        if (!copied) {
          await Filesystem.downloadFile({ url: `${LIVE_WEB_APP}${f.path}?b=${m.build}`, path, directory: Directory.Data, recursive: true })
          const got = await Filesystem.stat({ path, directory: Directory.Data })
          if (got.size !== f.size) throw new Error(`${f.path} did not download fully`)
        }
      }
      progress = { done: (progress?.done ?? 0) + f.size, total }
      notify()
    }
    const queue = m.files.slice()
    const worker = async () => {
      while (queue.length) await one(queue.shift()!)
    }
    await Promise.all(Array.from({ length: PARALLEL }, worker))
    await Filesystem.writeFile({
      path: `${dir}/${HASHES}`,
      directory: Directory.Data,
      encoding: Encoding.UTF8,
      data: JSON.stringify(Object.fromEntries(m.files.map((f) => [f.path, f.hash]))),
    }).catch(() => undefined)
    progress = null
    // The site may have moved on while we downloaded: start again next time.
    if ((await fetchManifest()).build !== m.build) throw new Error('the site changed during the download')
    pending = m.build
    setState('ready')
    tryApplyNative()
    return 'ready'
  } catch {
    progress = null
    lsSet(KEY_CHECKED, null)
    setState('error')
    return 'error'
  }
}

/** Switches to the downloaded files: now when asked, otherwise at the next quiet moment. */
export function tryApplyNative(now = false): void {
  if (!pending || (!now && !canApplyNow())) return
  const build = pending
  pending = null
  void (async () => {
    const { WebView } = await import('@capacitor/core')
    const { Filesystem, Directory } = await import('@capacitor/filesystem')
    const { uri } = await Filesystem.getUri({ path: `${ROOT}/${build}`, directory: Directory.Data })
    lsSet(KEY_TRYING, build)
    lsSet(KEY_UPDATED, build)
    // A plain folder path: no file:// and no slash at the end. This reloads the app from the new files.
    await WebView.setServerBasePath({ path: decodeURIComponent(uri.replace(/^file:\/\//, '')).replace(/\/+$/, '') })
  })().catch(() => {
    pending = build
  })
}

/** After a switch: true once, so App and updates can say the app was updated. */
export function takeUpdatedNote(): boolean {
  const v = ls(KEY_UPDATED)
  if (v) lsSet(KEY_UPDATED, null)
  return !!v
}

/** True for the browser's "could not load that part of the app" errors. */
export function isMissingFileError(e: unknown): boolean {
  return /dynamically imported module|Importing a module script failed|ChunkLoadError|Loading chunk/i.test(String((e as Error)?.message ?? e))
}

/**
 * A part of the app failed to load: in the Android app, go back to the files inside the APK and
 * forget the broken download; on the web, reload once. False if a repair was tried a moment ago.
 */
export async function repairMissingFiles(): Promise<boolean> {
  const KEY = 'holy-moo.update.repairedAt'
  if (Date.now() - Number(ls(KEY) ?? '0') < 60_000) return false
  lsSet(KEY, String(Date.now()))
  if (!isNative()) {
    location.reload()
    return true
  }
  const { WebView } = await import('@capacitor/core')
  const { Filesystem, Directory } = await import('@capacitor/filesystem')
  const inUse = folderInUse((await WebView.getServerBasePath()).path)
  if (!inUse) {
    location.reload()
    return true
  }
  lsSet(KEY_BAD, JSON.stringify([...badBuilds(), inUse]))
  lsSet(KEY_CHECKED, null)
  await Filesystem.rmdir({ path: `${ROOT}/${inUse}`, directory: Directory.Data, recursive: true }).catch(() => undefined)
  await WebView.setServerAssetPath({ path: 'public' })
  return true
}

/** Called once from main.tsx in the Android app: confirm the running files, then check now and on every return. */
export async function startNativeUpdates(): Promise<void> {
  await confirmRunningFiles().catch(() => undefined)
  const { App } = await import('@capacitor/app')
  void App.addListener('pause', () => {
    background = true
    tryApplyNative()
  })
  void App.addListener('resume', () => {
    background = false
    shownAt = Date.now()
    tryApplyNative()
    void checkNativeUpdate()
  })
  void checkNativeUpdate()
}
