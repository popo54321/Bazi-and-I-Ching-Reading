// Zi Wei Dou Shu day choosing: the day's palace (流日) and the day stem's 四化 measured against the
// natal palace that governs the purpose (夫妻 for a wedding, 財帛 for money, 遷移 for travel, 官祿
// for work…), then the hour (流時) whose stem brings 化祿 to that palace.
import { ZIWEI_USE } from '../../calendar/gooddays/hourUse.ts'
import { HOUR_RANGES } from '../../core/almanac/almanac.ts'
import { BRANCHES, STEMS, type Branch, type Stem } from '../../core/ganzhi/index.ts'
import { palaceOf, sanFang, type PalaceName, type ZiweiChart } from './chart.ts'
import { mod } from './stars.ts'
import { flowDay, huaOf } from './flow.ts'
import { ZIWEI_WORDS } from './words.ts'
import { doubleHours } from '../../calendar/gooddays/doubleHours.ts'
import { Tally, type ArtDay, type DayCtx, type SlotRating, type TimeSlot } from '../../calendar/gooddays/types.ts'
import { forPurpose } from '../../calendar/purposes.ts'
import { gdWords } from '../../calendar/gooddays/wordSet.ts'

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
  // Purposes with palaces of their own; the rest use their base purpose's palaces.
  conceive: ['子女', '夫妻'],
  naming: ['子女'],
  solidfood: ['子女'],
  babyhair: ['子女'],
  adoption: ['子女', '田宅'],
  comingofage: ['子女', '命宮'],
  visitfamily: ['父母', '兄弟'],
  separation: ['夫妻', '田宅'],
  hiring: ['交友', '官祿'],
  resign: ['官祿', '遷移'],
  promotion: ['官祿', '命宮'],
  collect: ['財帛', '交友'],
  loan: ['財帛', '田宅'],
  car: ['遷移', '財帛'],
  emigrate: ['遷移', '田宅'],
  cosmetic: ['命宮', '疾厄'],
  diet: ['疾厄', '命宮'],
  visitsick: ['疾厄', '交友'],
  ancestors: ['福德', '父母'],
  settle: ['交友', '官祿'],
  gaming: ['福德', '命宮'],
  challenge: ['命宮', '官祿'],
  firstdate: ['夫妻'],
  collectibles: ['財帛', '福德'],
}
const DAYTIME: Branch[] = ['辰', '巳', '午', '未', '申', '酉', '戌']

export function ziweiDay(ctx: DayCtx): ArtDay | null {
  const c = ctx.person?.ziwei
  if (!c) return null
  const words = gdWords(ctx.lang, ctx.plain)
  const w = words.ziwei
  const pname = (cc: ZiweiChart, pos: number) => w.palace(cc.palaces[mod(pos)].name)
  const t = new Tally()
  const names = forPurpose(PURPOSE_PALACE, ctx.purpose)
  const targets = names.map((n) => palaceOf(c, n).pos)
  const main = targets[0]
  const f = flowDay(c, ctx.date.year, ctx.date.month, ctx.date.day)

  // Where the day falls.
  if (targets.includes(f.dayPos)) t.good(f.dayPos === main ? 3 : 2, w.dayIn(pname(c, f.dayPos)))
  else if (sanFang(main).includes(f.dayPos)) t.good(1, w.dayNear(pname(c, f.dayPos), pname(c, main)))

  // The day stem's four transformations against the purpose palace.
  for (const h of f.hua) {
    if (h.pos < 0) continue
    const label = w.hua(f.dayStem, h.star, h.hua)
    if (h.hua === '忌') {
      if (h.pos === main) t.block(w.jiMain(label, pname(c, main)))
      else if (targets.includes(h.pos)) t.bad(2, w.jiIn(label, pname(c, h.pos)))
      else if (sanFang(main).includes(h.pos)) t.bad(1, w.jiNear(label, pname(c, main), pname(c, h.pos)))
    } else if (targets.includes(h.pos)) t.good(h.hua === '祿' ? 3 : 1.5, w.huaIn(label, pname(c, h.pos)))
    else if (h.hua === '祿' && sanFang(main).includes(h.pos)) t.good(1, w.luNear(label, pname(c, main)))
  }
  // The day in general (gain or obstacle on the day's own palace, helpful or harsh stars there).
  const dayWhy = f.why.map(ZIWEI_WORDS[ctx.lang ?? 'en'].dayReason)
  if (f.feel === 'good') t.good(1, w.generalGood(dayWhy))
  if (f.feel === 'caution') t.bad(1, w.generalCaution(dayWhy))

  // The hour (流時): counted on from the day's palace, 子 hour first; hour stems by 五鼠遁.
  const hour = (stem: Stem, hourPos: number) => {
    let s = 0
    const why: string[] = []
    const bad: string[] = []
    for (const h of huaOf(c, stem)) {
      if (h.hua === '忌' && targets.includes(h.pos)) {
        s -= 3
        bad.push(w.hourJi(h.star, c.palaces[h.pos].name))
      }
      if (h.hua === '祿' && targets.includes(h.pos)) {
        s += 2
        why.push(w.hourHua(h.star, '祿'))
      }
      if ((h.hua === '權' || h.hua === '科') && targets.includes(h.pos)) {
        s += 1
        why.push(w.hourHua(h.star, h.hua))
      }
    }
    if (targets.includes(hourPos)) {
      s += 1
      why.push(w.hourPalace(c.palaces[hourPos].name))
    }
    return { s, why, bad }
  }
  const base = (STEMS.indexOf(f.dayStem) % 5) * 2
  let best: string | undefined
  let bestScore = 1
  BRANCHES.forEach((br, i) => {
    if (ctx.daytimeOnly && !DAYTIME.includes(br)) return
    const stem = STEMS[(base + i) % 10] as Stem
    const { s, why } = hour(stem, mod(f.dayPos + i))
    if (s > bestScore) {
      bestScore = s
      best = w.best(HOUR_RANGES[br as Branch], `${stem}${br}`, why)
    }
  })

  // Every hour of the civil day; 23:00–24:00 is the next day's 子 hour, counted from the next day's palace.
  const nd = new Date(Date.UTC(ctx.date.year, ctx.date.month - 1, ctx.date.day + 1))
  let next: { pos: number; base: number } | undefined
  const slots: TimeSlot[] = doubleHours(0).map((p) => {
    const i = BRANCHES.indexOf(p.branch)
    let stem = STEMS[(base + i) % 10] as Stem
    let pos = mod(f.dayPos + i)
    if (p.part === 1) {
      if (!next) {
        const g = flowDay(c, nd.getUTCFullYear(), nd.getUTCMonth() + 1, nd.getUTCDate())
        next = { pos: g.dayPos, base: (STEMS.indexOf(g.dayStem) % 5) * 2 }
      }
      stem = STEMS[next.base] as Stem
      pos = next.pos
    }
    const { s, why, bad } = hour(stem, pos)
    const rating: SlotRating = s >= 2 ? 'good' : s < 0 ? 'poor' : 'fair'
    const note = words.semi([...why, ...bad]) || w.noTouch
    const label = w.hourLabel(`${stem}${p.branch}`, p.branch, pname(c, pos), p.part)
    return { from: p.from, to: p.to, rating, label, note, use: ZIWEI_USE[rating] }
  })
  return t.done('ziwei', [5, 3, -1.5], {
    best,
    slots,
    slotsNote: w.slotsNote(names.map(w.palace)),
  })
}
