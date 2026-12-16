import { createElement } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { describe, expect, it, vi } from 'vitest'
import { computeChart, LIFE_STAGE_EN, type ChartInput } from '../../chart/engine/chart'
import ChartView from '../../chart/ChartView'
import { STAR_INFO } from '../../shared/analysis'
import { TEN_GOD_EN } from '../../shared/ganzhi'
import { baziReading } from '../../reading/baziReading'
import { EN } from '../../reading/baziWords'
import { LIFE_STAGE, TEN_GOD, TH } from '../../reading/baziWords.th'
import { plainProblems } from '../../reading/plainCheck'

vi.mock('../../i18n/lang', async (orig) => ({ ...(await orig<typeof import('../../i18n/lang')>()), useLang: () => ['th', () => {}] }))

// Words a Thai reader of plain mode would not know.
const BANNED_TH = ['ธาตุประจำตัว', 'สิบเทพ', 'ก้านฟ้า', 'กิ่งดิน', 'ก้านแฝง', 'วัยจร', 'ปีจร', 'เสา', 'ธาตุทรัพย์', 'ธาตุอำนาจ', 'ธาตุอุปถัมภ์', 'ธาตุแสดงออก', 'ธาตุเพื่อน', 'หยิน', 'หยาง', 'ช่องว่าง', 'เลขกัว', 'นาอิม']
// Common English words; none may be left in a Thai line.
const ENGLISH = /\b(the|and|your|you|is|of|in|to|with|for|year|years|pillar|pillars|stem|branch|day|master|wood|fire|earth|metal|water|favourable|mixed|challenging|strong|weak|pattern|element|elements|wealth|resource|output|influence|companion|star|stars|void|group|age|now|none|visible|pts|yang|yin|north|south|east|west)\b/i

const zones = ['Asia/Bangkok', 'Europe/London', 'America/New_York', 'Asia/Tokyo']
function* charts() {
  let n = 0
  for (let y = 1952; y < 2016; y += 4)
    for (const m of [1, 3, 6, 9, 12])
      for (const d of [5, 21]) {
        n++
        yield computeChart({
          date: { year: y, month: m, day: d },
          ...(n % 6 === 0 ? {} : { time: { hour: (n * 5) % 24, minute: (n * 11) % 60 } }),
          timeZone: zones[n % 4], longitude: 100, latitude: 13, gender: n % 2 ? 'male' : 'female', useTrueSolarTime: false, ziHourRule: 'next-day',
        } as ChartInput)
      }
}
const today = new Date('2026-12-15T05:00:00Z')

describe('Bazi in Thai', () => {
  it('has Thai for every name in the tables', () => {
    for (const g of Object.keys(TEN_GOD_EN)) expect(TEN_GOD[g as keyof typeof TEN_GOD], g).toBeTruthy()
    for (const s of Object.keys(LIFE_STAGE_EN)) expect(LIFE_STAGE[s], s).toBeTruthy()
    for (const zh of Object.keys(STAR_INFO)) {
      expect(TH.starName(zh), zh).not.toBe(zh)
      expect(TH.starMeaning(zh), zh).toBeTruthy()
      expect(TH.starPhrase(zh, 'x'), zh).not.toBe('x')
    }
    for (const k of Object.keys(EN.dayMaster) as (keyof typeof EN.dayMaster)[]) {
      expect(TH.dayMaster[k].nature).toBeTruthy()
      expect(TH.stemTip[k]).toBeTruthy()
    }
    for (const g of Object.keys(EN.patternText) as (keyof typeof EN.patternText)[]) {
      expect(TH.patternText[g]).toBeTruthy()
      expect(TH.rolePlain[g].theme).toBeTruthy()
      expect(TH.patternPlain[g].length).toBe(2)
    }
  })

  it('reads many charts in Thai with plain Thai and no English left', () => {
    for (const c of charts()) {
      const r = baziReading(c, today, 'th')
      expect(plainProblems(r, [], 'th')).toEqual([])
      for (const s of r.sections) for (const t of [r.plainHeadline!, s.plainTitle!, ...(s.plain ?? [])]) for (const b of BANNED_TH) expect(t, `${s.id}: ${t}`).not.toContain(b)
      const all = [r.headline, r.plainHeadline!, ...r.sections.flatMap((s) => [s.title, s.plainTitle!, ...s.paragraphs, ...(s.bullets ?? []), ...(s.plain ?? [])])]
      for (const t of all) {
        expect(t, t).not.toMatch(ENGLISH)
        expect(t, t).not.toMatch(/undefined|NaN/)
      }
    }
  })

  it('shows the chart display in Thai with no English left', () => {
    let i = 0
    for (const c of charts()) {
      if (i++ % 8) continue
      const html = renderToStaticMarkup(createElement(ChartView, { chart: c, currentYear: 2026 }))
      // Pinyin under each character is a reading aid and stays; drop it before checking.
      const text = html.replace(/<[^>]+>/g, '\n').replace(/[A-Z][a-z]+ ·/g, '')
      for (const line of text.split('\n')) expect(line, line).not.toMatch(ENGLISH)
    }
  })
})
