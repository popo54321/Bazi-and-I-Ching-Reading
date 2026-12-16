// Runs a calculation that may throw (an art that cannot read a chart, a date
// out of a table's range) and gives a stand-in value instead of the error.

/** The result of `f`, or `undefined` if it throws. */
export const safe = <T,>(f: () => T): T | undefined => {
  try {
    return f()
  } catch {
    return undefined
  }
}

/** The result of `f`, or `fallback` if it throws (pass `null` for callers that test against `null`). */
export const safeOr = <T, F>(f: () => T, fallback: F): T | F => {
  try {
    return f()
  } catch {
    return fallback
  }
}
