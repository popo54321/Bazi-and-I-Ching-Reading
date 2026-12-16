// Plain words for the Bazi analysis cards under the four pillars (strength,
// roles, signs, clashes and deeper layers), so each card leads with everyday
// words. The Chinese terms stay as small grey notes or under "Details".
import type { Element } from '../../core/ganzhi/index.ts'
import type { Lang } from '../../i18n/lang.ts'
import type { StrengthLabel, Structure } from './strength.ts'
import { ELEMENT_PLAIN } from './plain.ts'

export interface PlainAnalysisWords {
  strengthTitle: string
  strength: (label: StrengthLabel, percent: number) => string
  patternLead: string
  helps: string
  goEasy: string
  /** What each element brings, in a few words. */
  elementMeans: Record<Element, string>
  details: string
  structuresTitle: string
  structure: Record<Structure, string>
  points: (n: number) => string
  starCols: [string, string, string]
  countedFrom: (pillar: string) => string
  noVoid: string
  void: (areas: string) => string
  together: (areas: string) => string
  rub: (areas: string) => string
  mixed: (areas: string) => string
  /** Everyday names for the four hidden palaces. */
  palace: Record<string, string>
  gua: string
  and: string
}

const EN: PlainAnalysisWords = {
  strengthTitle: 'How strong you are and what helps you',
  strength: (label, p) =>
    ({
      'Very strong': `You have a lot of energy of your own: ${p}% of your chart backs you. Give it somewhere to go.`,
      Strong: `You have plenty of energy of your own: ${p}% of your chart backs you.`,
      Balanced: `Your energy is fairly even: ${p}% of your chart backs you.`,
      Weak: `You do best with backing from others: ${p}% of your chart supports you.`,
      'Very weak': `You lean a lot on the people and things around you: ${p}% of your chart supports you.`,
    })[label],
  patternLead: 'How your life tends to work',
  helps: 'Helps you',
  goEasy: 'Go easy on',
  elementMeans: Object.fromEntries(Object.entries(ELEMENT_PLAIN).map(([e, x]) => [e, x.means])) as Record<Element, string>,
  details: 'Details for Bazi readers',
  structuresTitle: 'The five sides of you',
  structure: { Companion: 'yourself and friends', Output: 'talent and ideas', Wealth: 'money and results', Influence: 'duty and pressure', Resource: 'learning and support' },
  points: (n) => `${n} points`,
  starCols: ['Sign', 'Area of life', 'What it means'],
  countedFrom: (pillar) => `counted from the ${pillar.toLowerCase()} pillar`,
  noVoid: 'No part of your chart sits in an empty spot.',
  void: (areas) => `${areas} may feel empty or slow for a while, until the right year fills the gap.`,
  together: (areas) => `${areas} pull together.`,
  rub: (areas) => `${areas} rub against each other, so expect some change or friction there.`,
  mixed: (areas) => `${areas} both help and rub against each other.`,
  palace: { 胎元: 'What you were born with', 胎息: 'Your private self', 命宮: 'How others see you', 身宮: 'What you build later in life' },
  gua: 'Your best directions',
  and: 'and',
}

const TH: PlainAnalysisWords = {
  strengthTitle: 'พลังในตัวคุณ และอะไรช่วยคุณได้',
  strength: (label, p) =>
    ({
      'Very strong': `พลังในตัวคุณมีมาก ดวงหนุนคุณอยู่ ${p}% ควรหางานหรือเป้าหมายให้พลังนี้ได้ใช้`,
      Strong: `พลังในตัวคุณมีเหลือเฟือ ดวงหนุนคุณอยู่ ${p}%`,
      Balanced: `พลังในตัวคุณค่อนข้างพอดี ดวงหนุนคุณอยู่ ${p}%`,
      Weak: `คุณไปได้ดีเมื่อมีคนหนุน ดวงหนุนคุณอยู่ ${p}%`,
      'Very weak': `คุณพึ่งคนและสิ่งรอบตัวมาก ดวงหนุนคุณอยู่ ${p}%`,
    })[label],
  patternLead: 'ชีวิตคุณมักเดินแบบนี้',
  helps: 'ช่วยคุณ',
  goEasy: 'ใช้แต่น้อย',
  elementMeans: { Wood: 'การเติบโตและการเรียนรู้', Fire: 'ความอบอุ่นและการได้แสดงตัว', Earth: 'ความมั่นคงและกิจวัตร', Metal: 'ระเบียบและกติกาที่ชัดเจน', Water: 'การพัก การทบทวน และความลื่นไหล' },
  details: 'รายละเอียดสำหรับคนที่อ่านดวงจีนเป็น',
  structuresTitle: 'ห้าด้านในตัวคุณ',
  structure: { Companion: 'ตัวเองและเพื่อน', Output: 'ฝีมือและไอเดีย', Wealth: 'เงินและผลงาน', Influence: 'หน้าที่และแรงกดดัน', Resource: 'ความรู้และคนช่วย' },
  points: (n) => `${n} แต้ม`,
  starCols: ['สัญลักษณ์', 'เรื่องในชีวิต', 'ความหมาย'],
  countedFrom: (pillar) => `นับจากเสา${pillar}`,
  noVoid: 'ดวงคุณไม่มีส่วนไหนตกจุดว่าง',
  void: (areas) => `เรื่อง${areas}อาจรู้สึกว่างหรือช้าไปพักหนึ่ง จนกว่าจะถึงปีที่มาเติมให้เต็ม`,
  together: (areas) => `เรื่อง${areas}ไปด้วยกันได้ดี`,
  rub: (areas) => `เรื่อง${areas}ขัดกันอยู่ อาจมีการเปลี่ยนแปลงหรือเสียดสีกันบ้าง`,
  mixed: (areas) => `เรื่อง${areas}มีทั้งช่วยกันและขัดกัน`,
  palace: { 胎元: 'พื้นฐานที่ติดตัวมา', 胎息: 'ตัวตนส่วนลึก', 命宮: 'ภาพที่คนอื่นเห็น', 身宮: 'สิ่งที่คุณสร้างในช่วงหลัง' },
  gua: 'ทิศที่ดีของคุณ',
  and: 'กับ',
}

export const PLAIN_ANALYSIS: Record<Lang, PlainAnalysisWords> = { en: EN, th: TH } as Record<Lang, PlainAnalysisWords>
