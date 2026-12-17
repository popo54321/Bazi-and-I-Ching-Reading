// The "Download for Android" link: the APK that .github/workflows/android.yml builds
// and puts on a GitHub release (HANDOVER.md, "Android app").
import type { Channel } from '../core/channel/channel.ts'

/** The Android app's package id. Never change it: phones treat a new id as a different app. */
export const ANDROID_PACKAGE = 'io.github.popo54321.destinyatlas'

/**
 * Set to true once the first real release (signed with Po's key) exists. Until then the
 * link gives the test build, which is signed with a throwaway key on every build.
 */
export const REAL_APK_RELEASED = true

const RELEASES = 'https://github.com/popo54321/Destiny-Atlas/releases'
const REAL_APK_URL = `${RELEASES}/latest/download/destiny-atlas.apk`
const TEST_APK_URL = `${RELEASES}/download/android-test/destiny-atlas-test.apk`

/** The page that lists every Android release. */
export const ANDROID_RELEASES_PAGE = `${RELEASES}/latest`

/** The live web app, which iPhones add to the home screen. */
export const LIVE_WEB_APP = 'https://popo54321.github.io/Destiny-Atlas/'

export const androidApkUrl = (released = REAL_APK_RELEASED): string => (released ? REAL_APK_URL : TEST_APK_URL)

/**
 * True in a browser on an Android phone or tablet, and not inside the installed app (opened
 * from the home screen, or by the Android app, which tells the page it came from
 * "android-app://" plus its package id). There the APK download is the main button in App
 * and updates. Never in the test version: the Android app opens the live site
 * (HANDOVER "Test version (next)").
 */
export function showAndroidDownload(opts: { userAgent: string; standalone: boolean; referrer: string; channel?: Channel }): boolean {
  if (opts.channel === 'next') return false
  if (!/Android/i.test(opts.userAgent)) return false
  if (opts.standalone) return false
  return !opts.referrer.startsWith(`android-app://${ANDROID_PACKAGE}`)
}
