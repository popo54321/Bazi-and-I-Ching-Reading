export interface ReadingSection {
  id: string
  title: string
  /** Native-language title shown beside the English one. */
  native?: string
  paragraphs: string[]
  bullets?: string[]
  /** Optional tone for colouring the card. */
  tone?: 'favourable' | 'mixed' | 'challenging'
}

export interface Reading {
  system: string
  headline: string
  sections: ReadingSection[]
}
