// Thai words shared by the three fortune-telling arts on this tab, so 六爻,
// 小六壬 and 大六壬 name things the same way. Elements and animals match the
// Bazi reading (src/reading/baziWords.th.ts); the five relatives (六親) use the
// Bazi group words: 財 ธาตุทรัพย์, 官 ธาตุอำนาจ, 印 ธาตุอุปถัมภ์, 食傷 ธาตุแสดงออก,
// 比劫 ธาตุเพื่อน.
import type { Branch, Element } from '../shared/ganzhi'

export const ELEMENT_TH: Record<Element, string> = { Wood: 'ไม้', Fire: 'ไฟ', Earth: 'ดิน', Metal: 'ทอง', Water: 'น้ำ' }

export const ANIMAL_TH: Record<Branch, string> = {
  子: 'ชวด', 丑: 'ฉลู', 寅: 'ขาล', 卯: 'เถาะ', 辰: 'มะโรง', 巳: 'มะเส็ง', 午: 'มะเมีย', 未: 'มะแม', 申: 'วอก', 酉: 'ระกา', 戌: 'จอ', 亥: 'กุน',
}

export type Kin = '父母' | '兄弟' | '子孫' | '妻財' | '官鬼'
export const KIN_TH: Record<Kin, string> = { 父母: 'ธาตุอุปถัมภ์', 兄弟: 'ธาตุเพื่อน', 子孫: 'ธาตุแสดงออก', 妻財: 'ธาตุทรัพย์', 官鬼: 'ธาตุอำนาจ' }

export const TONE_TH = { good: 'ค่อนข้างดี', mixed: 'ก้ำกึ่ง', poor: 'ค่อนข้างร้าย' }
