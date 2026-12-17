import { describe, expect, it } from 'vitest'
import { ANDROID_PACKAGE } from './android.ts'
import { CHANGELOG } from './changelog.ts'
import { appKind, buildDate, checkForUpdate, type BuildStamp } from './updates.ts'

const mine: BuildStamp = { time: '2026-12-17T08:00:00.000Z', commit: 'aaaaaaa' }
const answer = (body: unknown, ok = true) => (async () => new Response(JSON.stringify(body), { status: ok ? 200 : 404 })) as typeof fetch

describe('Check for a new version', () => {
  it('says new when the site has a later build from another commit', async () => {
    expect(await checkForUpdate(answer({ time: '2026-12-18T08:00:00.000Z', commit: 'bbbbbbb' }), mine)).toBe('new')
  })

  it('says latest for the same build, or an older one', async () => {
    expect(await checkForUpdate(answer(mine), mine)).toBe('latest')
    expect(await checkForUpdate(answer({ time: '2026-12-16T08:00:00.000Z', commit: 'ccccccc' }), mine)).toBe('latest')
  })

  it('says failed when offline or the answer is wrong', async () => {
    const offline = (async () => {
      throw new TypeError('offline')
    }) as typeof fetch
    expect(await checkForUpdate(offline, mine)).toBe('failed')
    expect(await checkForUpdate(answer({}, false), mine)).toBe('failed')
    expect(await checkForUpdate(answer({ nothing: 1 }), mine)).toBe('failed')
  })
})

describe('How the page is running', () => {
  it('knows the Android app by its referrer, and for the rest of the visit', () => {
    expect(appKind({ referrer: `android-app://${ANDROID_PACKAGE}/`, standalone: true, seenAndroid: false })).toBe('android')
    expect(appKind({ referrer: '', standalone: true, seenAndroid: true })).toBe('android')
    expect(appKind({ referrer: '', standalone: true, seenAndroid: false })).toBe('homeScreen')
    expect(appKind({ referrer: 'https://www.google.com/', standalone: false, seenAndroid: false })).toBe('website')
  })

  it('gives the build date in Bangkok time, in each language', () => {
    const late = { time: '2026-12-17T20:00:00.000Z', commit: 'x' }
    expect(buildDate(late, 'en')).toBe('18 December 2026')
    expect(buildDate(late, 'th')).toContain('2569')
  })
})

describe('Update history', () => {
  it('lists the newest first, in both languages, with no empty notes', () => {
    const dates = CHANGELOG.map((c) => c.date)
    expect([...dates].sort().reverse()).toEqual(dates)
    for (const c of CHANGELOG) {
      expect(c.date).toMatch(/^\d{4}-\d{2}-\d{2}$/)
      for (const t of [c.en, c.th]) {
        expect(t.title.trim()).not.toBe('')
        expect(t.notes.length).toBeGreaterThan(0)
        expect(t.notes.every((n) => n.trim() !== '')).toBe(true)
      }
    }
  })
})
