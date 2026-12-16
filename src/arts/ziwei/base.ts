// Zi Wei Dou Shu's light part for the registry: its culture, the names each page gives it and its
// look. No art code, so arts/base.ts can read it without pulling in the art.
import type { ArtBase } from '../base.types.ts'

export const ziweiBase: ArtBase = {
  id: 'ziwei',
  culture: 'chinese',
  tradition: 'chinese',
  names: {
    short: { en: 'Zi Wei', th: 'จื่อเวย' },
    native: '紫微',
    method: 'day palace and day-stem 四化 in your chart',
    seal: '紫微',
    calendar: { name: { en: 'Zi Wei', th: 'จื่อเวย' }, native: '紫微' },
    exportLabel: ['Zi Wei', '紫微斗數'],
    exportTh: 'จื่อเวย',
  },
  theme: {
    accent: '#5b2a86',
    accent2: '#9a7419',
    accent3: '#9a7419',
    paper: '#f4eff6',
    card: '#fcfafd',
    border: '#d6c8df',
    heading: '#4a1f70',
    font: "'Palatino Linotype', Palatino, 'Book Antiqua', 'Noto Serif TC', 'Songti TC', 'PMingLiU', 'MingLiU', serif",
    look: 'Imperial purple (紫, the colour of the Pole Star’s palace) and gold.',
  },
}
