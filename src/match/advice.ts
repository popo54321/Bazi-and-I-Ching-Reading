// Advice for a compatibility result: what works, what to watch and what to do about it, and who
// suits which role. Built from the points every art already found, plus a few chart facts.
import type { TaksaPlace } from 'suriyayatra'
import { tenGod, type Stem, type TenGod } from '../core/ganzhi'
import { relation, type Relation } from '../systems/ninestar/ninestar'
import { thaiChart, S } from '../systems/thai/thai'
import { pick, type Lang } from '../i18n/lang'
import type { Match } from './match'
import { bondOf, type Bond, type MatchPerson, type Purpose, type Topic } from './types'
import { ADVICE_WORDS, type AdviceWords } from './advice.words'

export type Role = 'lead' | 'care' | 'manage' | 'ideas' | 'advise'

export interface Advice {
  /** The strongest good points, one per art, up to three. */
  works: { art: string; text: string; plain?: string }[]
  /** What the arts warn about, grouped by topic, the most pressing first, up to four. */
  watch: { topic: Topic; title: string; arts: string[]; tip: string }[]
  /** Each person's likely roles, with the arts that point to them. */
  roles: { name: string; roles: { role: Role; text: string; arts: string[] }[] }[]
  /** Lines about the pair as a whole: equals, both wanting to lead, or no clear roles. */
  roleNotes: string[]
}

type Vote = { who: 0 | 1; role: Role }

/** What the other day master is to me, as roles: [mine, theirs]. */
const GOD_ROLES: Record<TenGod, [Role | null, Role | null] | 'equal'> = {
  比肩: 'equal',
  劫财: 'equal',
  食神: ['care', null],
  伤官: ['ideas', null],
  正财: ['manage', null],
  偏财: ['lead', null],
  正官: [null, 'lead'],
  七杀: [null, 'lead'],
  正印: [null, 'care'],
  偏印: [null, 'advise'],
}

/** How my Nine Star element meets the other's, as roles: [mine, theirs]. */
const STAR_ROLES: Record<Relation, [Role | null, Role | null] | 'equal'> = {
  same: 'equal',
  'you-support': ['care', null],
  'supports-you': [null, 'care'],
  'you-control': ['lead', null],
  'controls-you': [null, 'lead'],
}

/** Where the other's birth-day planet sits in my ทักษา, as roles: [mine, theirs]. */
const TAKSA_ROLES: Partial<Record<TaksaPlace, [Role | null, Role | null]>> = {
  บริวาร: [null, 'care'],
  อายุ: [null, 'care'],
  เดช: ['lead', null],
  มูละ: [null, 'manage'],
  มนตรี: [null, 'advise'],
}

const dayStem = (p: MatchPerson) => p.pillars.find((x) => x.key === 'day')!.stem as Stem

function roleVotes(a: MatchPerson, b: MatchPerson, art: (k: 'bazi' | 'ninestar' | 'thai') => string) {
  const votes: (Vote & { art: string })[] = []
  const equal = new Set<string>()
  const add = (m: [Role | null, Role | null] | 'equal' | undefined, me: 0 | 1, name: string) => {
    if (!m) return
    if (m === 'equal') return void equal.add(name)
    if (m[0]) votes.push({ who: me, role: m[0], art: name })
    if (m[1]) votes.push({ who: me === 0 ? 1 : 0, role: m[1], art: name })
  }
  const da = dayStem(a)
  const db = dayStem(b)
  add(GOD_ROLES[tenGod(da, db)], 0, art('bazi'))
  add(GOD_ROLES[tenGod(db, da)], 1, art('bazi'))
  if (a.nineStar && b.nineStar) add(STAR_ROLES[relation(a.nineStar.honmei, b.nineStar.honmei)], 0, art('ninestar'))
  try {
    const pa = thaiChart(a.chart).weekday.planet
    const pb = thaiChart(b.chart).weekday.planet
    if (pa !== pb) {
      add(TAKSA_ROLES[S.taksaPlace(pa, pb)], 0, art('thai'))
      add(TAKSA_ROLES[S.taksaPlace(pb, pa)], 1, art('thai'))
    }
  } catch {
    // Thai chart unreadable: no Thai votes.
  }
  return { votes, equal }
}

export function matchAdvice(m: Match, a: MatchPerson, b: MatchPerson, lang: Lang = 'en'): Advice {
  const w: AdviceWords = pick(ADVICE_WORDS, lang)
  const bond: Bond = bondOf(m.purpose as Purpose)

  const works: Advice['works'] = []
  for (const x of m.arts.flatMap((art) => art.points.filter((p) => p.tone === 'good' && p.weight > 0).map((p) => ({ art: art.name, text: p.text, plain: p.plain, weight: p.weight }))).sort((x, y) => y.weight - x.weight)) {
    if (works.length >= 3) break
    if (!works.some((u) => u.art === x.art)) works.push({ art: x.art, text: x.text, ...(x.plain ? { plain: x.plain } : {}) })
  }

  const byTopic = new Map<Topic, { arts: Set<string>; weight: number }>()
  for (const art of m.arts)
    for (const p of art.points) {
      if (p.tone !== 'hard' || !p.topic) continue
      const t = byTopic.get(p.topic) ?? { arts: new Set<string>(), weight: 0 }
      t.arts.add(art.name)
      t.weight += Math.abs(p.weight) + 3
      byTopic.set(p.topic, t)
    }
  const watch = [...byTopic]
    .sort((x, y) => y[1].arts.size - x[1].arts.size || y[1].weight - x[1].weight)
    .slice(0, 4)
    .map(([topic, t]) => ({ topic, title: w.topic[topic], arts: [...t.arts], tip: w.tip[topic][bond] }))

  const names = [a.name, b.name]
  const artName = (k: 'bazi' | 'ninestar' | 'thai') => m.arts.find((x) => x.art === k)?.name ?? w.art[k]
  const { votes, equal } = roleVotes(a, b, artName)
  const roles = ([0, 1] as const).map((who) => {
    const mine = new Map<Role, Set<string>>()
    for (const v of votes.filter((v) => v.who === who)) mine.set(v.role, (mine.get(v.role) ?? new Set()).add(v.art))
    return {
      name: names[who],
      roles: [...mine]
        .sort((x, y) => y[1].size - x[1].size)
        .slice(0, 2)
        .map(([role, arts]) => ({ role, text: w.role[role][bond], arts: [...arts] })),
    }
  })
  const roleNotes: string[] = []
  if (equal.size >= 2 || (equal.size && !votes.length)) roleNotes.push(w.equal)
  if (roles.every((r) => r.roles.some((x) => x.role === 'lead'))) roleNotes.push(w.bothLead)
  if (!votes.length && !roleNotes.length) roleNotes.push(w.noRoles)
  return { works, watch, roles, roleNotes }
}

/** The advice as plain text for the copy box. Always English: pass advice built with lang 'en'. */
export function adviceText(v: Advice): string[] {
  const w = ADVICE_WORDS.en
  const lines: string[] = []
  if (v.works.length) lines.push('', `${w.works}:`, ...v.works.map((x) => `- ${x.art}: ${x.text}`))
  if (v.watch.length) lines.push('', `${w.watch}:`, ...v.watch.map((x) => `- ${x.title} (${x.arts.join(', ')}). ${w.whatToDo} ${x.tip}`))
  const rl = v.roles.flatMap((r) => r.roles.map((x) => `- ${r.name} ${x.text} (${x.arts.join(', ')}).`))
  if (rl.length || v.roleNotes.length) lines.push('', `${w.roles}:`, ...rl, ...v.roleNotes.map((n) => `- ${n}`))
  return lines
}
