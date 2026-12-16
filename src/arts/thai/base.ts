// Thai astrology's light part for the registry: its culture, the names each page gives it
// and its look. No art code, so arts/base.ts can read it.
import type { ArtBase } from '../base.types.ts'

export const thaiBase: ArtBase = {
  id: 'thai',
  culture: 'thai',
  tradition: 'thaiIndian',
  names: {
    short: { en: 'Thai', th: 'ไทย' },
    native: 'ฤกษ์',
    method: 'Thai day rules and your ทักษา',
    seal: 'โหร',
    calendar: { name: { en: 'Thai', th: 'ไทย' }, native: 'ปฏิทินไทย' },
    exportLabel: ['Thai', 'โหราศาสตร์'],
    exportTh: 'ดวงไทย',
  },
  theme: {
    accent: '#1e5b3a',
    accent2: '#a07a17',
    accent3: '#a07a17',
    paper: '#f3f0e2',
    card: '#fcfbf3',
    border: '#d4cdab',
    heading: '#184a2f',
    font: "'Noto Serif', Georgia, 'Noto Serif Thai', 'Sukhumvit Set', 'Leelawadee UI', 'Thonburi', 'Tahoma', serif",
    look: 'Deep green and temple gold.',
  },
}
