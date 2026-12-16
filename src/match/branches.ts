// The branch relations Bazi and Korean Saju share on the Compatibility page: how two branches meet,
// what each tension is about, and a birth-year animal in the page's language.
import { DESTRUCTION, PUNISHMENT, SELF_PUNISH, SIX_CLASH, SIX_COMBINE, SIX_HARM, THREE_HARMONY, WONJIN, pairKey, BRANCH_INFO, type Branch } from '../core/ganzhi/index.ts'
import type { Lang } from '../i18n/lang.ts'
import type { Topic } from './kinds.ts'
import type { BranchKind } from './kinds.ts'
import { ANIMAL } from './words.th.ts'

/** How two branches meet. The strongest relation wins: combine, then trine, then the tensions. */
export function branchRelation(x: Branch, y: Branch, korean = false): BranchKind {
  if (x === y) return SELF_PUNISH.has(x) ? 'punish' : 'same'
  const k = pairKey(x, y)
  if (SIX_COMBINE.has(k)) return 'combine'
  if (SIX_CLASH.has(k)) return 'clash'
  if (THREE_HARMONY.some(([g]) => g.includes(x) && g.includes(y))) return 'trine'
  if (korean && WONJIN.has(k)) return 'wonjin'
  if (PUNISHMENT.has(k)) return 'punish'
  if (SIX_HARM.has(k)) return 'harm'
  if (DESTRUCTION.has(k)) return 'destroy'
  return 'none'
}

/** What each tension between two branches is about. */
export const BRANCH_TOPIC: Partial<Record<BranchKind, Topic>> = { clash: 'change', harm: 'talk', punish: 'talk', destroy: 'plans', wonjin: 'temper' }

/** A birth-year animal in the page's language: "Dog" or "จอ". */
export const animalOf = (b: Branch, lang: Lang) => (lang === 'th' ? ANIMAL[b] : BRANCH_INFO[b].animal)
