// The ids of the arts: a leaf file with no imports, so any file can name an art without an
// import loop through the registry's types.

/** The nine chart arts. The one name for an art everywhere in the app. */
export type ArtId = 'bazi' | 'thai' | 'western' | 'ninestar' | 'saju' | 'numerology' | 'flyingstars' | 'ziwei' | 'vedic'

/** The six cultures the arts come from (the groups on the Readings page). */
export type CultureId = 'chinese' | 'japanese' | 'korean' | 'thai' | 'indian' | 'western'

/** The four fortune-telling arts (oracles) on the Fortune telling tab, apart from the chart arts' ArtId. */
export type OracleId = 'plum' | 'liuyao' | 'xiaoliuren' | 'daliuren'
