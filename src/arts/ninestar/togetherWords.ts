// Nine Star Ki's words on the Read together card (systems/togetherWords.ts puts them under `ninestar`).
import { andList as list } from '../../core/text/index.ts'
import { PALACE_EN, PALACE_JA, type Palace, type Star } from './ninestar.ts'
import { starName } from './reading.ts'

export interface NineStarTogetherWords {
  main: string
  month: string
  star: (s: Star) => string
  tilt: string
  tiltValue: (p: Palace | null) => string
  dirs: (year: number) => string
  dirsValue: (ps: Palace[]) => string
}

export const NINESTAR_TOGETHER_EN: NineStarTogetherWords = {
  main: '本命星 Main star',
  month: '月命星 Month star',
  star: (s) => starName(s),
  tilt: '傾斜 Tilt palace',
  tiltValue: (p) => (p ? `${PALACE_JA[p]} (${PALACE_EN[p]})` : 'none (both stars are 五黄)'),
  dirs: (y) => `Good directions for moves and travel in ${y}`,
  dirsValue: (ps) => (ps.length ? list(ps.map((p) => PALACE_EN[p])) : 'none this year; stay close to home for big moves'),
}
