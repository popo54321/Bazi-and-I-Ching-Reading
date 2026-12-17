// A search another page asks Good days to open with (a festival's "find a good
// day" link): the purpose, the first day and how many days. Held in memory for
// the next time Good days opens, then cleared once it has, so it never sticks.

export interface GoodDaysAsk {
  /** A purpose id from src/calendar/purposes.ts. */
  purpose: string
  /** The first day, "2027-01-20". */
  from: string
  /** How many days to search. */
  days: number
}

let pending: GoodDaysAsk | null = null

/** Ask Good days to open with this search the next time it opens. */
export function askGoodDays(ask: GoodDaysAsk): void {
  pending = ask
}

/** The waiting search, if any. Read during render (twice in React's strict mode), so it is not cleared here. */
export const peekGoodDaysAsk = (): GoodDaysAsk | null => pending

/** Forget the waiting search, once Good days has opened with it. */
export function clearGoodDaysAsk(): void {
  pending = null
}
