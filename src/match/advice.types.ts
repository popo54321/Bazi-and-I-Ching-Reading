// The shapes of the Compatibility advice (roles and the advice itself), as types only, so the
// advice words can name them without importing advice.ts, which imports the words.
import type { Topic } from './kinds.ts'

export type Role = 'lead' | 'care' | 'manage' | 'ideas' | 'advise'

export interface Advice {
  /** The strongest good points, one per art, up to three. */
  works: { art: string; text: string; plain?: string }[]
  /** What the arts warn about, grouped by topic, the most pressing first, up to four. */
  watch: { topic: Topic; title: string; arts: string[]; tip: string }[]
  /** Each person's likely roles, with the arts that point to them. */
  roles: { name: string; roles: { role: Role; text: string; arts: string[] }[] }[]
  /** Lines about the pair as a whole: equals, both wanting to lead, or no clear roles. */
  roleNotes: string[]
}
