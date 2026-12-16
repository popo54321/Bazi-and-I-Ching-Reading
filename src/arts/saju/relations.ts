// Korean Saju's relations (합충형파해 and 원진): those inside one chart in Korean words and order
// (relationsOf), and how an outside pillar (a 대운 or 세운) meets the natal pillars. The pair tables
// and finders are the shared ones in core/ganzhi; only the words and the order are Saju's own.
import { WONJIN, chartPairs, findFrames, fullPunishments, pairKey, type Branch, type PairKind } from '../../core/ganzhi/index.ts'
import type { PillarKey, SimplePillar } from '../bazi/pillars.ts'

export interface SajuRelation {
  ko: string
  hanja: string
  pillars: PillarKey[]
  detail: string
  tone: 'harmony' | 'tension' | 'mixed'
  /** The characters involved, e.g. "甲己", and for a combination the element it leans to. */
  chars: string
  toward?: string
  punish?: 'ungrateful' | 'bullying' | 'rude'
}

/** How an outside pillar meets one or more natal pillars, as facts (the English is in `relations`). */
export interface FlowLink {
  /** The shared engine's Chinese name for the relation, or 怨嗔 for 원진. */
  zh: string
  with: PillarKey[]
}

/** Saju's own order: punishments before break and harm, then 원진. */
const SAJU_PAIRS: readonly PairKind[] = ['stem-combine', 'stem-clash', 'six-combine', 'clash', 'punishment', 'self-punishment', 'destruction', 'harm', 'wonjin']
const SAJU_PAIR: Partial<Record<PairKind, { ko: string; hanja: string; word: string; tone: SajuRelation['tone'] }>> = {
  'stem-combine': { ko: '천간합', hanja: '天干合', word: 'combine', tone: 'harmony' },
  'stem-clash': { ko: '천간충', hanja: '天干沖', word: 'clash', tone: 'tension' },
  'six-combine': { ko: '육합', hanja: '六合', word: 'combine', tone: 'harmony' },
  clash: { ko: '충', hanja: '沖', word: 'clash', tone: 'tension' },
  punishment: { ko: '형', hanja: '刑', word: 'punishment', tone: 'tension' },
  'self-punishment': { ko: '자형', hanja: '自刑', word: 'self-punishment', tone: 'tension' },
  destruction: { ko: '파', hanja: '破', word: 'break', tone: 'tension' },
  harm: { ko: '해', hanja: '害', word: 'harm', tone: 'tension' },
  wonjin: { ko: '원진', hanja: '怨嗔', word: 'resentment', tone: 'tension' },
}
const PUNISH_NAME: Record<NonNullable<SajuRelation['punish']>, string> = {
  ungrateful: '무은지형 (無恩之刑, ungrateful)',
  bullying: '지세지형 (持勢之刑, power)',
  rude: '무례지형 (無禮之刑, rude)',
}

/** Relations inside one chart, in Korean words. */
export function relationsOf(pillars: SimplePillar[]): SajuRelation[] {
  const out: SajuRelation[] = []
  for (const { a, b, hit } of chartPairs(pillars, SAJU_PAIRS)) {
    const w = SAJU_PAIR[hit.kind]!
    const both: PillarKey[] = [a.key, b.key]
    const chars = hit.a + hit.b
    if (hit.kind === 'stem-combine' || hit.kind === 'six-combine') out.push({ ko: w.ko, hanja: w.hanja, pillars: both, detail: `${chars} combine towards ${hit.note}`, tone: w.tone, chars, toward: hit.note })
    else if (hit.kind === 'punishment') {
      const kind = hit.note === 'ungrateful' ? 'ungrateful' : hit.note === 'bullying' ? 'bullying' : 'rude'
      out.push({ ko: w.ko, hanja: w.hanja, pillars: both, detail: `${chars} punishment: ${PUNISH_NAME[kind]}`, tone: w.tone, chars, punish: kind })
    } else out.push({ ko: w.ko, hanja: w.hanja, pillars: both, detail: `${chars} ${w.word}`, tone: w.tone, chars })
  }
  // A half three-harmony frame needs two of the three, the cardinal branch (子午卯酉) among them.
  const holders = (t: Branch) => pillars.filter((p) => p.branch === t).map((p) => p.key)
  for (const f of findFrames(holders)) {
    if (f.kind === 'half-three-harmony') {
      const chars = f.present.join('')
      out.push({ ko: '반합', hanja: '半合', pillars: f.at.flat(), detail: `${chars} half ${f.element} frame`, tone: 'harmony', chars, toward: f.element })
    } else {
      const [ko, hanja] = f.kind === 'three-harmony' ? ['삼합', '三合'] : ['방합', '方合']
      out.push({ ko, hanja, pillars: [...new Set(f.at.flat())], detail: `${f.trio.join('')} complete ${f.element} frame`, tone: 'harmony', chars: f.trio.join(''), toward: f.element })
    }
  }
  for (const { trio, at } of fullPunishments(holders)) out.push({ ko: '삼형', hanja: '三刑', pillars: at.flat(), detail: `${trio.join('')} full punishment`, tone: 'tension', chars: trio.join('') })
  return out
}

// ---------- An outside pillar against the chart ----------

const REL_KO: Record<string, string> = {
  天干合: '천간합', 天干冲: '천간충', 六合: '육합', 六冲: '충', 六害: '해', 六破: '파', 刑: '형', 自刑: '자형',
  伏吟: '복음 (伏吟, same pillar)', '反吟/天克地冲': '반음 (天剋地沖, stem and branch both clash)', 三合: '삼합', 三会: '방합', 半合: '반합',
}
const PILLAR_WORD: Record<PillarKey, string> = { year: '년주', month: '월주', day: '일주', hour: '시주' }
/** Korean names for how an outside pillar meets the natal pillars, plus 원진. */
export function flowRelations(branch: Branch, rel: { zh: string; detail: string; with: PillarKey[] }[], natal: SimplePillar[]): string[] {
  const out = rel.map((r) => `${REL_KO[r.zh] ?? r.zh}: ${r.detail} with your ${r.with.map((k) => PILLAR_WORD[k]).join(' and ')}`)
  for (const p of natal) if (WONJIN.has(pairKey(branch, p.branch))) out.push(`원진: ${branch}–${p.branch} resentment with your ${PILLAR_WORD[p.key]}`)
  return out
}

/** The same meetings as flowRelations, as facts. */
export function flowLinks(branch: Branch, rel: { zh: string; with: PillarKey[] }[], natal: SimplePillar[]): FlowLink[] {
  const out: FlowLink[] = rel.map((r) => ({ zh: r.zh, with: r.with }))
  for (const p of natal) if (WONJIN.has(pairKey(branch, p.branch))) out.push({ zh: '怨嗔', with: [p.key] })
  return out
}
