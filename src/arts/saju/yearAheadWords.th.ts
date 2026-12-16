// Korean Saju's Year ahead words in Thai (see yearAheadWords.ts).
import type { Samjae } from './sinsal.ts'
import type { SajuYaWords } from './yearAheadWords.ts'

const SAMJAE_TITLE: Record<Samjae, string> = {
  들삼재: 'เข้าปีแรกในสามปีที่ต้องระวัง',
  눌삼재: 'เข้าปีที่สองในสามปีที่ต้องระวัง',
  날삼재: 'เข้าปีสุดท้ายในสามปีที่ต้องระวัง',
}
const SAMJAE_WAY: Record<Samjae, string> = { 들삼재: 'ขาเข้า', 눌삼재: 'ขาอยู่', 날삼재: 'ขาออก' }

export const SAJU_YA_TH: SajuYaWords = {
  title: (kind) => SAMJAE_TITLE[kind],
  text: 'ความเชื่อพื้นบ้านเกาหลีถือว่าทุกสิบสองปี ทุกคนมีสามปีที่ต้องระวัง ปีแบบนี้ให้เริ่มเรื่องใหญ่แต่พอดีและเตรียมตัวให้พร้อม ระวังดีลเสี่ยง สัญญา และการเดินทางเป็นพิเศษ',
  term: (stem, branch, kind) => `ปี 삼재 (三災) ${kind} ${SAMJAE_WAY[kind]} คือปี ${stem}${branch} นับจาก 입춘`,
}
