// Western astrology's light part for the registry: its culture, the names each page gives it
// and its look. No art code, so arts/base.ts can read it without pulling in the art.
import type { ArtBase } from '../base.types.ts'

export const westernBase: ArtBase = {
  id: 'western',
  culture: 'western',
  tradition: 'western',
  names: {
    short: { en: 'Western', th: 'ตะวันตก' },
    native: '☉ ☽',
    method: 'electional astrology',
    seal: '☉',
    calendar: { name: { en: 'Western', th: 'ตะวันตก' }, native: '☉ ☽' },
    exportLabel: ['Western', '☉ ☽'],
    exportTh: 'โหราศาสตร์ตะวันตก',
  },
  theme: {
    accent: '#1f2f5c',
    accent2: '#3a73ad',
    accent3: '#3a73ad',
    paper: '#f5efe0',
    card: '#fdf9ef',
    border: '#d6caab',
    heading: '#1f2f5c',
    font: "Garamond, 'EB Garamond', Baskerville, 'Baskerville Old Face', 'Hoefler Text', Georgia, serif",
    look: 'Navy and celestial blue on parchment.',
  },
}
