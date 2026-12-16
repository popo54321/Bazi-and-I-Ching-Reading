import { describe, expect, it, vi } from 'vitest'
import { renderToString } from 'react-dom/server'
import LearnPage from './LearnPage.tsx'
import { ARTICLES, ARTICLES_TH, articlesFor } from '../../learn/articles/index.ts'
import { itemText } from '../../learn/types.ts'

// Server rendering reads the language from the server snapshot (always English), so the page test forces Thai here.
vi.mock('../../i18n/lang.ts', async (orig) => {
  const real = await orig<typeof import('../../i18n/lang.ts')>()
  return { ...real, useLang: () => ['th', real.setLang] as const }
})

const ENGLISH = /\b(the|and|your|you|is|are|of|to|with|from|this|that|chart|reading|undefined|NaN)\b/i
const thai = (s: string) => (s.match(/[฀-๿]/g) ?? []).length
const latin = (s: string) => (s.match(/[A-Za-z]/g) ?? []).length

describe('About the arts in Thai', () => {
  it('has a Thai article for every English one, in the same order and shape', () => {
    expect(ARTICLES_TH.map((a) => a.id)).toEqual(ARTICLES.map((a) => a.id))
    ARTICLES.forEach((en, i) => {
      const th = ARTICLES_TH[i]
      expect(th.native, en.id).toBe(en.native)
      expect(th.sections.length, en.id).toBe(en.sections.length)
      expect(th.terms.length, en.id).toBe(en.terms.length)
      expect(th.sources.length, en.id).toBe(en.sources.length)
      en.sections.forEach((s, j) => {
        expect(th.sections[j].paras.length, `${en.id} ${j}`).toBe(s.paras.length)
        expect(th.sections[j].list?.length, `${en.id} ${j}`).toBe(s.list?.length)
      })
      if (en.id !== 'combine') expect(th.sections.at(-1)?.heading, en.id).toBe('ใน Destiny Atlas')
    })
    expect(articlesFor('en')).toBe(ARTICLES)
    expect(articlesFor('th')).toBe(ARTICLES_TH)
  })

  it('is written in Thai', () => {
    for (const a of ARTICLES_TH) {
      expect(thai(a.name), a.id).toBeGreaterThan(0)
      for (const s of [a.summary, ...a.sections.flatMap((x) => [x.heading, ...(x.list ?? []).map(itemText)]), ...a.terms.flatMap((t) => [t.plain, t.meaning])]) {
        expect(s, a.id).not.toMatch(ENGLISH)
        expect(thai(s), `${a.id}: ${s}`).toBeGreaterThan(0)
      }
      // Paragraphs may name books and teachers in Latin letters, but stay mostly Thai.
      for (const p of a.sections.flatMap((x) => x.paras)) expect(thai(p), `${a.id}: ${p.slice(0, 40)}`).toBeGreaterThan(latin(p) * 2)
    }
  })

  it('uses Western years in every article but the Thai one, which uses พ.ศ.', () => {
    for (const a of ARTICLES_TH) {
      const text = a.sections.flatMap((s) => s.paras).join(' ')
      if (a.id === 'thai') expect(text).toMatch(/พ\.ศ\./)
      else expect(text, a.id).not.toMatch(/พ\.ศ\./)
    }
  })

  it('shows the page in Thai', () => {
    const html = renderToString(<LearnPage />)
    for (const a of ARTICLES_TH) expect(html).toContain(`>${a.name}</button>`)
    expect(html).toContain(ARTICLES_TH[0].sections[0].heading)
    for (const t of ['ศัพท์ที่ควรรู้', 'อ่านเพิ่มเติม']) expect(html).toContain(t)
    for (const t of ['Words to know', 'Further reading', 'On this page']) expect(html).not.toContain(t)
  })
})
