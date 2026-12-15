// The shape of one article on the About the arts page.
import type { SystemId } from '../systems/systems'

export type ArticleId = SystemId | 'iching'

export interface ArticleSection {
  heading: string
  /** Paragraphs of plain text, shown in order. */
  paras: string[]
  /** An optional bulleted list, shown after the paragraphs. */
  list?: string[]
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
  terms: { term: string; meaning: string }[]
  /** Classic books and teachers named in the article, for anyone who wants to read further. */
  sources: string[]
}
