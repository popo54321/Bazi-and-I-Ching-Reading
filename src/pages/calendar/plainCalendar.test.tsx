// Calendar page in plain words (ROADMAP 8e): no day cell and no line of a day's
// detail may show an art's term on its own. Chinese, Korean, Japanese or Sanskrit
// script is allowed only next to everyday English or Thai words, or as a small grey
// note (cal-term) or under the "Details" toggle.
import { describe, expect, it, vi } from 'vitest'
vi.hoisted(() => {
  ;(globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env.TZ = 'UTC'
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-15T05:00:00Z'))
})
vi.mock('../../i18n/lang.ts', async (orig) => {
  const real = await orig<typeof import('../../i18n/lang.ts')>()
  return { ...real, useLang: () => [real.getLang(), real.setLang] as const }
})
import type { ReactElement } from 'react'
import { renderToString } from 'react-dom/server'
import { LANGS, PEOPLE, chartOf, gdOf, inLang, savePeople } from '../../golden/fixtures.ts'
import CalendarPage from './CalendarPage.tsx'
import { DayDetail as BaziDetail } from '../../arts/bazi/BaziCalendar.tsx'
import { getCalendar, parseChart } from '../../core/almanac/index.ts'
import { analyseMyChart } from '../../arts/bazi/myChart.ts'
import { pick, type Lang } from '../../i18n/lang.ts'
import { ThaiDayDetail } from '../../arts/thai/ThaiCalendar.tsx'
import { thaiMonth } from '../../arts/thai/thaiDays.ts'
import { WesternDayDetail } from '../../arts/western/WesternCalendar.tsx'
import { westernMonth } from '../../arts/western/westernDays.ts'
import { WESTERN_WORDS } from '../../arts/western/words.ts'
import { DayDetail as NineStarDetail } from '../../arts/ninestar/NineStarCalendar.tsx'
import { nineStarChart, nineStarMonth } from '../../arts/ninestar/ninestar.ts'
import { NINESTAR_WORDS } from '../../arts/ninestar/words.ts'
import { DayDetail as SajuDetail } from '../../arts/saju/SajuCalendar.tsx'
import { koreanMonth } from '../../arts/saju/almanac.ts'
import { DayDetail as NumerologyDetail } from '../../arts/numerology/NumerologyCalendar.tsx'
import { numerologyMonth } from '../../arts/numerology/calendarDays.ts'
import { NUMEROLOGY_WORDS } from '../../arts/numerology/words.ts'
import { DayDetail as FlyingStarsDetail } from '../../arts/flyingstars/FlyingStarsCalendar.tsx'
import { fsMonth } from '../../arts/flyingstars/calendarDays.ts'
import { FLYINGSTARS_WORDS } from '../../arts/flyingstars/words.ts'
import { DayDetail as ZiweiDetail } from '../../arts/ziwei/ZiweiCalendar.tsx'
import { ziweiChart } from '../../arts/ziwei/chart.ts'
import { flowMonth } from '../../arts/ziwei/flow.ts'
import { DayDetail as VedicDetail, DayDetailTh as VedicDetailTh } from '../../arts/vedic/VedicCalendar.tsx'
import { BANGKOK, panchangMonth } from '../../arts/vedic/panchang.ts'

/** Han, kana, Hangul and Devanagari: the arts' own scripts. */
const ART_SCRIPT = /\p{Script=Han}|\p{Script=Hiragana}|\p{Script=Katakana}|\p{Script=Hangul}|\p{Script=Devanagari}/u
/** Everyday words a reader of the app can read. */
const PLAIN = /[A-Za-z\u0e00-\u0e7f]/

/** Removes every span, small or details element whose class list has `cls`, with all it holds (they nest). */
function dropClass(html: string, cls: string): string {
  const open = new RegExp(`<(span|small|details)\\b[^>]*class="[^"]*\\b${cls}\\b[^"]*"[^>]*>`)
  for (let m = open.exec(html); m; m = open.exec(html)) {
    let depth = 1
    let i = m.index + m[0].length
    const re = new RegExp(`<(/?)${m[1]}\\b[^>]*>`, 'g')
    re.lastIndex = i
    for (let t = re.exec(html); t && depth; t = re.exec(html)) {
      depth += t[1] ? -1 : 1
      i = t.index + t[0].length
    }
    html = html.slice(0, m.index) + html.slice(i)
  }
  return html
}

/** The text pieces a reader sees, outside the small notes (cal-term, and ns-ja on the Nine Star board) and the Details toggle. */
const visibleTexts = (html: string) =>
  ['cal-term', 'ns-ja', 'tech'].reduce((h, cls) => dropClass(h, cls), html.replace(/<!-- -->/g, ''))
    .split(/<[^>]+>/)
    .map((t) => t.replace(/&#x27;/g, "'").replace(/&amp;/g, '&').trim())
    .filter(Boolean)

/** Text pieces in the arts' scripts with no everyday word beside them. */
const jargonOnly = (html: string) => visibleTexts(html).filter((t) => ART_SCRIPT.test(t) && !PLAIN.test(t))

const cells = (html: string) => [...html.matchAll(/<button class="day[^"]*"[^>]*>([\s\S]*?)<\/button>/g)].map((m) => m[1])

describe('calendar day cells in plain words', () => {
  const ARTS = ['bazi', 'thai', 'western', 'ninestar', 'saju', 'numerology', 'flyingstars', 'ziwei', 'vedic']
  for (const art of ARTS) {
    for (const lang of LANGS) {
      it(`${art} (${lang}): every cell has an everyday word and no term on its own`, () => {
        savePeople()
        localStorage.setItem('bazi.calendarArt', art)
        localStorage.setItem('bazi.calendarView.v1', 'arts')
        const html = inLang(lang, () => renderToString(<CalendarPage />))
        localStorage.removeItem('bazi.calendarArt')
        localStorage.removeItem('bazi.calendarView.v1')
        const cs = cells(html)
        expect(cs.length).toBeGreaterThan(27)
        for (const c of cs) {
          const words = visibleTexts(c.replace(/<span class="date">\d+<\/span>/, '')).join(' ')
          if (art !== 'numerology') expect(words, c).toMatch(PLAIN)
          expect(jargonOnly(c), c).toEqual([])
        }
      })
    }
  }
})

describe('calendar day details in plain words', () => {
  savePeople()
  const po = PEOPLE[0]
  const chart = chartOf(po)
  const by = Object.fromEntries(chart.pillars.map((p) => [p.key, `${p.stem}${p.branch}`]))
  const natal = parseChart({ year: by.year, month: by.month, day: by.day, hour: by.hour })
  const mine = analyseMyChart({ gender: 'male', birthYear: 1994, birth: '', pillars: { year: by.year, month: by.month, day: by.day, hour: by.hour } })
  const personal = { pillars: mine.pillars, strength: mine.analysis.strength }
  const g = gdOf(po)
  const day = chart.pillars.find((p) => p.key === 'day')!
  const year = chart.pillars.find((p) => p.key === 'year')!
  const zw = ziweiChart(chart)!
  const DAYS = [1, 7, 13, 15, 16, 22, 28]

  const details = (lang: Lang): ReactElement[] => [
    ...getCalendar(2026, { utcOffset: 7, month: 12 }).filter((_, i) => DAYS.includes(i + 1)).flatMap((d) => [<BaziDetail key={`b${d.date}`} d={d} chart={natal} personal={personal} rule="next-day" lang={lang} />, <BaziDetail key={`c${d.date}`} d={d} rule="next-day" lang={lang} />]),
    ...thaiMonth(2026, 12).filter((d) => DAYS.includes(d.date.day)).map((d) => <ThaiDayDetail key={`t${d.iso}`} d={d} mePlanet={5} lang={lang} />),
    ...westernMonth(2026, 12).filter((d) => DAYS.includes(d.date.getDate())).map((d) => <WesternDayDetail key={`w${d.iso}`} d={d} me={null} w={pick(WESTERN_WORDS, lang)} />),
    ...nineStarMonth(2026, 12).filter((d) => DAYS.includes(d.date.day)).map((d) => <NineStarDetail key={`n${d.date.day}`} d={d} me={nineStarChart(chart)} w={pick(NINESTAR_WORDS, lang)} lang={lang} />),
    ...koreanMonth(2026, 12).filter((d) => DAYS.includes(d.date.day)).map((d) => <SajuDetail key={`s${d.date.day}`} d={d} me={{ name: 'you', dayStem: day.stem, dayBranch: day.branch, yearBranch: year.branch }} lang={lang} />),
    ...numerologyMonth(2026, 12, { birth: g.birth, date: g.numerology! }).filter((d) => DAYS.includes(d.date.day)).map((d) => <NumerologyDetail key={`u${d.date.day}`} d={d} me={{ name: 'Po', birth: g.birth, date: g.numerology! }} w={pick(NUMEROLOGY_WORDS, lang)} />),
    ...fsMonth(2026, 12, lang).filter((d) => DAYS.includes(d.date.day)).map((d) => <FlyingStarsDetail key={`f${d.date.day}`} d={d} clash={d.date.day === 7} w={pick(FLYINGSTARS_WORDS, lang)} lang={lang} />),
    ...flowMonth(zw, 2026, 12).filter((d) => DAYS.includes(d.date.day)).map((d) => <ZiweiDetail key={`z${d.date.day}`} d={d} c={zw} lang={lang} />),
    ...panchangMonth(2026, 12, BANGKOK)
      .filter((d) => DAYS.includes(d.date.day))
      .map((d) => {
        const me = { name: 'Po', nak: 10, moonSign: 4, place: null }
        return lang === 'th' ? <VedicDetailTh key={`v${d.iso}`} d={d} place={BANGKOK} me={me} /> : <VedicDetail key={`v${d.iso}`} d={d} place={BANGKOK} me={me} />
      }),
  ]

  for (const lang of LANGS) {
    it(`${lang}: each detail leads with everyday words, terms only as notes or under Details`, () => {
      const all = inLang(lang, () => details(lang).map((el) => renderToString(el)))
      expect(all.length).toBeGreaterThan(60)
      for (const html of all) {
        expect(jargonOnly(html), html).toEqual([])
        expect(html).not.toMatch(/undefined|NaN/)
        // The first paragraph under the date is plain words.
        const lead = html.match(/<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/)?.[1] ?? ''
        expect(visibleTexts(lead).join(' '), html).toMatch(PLAIN)
      }
      const joined = all.join('\n')
      expect(joined).toContain(lang === 'th' ? 'รายละเอียดสำหรับคนที่อ่าน' : 'Details for ')
      if (lang === 'th') expect(joined).not.toMatch(/Good for:|Details for |For you:/)
    })
  }
})
