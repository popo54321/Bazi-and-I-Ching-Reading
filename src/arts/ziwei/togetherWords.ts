// Zi Wei Dou Shu's words on the Read together card (systems/togetherWords.ts puts them under
// `ziwei`). zwStars and zwPalace are also used by the notes there that compare Zi Wei with Bazi.
import type { PalaceName } from './chart.ts'
import type { MainStar } from './stars.ts'
import { PALACE_TEXT } from './texts.ts'

/** A palace's main stars, or the opposite palace's when it has none. */
export interface ZwMains {
  stars: MainStar[]
  borrowed: boolean
}

export interface ZiweiTogetherWords {
  noTime: string
  stars: (m: ZwMains) => string
  life: string
  lifeValue: (gz: string, m: ZwMains) => string
  body: string
  palace: (p: PalaceName) => string
  bureau: string
  bureauValue: (b: { n: 2 | 3 | 4 | 5 | 6; name: string; en: string }) => string
  decade: string
  decadeValue: (o: { palace: PalaceName; start?: number; end?: number; m: ZwMains }) => string
  year: string
  yearValue: (gz: string, palace: PalaceName) => string
}

export const zwStars = (m: ZwMains) => (m.stars.length ? `${m.stars.join(' ')}${m.borrowed ? ' (borrowed from the opposite palace)' : ''}` : 'no main star')
export const zwPalace = (p: PalaceName) => `${p} ${PALACE_TEXT[p].en}`

export const ZIWEI_TOGETHER_EN: ZiweiTogetherWords = {
  noTime: 'Zi Wei Dou Shu needs the birth time.',
  stars: zwStars,
  life: '命宮 Life palace',
  lifeValue: (gz, m) => `${gz}: ${zwStars(m)}`,
  body: '身宮 Body palace',
  palace: zwPalace,
  bureau: '五行局 Bureau',
  bureauValue: (b) => `${b.name} (${b.en})`,
  decade: '大限 Decade now',
  decadeValue: (o) => `${zwPalace(o.palace)} palace${o.start ? `, ages ${o.start} to ${o.end}` : ' (childhood rule)'}: ${zwStars(o.m)}`,
  year: '流年 This year',
  yearValue: (gz, p) => `${gz} year in the ${zwPalace(p)} palace`,
}
