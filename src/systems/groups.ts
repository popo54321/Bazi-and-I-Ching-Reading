// The arts grouped by where they came from, so arts of one tradition are read
// together on one page. This file is the one place the groups are defined.
import { useEffect, useState } from 'react'
import { SYSTEMS, type SystemId } from './systems'
import { getLang, type Lang, type Tr } from '../i18n/lang'
import { GROUPS_TH } from './groups.th'

export type GroupId = 'chinese' | 'japanese' | 'korean' | 'thai' | 'indian' | 'western'

export interface GroupInfo {
  id: GroupId
  name: string
  native: string
  /** Arts in reading order; the Calendar tab uses the same order. */
  arts: SystemId[]
  /** Where the group came from, in plain English. */
  origin: string
  /** Extra plain note shown on the group page (e.g. the I Ching tab). */
  extra?: string
}

export const GROUPS: GroupInfo[] = [
  {
    id: 'chinese',
    name: 'Chinese',
    native: '中國',
    arts: ['bazi', 'ziwei', 'flyingstars'],
    origin:
      'Bazi, Zi Wei Dou Shu and Feng shui all grew from the same Chinese roots: yin and yang, the five elements, the stems and branches of the Chinese calendar and the eight trigrams of the I Ching. Bazi weighs the elements of your birth moment, Zi Wei places stars in twelve life palaces, and Feng shui reads the directions of you and your home. Masters have long used them side by side.',
    extra: 'The I Ching (易經) is the oldest root of this tradition. Cast a question with Plum Blossom I Ching on the I Ching tab.',
  },
  {
    id: 'japanese',
    name: 'Japanese',
    native: '日本',
    arts: ['ninestar'],
    origin:
      'Nine Star Ki (九星気学) came to Japan with the Chinese Lo Shu magic square and nine-star calendar, and was set in its modern form by Sonoda Shinjirō in the 1920s. It shares its nine stars with Chinese Feng shui but reads them for character, timing and lucky directions of travel.',
  },
  {
    id: 'korean',
    name: 'Korean',
    native: '한국',
    arts: ['saju'],
    origin:
      'Saju (사주팔자, "four pillars, eight characters") is the Korean reading of the Chinese four pillars. It reads the same eight characters as Bazi, but with Korean terms, the 월률분야 day counts for hidden stems, 12신살 and 삼재, and a strong place for 조후 (climate balance).',
  },
  {
    id: 'thai',
    name: 'Thai',
    native: 'ไทย',
    arts: ['thai'],
    origin:
      'Thai astrology (โหราศาสตร์ไทย) came from Indian Jyotish through the Khmer and Mon courts and was reshaped by Thai court astrologers. It keeps the sidereal zodiac of India but adds Thai rules of its own: the weekday of birth, ทักษา and the มหาทักษา life periods.',
  },
  {
    id: 'indian',
    name: 'Indian',
    native: 'भारत',
    arts: ['vedic'],
    origin:
      'Vedic astrology (ज्योतिष, Jyotish, "science of light") is one of the six limbs of the Vedas. It reads the planets against the fixed stars, gives the Moon and its 27 nakshatras pride of place, and times life with the Vimshottari dasha. Thai astrology is its close cousin.',
  },
  {
    id: 'western',
    name: 'Western',
    native: 'Western',
    arts: ['western', 'numerology'],
    origin:
      'Western astrology and numerology both come down from the Hellenistic world: Babylonian sky-watching met Greek geometry in Alexandria, and Pythagoras taught that numbers hold the pattern of things. Modern numerology was shaped in the early 20th century, and Cheiro linked each number to a planet, so the two are often read together.',
  },
]

export type FamilyId = 'east' | 'south' | 'west'

/** The three families the cultures belong to: the Chinese family, the Indian family and the West. */
export interface FamilyInfo {
  id: FamilyId
  name: Tr
  native: string
  /** Cultures in reading order. */
  groups: GroupId[]
  origin: Tr
}

export const FAMILIES: FamilyInfo[] = [
  {
    id: 'east',
    name: { en: 'East Asian', th: 'เอเชียตะวันออก' },
    native: '中 · 한 · 日',
    groups: ['chinese', 'korean', 'japanese'],
    origin: {
      en: 'Chinese, Korean and Japanese astrology share one root: yin and yang, the five elements and the Chinese calendar of stems and branches. Korea’s Saju and Japan’s Nine Star Ki took Chinese methods and added rules of their own.',
      th: 'โหราศาสตร์จีน เกาหลี และญี่ปุ่นมีรากเดียวกัน คือหยินหยาง ธาตุทั้งห้า และปฏิทินจีนที่นับด้วยก้านฟ้ากิ่งดิน ซาจูของเกาหลีและเก้าดาวของญี่ปุ่นรับวิธีของจีนไปแล้วเพิ่มกฎของตัวเอง',
    },
  },
  {
    id: 'south',
    name: { en: 'Indian and Thai', th: 'อินเดียและไทย' },
    native: 'भा · ไทย',
    groups: ['indian', 'thai'],
    origin: {
      en: 'Thai astrology came from India’s Jyotish through the Khmer and Mon courts. Both read the planets against the fixed stars and use the same lunar mansions; Thai astrologers added the weekday of birth, ทักษา and มหาทักษา.',
      th: 'โหราศาสตร์ไทยรับมาจากโหราศาสตร์อินเดีย (โชฺยติษ) ผ่านราชสำนักเขมรและมอญ ทั้งสองแบบดูดาวเทียบกับดาวฤกษ์ที่อยู่กับที่ และใช้ฤกษ์ชุดเดียวกัน โหรไทยเพิ่มวันเกิด ทักษา และมหาทักษาเข้าไป',
    },
  },
  {
    id: 'west',
    name: { en: 'Western', th: 'ตะวันตก' },
    native: '☉ · 1–9',
    groups: ['western'],
    origin: {
      en: 'Western astrology and numerology both come down from the Greek world of Alexandria.',
      th: 'โหราศาสตร์ตะวันตกและเลขศาสตร์สืบมาจากโลกกรีกที่เมืองอเล็กซานเดรีย',
    },
  },
]

export const familyInfo = (id: FamilyId): FamilyInfo => FAMILIES.find((f) => f.id === id)!
/** The family a culture belongs to. */
export const familyOf = (g: GroupId): FamilyInfo => FAMILIES.find((f) => f.groups.includes(g))!
/** Every art of a family, culture by culture. */
export const familyArts = (f: FamilyInfo): SystemId[] => f.groups.flatMap((g) => GROUPS.find((x) => x.id === g)!.arts)

export const groupInfo = (id: GroupId): GroupInfo => GROUPS.find((g) => g.id === id)!

/** A culture's name, origin and note in the reader's language (the id, native name and arts stay the same). */
export const groupText = (g: GroupInfo, lang: Lang = getLang()): GroupInfo => {
  if (lang !== 'th') return g
  const t = GROUPS_TH[g.id]
  return { ...g, name: t.name, origin: t.origin, extra: g.extra && t.extra }
}

/** The group an art belongs to. */
export function groupOfArt(id: SystemId): GroupId {
  return GROUPS.find((g) => g.arts.includes(id))!.id
}

/** Every ready art is in exactly one group (checked by the tests). */
export const ALL_GROUPED: SystemId[] = GROUPS.flatMap((g) => g.arts)
export const readyArts = (g: GroupInfo) => g.arts.filter((a) => SYSTEMS.find((s) => s.id === a)?.ready)

const KEY = 'bazi.group.v1'
/** The older saved choice: a single art id. */
const OLD_KEY = 'bazi.system.v1'

export interface GroupChoice {
  group: GroupId | null
  /** An art to open and scroll to once (from an old saved choice or the All systems page). */
  focus: SystemId | null
}

const isGroup = (v: string | null | undefined): v is GroupId => GROUPS.some((g) => g.id === v)

/** Reads the saved choice. An old saved art id still works: it opens that art's group at that art. */
export function loadGroupChoice(store: Pick<Storage, 'getItem'> | undefined = globalThis.localStorage): GroupChoice {
  const v = store?.getItem(KEY)
  if (v === 'all') return { group: null, focus: null }
  if (isGroup(v)) return { group: v, focus: null }
  const old = store?.getItem(OLD_KEY)
  const art = SYSTEMS.find((s) => s.id === old && s.ready)
  if (art) return { group: groupOfArt(art.id), focus: art.id }
  return { group: null, focus: null }
}

/** Saves a group to open next time the Readings tab opens (used by the atlas map). */
export function saveGroupChoice(group: GroupId | null, store: Pick<Storage, 'setItem'> | undefined = globalThis.localStorage): void {
  try {
    store?.setItem(KEY, group ?? 'all')
  } catch {
    /* storage blocked */
  }
}

export function useGroupChoice(): [GroupChoice, (g: GroupId | null, focus?: SystemId | null) => void, () => void] {
  const [c, set] = useState<GroupChoice>(() => loadGroupChoice())
  useEffect(() => {
    try {
      globalThis.localStorage?.setItem(KEY, c.group ?? 'all')
    } catch {
      /* storage blocked */
    }
  }, [c.group])
  const choose = (group: GroupId | null, focus: SystemId | null = null) => set({ group, focus })
  const clearFocus = () => set((x) => (x.focus ? { ...x, focus: null } : x))
  return [c, choose, clearFocus]
}

const OPEN_KEY = 'bazi.groupOpen.v1'

/** Which art sections are open on the group pages (all open unless closed). */
export function useOpenSections(): [(id: SystemId) => boolean, (id: SystemId, open: boolean) => void] {
  const [closed, setClosed] = useState<SystemId[]>(() => {
    try {
      const v = JSON.parse(globalThis.localStorage?.getItem(OPEN_KEY) ?? '[]')
      return Array.isArray(v) ? v : []
    } catch {
      return []
    }
  })
  const setOpen = (id: SystemId, open: boolean) => {
    setClosed((prev) => {
      const next = open ? prev.filter((x) => x !== id) : prev.includes(id) ? prev : [...prev, id]
      try {
        globalThis.localStorage?.setItem(OPEN_KEY, JSON.stringify(next))
      } catch {
        /* storage blocked */
      }
      return next
    })
  }
  return [(id) => !closed.includes(id), setOpen]
}
