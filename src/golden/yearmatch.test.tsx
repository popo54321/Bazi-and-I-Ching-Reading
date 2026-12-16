// Golden output of the Year ahead (12 months from January 2027) for the three
// people, and of the compatibility check (Po with London 1987 for love, Po with
// Tokyo 2000 for business), in English and Thai, plus each page as HTML.
// See fixtures.ts for how to update after a meant change.
import { describe, expect, it, vi } from 'vitest'
vi.hoisted(() => {
  ;(globalThis as unknown as { process: { env: Record<string, string | undefined> } }).process.env.TZ = 'UTC'
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date('2026-12-15T05:00:00Z'))
})
import { renderToString } from 'react-dom/server'
import { compare, matchText } from '../match/match.ts'
import MatchPage from '../pages/match/MatchPage.tsx'
import type { MatchPerson, Purpose } from '../match/types.ts'
import { yearAhead } from '../yearahead/yearAhead.ts'
import YearAheadPage from '../pages/yearahead/YearAheadPage.tsx'
import { LANGS, PEOPLE, TODAY, gdOf, head, htmlLines, inLang, savePeople, stableLite } from './fixtures.ts'

const matchPerson = (i: number): MatchPerson => ({ ...gdOf(PEOPLE[i]), names: { birth: PEOPLE[i].birthName } })

describe('golden: year ahead', () => {
  for (const p of PEOPLE) {
    it(p.name, async () => {
      const out: string[] = []
      for (const lang of LANGS) out.push(head(lang), stableLite(inLang(lang, () => yearAhead(gdOf(p), { year: 2027, month: 1 }, 12, lang))))
      await expect(out.join('\n')).toMatchFileSnapshot(`__snapshots__/yearahead-${p.id}.txt`)
    }, 60_000)
  }

  it('Year ahead page', async () => {
    savePeople()
    const out: string[] = []
    for (const lang of LANGS) out.push(head(lang), htmlLines(inLang(lang, () => renderToString(<YearAheadPage />))))
    await expect(out.join('\n')).toMatchFileSnapshot('__snapshots__/page-yearahead.html.txt')
  }, 60_000)
})

describe('golden: compatibility', () => {
  const PAIRS: { b: number; purpose: Purpose }[] = [
    { b: 1, purpose: 'love' },
    { b: 2, purpose: 'business' },
  ]
  for (const { b, purpose } of PAIRS) {
    it(`Po with ${PEOPLE[b].name}, ${purpose}`, async () => {
      const a = matchPerson(0)
      const other = matchPerson(b)
      const out: string[] = []
      for (const lang of LANGS) {
        const m = inLang(lang, () => compare(a, other, purpose, TODAY, lang))
        out.push(head(`compare (${lang})`), stableLite(m))
        // The page copies the English comparison whatever the language.
        if (lang === 'en') out.push(head('matchText'), matchText(m, a, other))
      }
      await expect(out.join('\n')).toMatchFileSnapshot(`__snapshots__/match-${PEOPLE[b].id}-${purpose}.txt`)
    }, 60_000)
  }

  it('Compatibility page', async () => {
    savePeople()
    const out: string[] = []
    for (const lang of LANGS) out.push(head(lang), htmlLines(inLang(lang, () => renderToString(<MatchPage />))))
    await expect(out.join('\n')).toMatchFileSnapshot('__snapshots__/page-match.html.txt')
  }, 60_000)
})
