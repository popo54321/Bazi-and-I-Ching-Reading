// Small helpers for writing Thai sentences from parts.

const THAI_START = /^[฀-๿]/

/**
 * "ก ข และค" in Thai. Items with spaces inside (dates, two-word names) are
 * kept apart with commas, which reads more clearly than spaces alone.
 * A space follows และ when the last item starts with a number or another script.
 */
export function thaiList(xs: string[]): string {
  if (xs.length <= 1) return xs.join('')
  const sep = xs.some((x) => /\s/.test(x)) ? ', ' : ' '
  const last = xs[xs.length - 1]
  return `${xs.slice(0, -1).join(sep)}${sep === ', ' ? ' ' : ' '}และ${THAI_START.test(last) ? '' : ' '}${last}`
}
