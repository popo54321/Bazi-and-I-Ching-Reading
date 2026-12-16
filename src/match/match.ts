// Compatibility: two saved people compared in every art, for a couple, work, friends or family,
// with a plain summary of where the arts agree.
import { pick, type Lang } from '../i18n/lang.ts'
import { MATCH_WORDS } from './words.ts'
import type { ArtMatch, MatchPerson, MatchPoint, MatchTone, Purpose } from './types.ts'
import { safeOr } from '../core/text/index.ts'
import { MATCH_TONE_WORD, matchNetTone } from '../core/tone/index.ts'
import { ARTS, ORDER } from '../arts/registry.ts'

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

/** Good or hard overall when the net of the arts reaches a third of them, as Year ahead marks a month. */
export function overallTone(arts: ArtMatch[]): Pick<Match, 'tone' | 'good' | 'hard'> {
  const good = arts.filter((a) => a.tone === 'good').length
  const hard = arts.filter((a) => a.tone === 'hard').length
  return { tone: matchNetTone(good, hard, arts.length), good, hard }
}

/** The first point of each art, up to four: the summary shows the strongest from different arts. */
const onePerArt = (xs: Highlight[]) => xs.filter((p, i) => xs.findIndex((q) => q.art === p.art) === i).slice(0, 4)

export function compare(a: MatchPerson, b: MatchPerson, purpose: Purpose, today = new Date(), lang: Lang = 'en'): Match {
  const w = pick(MATCH_WORDS, lang)
  const arts: ArtMatch[] = []
  const skipped: Match['skipped'] = []
  // Culture by culture, each art under this page's own name for it.
  for (const id of ORDER.culture) {
    const art = ARTS[id].match
    const r = safeOr(() => art.read(a, b, purpose, { today, lang }), null)
    if (r) arts.push(r)
    else skipped.push({ name: w.artName[id], why: w.skip[art.skip] })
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

const PURPOSE_EN: Record<Purpose, string> = { love: 'partner', business: 'business partners', coworker: 'coworkers', friend: 'friends', parent: 'parent and child', siblings: 'siblings' }
/** The tone in the copied text: the English word in lower case. */
const toneText = (t: MatchTone) => MATCH_TONE_WORD[t].en.toLowerCase()

/** The whole comparison as plain text, to paste into an AI chat. Always English: pass a match built with lang 'en'. */
export function matchText(m: Match, a: MatchPerson, b: MatchPerson, advice: string[] = []): string {
  const born = (p: MatchPerson) => {
    const d = p.birth
    const t = p.chart.input.time
    return `${d.year}-${String(d.month).padStart(2, '0')}-${String(d.day).padStart(2, '0')}${t ? ` ${String(t.hour).padStart(2, '0')}:${String(t.minute).padStart(2, '0')}` : ' (time unknown)'}, ${p.chart.input.gender}`
  }
  const lines = [
    `Compatibility (${PURPOSE_EN[m.purpose]}): ${a.name} and ${b.name}`,
    `${a.name}: born ${born(a)}`,
    `${b.name}: born ${born(b)}`,
    `Overall: ${toneText(m.tone)} (${m.good} of ${m.arts.length} arts say good, ${m.hard} hard; average score ${m.score} of 100)`,
    ...advice,
  ]
  for (const art of m.arts) {
    lines.push('', `${art.name} ${art.native}: ${art.headline} (${toneText(art.tone)}, ${art.score} of 100). Compared: ${art.method}.`)
    for (const p of art.points) lines.push(`- ${p.tone === 'good' ? '+' : p.tone === 'hard' ? '−' : '·'} ${p.text}`)
  }
  for (const s of m.skipped) lines.push('', `${s.name}: left out (${s.why}).`)
  return lines.join('\n')
}
