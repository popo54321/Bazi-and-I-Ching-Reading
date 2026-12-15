// What a sign you notice stands for, and which trigram a direction belongs to, for
// Plum Blossom casting from the world around you (外應, 觀物).
// The images come from the 說卦傳 (Shuo Gua, one of the Ten Wings of the I Ching):
// its family members, animals, body parts and natural images for each trigram.
// Directions follow the Later Heaven (後天) arrangement, which Plum Blossom uses
// for where a sign appears: 離 south, 坎 north, 震 east, 兌 west, 乾 north-west,
// 坤 south-west, 艮 north-east, 巽 south-east.

export interface Sign {
  /** Early Heaven number of the trigram (乾1 兌2 離3 震4 巽5 坎6 艮7 坤8). */
  trigram: number
  en: string
  /** The 說卦傳 word it stands for. */
  zh: string
}

export interface SignGroup {
  id: 'person' | 'animal' | 'body' | 'nature' | 'thing'
  name: string
  signs: Sign[]
}

export const SIGN_GROUPS: SignGroup[] = [
  {
    id: 'person',
    name: 'A person',
    signs: [
      { trigram: 1, zh: '父', en: 'A father, an older man or someone in charge' },
      { trigram: 8, zh: '母', en: 'A mother or an older woman' },
      { trigram: 4, zh: '長男', en: 'An eldest son or a young man' },
      { trigram: 5, zh: '長女', en: 'An eldest daughter or a young woman' },
      { trigram: 6, zh: '中男', en: 'A middle son or a man in his middle years' },
      { trigram: 3, zh: '中女', en: 'A middle daughter or a woman in her middle years' },
      { trigram: 7, zh: '少男', en: 'A youngest son or a boy' },
      { trigram: 2, zh: '少女', en: 'A youngest daughter or a girl' },
    ],
  },
  {
    id: 'animal',
    name: 'An animal',
    signs: [
      { trigram: 1, zh: '馬', en: 'A horse' },
      { trigram: 8, zh: '牛', en: 'A cow or ox' },
      { trigram: 4, zh: '龍', en: 'A dragon (or a dragon image)' },
      { trigram: 5, zh: '雞', en: 'A chicken or rooster' },
      { trigram: 6, zh: '豕', en: 'A pig' },
      { trigram: 3, zh: '雉', en: 'A pheasant, or a bird with bright feathers' },
      { trigram: 3, zh: '龜', en: 'A turtle, crab or shellfish (hard outside, soft inside)' },
      { trigram: 7, zh: '狗', en: 'A dog' },
      { trigram: 2, zh: '羊', en: 'A sheep or goat' },
    ],
  },
  {
    id: 'body',
    name: 'A part of the body',
    signs: [
      { trigram: 1, zh: '首', en: 'The head' },
      { trigram: 8, zh: '腹', en: 'The belly' },
      { trigram: 4, zh: '足', en: 'The feet' },
      { trigram: 5, zh: '股', en: 'The thighs' },
      { trigram: 6, zh: '耳', en: 'The ears' },
      { trigram: 3, zh: '目', en: 'The eyes' },
      { trigram: 7, zh: '手', en: 'The hands' },
      { trigram: 2, zh: '口', en: 'The mouth' },
    ],
  },
  {
    id: 'nature',
    name: 'Weather or nature',
    signs: [
      { trigram: 1, zh: '天', en: 'The sky, or ice and cold' },
      { trigram: 8, zh: '地', en: 'The ground or open land' },
      { trigram: 4, zh: '雷', en: 'Thunder, or young bamboo and reeds' },
      { trigram: 5, zh: '風', en: 'Wind, or trees' },
      { trigram: 6, zh: '水', en: 'Water, rain, a river or a ditch' },
      { trigram: 3, zh: '火', en: 'Fire, the sun or lightning' },
      { trigram: 7, zh: '山', en: 'A mountain, small stones or a path' },
      { trigram: 2, zh: '澤', en: 'A lake, a pond or marshland' },
    ],
  },
  {
    id: 'thing',
    name: 'An object',
    signs: [
      { trigram: 1, zh: '圜 金 玉', en: 'Something round, metal or jade' },
      { trigram: 8, zh: '布 釜 輿', en: 'Cloth, a cooking pot or a cart' },
      { trigram: 4, zh: '大塗', en: 'A big road, or something that moves fast' },
      { trigram: 5, zh: '繩直', en: 'Rope, string, or something long and straight' },
      { trigram: 6, zh: '弓輪', en: 'A bow, a wheel, or something bent or hidden' },
      { trigram: 3, zh: '甲冑 戈兵', en: 'Armour, weapons, or a shell or case' },
      { trigram: 7, zh: '門闕 果蓏', en: 'A gate or doorway, or fruit and seeds' },
      { trigram: 2, zh: '口舌', en: 'Talk, singing, or something broken or cracked' },
    ],
  },
]

export interface Direction {
  id: string
  en: string
  /** Early Heaven number of the trigram that holds the direction in the Later Heaven arrangement. */
  trigram: number
}

export const DIRECTIONS: Direction[] = [
  { id: 'n', en: 'North', trigram: 6 },
  { id: 'ne', en: 'North-east', trigram: 7 },
  { id: 'e', en: 'East', trigram: 4 },
  { id: 'se', en: 'South-east', trigram: 5 },
  { id: 's', en: 'South', trigram: 3 },
  { id: 'sw', en: 'South-west', trigram: 8 },
  { id: 'w', en: 'West', trigram: 2 },
  { id: 'nw', en: 'North-west', trigram: 1 },
]

/** Letters in a piece of text: any script's letters, not spaces, digits, marks or punctuation. */
export const letterCount = (s: string) => (s.match(/\p{L}/gu) ?? []).length

/**
 * A word or name split for casting. The classic splits a phrase in two with the
 * smaller part on top ("the light, clear part rises like heaven"). Here the words are
 * split in two by count, fewer words on top; a single word is split by its letters.
 */
export function splitWords(text: string): { upper: string; lower: string; upperCount: number; lowerCount: number } | null {
  const words = text.trim().split(/\s+/).filter((w) => letterCount(w) > 0)
  if (!words.length) return null
  if (words.length === 1) {
    const letters = words[0].match(/\p{L}\p{M}*/gu) ?? []
    if (letters.length < 2) return null
    const cut = Math.floor(letters.length / 2)
    const upper = letters.slice(0, cut).join('')
    const lower = letters.slice(cut).join('')
    return { upper, lower, upperCount: cut, lowerCount: letters.length - cut }
  }
  const cut = Math.floor(words.length / 2)
  const upper = words.slice(0, cut).join(' ')
  const lower = words.slice(cut).join(' ')
  return { upper, lower, upperCount: letterCount(upper), lowerCount: letterCount(lower) }
}
