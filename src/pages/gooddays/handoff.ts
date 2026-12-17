// A purpose another page asks Good days to open on (the Home section's "Find a
// good day" buttons). Held in memory only: Good days reads it when it opens and
// then clears it, and nothing is saved.
let pending: string | null = null

/** Asks Good days to open on this purpose the next time it opens. */
export function openGoodDaysOn(purposeId: string): void {
  pending = purposeId
}

/** The purpose asked for, if any. Reading it does not clear it, so React may read it twice. */
export const askedGoodDaysPurpose = (): string | null => pending

/** Forgets the purpose once Good days has opened on it. */
export function clearGoodDaysPurpose(): void {
  pending = null
}
