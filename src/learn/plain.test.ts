// Po's rule (ROADMAP 8e): nothing on About the arts is bare jargon. Headings,
// list labels and the "Words to know" labels lead with everyday words, and the
// art's own word in another script only comes after them.
import { describe, expect, it } from 'vitest'
import { ARTICLES, ARTICLES_TH } from './articles/index.ts'
import type { Article } from './types.ts'

// Chinese, Japanese kana, Korean and Devanagari are foreign in both languages; Thai script is foreign in English.
const OTHER = '぀-ヿ㐀-鿿豈-﫿가-힯ᄀ-ᇿऀ-ॿ'
const foreign = { en: new RegExp(`[${OTHER}฀-๿]`), th: new RegExp(`[${OTHER}]`) }
const own = { en: /[A-Za-z]/, th: /[฀-๿]/ }
/** The text with anything in brackets taken out, so "Ten roles (十神)" counts as its plain words. */
const unbracketed = (s: string) => s.replace(/\([^)]*\)/g, '').replace(/（[^）]*）/g, '')
/** Where the text starts, past any opening quote mark. */
const opening = (s: string) => s.replace(/^[\s"“‘'«(]+/, '').slice(0, 1)

function check(a: Article, lang: 'en' | 'th') {
  const bad: string[] = []
  const plainLabel = (where: string, s: string) => {
    const words = unbracketed(s)
    if (foreign[lang].test(opening(s)) || !own[lang].test(words)) bad.push(`${where}: ${s.slice(0, 60)}`)
  }
  plainLabel('summary', a.summary)
  for (const s of a.sections) {
    if (foreign[lang].test(s.heading)) bad.push(`heading: ${s.heading}`)
    plainLabel('heading', s.heading)
    for (const p of s.paras) if (foreign[lang].test(opening(p))) bad.push(`paragraph opens with a term: ${p.slice(0, 60)}`)
    for (const x of s.list ?? []) {
      if (typeof x === 'string') plainLabel('list item', x.split(/[:.]/)[0])
      else {
        if (foreign[lang].test(x.lead)) bad.push(`list label: ${x.lead}`)
        plainLabel('list label', x.lead)
      }
    }
  }
  for (const t of a.terms) {
    if (foreign[lang].test(t.plain)) bad.push(`word to know: ${t.plain}`)
    plainLabel('word to know', t.plain)
  }
  return bad
}

describe('About the arts in plain words', () => {
  it('never opens a heading, list label or word to know with a bare term in another script (English)', () => {
    expect(ARTICLES.flatMap((a) => check(a, 'en').map((x) => `${a.id} ${x}`))).toEqual([])
  })

  it('never opens a heading, list label or word to know with a bare term in another script (Thai)', () => {
    expect(ARTICLES_TH.flatMap((a) => check(a, 'th').map((x) => `${a.id} ${x}`))).toEqual([])
  })

  it('gives every word to know an everyday label that is not just the term again', () => {
    for (const a of [...ARTICLES, ...ARTICLES_TH]) for (const t of a.terms) expect(t.plain.trim(), `${a.id}: ${t.term}`).not.toBe(t.term.trim())
  })
})
