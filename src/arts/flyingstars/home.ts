// Reading a home's chart sector by sector, and the saved homes.
import type { Star } from '../../core/luoshu/index.ts'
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
} from './flyingstars.ts'
import { pick, type Lang } from '../../i18n/lang.ts'
import { FLYINGSTARS_WORDS } from './words.ts'
import { KEYS, readJson, writeJson } from '../../core/store/index.ts'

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
export function readSector(c: NatalChart, palace: Palace, lang: Lang = 'en'): Sector {
  const w = pick(FLYINGSTARS_WORDS, lang)
  const room = w.room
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
    if (timely(fs)) suits.push(room.door, room.work)
    if (timely(ms)) suits.push(room.bed)
    if (!timely(fs) && !timely(ms) && (hard(m, ms) || hard(f, fs))) suits.push(room.quiet)
  }

  const cures: string[] = []
  if (m === 5 || f === 5 || (m === 2 && ms !== 'prosperous' && ms !== 'growing') || (f === 2 && fs !== 'prosperous' && fs !== 'growing')) {
    cures.push(w.sector.metal)
  } else if (!timely(ms) && !timely(fs)) {
    const a = elementOf(m)
    const b = elementOf(f)
    const ctrl = CTRL[a] === b ? a : CTRL[b] === a ? b : null
    if (ctrl) cures.push(w.sector.clash(ctrl, CTRL[ctrl], GEN[ctrl]))
    else if (m === 3 || f === 3) cures.push(w.sector.quarrel)
  }
  if (palace === 'C') cures.push(w.sector.centre)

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
    pair: w.pairText[`${Math.min(m, f)}-${Math.max(m, f)}`],
    cures,
  }
}

export const homeChart = (h: Home) => natalChart(h.period, h.facing)

export const readSectors = (c: NatalChart, lang: Lang = 'en') => FLIGHT.map((p) => readSector(c, p, lang))

/** What a visiting yearly or monthly star brings, as visitKinds below names it. */
export type VisitKind = 'fiveOnHeavy' | 'five' | 'twoOnFive' | 'two' | 'period' | 'threeOnTwo' | 'sevenOnThree' | 'nineOnEarth' | 'taiSui' | 'breaker' | 'sanSha'

/** What the annual (or monthly) star adds to a sector, as kinds the words can carry. */
export function visitKinds(c: NatalChart, palace: Palace, visitor: Star, a?: Afflictions, kind: 'year' | 'month' = 'year'): VisitKind[] {
  const out: VisitKind[] = []
  const m = c.mountainStars[palace]
  const f = c.facingStars[palace]
  if (visitor === 5) out.push(m === 5 || f === 5 || m === 2 || f === 2 ? 'fiveOnHeavy' : 'five')
  else if (visitor === 2) out.push(m === 5 || f === 5 ? 'twoOnFive' : 'two')
  else if (visitor === c.period) out.push('period')
  else if (visitor === 3 && (m === 2 || f === 2)) out.push('threeOnTwo')
  else if (visitor === 7 && (m === 3 || f === 3)) out.push('sevenOnThree')
  else if (visitor === 9 && (m === 5 || f === 5 || m === 2 || f === 2)) out.push('nineOnEarth')
  if (a) {
    if (kind === 'year' && a.taiSui.palace === palace) out.push('taiSui')
    if (a.breaker.palace === palace) out.push('breaker')
    if (a.sanSha.palace === palace) out.push('sanSha')
  }
  return out
}

/** What the annual (or monthly) star adds to a sector. */
export function visitNote(c: NatalChart, palace: Palace, visitor: Star, a?: Afflictions, kind: 'year' | 'month' = 'year', lang: Lang = 'en'): string[] {
  const v = pick(FLYINGSTARS_WORDS, lang).visit
  return visitKinds(c, palace, visitor, a, kind).map((k) =>
    k === 'taiSui' ? v.taiSui(a!.taiSui.zh) : k === 'breaker' ? v.breaker(kind, a!.breaker.zh) : v[k],
  )
}

/** Does the person's Gua fit the house in Eight Mansions? */
export function houseFit(k: KuaProfile, c: NatalChart): { houseGua: Star; houseGroup: 'East' | 'West'; fits: boolean; sittingMansion: MansionStar; facingMansion: MansionStar } {
  const hg = houseGua(c)
  const find = (p: Palace) => (Object.entries(k.dirs).find(([, v]) => v === p)![0] as MansionStar)
  return { houseGua: hg, houseGroup: groupOf(hg), fits: groupOf(hg) === k.group, sittingMansion: find(c.sitting.palace), facingMansion: find(c.facing.palace) }
}

export type { Overlay }

// ---------- Saved homes (per person) ----------

export function loadHomes(personId: string): Home[] {
  try {
    const all = readJson<Record<string, Home[]>>(KEYS.flyingstarsHomes, {})
    return (all[personId] ?? []).filter((h) => typeof h.facing === 'number' && h.period >= 1 && h.period <= 9)
  } catch {
    return []
  }
}

export function saveHomes(personId: string, homes: Home[]): void {
  const all = readJson<Record<string, Home[]>>(KEYS.flyingstarsHomes, {})
  all[personId] = homes
  writeJson(KEYS.flyingstarsHomes, all)
}

export const newHomeId = () => Math.random().toString(36).slice(2, 10)
