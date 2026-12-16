// The Lo Shu board shared by Nine Star Ki and Flying Stars: the nine stars, the squares,
// the flight path, the year, month and day stars, and the solar year and month that pick
// the board (docs/architecture.md, PR 12). No React.
export { FLIGHT, OPPOSITE, PALACE_EN, PALACE_JA, PALACE_TH, STARS, board, monthStar, palaceOf, wrap, yearStar, type Board, type Element, type Palace, type Star } from './board.ts'
export { dayCycle, dayStar } from './days.ts'
export { solarYearMonth } from './solar.ts'
export type { YMD } from '../time/index.ts'
