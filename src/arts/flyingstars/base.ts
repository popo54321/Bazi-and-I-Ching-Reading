// Flying Stars feng shui's light part for the registry: its culture, the names each page gives
// it and its look. No art code, so arts/base.ts can read it.
import type { ArtBase } from '../base.types.ts'

export const flyingstarsBase: ArtBase = {
  id: 'flyingstars',
  culture: 'chinese',
  tradition: 'chinese',
  names: {
    short: { en: 'Feng shui', th: 'ฮวงจุ้ย' },
    native: '玄空飛星',
    method: 'daily Flying Star, officer and afflicted directions',
    seal: '飛星',
    calendar: { name: { en: 'Feng shui', th: 'ฮวงจุ้ย' }, native: '玄空飛星' },
    exportLabel: ['Feng shui', '飛星'],
    exportTh: 'ฮวงจุ้ย',
  },
  theme: {
    accent: '#1f6b52',
    accent2: '#8a682c',
    accent3: '#8a682c',
    paper: '#edf2ea',
    card: '#fafcf7',
    border: '#c2d2bd',
    heading: '#195843',
    font: "'Hoefler Text', Georgia, 'Kaiti TC', 'STKaiti', 'KaiTi', 'BiauKai', 'Noto Serif TC', serif",
    look: 'Jade green and the bronze of a luopan compass.',
  },
}
