// Trigrams and the 64 hexagrams for Plum Blossom I Ching (梅花易數).
import type { Element } from '../../core/ganzhi/index.ts'

export type Line = 0 | 1 // 0 = yin (broken), 1 = yang (solid)

export interface Trigram {
  /** Early Heaven (先天) number used by Plum Blossom casting, 1–8. */
  num: number
  zh: string
  pinyin: string
  en: string
  /** Nature image, e.g. 天 for Qian. */
  image: string
  imageEn: string
  imageTh: string
  element: Element
  /** Lines bottom to top. */
  lines: [Line, Line, Line]
}

export const TRIGRAMS: Trigram[] = [
  { num: 1, zh: '乾', pinyin: 'Qián', en: 'Heaven', image: '天', imageEn: 'Heaven', imageTh: 'ฟ้า', element: 'Metal', lines: [1, 1, 1] },
  { num: 2, zh: '兌', pinyin: 'Duì', en: 'Lake', image: '澤', imageEn: 'Lake', imageTh: 'บึง', element: 'Metal', lines: [1, 1, 0] },
  { num: 3, zh: '離', pinyin: 'Lí', en: 'Fire', image: '火', imageEn: 'Fire', imageTh: 'ไฟ', element: 'Fire', lines: [1, 0, 1] },
  { num: 4, zh: '震', pinyin: 'Zhèn', en: 'Thunder', image: '雷', imageEn: 'Thunder', imageTh: 'ฟ้าร้อง', element: 'Wood', lines: [1, 0, 0] },
  { num: 5, zh: '巽', pinyin: 'Xùn', en: 'Wind', image: '風', imageEn: 'Wind', imageTh: 'ลม', element: 'Wood', lines: [0, 1, 1] },
  { num: 6, zh: '坎', pinyin: 'Kǎn', en: 'Water', image: '水', imageEn: 'Water', imageTh: 'น้ำ', element: 'Water', lines: [0, 1, 0] },
  { num: 7, zh: '艮', pinyin: 'Gèn', en: 'Mountain', image: '山', imageEn: 'Mountain', imageTh: 'ภูเขา', element: 'Earth', lines: [0, 0, 1] },
  { num: 8, zh: '坤', pinyin: 'Kūn', en: 'Earth', image: '地', imageEn: 'Earth', imageTh: 'ดิน', element: 'Earth', lines: [0, 0, 0] },
]

export const trigramByNum = (n: number): Trigram => TRIGRAMS[(((n - 1) % 8) + 8) % 8]
export const trigramByLines = (l: readonly Line[]): Trigram =>
  TRIGRAMS.find((t) => t.lines[0] === l[0] && t.lines[1] === l[1] && t.lines[2] === l[2])!

export interface Hexagram {
  /** King Wen number, 1–64. */
  num: number
  zh: string
  pinyin: string
  en: string
  lower: Trigram
  upper: Trigram
  /** Lines bottom to top. */
  lines: Line[]
  /** Full name, e.g. 水雷屯 or 乾為天. */
  fullZh: string
}

// King Wen order: [Chinese name, pinyin, English name, lower trigram, upper trigram]
const KING_WEN: [string, string, string, string, string][] = [
  ['乾', 'Qián', 'The Creative', '乾', '乾'],
  ['坤', 'Kūn', 'The Receptive', '坤', '坤'],
  ['屯', 'Zhūn', 'Difficulty at the Beginning', '震', '坎'],
  ['蒙', 'Méng', 'Youthful Folly', '坎', '艮'],
  ['需', 'Xū', 'Waiting', '乾', '坎'],
  ['訟', 'Sòng', 'Conflict', '坎', '乾'],
  ['師', 'Shī', 'The Army', '坎', '坤'],
  ['比', 'Bǐ', 'Holding Together', '坤', '坎'],
  ['小畜', 'Xiǎo Xù', 'Small Taming', '乾', '巽'],
  ['履', 'Lǚ', 'Treading', '兌', '乾'],
  ['泰', 'Tài', 'Peace', '乾', '坤'],
  ['否', 'Pǐ', 'Standstill', '坤', '乾'],
  ['同人', 'Tóng Rén', 'Fellowship', '離', '乾'],
  ['大有', 'Dà Yǒu', 'Great Possession', '乾', '離'],
  ['謙', 'Qiān', 'Modesty', '艮', '坤'],
  ['豫', 'Yù', 'Enthusiasm', '坤', '震'],
  ['隨', 'Suí', 'Following', '震', '兌'],
  ['蠱', 'Gǔ', 'Work on What Has Spoilt', '巽', '艮'],
  ['臨', 'Lín', 'Approach', '兌', '坤'],
  ['觀', 'Guān', 'Contemplation', '坤', '巽'],
  ['噬嗑', 'Shì Kè', 'Biting Through', '震', '離'],
  ['賁', 'Bì', 'Grace', '離', '艮'],
  ['剝', 'Bō', 'Splitting Apart', '坤', '艮'],
  ['復', 'Fù', 'Return', '震', '坤'],
  ['無妄', 'Wú Wàng', 'Innocence', '震', '乾'],
  ['大畜', 'Dà Xù', 'Great Taming', '乾', '艮'],
  ['頤', 'Yí', 'Nourishment', '震', '艮'],
  ['大過', 'Dà Guò', 'Great Exceeding', '巽', '兌'],
  ['坎', 'Kǎn', 'The Abysmal (Water)', '坎', '坎'],
  ['離', 'Lí', 'The Clinging (Fire)', '離', '離'],
  ['咸', 'Xián', 'Influence', '艮', '兌'],
  ['恆', 'Héng', 'Duration', '巽', '震'],
  ['遯', 'Dùn', 'Retreat', '艮', '乾'],
  ['大壯', 'Dà Zhuàng', 'Great Power', '乾', '震'],
  ['晉', 'Jìn', 'Progress', '坤', '離'],
  ['明夷', 'Míng Yí', 'Darkening of the Light', '離', '坤'],
  ['家人', 'Jiā Rén', 'The Family', '離', '巽'],
  ['睽', 'Kuí', 'Opposition', '兌', '離'],
  ['蹇', 'Jiǎn', 'Obstruction', '艮', '坎'],
  ['解', 'Xiè', 'Deliverance', '坎', '震'],
  ['損', 'Sǔn', 'Decrease', '兌', '艮'],
  ['益', 'Yì', 'Increase', '震', '巽'],
  ['夬', 'Guài', 'Breakthrough', '乾', '兌'],
  ['姤', 'Gòu', 'Coming to Meet', '巽', '乾'],
  ['萃', 'Cuì', 'Gathering Together', '坤', '兌'],
  ['升', 'Shēng', 'Pushing Upward', '巽', '坤'],
  ['困', 'Kùn', 'Oppression', '坎', '兌'],
  ['井', 'Jǐng', 'The Well', '巽', '坎'],
  ['革', 'Gé', 'Revolution', '離', '兌'],
  ['鼎', 'Dǐng', 'The Cauldron', '巽', '離'],
  ['震', 'Zhèn', 'The Arousing (Thunder)', '震', '震'],
  ['艮', 'Gèn', 'Keeping Still (Mountain)', '艮', '艮'],
  ['漸', 'Jiàn', 'Gradual Progress', '艮', '巽'],
  ['歸妹', 'Guī Mèi', 'The Marrying Maiden', '兌', '震'],
  ['豐', 'Fēng', 'Abundance', '離', '震'],
  ['旅', 'Lǚ', 'The Wanderer', '艮', '離'],
  ['巽', 'Xùn', 'The Gentle (Wind)', '巽', '巽'],
  ['兌', 'Duì', 'The Joyous (Lake)', '兌', '兌'],
  ['渙', 'Huàn', 'Dispersion', '坎', '巽'],
  ['節', 'Jié', 'Limitation', '兌', '坎'],
  ['中孚', 'Zhōng Fú', 'Inner Truth', '兌', '巽'],
  ['小過', 'Xiǎo Guò', 'Small Exceeding', '艮', '震'],
  ['既濟', 'Jì Jì', 'After Completion', '離', '坎'],
  ['未濟', 'Wèi Jì', 'Before Completion', '坎', '離'],
]

const byZh = (zh: string) => TRIGRAMS.find((t) => t.zh === zh)!

export const HEXAGRAMS: Hexagram[] = KING_WEN.map(([zh, pinyin, en, lo, up], i) => {
  const lower = byZh(lo)
  const upper = byZh(up)
  return {
    num: i + 1,
    zh,
    pinyin,
    en,
    lower,
    upper,
    lines: [...lower.lines, ...upper.lines],
    fullZh: lower === upper ? `${zh}為${upper.image}` : `${upper.image}${lower.image}${zh}`,
  }
})

export function hexagramOf(upper: Trigram, lower: Trigram): Hexagram {
  return HEXAGRAMS.find((h) => h.upper === upper && h.lower === lower)!
}

export function hexagramByLines(lines: readonly Line[]): Hexagram {
  return hexagramOf(trigramByLines(lines.slice(3, 6)), trigramByLines(lines.slice(0, 3)))
}
