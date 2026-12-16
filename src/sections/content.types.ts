// Shapes shared by the sections that hold a list of things to look up (herbs,
// stones, places to pray). Types only, so any file may import this.

/** A text in both languages. Unlike Tr, the Thai is required: every entry is written in both. */
export interface Both {
  en: string
  th: string
}

/** A name in the thing's own language and script: 姜黄 (Chinese), हल्दी (Hindi). */
export interface LocalName {
  /** The language, in English and Thai: "Chinese", "จีน". */
  lang: Both
  /** The name as it is written there. */
  text: string
}

/** Where a fact comes from: a book, an official page or a classical text. */
export interface Source {
  /** The title, as the source gives it. */
  title: string
  /** Who wrote or published it. */
  by?: string
  year?: number
  url?: string
}

/** One thing in a section's list. Every entry has an id, names and its sources. */
export interface Entry {
  /** Never change one: it can end up in links. Lower case with hyphens. */
  id: string
  names: Both & { local?: LocalName[] }
  sources: Source[]
}
