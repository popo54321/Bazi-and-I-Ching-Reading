import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import AppCard from './AppCard.tsx'
import { ANDROID_PACKAGE, ANDROID_RELEASES_PAGE, androidApkUrl, LIVE_WEB_APP, showAndroidDownload } from './android.ts'
import twaText from '../../android/twa-manifest.json?raw'
import webManifestText from '../../public/manifest.webmanifest?raw'

const android = 'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36'
const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Version/18.1 Mobile/15E148 Safari/604.1'
const desktop = 'Mozilla/5.0 (X11; Linux x86_64) Chrome/131.0 Safari/537.36'

describe('Download for Android', () => {
  it('is the main button only in an Android browser, not in the installed app', () => {
    expect(showAndroidDownload({ userAgent: android, standalone: false, referrer: '' })).toBe(true)
    expect(showAndroidDownload({ userAgent: android, standalone: false, referrer: 'https://www.google.com/' })).toBe(true)
    expect(showAndroidDownload({ userAgent: android, standalone: true, referrer: '' })).toBe(false)
    expect(showAndroidDownload({ userAgent: android, standalone: false, referrer: `android-app://${ANDROID_PACKAGE}/` })).toBe(false)
    expect(showAndroidDownload({ userAgent: iphone, standalone: false, referrer: '' })).toBe(false)
    expect(showAndroidDownload({ userAgent: desktop, standalone: false, referrer: '' })).toBe(false)
  })

  it('is never the main button in the test version, because the Android app opens the live site', () => {
    expect(showAndroidDownload({ userAgent: android, standalone: false, referrer: '', channel: 'live' })).toBe(true)
    expect(showAndroidDownload({ userAgent: android, standalone: false, referrer: '', channel: 'next' })).toBe(false)
  })

  it('links to the test build until the real one is released', () => {
    expect(androidApkUrl(false)).toBe('https://github.com/popo54321/Destiny-Atlas/releases/download/android-test/destiny-atlas-test.apk')
    expect(androidApkUrl(true)).toBe('https://github.com/popo54321/Destiny-Atlas/releases/latest/download/destiny-atlas.apk')
  })

  it('the App and updates card shows every download on every device, with the steps', () => {
    for (const kind of ['android', 'homeScreen', 'website'] as const) {
      const html = renderToString(<AppCard kind={kind} androidBrowser={false} />)
      expect(html).toContain('App and updates')
      expect(html).toContain('Download for Android')
      expect(html).toContain(androidApkUrl())
      expect(html).toContain(ANDROID_RELEASES_PAGE)
      expect(html).toContain(LIVE_WEB_APP)
      expect(html).toContain('install unknown apps')
      expect(html).toContain('Add to Home Screen')
      expect(html).toContain('Check for a new version')
      expect(html).toContain('Update history')
    }
    expect(renderToString(<AppCard kind="android" androidBrowser={false} />)).toContain('as the Android app')
  })

  it('makes the Android download the main button in an Android browser', () => {
    const main = /<a class="btn" href="[^"]*destiny-atlas\.apk"/
    expect(renderToString(<AppCard kind="website" androidBrowser />)).toMatch(main)
    expect(renderToString(<AppCard kind="website" androidBrowser={false} />)).not.toMatch(main)
  })

  it('uses the same package id as the Android build', () => {
    expect(JSON.parse(twaText).packageId).toBe(ANDROID_PACKAGE)
  })

  it('gives the Android app the same name and colours as the web app', () => {
    const twa = JSON.parse(twaText)
    const web = JSON.parse(webManifestText)
    expect(twa.name).toBe(web.name)
    expect(twa.launcherName).toBe(web.short_name)
    expect(twa.themeColor).toBe(web.theme_color)
    expect(twa.navigationColor).toBe(web.theme_color)
    expect(twa.backgroundColor).toBe(web.background_color)
  })
})
