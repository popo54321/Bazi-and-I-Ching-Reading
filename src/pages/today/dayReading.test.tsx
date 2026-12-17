// The Today reading for any day (Po asked, 16 December 2026): the Calendar tab
// shows DayReading for a tapped day. Read for a day ahead, it must say what the
// Today tab will say when that day comes. The clock is fixed at 23:30 Bangkok
// time on the day, outside the waking hours, so the Today tab's "now" line
// falls off every bar and the bars can be compared as they are. Waking hours
// are off by default (17 December 2026), so the test turns them on.
import { describe, expect, it, vi } from 'vitest'
vi.hoisted(() => {
  ;(globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env.TZ = 'UTC'
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-15T05:00:00Z'))
})
import type { ReactNode } from 'react'
import { renderToString } from 'react-dom/server'
import { inLang, savePeople } from '../../golden/fixtures.ts'
import { KEYS } from '../../core/store/keys.ts'
import TodayPage, { DayReading } from './TodayPage.tsx'

/** 20 December 2026 at 23:30 in Bangkok (UTC+7). */
const ON_THE_DAY = new Date('2026-12-20T16:30:00Z')
const BEFORE = new Date('2026-12-16T03:00:00Z')

/** The parts that do not depend on the moment: the day's grade, the combined bar, the colours and each art's bar. */
function steady(html: string) {
  const grade = /<div class="today-day">[\s\S]*?(<span class="agree-badge[\s\S]*?)<\/p>/.exec(html)?.[1]
  const bar = /<div class="gd-slots">[\s\S]*?<\/ul><\/div>/.exec(html)?.[0]
  const luck = /<details class="today-luck"[^>]*><summary>[\s\S]*?<\/summary><p class="small">[\s\S]*?<\/p>([\s\S]*?)<p class="small muted">/.exec(html)?.[1]
  const arts = html.slice(html.indexOf('<div class="gd-culture">'), html.indexOf('<details class="today-details'))
  return { grade, bar, luck, arts }
}

/** React's text-joining comments taken out, so "Sunday 2026-12-20" reads as one string. */
const html = (node: ReactNode, lang: 'en' | 'th') => inLang(lang, () => renderToString(node)).replaceAll('<!-- -->', '')

function both(lang: 'en' | 'th') {
  vi.setSystemTime(ON_THE_DAY)
  const today = html(<TodayPage />, lang)
  vi.setSystemTime(BEFORE)
  // Read ahead, the Thai art lines say วันนั้น ("that day") where the Today tab says วันนี้ ("today").
  const ahead = html(<DayReading iso="2026-12-20" />, lang).replaceAll('วันนั้น', 'วันนี้')
  return { today, ahead }
}

describe('a day read ahead', () => {
  savePeople()
  localStorage.setItem(KEYS.today, JSON.stringify({ waking: true }))

  it('says what the Today tab says on that day, in English', () => {
    const { today, ahead } = both('en')
    const a = steady(today)
    const b = steady(ahead)
    for (const part of ['grade', 'bar', 'luck', 'arts'] as const) {
      expect(a[part], part).toBeTruthy()
      expect(b[part], part).toBe(a[part])
    }
    expect(today).toContain('Sunday 2026-12-20')
    expect(ahead).toContain('Sunday 2026-12-20')
    expect(today).toContain('for Po')
    expect(ahead).toContain('for Po')
  })

  it('says what the Today tab says on that day, in Thai', () => {
    const { today, ahead } = both('th')
    const a = steady(today)
    const b = steady(ahead)
    for (const part of ['grade', 'bar', 'luck', 'arts'] as const) {
      expect(a[part], part).toBeTruthy()
      expect(b[part], part).toBe(a[part])
    }
    expect(ahead).toContain('วันอาทิตย์ 2026-12-20')
  })

  it('leaves out the present moment on another day', () => {
    vi.setSystemTime(BEFORE)
    const en = html(<DayReading iso="2026-12-20" />, 'en')
    expect(en).toContain('The day overall')
    expect(en).toContain('times are for Bangkok')
    expect(en).toContain('Lucky colours and numbers for the day')
    for (const t of ['Today overall', 'Right now', 'gd-now', 'Next good stretch']) expect(en).not.toContain(t)
    const th = html(<DayReading iso="2026-12-20" />, 'th')
    for (const t of ['ภาพรวมของวัน', 'เวลาตามกรุงเทพฯ', 'สีมงคลและเลขมงคลของวันนั้น']) expect(th).toContain(t)
    for (const t of ['ภาพรวมวันนี้', 'ตอนนี้ในแต่ละศาสตร์', 'The day overall']) expect(th).not.toContain(t)
  })

  it('reads today as the Today tab does, "right now" included', () => {
    vi.setSystemTime(BEFORE)
    const page = renderToString(<TodayPage />)
    const day = renderToString(<DayReading iso="2026-12-16" />)
    expect(day).toContain('Right now in each art')
    // The same page, only without the Today heading.
    expect(page.replace(/<h2>[\s\S]*?<\/h2>/, '')).toBe(day)
  })

  it('offers no calendar file for a day already gone', () => {
    vi.setSystemTime(BEFORE)
    expect(renderToString(<DayReading iso="2026-12-10" />)).not.toContain('to my calendar')
  })
})
