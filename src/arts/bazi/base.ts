// Bazi's light part for the registry: its culture, the names each page gives it and its look (the
// app's own look). No art code, so arts/base.ts can read it without pulling in the art.
import type { ArtBase } from '../base.types.ts'

const CHINESE_SERIF = "'Noto Serif SC', 'Noto Serif TC', 'Songti SC', 'SimSun', serif"

export const baziBase: ArtBase = {
  id: 'bazi',
  culture: 'chinese',
  tradition: 'chinese',
  names: {
    short: { en: 'Chinese', th: 'จีน' },
    native: '擇日',
    method: 'Chinese almanac and your Bazi chart',
    seal: '八字',
    calendar: { name: { en: 'Chinese almanac', th: 'ปฏิทินจีน' }, native: '萬年曆' },
    exportLabel: ['Bazi', '八字'],
    exportTh: 'ดวงจีน',
  },
  theme: {
    accent: '#a8281e',
    accent2: '#a87a1f',
    accent3: '#a87a1f',
    paper: '#f4ecdc',
    card: '#fbf6ec',
    border: '#d9c9a8',
    heading: '#a8281e',
    font: `'Noto Serif', Georgia, ${CHINESE_SERIF}`,
    look: 'Cinnabar seal red and gold leaf on rice paper (the app’s own look).',
  },
}
