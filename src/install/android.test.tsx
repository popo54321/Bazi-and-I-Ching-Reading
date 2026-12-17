import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import AndroidDownload from './AndroidDownload.tsx'
import { ANDROID_PACKAGE, androidApkUrl, showAndroidDownload } from './android.ts'
import twaText from '../../android/twa-manifest.json?raw'
import webManifestText from '../../public/manifest.webmanifest?raw'

const android = 'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36'
const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Version/18.1 Mobile/15E148 Safari/604.1'
const desktop = 'Mozilla/5.0 (X11; Linux x86_64) Chrome/131.0 Safari/537.36'

describe('Download for Android', () => {
  it('shows only in an Android browser, not in the installed app', () => {
    expect(showAndroidDownload({ userAgent: android, standalone: false, referrer: '' })).toBe(true)
    expect(showAndroidDownload({ userAgent: android, standalone: false, referrer: 'https://www.google.com/' })).toBe(true)
    expect(showAndroidDownload({ userAgent: android, standalone: true, referrer: '' })).toBe(false)
    expect(showAndroidDownload({ userAgent: android, standalone: false, referrer: `android-app://${ANDROID_PACKAGE}/` })).toBe(false)
    expect(showAndroidDownload({ userAgent: iphone, standalone: false, referrer: '' })).toBe(false)
    expect(showAndroidDownload({ userAgent: desktop, standalone: false, referrer: '' })).toBe(false)
  })

  it('never shows in the test version, because the Android app opens the live site', () => {
    expect(showAndroidDownload({ userAgent: android, standalone: false, referrer: '', channel: 'live' })).toBe(true)
    expect(showAndroidDownload({ userAgent: android, standalone: false, referrer: '', channel: 'next' })).toBe(false)
  })

  it('links to the test build until the real one is released', () => {
    expect(androidApkUrl(false)).toBe('https://github.com/popo54321/Destiny-Atlas/releases/download/android-test/destiny-atlas-test.apk')
    expect(androidApkUrl(true)).toBe('https://github.com/popo54321/Destiny-Atlas/releases/latest/download/destiny-atlas.apk')
  })

  it('renders the link with the install note, or nothing', () => {
    const html = renderToString(<AndroidDownload show />)
    expect(html).toContain('Download for Android')
    expect(html).toContain('install unknown apps')
    expect(html).toContain(androidApkUrl())
    expect(renderToString(<AndroidDownload show={false} />)).toBe('')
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
