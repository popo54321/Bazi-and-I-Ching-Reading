// Nine Star Ki's light part for the registry: its culture, the names each page gives it
// and its look. No art code, so arts/base.ts can read it.
import type { ArtBase } from '../base.types.ts'

export const ninestarBase: ArtBase = {
  id: 'ninestar',
  culture: 'japanese',
  tradition: 'japanese',
  names: {
    short: { en: 'Japanese', th: 'ญี่ปุ่น' },
    native: '六曜 九星',
    method: 'Japanese almanac days and Nine Star Ki',
    seal: '九星',
    calendar: { name: { en: 'Japanese', th: 'ญี่ปุ่น' }, native: '九星 六曜' },
    exportLabel: ['Nine Star Ki', '九星'],
    exportTh: 'ดาวเก้าดวง',
  },
  theme: {
    accent: '#2b3a6b',
    accent2: '#c0442a',
    accent3: '#c0442a',
    paper: '#f4f1e8',
    card: '#fdfbf6',
    border: '#d4cdbc',
    heading: '#24315c',
    font: "'Iowan Old Style', Georgia, 'Hiragino Mincho ProN', 'Yu Mincho', 'YuMincho', 'Noto Serif JP', 'MS PMincho', serif",
    look: 'Indigo (藍) and vermilion (朱) on washi paper.',
  },
}
