// Korean Saju's light part for the registry: its culture, the names each page gives it and its
// look. No art code, so arts/base.ts can read it without pulling in the art.
import type { ArtBase } from '../base.types.ts'

export const sajuBase: ArtBase = {
  id: 'saju',
  culture: 'korean',
  tradition: 'korean',
  names: {
    short: { en: 'Korean', th: 'เกาหลี' },
    native: '택일',
    method: 'Korean almanac and your Saju',
    seal: '사주',
    calendar: { name: { en: 'Korean', th: 'เกาหลี' }, native: '만세력' },
    exportLabel: ['Saju', '사주'],
    exportTh: 'ซาจู',
  },
  theme: {
    accent: '#1f4e8c',
    accent2: '#b3261e',
    accent3: '#b08300',
    paper: '#f9f7f1',
    card: '#fffefa',
    border: '#dcd5c4',
    heading: '#1f4e8c',
    font: "Georgia, 'Nanum Myeongjo', 'AppleMyungjo', 'Batang', 'Noto Serif KR', serif",
    look: '오방색 blue (청), red (적) and yellow (황) on hanji white.',
  },
}
