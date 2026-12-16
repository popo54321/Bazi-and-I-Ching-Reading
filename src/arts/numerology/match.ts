// Compatibility in numerology: Life Path, Birthday and name numbers, and this year's Personal Years.
import { pick, type Lang } from '../../i18n/lang.ts'
import { MATCH_WORDS } from '../../match/words.ts'
import type { MatchWords } from '../../match/words.types.ts'
import { MATCH_PLAIN } from '../../match/plainView.ts'
import type { MatchPlainWords } from '../../match/plainView.types.ts'
import { finish, good, hard, note, say, type ArtMatch, type MatchPerson, type MatchPoint, bondOf } from '../../match/types.ts'
import type { Purpose } from '../../match/kinds.ts'
import { FAMILY, label, nameNumbers, personalYear, single, type Reduced } from './numerology.ts'

const num = (r: Reduced) => label(r)
const sameFamily = (x: number, y: number) => FAMILY[single(x)].includes(single(y))

function numberPoint(what: string, a: MatchPerson, ra: Reduced, b: MatchPerson, rb: Reduced, w: number, words: MatchWords, p: MatchPlainWords, label: string): MatchPoint {
  const head = words.numberHead(what, a.name, num(ra), b.name, num(rb))
  const x = single(ra.value)
  const y = single(rb.value)
  if (x === y) return say(good(words.sameNumber(head), Math.round(w * 0.8)), p.sameNumber(label), p.numberTerm(what, num(ra), num(rb)))
  const fam = FAMILY[x].join('-')
  if (sameFamily(x, y)) return say(good(words.sameFamily(head, fam), w), p.sameFamily(label), p.numberTerm(what, num(ra), num(rb), fam))
  return say(hard(words.diffFamily(head, x, y), Math.round(w * 0.35), 'pace'), p.diffFamily(label, a.name, x, b.name, y), p.numberTerm(what, num(ra), num(rb)))
}

export function numerologyMatch(a: MatchPerson, b: MatchPerson, purpose: Purpose, today = new Date(), lang: Lang = 'en'): ArtMatch | null {
  if (!a.numerology || !b.numerology) return null
  const w = pick(MATCH_WORDS, lang)
  const pw = pick(MATCH_PLAIN, lang)
  const L = w.numberLabel
  const P = pw.numberLabel
  const points: MatchPoint[] = [
    numberPoint(L.lifePath, a, a.numerology.lifePath, b, b.numerology.lifePath, 14, w, pw, P.lifePath),
    numberPoint(L.birthday, a, a.numerology.birthday, b, b.numerology.birthday, 5, w, pw, P.birthday),
  ]
  const na = a.names?.birth ? nameNumbers(a.names.birth, a.names.y) : null
  const nb = b.names?.birth ? nameNumbers(b.names.birth, b.names.y) : null
  if (na && nb) {
    points.push(numberPoint(L.expression, a, na.expression, b, nb.expression, 6, w, pw, P.expression))
    if (bondOf(purpose) !== 'work') points.push(numberPoint(L.soul, a, na.soul, b, nb.soul, 8, w, pw, P.soul))
  } else {
    const add = w.addNames([!na ? a.name : '', !nb ? b.name : ''].filter(Boolean))
    points.push(say(note(add), add))
  }
  const y = today.getFullYear()
  const pa = personalYear(a.birth, y)
  const pb = personalYear(b.birth, y)
  if (pa.value === pb.value) points.push(say(good(w.sameYear(pa.value, y), bondOf(purpose) === 'work' ? 5 : 3), pw.sameYear(pa.value), pw.phaseTerm(y, pa.value)))
  else points.push(say(note(w.yearNote(y, a.name, pa.value, b.name, pb.value)), pw.yearNote(a.name, pa.value, b.name, pb.value), pw.phaseTerm(y, pa.value, pb.value)))
  // Number families colour everything alike: one mood, counted half in every topic.
  return finish({ art: 'numerology', name: w.artName.numerology, native: '1–9', method: w.method.numerology, points, purpose, mood: true }, w)
}
