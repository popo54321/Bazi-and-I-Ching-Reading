// English list joiners shared by the readings and the export.

/** "a", "a and b", "a, b and c": the plain English list used in the readings. */
export const andList = (xs: string[]): string => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)

/** Joins the non-empty items, or gives a dash when none is left, so every export field keeps its place. */
export const dashList = (xs: (string | null | undefined | false)[], sep = ', '): string => {
  const ys = xs.filter((x): x is string => !!x)
  return ys.length ? ys.join(sep) : '-'
}
