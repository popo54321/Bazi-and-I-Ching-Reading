// The Good days page's art choices (all arts, one culture or one art) and the
// small helpers its parts share.
import type { ArtId } from '../../arts/types.ts'
import { ART_ORDER, artNameIn } from '../../calendar/gooddays/types.ts'
import { FAMILIES, familyOf, groupOfArt, type FamilyId } from '../../systems/groups.ts'
import { tr, type Lang, type Tr } from '../../i18n/lang.ts'
import { GOOD_DAYS_IN_GROUP, GRADE_WORD, type Grade } from '../../core/tone/index.ts'
import { KEYS, read } from '../../core/store/index.ts'

export const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
export const MAX_ALL = 120
export const MAX_ONE = 400

export type Choice = ArtId | 'all' | `group:${FamilyId}`

/** The good-day arts of one culture, in the order the reading page uses. */
export const groupArts = (f: FamilyId): ArtId[] => ART_ORDER.filter((a) => familyOf(groupOfArt(a)).id === f)
/** The three families of arts, each with the Good days arts it holds. */
export const GD_GROUPS = FAMILIES.map((f) => ({ id: f.id, name: f.name, native: f.native, gdArts: groupArts(f.id) })).filter((g) => g.gdArts.length)
export const isChoice = (v: string): v is Choice =>
  v === 'all' || (ART_ORDER as string[]).includes(v) || GD_GROUPS.some((g) => `group:${g.id}` === v)
export const artsOf = (c: Choice): ArtId[] => (c === 'all' ? ART_ORDER : c.startsWith('group:') ? groupArts(c.slice(6) as FamilyId) : [c as ArtId])
/** The name of an art inside its culture's row (the Chinese almanac row would otherwise just say "Chinese"). */
const IN_GROUP: Partial<Record<ArtId, Tr>> = GOOD_DAYS_IN_GROUP
export const artName = (a: ArtId, lang: Lang) => artNameIn(a, lang)
export const artInGroup = (a: ArtId, lang: Lang) => (IN_GROUP[a] ? tr(IN_GROUP[a], lang) : artName(a, lang))
export const gradeWord = (g: Grade, lang: Lang) => tr(GRADE_WORD[g], lang)

export const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

export const loadArt = (): Choice => {
  const v = read(KEYS.goodDaysArt)
  return v && isChoice(v) ? v : 'all'
}

export type When = 'all' | 'weekdays' | 'weekends'
export type SortBy = 'score' | 'date'
