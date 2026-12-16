// The Lo Shu board: the nine stars, the nine squares (palaces) and how the stars fly
// through them, with the year and month stars. Shared by Nine Star Ki and Flying Stars
// (docs/architecture.md, PR 12). No React.

export type Star = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9
export type Palace = 'C' | 'NW' | 'W' | 'NE' | 'S' | 'N' | 'SW' | 'E' | 'SE'
export type Element = 'water' | 'earth' | 'wood' | 'metal' | 'fire'

export const STARS: Record<Star, { ja: string; kana: string; en: string; element: Element; colour: string; hex: string; home: Palace; trigram: string }> = {
  1: { ja: '一白水星', kana: 'いっぱくすいせい', en: 'One White Water', element: 'water', colour: 'white', hex: '#8a9bb0', home: 'N', trigram: '坎' },
  2: { ja: '二黒土星', kana: 'じこくどせい', en: 'Two Black Earth', element: 'earth', colour: 'black', hex: '#3a332c', home: 'SW', trigram: '坤' },
  3: { ja: '三碧木星', kana: 'さんぺきもくせい', en: 'Three Jade Wood', element: 'wood', colour: 'jade blue', hex: '#2c7a7b', home: 'E', trigram: '震' },
  4: { ja: '四緑木星', kana: 'しろくもくせい', en: 'Four Green Wood', element: 'wood', colour: 'green', hex: '#2f7a4f', home: 'SE', trigram: '巽' },
  5: { ja: '五黄土星', kana: 'ごおうどせい', en: 'Five Yellow Earth', element: 'earth', colour: 'yellow', hex: '#c49a1c', home: 'C', trigram: '中' },
  6: { ja: '六白金星', kana: 'ろっぱくきんせい', en: 'Six White Metal', element: 'metal', colour: 'white', hex: '#7d7f86', home: 'NW', trigram: '乾' },
  7: { ja: '七赤金星', kana: 'しちせききんせい', en: 'Seven Red Metal', element: 'metal', colour: 'red', hex: '#c0352b', home: 'W', trigram: '兌' },
  8: { ja: '八白土星', kana: 'はっぱくどせい', en: 'Eight White Earth', element: 'earth', colour: 'white', hex: '#a06a1c', home: 'NE', trigram: '艮' },
  9: { ja: '九紫火星', kana: 'きゅうしかせい', en: 'Nine Purple Fire', element: 'fire', colour: 'purple', hex: '#6b3fa0', home: 'S', trigram: '離' },
}

export const PALACE_EN: Record<Palace, string> = { C: 'centre', NW: 'north-west', W: 'west', NE: 'north-east', S: 'south', N: 'north', SW: 'south-west', E: 'east', SE: 'south-east' }
export const PALACE_JA: Record<Palace, string> = { C: '中宮', NW: '乾宮', W: '兌宮', NE: '艮宮', S: '離宮', N: '坎宮', SW: '坤宮', E: '震宮', SE: '巽宮' }
/** The squares in Thai, as Nine Star Ki and Flying Stars write them. */
export const PALACE_TH: Record<Palace, string> = {
  C: 'ตรงกลาง', NW: 'ตะวันตกเฉียงเหนือ', W: 'ตะวันตก', NE: 'ตะวันออกเฉียงเหนือ', S: 'ใต้', N: 'เหนือ', SW: 'ตะวันตกเฉียงใต้', E: 'ตะวันออก', SE: 'ตะวันออกเฉียงใต้',
}
/** The order the stars fly through the Lo Shu square. */
export const FLIGHT: Palace[] = ['C', 'NW', 'W', 'NE', 'S', 'N', 'SW', 'E', 'SE']
export const OPPOSITE: Record<Palace, Palace> = { C: 'C', NW: 'SE', SE: 'NW', W: 'E', E: 'W', NE: 'SW', SW: 'NE', S: 'N', N: 'S' }

/** A number counted round the nine stars (10 is 1, 0 is 9). */
export const wrap = (n: number): Star => ((((n - 1) % 9) + 9) % 9 + 1) as Star

/** Year star from the solar year (which begins at 立春, about 4 February). */
export function yearStar(solarYear: number): Star {
  let s = String(Math.abs(solarYear)).split('').reduce((a, c) => a + Number(c), 0)
  while (s > 9) s = String(s).split('').reduce((a, c) => a + Number(c), 0)
  return wrap(11 - s)
}

/** Month star: month 1 is the 寅 month starting at 立春, month 12 the 丑 month. */
export function monthStar(ys: Star, solarMonth: number): Star {
  const first = [1, 4, 7].includes(ys) ? 8 : [2, 5, 8].includes(ys) ? 2 : 5
  return wrap(first - (solarMonth - 1))
}

export type Board = Record<Palace, Star>
export function board(center: Star): Board {
  const b = {} as Board
  FLIGHT.forEach((p, i) => (b[p] = wrap(center + i)))
  return b
}

/** Where a star sits on a board. */
export const palaceOf = (b: Board, s: Star): Palace => FLIGHT.find((p) => b[p] === s)!
