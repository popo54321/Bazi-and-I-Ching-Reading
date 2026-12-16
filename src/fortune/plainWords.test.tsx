// The Fortune telling answers lead with everyday words (Po's rule, ROADMAP 8e):
// once the small grey notes, the "Details" toggles and the quoted classic text
// are taken out, nothing shown may be a bare Chinese term, and the Thai answers
// have no English left in them.
import { renderToStaticMarkup } from 'react-dom/server'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { castYao, YAO_TOPICS } from '../arts/liuyao/liuyao.ts'
import { YaoResult } from '../arts/liuyao/LiuYaoPage.tsx'
import { buildChart, castLiuren } from '../arts/daliuren/daliuren.ts'
import { LiurenResult } from '../arts/daliuren/DaLiuRenPage.tsx'
import { castByTime, countPalaces, XLR_TOPICS } from '../arts/xiaoliuren/xiaoliuren.ts'
import { XlrAnswer } from '../arts/xiaoliuren/XiaoLiuRenPage.tsx'
import { readPlumBlossom } from '../arts/plum/cast.ts'
import { PlumResult } from '../arts/plum/PlumPage.tsx'
import type { Lang } from '../i18n/lang.ts'

const state = vi.hoisted(() => ({ lang: 'en' as 'en' | 'th' }))
vi.mock('../i18n/lang.ts', async (orig) => {
  const m = await orig<typeof import('../i18n/lang.ts')>()
  return {
    ...m,
    getLang: () => state.lang,
    useLang: () => [state.lang, () => {}],
    tr: (t: { en: string; th?: string }) => (state.lang === 'th' && t.th ? t.th : t.en),
    pick: <T,>(table: { en: T; th?: T }) => (state.lang === 'th' && table.th ? table.th : table.en),
  }
})
afterEach(() => {
  state.lang = 'en'
})

const CJK = /[㐀-鿿]/
const ENGLISH = /\b(the|and|your|you|line|lines|day|month|it|is|of|to|with|start|end|matter|step|money|work|good|poor|mixed)\b/i

/** What a newcomer reads first: notes, toggles, quoted classic text, the hand drawing and copy-only text taken out. */
function lead(html: string): string {
  return html
    .replace(/<details class="(?:tech|plain-detail)[^"]*">[\s\S]*?<\/details>/g, ' ')
    .replace(/<span class="small muted(?: plain-term)?">[^<]*<\/span>/g, ' ')
    .replace(/<span class="(?:yao-classic|xlr-cjk)">[^<]*<\/span>/g, ' ')
    .replace(/<p class="small xlr-verse">[^<]*<\/p>/g, ' ')
    .replace(/<div class="hex-name"><b>[^<]*<\/b>/g, ' ')
    .replace(/<svg[\s\S]*?<\/svg>/g, ' ')
    .replace(/<textarea[\s\S]*?<\/textarea>/g, ' ')
    .replace(/<[^>]+>/g, '\n')
    .replace(/&[a-z#0-9]+;/g, ' ')
}

/** Lines that still show a bare Chinese term (a term in brackets after plain words counts as a note). */
const bare = (html: string) =>
  lead(html)
    .split('\n')
    .map((l) => l.replace(/\([^)]*\)/g, '').trim())
    .filter((l) => CJK.test(l))

function render(lang: Lang, node: React.ReactElement): string {
  state.lang = lang
  return renderToStaticMarkup(node)
}

const YAO_CASTS = [
  castYao([7, 8, 9, 7, 6, 8], { year: 2026, month: 12, day: 15, hour: 12, minute: 0 }),
  castYao([7, 7, 7, 8, 8, 8], { year: 2027, month: 2, day: 6, hour: 9, minute: 30 }),
  castYao([6, 9, 6, 9, 6, 9], { year: 2027, month: 1, day: 1, hour: 23, minute: 30 }),
]
const BOARDS = [castLiuren({ year: 2026, month: 12, day: 15, hour: 12, minute: 0 }), buildChart('甲', '子', '午', '亥'), buildChart('癸', '亥', '子', '子')]
const COUNTS = [castByTime({ year: 2026, month: 12, day: 15, hour: 12, minute: 0 }), countPalaces(12, 30, 12)]
const PLUMS = [readPlumBlossom({ method: 'time', year: 2026, month: 12, day: 15, hour: 10, minute: 0 }), readPlumBlossom({ method: 'numbers', a: 3, b: 8 })]

function everything(lang: Lang): string[] {
  const out: string[] = []
  for (const c of YAO_CASTS) for (const t of YAO_TOPICS) out.push(render(lang, <YaoResult chart={c} topic={t.id} question="" />))
  for (const c of BOARDS) out.push(render(lang, <LiurenResult c={c} question="" />))
  for (const r of COUNTS) for (const t of XLR_TOPICS) out.push(render(lang, <XlrAnswer r={r} topic={t.id} question="" />))
  for (const r of PLUMS) out.push(render(lang, <PlumResult result={r} topic="career" question="" />))
  return out
}

describe('Fortune telling in plain words', () => {
  for (const lang of ['th', 'en'] as const)
    it(`shows no bare term (${lang})`, () => {
      for (const html of everything(lang)) {
        expect(bare(html)).toEqual([])
        expect(html).not.toMatch(/undefined|NaN/)
      }
    })

  it('leaves no English in the Thai answers', () => {
    for (const html of everything('th'))
      for (const line of lead(html).split('\n')) expect(line, line).not.toMatch(ENGLISH)
  })

  it('leads with everyday words and keeps the terms as notes', () => {
    const yao = render('en', <YaoResult chart={YAO_CASTS[0]} topic="money" question="" />)
    for (const s of ['The six lines', 'Money and things', 'Your question', 'What pushes it up', 'Details for 六爻 readers', '妻財']) expect(yao).toContain(s)
    const lr = render('en', <LiurenResult c={BOARDS[0]} question="" />)
    for (const s of ['How it starts', 'How it turns', 'How it ends', 'Where the matter comes from', 'Details for 大六壬 readers', '初傳']) expect(lr).toContain(s)
    const th = render('th', <YaoResult chart={YAO_CASTS[0]} topic="money" question="" />)
    for (const s of ['หกเส้น', 'เงินและข้าวของ', 'สิ่งที่ช่วย']) expect(th).toContain(s)
  })
})
