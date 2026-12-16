// Shared test helper: is a reading's plain-English mode really plain?
import type { Reading } from './types.ts'

/** Scripts and words a newcomer would not know. */
const FOREIGN = /[\p{Script=Thai}\p{Script=Devanagari}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u
/** In a Thai reading, Thai is the reader's own script; the rest stays foreign. */
const FOREIGN_TH = /[\p{Script=Devanagari}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Hangul}]/u
/** Thai has no spaces between words, so a long "sentence" is measured in characters. */
const MAX_TH_CHUNK = 160
const MAX_SENTENCE_WORDS = 32

/** Returns a list of problems; empty when the reading passes. */
export function plainProblems(r: Reading, banned: string[] = [], lang: 'en' | 'th' = 'en'): string[] {
  const foreign = lang === 'th' ? FOREIGN_TH : FOREIGN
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
      if (/undefined|NaN/.test(t)) out.push(`${s.id}: broken text in "${t}"`)
      if (foreign.test(t)) out.push(`${s.id}: foreign script in "${t}"`)
      if (/%/.test(t)) out.push(`${s.id}: percentage in "${t}"`)
      for (const w of banned) if (new RegExp(`\\b${w}\\b`, 'i').test(t)) out.push(`${s.id}: jargon "${w}" in "${t}"`)
      if (lang === 'th') {
        for (const chunk of t.split(/\s+/)) if (chunk.length > MAX_TH_CHUNK) out.push(`${s.id}: long run of Thai with no break "${chunk}"`)
      } else {
        for (const sentence of t.split(/(?<=[.!?])\s+/)) {
          if (sentence.split(/\s+/).length > MAX_SENTENCE_WORDS) out.push(`${s.id}: long sentence "${sentence}"`)
        }
      }
    }
  }
  return out
}
