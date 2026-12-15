// Compatibility: two saved people compared in every art, for a partner or a business match,
// with a plain summary of where the arts agree.
import { baziMatch, fengShuiMatch, nineStarMatch, sajuMatch, ziweiMatch } from './east'
import { thaiMatch, vedicMatch } from './south'
import { numerologyMatch, westernMatch } from './west'
import type { ArtMatch, MatchPerson, MatchPoint, MatchTone, Purpose } from './types'

export interface Highlight extends MatchPoint {
  art: string
}

export interface Match {
  purpose: Purpose
  arts: ArtMatch[]
  tone: MatchTone
  good: number
  hard: number
  /** Average of the arts' scores, 0 to 100. */
  score: number
  strengths: Highlight[]
  cautions: Highlight[]
  /** Arts left out, with the reason. */
  skipped: { name: string; why: string }[]
}

const safe = <T,>(f: () => T): T | null => {
  try {
    return f()
  } catch {
    return null
  }
}

/** Good or hard overall when the net of the arts reaches a third of them, as Year ahead marks a month. */
export function overallTone(arts: ArtMatch[]): Pick<Match, 'tone' | 'good' | 'hard'> {
  const good = arts.filter((a) => a.tone === 'good').length
  const hard = arts.filter((a) => a.tone === 'hard').length
  const bar = Math.max(1, Math.ceil(arts.length / 3))
  const net = good - hard
  return { tone: net >= bar ? 'good' : net <= -bar ? 'hard' : 'mixed', good, hard }
}

/** The first point of each art, up to four: the summary shows the strongest from different arts. */
const onePerArt = (xs: Highlight[]) => xs.filter((p, i) => xs.findIndex((q) => q.art === p.art) === i).slice(0, 4)

export function compare(a: MatchPerson, b: MatchPerson, purpose: Purpose, today = new Date()): Match {
  const runs: [string, () => ArtMatch | null, string][] = [
    ['Bazi', () => baziMatch(a, b, purpose), 'could not be read'],
    ['Zi Wei', () => ziweiMatch(a, b, purpose), 'needs at least one birth time'],
    ['Feng shui', () => fengShuiMatch(a, b, purpose), 'could not be read'],
    ['Nine Star Ki', () => nineStarMatch(a, b, purpose), 'could not be read'],
    ['Korean', () => sajuMatch(a, b, purpose), 'could not be read'],
    ['Thai', () => thaiMatch(a, b, purpose), 'could not be read'],
    ['Hindu', () => vedicMatch(a, b, purpose), 'could not be read'],
    ['Western', () => westernMatch(a, b, purpose), 'could not be read'],
    ['Numerology', () => numerologyMatch(a, b, purpose, today), 'could not be read'],
  ]
  const arts: ArtMatch[] = []
  const skipped: Match['skipped'] = []
  for (const [name, run, why] of runs) {
    const r = safe(run)
    if (r) arts.push(r)
    else skipped.push({ name, why })
  }
  const all = arts.flatMap((m) => m.points.map((p) => ({ ...p, art: m.name })))
  return {
    purpose,
    arts,
    ...overallTone(arts),
    score: arts.length ? Math.round(arts.reduce((s, m) => s + m.score, 0) / arts.length) : 50,
    strengths: onePerArt(all.filter((p) => p.tone === 'good' && p.weight >= 8).sort((x, y) => y.weight - x.weight)),
    cautions: onePerArt(all.filter((p) => p.tone === 'hard' && p.weight <= -6).sort((x, y) => x.weight - y.weight)),
    skipped,
  }
}

const TONE_WORD: Record<MatchTone, string> = { good: 'good', mixed: 'mixed', hard: 'hard' }

/** The whole comparison as plain text, to paste into an AI chat. */
export function matchText(m: Match, a: MatchPerson, b: MatchPerson): string {
  const born = (p: MatchPerson) => {
    const d = p.birth
    const t = p.chart.input.time
    return `${d.year}-${String(d.month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}${t ? ` ${String(t.hour).padStart(2, '0')}:${String(t.minute).padStart(2, '0')}` : ' (time unknown)'}, ${p.chart.input.gender}`
  }
  const lines = [
    `Compatibility (${m.purpose === 'love' ? 'partner' : 'business'}): ${a.name} and ${b.name}`,
    `${a.name}: born ${born(a)}`,
    `${b.name}: born ${born(b)}`,
    `Overall: ${TONE_WORD[m.tone]} (${m.good} of ${m.arts.length} arts say good, ${m.hard} hard; average score ${m.score} of 100)`,
  ]
  for (const art of m.arts) {
    lines.push('', `${art.name} ${art.native}: ${art.headline} (${TONE_WORD[art.tone]}, ${art.score} of 100). Compared: ${art.method}.`)
    for (const p of art.points) lines.push(`- ${p.tone === 'good' ? '+' : p.tone === 'hard' ? '−' : '·'} ${p.text}`)
  }
  for (const s of m.skipped) lines.push('', `${s.name}: left out (${s.why}).`)
  return lines.join('\n')
}
