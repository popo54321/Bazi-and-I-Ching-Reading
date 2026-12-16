import manifestText from '../../public/manifest.webmanifest?raw'
import indexHtml from '../../index.html?raw'
import { renderToString } from 'react-dom/server'
import { describe, expect, it } from 'vitest'
import InstallButton from './InstallButton.tsx'
import { installState } from './install.ts'

const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 Version/18.1 Mobile/15E148 Safari/604.1'
const android = 'Mozilla/5.0 (Linux; Android 15) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36'

describe('install help', () => {
  it('picks the right help for each browser', () => {
    expect(installState({ standalone: true, hasPrompt: true, userAgent: android, touchMac: false })).toBe('installed')
    expect(installState({ standalone: false, hasPrompt: false, userAgent: android, touchMac: false, installed: true })).toBe('installed')
    expect(installState({ standalone: false, hasPrompt: true, userAgent: android, touchMac: false })).toBe('prompt')
    expect(installState({ standalone: false, hasPrompt: false, userAgent: iphone, touchMac: false })).toBe('ios')
    expect(installState({ standalone: false, hasPrompt: false, userAgent: 'Mozilla/5.0 (Macintosh)', touchMac: true })).toBe('ios') // iPad
    expect(installState({ standalone: false, hasPrompt: false, userAgent: 'Mozilla/5.0 (X11; Linux) Firefox/133', touchMac: false })).toBe('manual')
  })

  it('renders the button', () => {
    expect(renderToString(<InstallButton />)).toContain('Install the app')
  })

  it('has a manifest an Android phone will install', () => {
    const m = JSON.parse(manifestText)
    expect(m.name).toBe('Destiny Atlas')
    expect(m.display).toBe('standalone')
    expect(m.start_url).toBe('./')
    const sizes = m.icons.map((i: { sizes: string }) => i.sizes)
    expect(sizes).toContain('192x192')
    expect(sizes).toContain('512x512')
    expect(m.icons.some((i: { purpose: string }) => i.purpose === 'maskable')).toBe(true)
    const files = Object.keys(import.meta.glob('../../public/**/*.{png,svg}')).map((f) => f.replace('../../public/', ''))
    for (const i of m.icons) expect(files).toContain(i.src)
    expect(indexHtml).toContain('rel="manifest"')
  })
})
