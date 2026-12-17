// The Dream meanings page's search and filter.
import type { Dream, DreamTheme } from '../../sections/dreams/types.ts'

/** Lower case, with spaces squeezed, for matching what someone typed. */
const norm = (s: string) => s.toLowerCase().replace(/\s+/g, ' ').trim()

/** Every word a dream answers to: its names in both languages, its local names and its keywords. */
const wordsOf = (d: Dream): string[] => [d.names.en, d.names.th, ...(d.names.local?.map((n) => n.text) ?? []), ...d.keywords].map(norm)

/**
 * The dreams that match what was typed (empty means any) and the group (null means any).
 * Typing "snakes" finds "snake", and Thai is matched anywhere in a word, as Thai has no spaces.
 */
export function filterDreams(list: readonly Dream[], query: string, theme: DreamTheme | null): Dream[] {
  const q = norm(query)
  const tries = q ? [q, q.replace(/(es|s)$/, '')].filter((x) => x.length > 0) : []
  return list.filter((d) => (!theme || d.theme === theme) && (!tries.length || wordsOf(d).some((w) => tries.some((t) => w.includes(t) || (t.length > 3 && t.includes(w))))))
}
