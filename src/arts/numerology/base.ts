// Numerology's light part for the registry: its culture, the names each page gives it
// and its look. No art code, so arts/base.ts can read it.
import type { ArtBase } from '../base.types.ts'

export const numerologyBase: ArtBase = {
  id: 'numerology',
  culture: 'western',
  tradition: 'western',
  names: {
    short: { en: 'Numerology', th: 'เลขศาสตร์' },
    native: '1–9',
    method: 'Personal and Universal Day numbers',
    seal: 'Nº',
    calendar: { name: { en: 'Numerology', th: 'เลขศาสตร์' }, native: '1–9' },
    exportLabel: ['Numerology', '1–9'],
    exportTh: 'เลขศาสตร์',
  },
  theme: {
    accent: '#1b5d87',
    accent2: '#b0502c',
    accent3: '#b0502c',
    paper: '#f6f2ea',
    card: '#fffcf6',
    border: '#dad0bf',
    heading: '#164c70',
    font: "Optima, Candara, 'Gill Sans', 'Gill Sans MT', 'Segoe UI', sans-serif",
    look: 'Aegean blue and terracotta, after Greek pottery.',
  },
}
