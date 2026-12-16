// The light half of the art registry: each art's id, culture, the names each page
// gives it, and its look. No React and no art code, so low-level files (the Good days
// types, the themes, the groups) can read it without pulling in the arts.
// registry.ts adds each art's code and re-exports everything here.
import type { ArtBase, ArtId } from './types'

/**
 * Each page's order of the arts, copied from the code as it was so nothing moves.
 * One list may replace them later, with Po's OK.
 */
export const ORDER = {
  /** The All systems page, Good days, Today and the Calendar tab. */
  info: ['bazi', 'thai', 'western', 'ninestar', 'saju', 'numerology', 'flyingstars', 'ziwei', 'vedic'],
  /** Culture by culture: the groups, the themes, Compatibility and Export. */
  culture: ['bazi', 'ziwei', 'flyingstars', 'ninestar', 'saju', 'thai', 'vedic', 'western', 'numerology'],
  /** Year ahead: the months' arts and the turning dates. */
  yearAhead: ['bazi', 'vedic', 'western', 'ninestar', 'ziwei', 'numerology', 'saju', 'thai'],
  /** Lucky colours and numbers. */
  lucky: ['thai', 'bazi', 'vedic', 'western', 'ninestar', 'numerology'],
  /** About the arts, with the I Ching among them. */
  articles: ['bazi', 'saju', 'ziwei', 'ninestar', 'flyingstars', 'iching', 'thai', 'vedic', 'western', 'numerology'],
} as const satisfies Record<string, readonly (ArtId | 'iching')[]>

/** Every art, in the All systems order. */
export const ART_IDS: readonly ArtId[] = ORDER.info

const CHINESE_SERIF = "'Noto Serif SC', 'Noto Serif TC', 'Songti SC', 'SimSun', serif"

/** Each art's light part, culture by culture. Contrast is checked in themes.test.ts. */
export const ART_BASE: Record<ArtId, ArtBase> = {
  bazi: {
    id: 'bazi',
    culture: 'chinese',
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
  },
  ziwei: {
    id: 'ziwei',
    culture: 'chinese',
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
  },
  flyingstars: {
    id: 'flyingstars',
    culture: 'chinese',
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
  },
  ninestar: {
    id: 'ninestar',
    culture: 'japanese',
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
  },
  saju: {
    id: 'saju',
    culture: 'korean',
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
  },
  thai: {
    id: 'thai',
    culture: 'thai',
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
  },
  vedic: {
    id: 'vedic',
    culture: 'indian',
    names: {
      short: { en: 'Hindu', th: 'ฮินดู' },
      native: 'मुहूर्त',
      method: 'muhurta from the panchang',
      seal: 'ज्यो',
      calendar: { name: { en: 'Hindu', th: 'ฮินดู' }, native: 'पञ्चाङ्ग' },
      exportLabel: ['Vedic', 'ज्योतिष'],
      exportTh: 'ดวงฮินดู',
    },
    theme: {
      accent: '#7b1e2e',
      accent2: '#c25e0a',
      accent3: '#c25e0a',
      paper: '#fbf2e4',
      card: '#fffaf1',
      border: '#e5cdab',
      heading: '#7b1e2e',
      font: "'Palatino Linotype', Palatino, 'Book Antiqua', 'Noto Serif Devanagari', 'Kohinoor Devanagari', 'Nirmala UI', 'Mangal', serif",
      look: 'Saffron and maroon.',
    },
  },
  western: {
    id: 'western',
    culture: 'western',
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
  },
  numerology: {
    id: 'numerology',
    culture: 'western',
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
  },
}
