// Plain words with the art's own term kept apart (ROADMAP 8e, Po's rule: nothing is just jargon).
// The plain word sets (words.plain.ts, words.plain.th.ts) write each reason, note and label as
// everyday words, then an invisible mark, then the art's term. The Good days screen shows the
// words and puts the term in small grey type. A string with no mark is shown as it is, so the
// ordinary word sets (calendar files, Export, Today) pass through untouched.

/** The mark between the plain words and the term (U+2063, an invisible separator). */
export const TERM = '\u2063'

export interface Termed {
  text: string
  term?: string
}

/** The plain words and the term of a string from a plain word set. */
export function splitTerm(s: string): Termed {
  const i = s.indexOf(TERM)
  return i < 0 ? { text: s } : { text: s.slice(0, i), term: s.slice(i + TERM.length) || undefined }
}

export const textOf = (s: string) => splitTerm(s).text
export const termOf = (s: string) => splitTerm(s).term

/** Plain words with terms after them (empty and repeated terms dropped, the rest joined with " · "). */
export function withTerm(text: string, ...terms: (string | undefined | null | false)[]): string {
  const list = [...new Set(terms.filter((t): t is string => !!t))]
  return list.length ? `${text}${TERM}${list.join(' · ')}` : text
}

/** Several marked strings as one: the words joined with `sep`, the terms collected. */
export const joinTermed = (xs: string[], sep: string): string => withTerm(xs.map(textOf).join(sep), ...xs.map(termOf))

/** More terms on a marked string. */
export const addTerm = (s: string, ...terms: (string | undefined | null | false)[]) => withTerm(textOf(s), termOf(s), ...terms)

/** Plain words added after the words of a marked string; a string with no mark just gets `extra` on the end. */
export const appendText = (s: string, extra: string) => (s.includes(TERM) ? withTerm(textOf(s) + extra, termOf(s)) : s + extra)

/** The first letter of the words in capitals. */
export const cap = (s: string) => {
  const { text, term } = splitTerm(s)
  return withTerm(text.charAt(0).toUpperCase() + text.slice(1), term)
}

/**
 * A sentence from marked strings: `pt\`The Moon is in ${nak}.\`` puts each value's words in
 * its place and gathers every value's term after the sentence.
 */
export function pt(strings: TemplateStringsArray, ...vals: (string | number)[]): string {
  let text = strings[0]
  const terms: (string | undefined)[] = []
  vals.forEach((v, i) => {
    const { text: t, term } = splitTerm(String(v))
    text += t + strings[i + 1]
    terms.push(term)
  })
  return withTerm(text, ...terms)
}
