// The shape of the words in words.ts and words.th.ts, as a type only, so the two files
// need not import each other.

export interface ShelfWords {
  all: string
  fillingTitle: string
  fillingText: string
  noMatch: string
  showAll: string
  back: string
  sources: string
  /** How many entries a list shows. */
  count: (n: number) => string
  /** The spoken label of the cow on an empty list. */
  cowAlt: string
}
