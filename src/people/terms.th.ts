// Thai names for the five elements and the twelve animals, as the Bazi reading
// writes them. Used by the Birth details page.
import type { Branch, Element } from '../core/ganzhi/index.ts'

export const ELEMENT_TH: Record<Element, string> = { Wood: 'ไม้', Fire: 'ไฟ', Earth: 'ดิน', Metal: 'ทอง', Water: 'น้ำ' }

export const ANIMAL_TH: Record<Branch, string> = {
  子: 'ชวด', 丑: 'ฉลู', 寅: 'ขาล', 卯: 'เถาะ', 辰: 'มะโรง', 巳: 'มะเส็ง', 午: 'มะเมีย', 未: 'มะแม', 申: 'วอก', 酉: 'ระกา', 戌: 'จอ', 亥: 'กุน',
}
