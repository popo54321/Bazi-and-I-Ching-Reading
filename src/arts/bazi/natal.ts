// Interactions inside the natal chart: combinations, clashes, harms, punishments and frames
// between the four pillars, with the chart's own words for each.
import { chartPairs, findFrames, fullPunishments, type Branch, type PairKind } from '../../core/ganzhi/index.ts'
import type { PillarKey, SimplePillar } from './pillars.ts'

// ---------- Interactions inside the natal chart ----------

export interface NatalRelation {
  zh: string
  en: string
  pillars: PillarKey[]
  detail: string
  tone: 'harmony' | 'tension' | 'mixed'
}

/** Chart words for each pair kind (traditional characters: 天干沖, 六沖). */
const NATAL_PAIR: Partial<Record<PairKind, { zh: string; en: string; word: string; tone: NatalRelation['tone'] }>> = {
  'stem-combine': { zh: '天干合', en: 'Stem combination', word: 'combine', tone: 'harmony' },
  'stem-clash': { zh: '天干沖', en: 'Stem clash', word: 'clash', tone: 'tension' },
  'six-combine': { zh: '六合', en: 'Six combination', word: 'combine', tone: 'harmony' },
  clash: { zh: '六沖', en: 'Clash', word: 'clash', tone: 'tension' },
  harm: { zh: '六害', en: 'Harm', word: 'harm', tone: 'tension' },
  destruction: { zh: '六破', en: 'Destruction', word: 'destruction', tone: 'tension' },
  punishment: { zh: '刑', en: 'Punishment', word: 'punishment', tone: 'tension' },
  'self-punishment': { zh: '自刑', en: 'Self-punishment', word: 'self-punishment', tone: 'tension' },
}

export function natalInteractions(pillars: SimplePillar[]): NatalRelation[] {
  const out: NatalRelation[] = []
  for (const { a, b, hit } of chartPairs(pillars)) {
    const w = NATAL_PAIR[hit.kind]!
    out.push({ zh: w.zh, en: w.en, pillars: [a.key, b.key], detail: `${hit.a}${hit.b} ${w.word}${hit.note === undefined ? '' : ` (${hit.note})`}`, tone: w.tone })
  }
  // A half three-harmony frame needs two of the three, the cardinal branch (子午卯酉) among them.
  const holders = (t: Branch) => pillars.filter((p) => p.branch === t).map((p) => p.key)
  for (const f of findFrames(holders)) {
    if (f.kind === 'half-three-harmony') out.push({ zh: '半合', en: 'Half three harmony', pillars: f.at.flat(), detail: `${f.present.join('')} half ${f.element} frame`, tone: 'harmony' })
    else out.push({ zh: f.kind === 'three-harmony' ? '三合' : '三會', en: f.kind === 'three-harmony' ? 'Three harmony' : 'Directional combination', pillars: [...new Set(f.at.flat())], detail: `${f.trio.join('')} complete ${f.element} frame`, tone: 'harmony' })
  }
  // Three-way punishments
  for (const { trio, at } of fullPunishments(holders)) out.push({ zh: '三刑', en: 'Full punishment', pillars: at.flat(), detail: `${trio.join('')} complete punishment`, tone: 'tension' })
  return out
}
