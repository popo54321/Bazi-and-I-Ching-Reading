// Shared test helper: is a reading's plain-English mode really plain?
import type { Reading } from './types'

/** Scripts and words a newcomer would not know. */
const FOREIGN = /[\p{Script=Thai}\p{Script=Devanagari}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u
const MAX_SENTENCE_WORDS = 32

/** Returns a list of problems; empty when the reading passes. */
export function plainProblems(r: Reading, banned: string[] = []): string[] {
  const out: string[] = []
  if (!r.plainHeadline) out.push('no plainHeadline')
  for (const s of r.sections) {
    if (!s.plain || !s.plain.length) {
      out.push(`${s.id}: no plain text`)
      continue
    }
    if (!s.plainTitle) out.push(`${s.id}: no plainTitle`)
    if (s.plain.length > 3) out.push(`${s.id}: more than three plain paragraphs`)
    const texts = [r.plainHeadline ?? '', s.plainTitle ?? '', ...s.plain]
    for (const t of texts) {
      if (FOREIGN.test(t)) out.push(`${s.id}: foreign script in "${t}"`)
      if (/%/.test(t)) out.push(`${s.id}: percentage in "${t}"`)
      for (const w of banned) if (new RegExp(`\\b${w}\\b`, 'i').test(t)) out.push(`${s.id}: jargon "${w}" in "${t}"`)
      for (const sentence of t.split(/(?<=[.!?])\s+/)) {
        if (sentence.split(/\s+/).length > MAX_SENTENCE_WORDS) out.push(`${s.id}: long sentence "${sentence}"`)
      }
    }
  }
  return out
}
