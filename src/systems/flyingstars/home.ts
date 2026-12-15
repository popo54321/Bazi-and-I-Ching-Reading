// Reading a home's chart sector by sector, and the saved homes.
import type { Star } from '../ninestar/ninestar'
import {
  CTRL,
  FLIGHT,
  GEN,
  elementOf,
  houseGua,
  groupOf,
  natalChart,
  timeliness,
  timely,
  type Afflictions,
  type KuaProfile,
  type MansionStar,
  type NatalChart,
  type Overlay,
  type Palace,
  type Timeliness,
} from './flyingstars'
import { ELEMENT_CURE, ROOM_TEXT, pairText } from './texts'

export interface Home {
  id: string
  name: string
  /** Compass bearing the front faces, in degrees. */
  facing: number
  /** Period (元運) when it was built or moved into. */
  period: Star
  /** Year built or moved into, if given. */
  year?: number
}

export interface Sector {
  palace: Palace
  base: Star
  mountain: Star
  facing: Star
  mountainState: Timeliness
  facingState: Timeliness
  /** −3 (worst) to +3 (best). */
  score: number
  tone: 'favourable' | 'mixed' | 'challenging'
  suits: string[]
  pair: string
  cures: string[]
}

const hard = (s: Star, state: Timeliness) => s === 5 || (s === 2 && state !== 'prosperous') || state === 'killing'

/** One sector of the natal chart, read the classical way: the mountain star rules people and health, the facing star money and action. */
export function readSector(c: NatalChart, palace: Palace): Sector {
  const m = c.mountainStars[palace]
  const f = c.facingStars[palace]
  const ms = timeliness(m, c.period)
  const fs = timeliness(f, c.period)
  let score = 0
  if (ms === 'prosperous') score += 1.5
  else if (ms === 'growing') score += 1
  else if (ms === 'retreating') score += 0.25
  if (fs === 'prosperous') score += 1.5
  else if (fs === 'growing') score += 1
  else if (fs === 'retreating') score += 0.25
  if (m === 5 || f === 5) score -= 1.5
  if ((m === 2 && ms !== 'prosperous') || (f === 2 && fs !== 'prosperous')) score -= 0.5
  const pairKey = [m, f].sort().join('-')
  if (['2-5', '5-5', '2-3', '3-7', '6-7', '7-9', '5-9', '2-9', '6-9'].includes(pairKey)) score -= 1
  if (['1-4', '1-6', '6-8', '8-9', '4-9', '2-6', '7-8'].includes(pairKey)) score += 0.5
  score = Math.max(-3, Math.min(3, Math.round(score * 2) / 2))

  const suits: string[] = []
  if (palace !== 'C') {
    if (timely(fs)) suits.push(ROOM_TEXT.door, ROOM_TEXT.work)
    if (timely(ms)) suits.push(ROOM_TEXT.bed)
    if (!timely(fs) && !timely(ms) && (hard(m, ms) || hard(f, fs))) suits.push(ROOM_TEXT.quiet)
  }

  const cures: string[] = []
  if (m === 5 || f === 5 || (m === 2 && ms !== 'prosperous' && ms !== 'growing') || (f === 2 && fs !== 'prosperous' && fs !== 'growing')) {
    cures.push(`Calm the earth stars with ${ELEMENT_CURE.metal}. Avoid red, candles and heavy noise or drilling here.`)
  } else if (!timely(ms) && !timely(fs)) {
    const a = elementOf(m)
    const b = elementOf(f)
    const ctrl = CTRL[a] === b ? a : CTRL[b] === a ? b : null
    if (ctrl) cures.push(`The stars clash (${ctrl} controls ${CTRL[ctrl]}). The classic bridge (通關) is ${ELEMENT_CURE[GEN[ctrl]]}.`)
    else if (m === 3 || f === 3) cures.push(`Quarrel energy: soften it with ${ELEMENT_CURE.fire}.`)
  }
  if (palace === 'C') cures.push('Keep the centre of the home open, tidy and uncluttered.')

  return {
    palace,
    base: c.base[palace],
    mountain: m,
    facing: f,
    mountainState: ms,
    facingState: fs,
    score,
    tone: score >= 1.5 ? 'favourable' : score <= -0.5 ? 'challenging' : 'mixed',
    suits,
    pair: pairText(m, f),
    cures,
  }
}

export const homeChart = (h: Home) => natalChart(h.period, h.facing)

export const readSectors = (c: NatalChart) => FLIGHT.map((p) => readSector(c, p))

/** What the annual (or monthly) star adds to a sector. */
export function visitNote(c: NatalChart, palace: Palace, visitor: Star, a?: Afflictions, kind: 'year' | 'month' = 'year'): string[] {
  const out: string[] = []
  const m = c.mountainStars[palace]
  const f = c.facingStars[palace]
  if (visitor === 5) out.push(m === 5 || f === 5 || m === 2 || f === 2 ? 'the visiting Five Yellow meets a 5 or 2 already here: the heaviest spot of the period, keep it still and use metal' : 'the visiting Five Yellow arrives: no renovation or drilling here, keep it quiet and use metal')
  else if (visitor === 2) out.push(m === 5 || f === 5 ? 'the visiting Sickness Star meets the natal 5: look after health, keep the area calm and use metal' : 'the visiting Sickness Star arrives: keep the area bright, airy and calm, and use metal')
  else if (visitor === c.period) out.push('the period star visits: a good time to use this area more')
  else if (visitor === 3 && (m === 2 || f === 2)) out.push('the visiting 3 meets a 2: quarrels; calm it with fire colours')
  else if (visitor === 7 && (m === 3 || f === 3)) out.push('the visiting 7 meets a 3: watch for theft')
  else if (visitor === 9 && (m === 5 || f === 5 || m === 2 || f === 2)) out.push('the visiting 9 feeds the earth stars here: avoid red and heat')
  if (a) {
    if (kind === 'year' && a.taiSui.palace === palace) out.push(`the Grand Duke (太歲) sits at ${a.taiSui.zh}: do not dig there, and do not face it at work; having it behind you is fine (太歲可坐不可向)`)
    if (a.breaker.palace === palace) out.push(`the ${kind === 'year' ? 'Year Breaker (歲破)' : 'Month Breaker (月破)'} sits at ${a.breaker.zh}: no renovation there`)
    if (a.sanSha.palace === palace) out.push('the Three Killings (三煞) sit here: avoid starting building work here, and do not sit with your back to it; facing it is fine (三煞可向不可坐)')
  }
  return out
}

/** Does the person's Gua fit the house in Eight Mansions? */
export function houseFit(k: KuaProfile, c: NatalChart): { houseGua: Star; houseGroup: 'East' | 'West'; fits: boolean; sittingMansion: MansionStar; facingMansion: MansionStar } {
  const hg = houseGua(c)
  const find = (p: Palace) => (Object.entries(k.dirs).find(([, v]) => v === p)![0] as MansionStar)
  return { houseGua: hg, houseGroup: groupOf(hg), fits: groupOf(hg) === k.group, sittingMansion: find(c.sitting.palace), facingMansion: find(c.facing.palace) }
}

export type { Overlay }

// ---------- Saved homes (per person) ----------

const KEY = 'bazi.flyingstars.homes.v1'

export function loadHomes(personId: string): Home[] {
  try {
    const all = JSON.parse(globalThis.localStorage?.getItem(KEY) ?? '{}') as Record<string, Home[]>
    return (all[personId] ?? []).filter((h) => typeof h.facing === 'number' && h.period >= 1 && h.period <= 9)
  } catch {
    return []
  }
}

export function saveHomes(personId: string, homes: Home[]): void {
  let all: Record<string, Home[]> = {}
  try {
    all = JSON.parse(globalThis.localStorage?.getItem(KEY) ?? '{}')
  } catch {
    all = {}
  }
  all[personId] = homes
  globalThis.localStorage?.setItem(KEY, JSON.stringify(all))
}

export const newHomeId = () => Math.random().toString(36).slice(2, 10)
