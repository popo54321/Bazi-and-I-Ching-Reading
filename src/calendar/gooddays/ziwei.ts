// Zi Wei Dou Shu day choosing: the day's palace (流日) and the day stem's 四化 measured against the
// natal palace that governs the purpose (夫妻 for a wedding, 財帛 for money, 遷移 for travel, 官祿
// for work…), then the hour (流時) whose stem brings 化祿 to that palace.
import { HOUR_RANGES } from '../almanac'
import { BRANCHES, STEMS, type Branch, type Stem } from '../../shared/ganzhi'
import { flowDay, huaOf, mod, palaceOf, sanFang, type Hua, type PalaceName, type ZiweiChart } from '../../systems/ziwei/ziwei'
import { PALACE_TEXT } from '../../systems/ziwei/texts'
import { Tally, type ArtDay, type DayCtx } from './types'

/** The natal palaces that govern each purpose, the main one first. */
export const PURPOSE_PALACE: Record<string, PalaceName[]> = {
  any: ['命宮'],
  wedding: ['夫妻'],
  engagement: ['夫妻'],
  business: ['財帛', '官祿'],
  contract: ['官祿', '財帛'],
  money: ['財帛'],
  move: ['田宅', '遷移'],
  property: ['田宅', '財帛'],
  renovation: ['田宅'],
  travel: ['遷移'],
  job: ['官祿'],
  interview: ['官祿', '父母'],
  launch: ['官祿', '財帛'],
  study: ['父母', '官祿'],
  medical: ['疾厄'],
  bed: ['田宅', '夫妻'],
  haircut: ['命宮'],
  prayer: ['福德'],
  planting: ['田宅'],
  pets: ['子女'],
  lawsuit: ['官祿', '交友'],
  funeral: ['父母', '福德'],
}
const HUA_EN: Record<Hua, string> = { 祿: 'gain', 權: 'authority', 科: 'recognition', 忌: 'obstacle' }
const DAYTIME: Branch[] = ['辰', '巳', '午', '未', '申', '酉', '戌']

function pname(c: ZiweiChart, pos: number) {
  const n = c.palaces[mod(pos)].name
  return `${n} ${PALACE_TEXT[n].en}`
}

export function ziweiDay(ctx: DayCtx): ArtDay | null {
  const c = ctx.person?.ziwei
  if (!c) return null
  const t = new Tally()
  const names = PURPOSE_PALACE[ctx.purpose.id] ?? PURPOSE_PALACE.any
  const targets = names.map((n) => palaceOf(c, n).pos)
  const main = targets[0]
  const f = flowDay(c, ctx.date.year, ctx.date.month, ctx.date.day)

  // Where the day falls.
  if (targets.includes(f.dayPos)) t.good(f.dayPos === main ? 3 : 2, `The day falls in your ${pname(c, f.dayPos)} palace (流日), the palace of this matter.`)
  else if (sanFang(main).includes(f.dayPos)) t.good(1, `The day falls in your ${pname(c, f.dayPos)} palace, which faces or supports the ${pname(c, main)} palace.`)

  // The day stem's four transformations against the purpose palace.
  for (const h of f.hua) {
    if (h.pos < 0) continue
    const label = `the day stem ${f.dayStem} turns ${h.star} 化${h.hua} (${HUA_EN[h.hua]})`
    if (h.hua === '忌') {
      if (h.pos === main) t.block(`${label} in your ${pname(c, main)} palace: an obstacle sits on the very matter.`)
      else if (targets.includes(h.pos)) t.bad(2, `${label} in your ${pname(c, h.pos)} palace.`)
      else if (sanFang(main).includes(h.pos)) t.bad(1, `${label}, pressing on the ${pname(c, main)} palace from ${pname(c, h.pos)}.`)
    } else if (targets.includes(h.pos)) t.good(h.hua === '祿' ? 3 : 1.5, `${label} in your ${pname(c, h.pos)} palace.`)
    else if (h.hua === '祿' && sanFang(main).includes(h.pos)) t.good(1, `${label}, supporting the ${pname(c, main)} palace.`)
  }
  // The day in general (gain or obstacle on the day's own palace, helpful or harsh stars there).
  if (f.feel === 'good') t.good(1, `A good day in general: ${f.reasons.join('; ')}.`)
  if (f.feel === 'caution') t.bad(1, `A day to take care in general: ${f.reasons.join('; ')}.`)

  // The hour (流時): counted on from the day's palace, 子 hour first; hour stems by 五鼠遁.
  const base = (STEMS.indexOf(f.dayStem) % 5) * 2
  let best: string | undefined
  let bestScore = 1
  BRANCHES.forEach((br, i) => {
    if (ctx.daytimeOnly && !DAYTIME.includes(br)) return
    const stem = STEMS[(base + i) % 10] as Stem
    const hourPos = mod(f.dayPos + i)
    let s = 0
    const why: string[] = []
    for (const h of huaOf(c, stem)) {
      if (h.hua === '忌' && targets.includes(h.pos)) s -= 3
      if (h.hua === '祿' && targets.includes(h.pos)) {
        s += 2
        why.push(`${h.star} 化祿`)
      }
      if ((h.hua === '權' || h.hua === '科') && targets.includes(h.pos)) {
        s += 1
        why.push(`${h.star} 化${h.hua}`)
      }
    }
    if (targets.includes(hourPos)) {
      s += 1
      why.push(`hour palace ${c.palaces[hourPos].name}`)
    }
    if (s > bestScore) {
      bestScore = s
      best = `${HOUR_RANGES[br as Branch]} (${stem}${br} hour: ${why.join(', ')})`
    }
  })
  return t.done('ziwei', [5, 3, -1.5], { best })
}
