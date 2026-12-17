// "App and updates": which build this is, and checking for a newer one.
// vite.config.ts builds a stamp (time and commit) into the page as __BUILD__ and writes the
// same stamp to version.json. The service worker never stores version.json, so fetching it
// always gives the newest build on the site. The page itself is fetched fresh when online
// (public/sw.js), so updating is a reload.
import { ANDROID_PACKAGE } from './android.ts'
import { isNative } from './native.ts'

export interface BuildStamp {
  /** When the build was made, as an ISO time. */
  time: string
  /** The commit's short id, or "dev". */
  commit: string
  /** time and commit as one name that sorts by time (vite.config.ts). */
  build?: string
}

declare const __BUILD__: BuildStamp | undefined

export const BUILD: BuildStamp = typeof __BUILD__ === 'undefined' ? { time: '', commit: 'dev', build: '' } : __BUILD__

export type UpdateCheck = 'new' | 'latest' | 'failed'

/** Asks the site for its newest build and compares it with this one. */
export async function checkForUpdate(fetchFn: typeof fetch = fetch, build: BuildStamp = BUILD): Promise<UpdateCheck> {
  try {
    const res = await fetchFn(`./version.json?t=${Date.now()}`, { cache: 'no-store' })
    if (!res.ok) return 'failed'
    const site = (await res.json()) as Partial<BuildStamp>
    if (typeof site.time !== 'string' || typeof site.commit !== 'string') return 'failed'
    return site.time > build.time && site.commit !== build.commit ? 'new' : 'latest'
  } catch {
    return 'failed'
  }
}

/** Fetches the new offline worker, then reloads, which brings the new page and its files. */
export async function applyUpdate(): Promise<void> {
  try {
    const reg = await navigator.serviceWorker?.getRegistration()
    await reg?.update()
  } catch {
    // The reload below still brings the new page when online.
  }
  location.reload()
}

export type AppKind = 'android' | 'homeScreen' | 'website'

const ANDROID_SEEN = 'holy-moo.openedByAndroidApp'

/**
 * How this page is running. The Android app tells the page on its first load only (the
 * referrer starts with android-app:// and the package id), so that is kept for the visit.
 */
export function appKind(opts: { referrer: string; standalone: boolean; seenAndroid: boolean }): AppKind {
  if (opts.seenAndroid || opts.referrer.startsWith(`android-app://${ANDROID_PACKAGE}`)) return 'android'
  return opts.standalone ? 'homeScreen' : 'website'
}

export function currentAppKind(): AppKind {
  if (typeof window === 'undefined') return 'website'
  if (isNative()) return 'android'
  const nav = navigator as Navigator & { standalone?: boolean }
  let seenAndroid = false
  try {
    seenAndroid = sessionStorage.getItem(ANDROID_SEEN) === '1'
  } catch {
    // No session storage: go by the referrer alone.
  }
  const kind = appKind({
    referrer: document.referrer,
    standalone: window.matchMedia?.('(display-mode: standalone)').matches || nav.standalone === true,
    seenAndroid,
  })
  if (kind === 'android') {
    try {
      sessionStorage.setItem(ANDROID_SEEN, '1')
    } catch {
      // Fine: the next page load counts as the home screen app instead.
    }
  }
  return kind
}

/** The build's date, in Bangkok time, in the reader's language. */
export function buildDate(build: BuildStamp, lang: 'en' | 'th'): string {
  if (!build.time) return lang === 'th' ? 'รุ่นทดลองในเครื่อง' : 'a local test build'
  return new Date(build.time).toLocaleDateString(lang === 'th' ? 'th-TH' : 'en-GB', {
    timeZone: 'Asia/Bangkok',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
}
