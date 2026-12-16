// The Thai names of the twelve animals and the double hours, for the Good days words.
// A leaf file, so the shared word files and each art's word files can both import it.
import type { Branch } from '../../core/ganzhi'

/** The twelve animals by branch, as Thai names them. */
export const ANIMAL: Record<Branch, string> = { 子: 'ชวด', 丑: 'ฉลู', 寅: 'ขาล', 卯: 'เถาะ', 辰: 'มะโรง', 巳: 'มะเส็ง', 午: 'มะเมีย', 未: 'มะแม', 申: 'วอก', 酉: 'ระกา', 戌: 'จอ', 亥: 'กุน' }

/** "ยาม 甲子 (ชวด)", with the 子 hour's two halves named. */
export const hourName = (gz: string, branch: Branch, part: -1 | 0 | 1, late: string) =>
  `ยาม ${gz} (${ANIMAL[branch]})${part === 1 ? ` ${late}` : branch === '子' ? ' ยาม 子 ช่วงต้น' : ''}`
