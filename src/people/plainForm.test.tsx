// Po's rule (ROADMAP 8e): no label, option or help line on Birth details is a
// bare term. Each one leads with everyday words; the arts' own terms (子時,
// 야자시, ทักษา, true solar time, longitude, IANA) may only sit in small grey
// notes, or in brackets after the plain words of a select option.
import { describe, expect, it } from 'vitest'
import { renderToString } from 'react-dom/server'
import ProfilePage from './ProfilePage.tsx'
import ChartForm from '../chart/ChartForm.tsx'
import { DEFAULT_FORM } from '../chart/formState.ts'
import { timeNotes } from './personChart.ts'
import { PEOPLE, inLang, savePeople } from '../golden/fixtures.ts'
import type { Lang } from '../i18n/lang.ts'

const SCRIPT = /[\p{Script=Han}\p{Script=Hangul}]/u
const TERMS = ['true solar time', 'เวลาสุริยะจริง', 'longitude', 'latitude', 'ลองจิจูด', 'ละติจูด', 'IANA', 'ทักษา', 'Bazi', 'pillar', 'Rat hour', 'ยามชวด', 'kua', 'กว้า']
/** Tags whose text is a form label, option or help line. */
const FORM_TAGS = /^(label|legend|option|summary|b|p|div|span)$/
/** Classes that mark a small grey note, where the arts' terms may sit. */
const NOTE = /\b(muted|form-term|cjk)\b/

interface Bit {
  tag: string
  text: string
}

/** The text a reader sees outside the small grey notes, with the tag it sits in. */
function mainText(html: string): Bit[] {
  const out: Bit[] = []
  const stack: { tag: string; note: boolean }[] = []
  const re = /<(\/?)([a-zA-Z0-9]+)([^>]*?)(\/?)>|([^<]+)/g
  for (let m = re.exec(html); m; m = re.exec(html)) {
    const [, close, tag, attrs, self, text] = m
    if (text !== undefined) {
      const clean = text.replace(/<!-- -->/g, '').replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&amp;/g, '&').trim()
      if (clean && !stack.some((s) => s.note)) out.push({ tag: stack.at(-1)?.tag ?? '', text: clean })
      continue
    }
    if (close) stack.pop()
    else if (!self && !['input', 'br', 'img', 'hr'].includes(tag.toLowerCase())) stack.push({ tag: tag.toLowerCase(), note: NOTE.test(/class="([^"]*)"/.exec(attrs)?.[1] ?? '') })
  }
  return out
}

/** Text that leads with a term: the arts' script or one of the listed terms. Options may name a rule in brackets at the end. */
function isBare({ tag, text }: Bit): boolean {
  if (!FORM_TAGS.test(tag)) return false
  if (tag === 'option' && text.startsWith('(')) return true
  const lead = tag === 'option' ? text.replace(/\s*\([^)]*\)\s*$/, '') : text
  return SCRIPT.test(lead) || TERMS.some((w) => lead.toLowerCase().includes(w.toLowerCase()))
}

/** The help paragraphs under "What is this?" may name a term after explaining it; only their summary line is checked. */
function formBits(html: string): Bit[] {
  const noDetails = html.replace(/<details[^>]*>\s*(<summary>[\s\S]*?<\/summary>)[\s\S]*?<\/details>/g, '$1')
  return mainText(noDetails)
}

function bare(lang: Lang, render: () => string): Bit[] {
  const html = inLang(lang, render)
  expect(html).not.toMatch(/undefined|NaN|\[object Object\]/)
  return formBits(html).filter(isBare)
}

describe('Birth details in plain words', () => {
  it('catches the old bare labels', () => {
    expect(isBare({ tag: 'b', text: 'Korean Saju 사주' })).toBe(true)
    expect(isBare({ tag: 'label', text: 'Longitude' })).toBe(true)
    expect(isBare({ tag: 'option', text: '(야자시) the same day' })).toBe(true)
    expect(isBare({ tag: 'option', text: 'the same day (야자시, usual in Korea)' })).toBe(false)
    expect(isBare({ tag: 'div', text: 'Both fall in the 巳 Snake hour (09:00 to 11:00)' })).toBe(true)
  })

  for (const [label, person] of [
    ['Po', PEOPLE[0]],
    ['London 1987', PEOPLE[1]],
    ['Tokyo 2000, no birth time', PEOPLE[2]],
  ] as const) {
    it(`no label or option is a bare term for ${label}, in Thai and English`, () => {
      savePeople([person])
      const page = () => renderToString(<ProfilePage onRead={() => {}} />)
      expect(bare('th', page)).toEqual([])
      expect(bare('en', page)).toEqual([])
    })
  }

  it('keeps the place typed by hand in plain words, with every art set its own way', () => {
    const form = {
      ...DEFAULT_FORM,
      date: '1990-06-01',
      time: '23:20',
      place: null,
      manualZone: 'Asia/Seoul',
      manualLongitude: '127',
      manualLatitude: '37.5',
      useTrueSolarTime: true,
      artTime: { sajuSolar: 'off', sajuZi: 'same-day', ziweiSolar: 'on', ziweiZi: 'same-day', thaiDayStart: 'midnight' },
    } as typeof DEFAULT_FORM
    for (const lang of ['th', 'en'] as const) {
      const notes = timeNotes(form, 'next-day', lang)
      expect(bare(lang, () => renderToString(<ChartForm value={form} onChange={() => {}} timeNotes={notes} />))).toEqual([])
    }
  })

  it('marks each art’s usual choice and keeps the stored values', () => {
    const html = inLang('en', () => renderToString(<ChartForm value={DEFAULT_FORM} onChange={() => {}} />)).replace(/<!-- -->/g, '')
    for (const v of ['next-day', 'same-day', 'on', 'off', 'bazi', 'six', 'sunrise', 'midnight']) expect(html).toContain(`value="${v}"`)
    expect(html).toContain('the same day (usual in Korea, the 야자시 rule)')
    expect(html).toContain('the clock (usual for Zi Wei)')
    expect(html).toContain('06:00 (the textbook rule, usual)')
    expect(html).toContain('the next day (the classical rule, usual)')
  })

  it('puts the pillars in the grey note, not the plain line', () => {
    for (const lang of ['th', 'en'] as const) {
      const n = timeNotes({ ...DEFAULT_FORM, date: '1994-04-15', time: '11:05' }, 'next-day', lang)
      for (const k of ['solar', 'zi', 'thai'] as const) expect(n[k]?.text ?? '').not.toMatch(SCRIPT)
      expect(n.solar?.term).toMatch(SCRIPT)
    }
    expect(timeNotes({ ...DEFAULT_FORM, date: '1994-04-15', time: '03:00' }, 'next-day', 'en').thai?.text).toMatch(/Thursday by 06:00.*Friday by midnight/)
  })
})
