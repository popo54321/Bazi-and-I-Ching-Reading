import { describe, expect, it } from 'vitest'
import { renderToString } from 'react-dom/server'
import LearnPage from './LearnPage.tsx'
import { ARTICLES } from '../../learn/articles/index.ts'
import { SYSTEMS } from '../../systems/systems.ts'
import { itemText } from '../../learn/types.ts'

const words = (s: string) => s.split(/\s+/).filter(Boolean).length
const textOf = (a: (typeof ARTICLES)[number]) =>
  [a.summary, ...a.sections.flatMap((s) => [s.heading, s.term ?? '', ...s.paras, ...(s.list ?? []).map(itemText)]), ...a.terms.flatMap((t) => [t.plain, t.term, t.meaning]), ...a.sources].join(' ')

describe('About the arts', () => {
  it('has one article for every art in the app, and one for the I Ching', () => {
    const ids = ARTICLES.map((a) => a.id)
    expect(new Set(ids).size).toBe(ids.length)
    for (const s of SYSTEMS) expect(ids).toContain(s.id)
    expect(ids).toContain('iching')
  })

  it('gives each art a long article with its history and what the app does', () => {
    for (const a of ARTICLES) {
      expect(a.sections.length, a.id).toBeGreaterThanOrEqual(7)
      expect(words(textOf(a)), a.id).toBeGreaterThanOrEqual(1200)
      expect(a.terms.length, a.id).toBeGreaterThanOrEqual(8)
      expect(a.sections.some((s) => /Destiny Atlas|this app/i.test(s.heading)), a.id).toBe(true)
      for (const s of a.sections) expect(s.paras.length, `${a.id}: ${s.heading}`).toBeGreaterThan(0)
    }
  })

  it('keeps to plain words', () => {
    const banned = /\b(tapestry|testament to|delve|pivotal|vibrant|in conclusion|boasts|nestled)\b/i
    for (const a of ARTICLES) expect(textOf(a), a.id).not.toMatch(banned)
  })

  it('shows the buttons and the first article', () => {
    const html = renderToString(<LearnPage />)
    for (const a of ARTICLES) expect(html).toContain(`>${a.name}</button>`)
    expect(html).toContain(ARTICLES[0].sections[0].heading)
    expect(html).toContain('Words to know')
  })
})
