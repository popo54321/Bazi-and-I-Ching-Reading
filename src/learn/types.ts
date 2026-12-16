import type { ArtId } from '../arts/ids.ts'
// The shape of one article on the About the arts page.
//
// Po's rule (ROADMAP 8e): everyday words come first, and the art's own word
// follows in small grey type. So a heading, a list item and an entry in
// "Words to know" each carry their plain words and the term apart.

/** An art's article, or the article on how the arts are combined. */
export type ArticleId = ArtId | 'combine'

/** One item in a list of the art's parts: what it means first, the term after, then more. */
export interface ListItem {
  /** What the part is, in everyday words. Shown in bold. */
  lead: string
  /** The art's own word for it, shown in small grey type after the lead. */
  term?: string
  /** The rest of the item. */
  text: string
}

interface ArticleSection {
  /** The heading, in everyday words. */
  heading: string
  /** The art's own word for the heading's subject, shown in small grey type under it. */
  term?: string
  /** Paragraphs of plain text, shown in order. */
  paras: string[]
  /** An optional bulleted list, shown after the paragraphs. Plain strings are whole sentences. */
  list?: (string | ListItem)[]
}

/** One of the art's words a reader will meet. */
interface ArticleTerm {
  /** The word as the art writes it. Shown in small grey type. */
  term: string
  /** A short label in everyday words, shown first. */
  plain: string
  /** What it means, in a sentence. */
  meaning: string
}

export interface Article {
  id: ArticleId
  /** The English name, as on the art's button. */
  name: string
  /** The art's own name in its own script. */
  native: string
  /** One sentence under the title saying what the art is. */
  summary: string
  sections: ArticleSection[]
  /** The art's own words a reader will meet, each with a plain meaning. */
  terms: ArticleTerm[]
  /** Classic books and teachers named in the article, for anyone who wants to read further. */
  sources: string[]
}

/** Every piece of text in a list item, joined, for tests and searches. */
export const itemText = (x: string | ListItem): string => (typeof x === 'string' ? x : [x.lead, x.term ?? '', x.text].join(' '))
