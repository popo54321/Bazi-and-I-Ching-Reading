// Nine Star Ki's Read together words in Thai (see togetherWords.ts).
import { thaiList as list } from '../../i18n/thai.ts'
import { PALACE_JA, STARS, type Palace } from './ninestar.ts'
import type { NineStarTogetherWords } from './togetherWords.ts'
import { TH as NS } from './words.th.ts'

/** "ทิศเหนือ", or the middle. */
const dir = (p: Palace) => (p === 'C' ? 'ตรงกลาง' : `ทิศ${NS.palace[p]}`)

export const NINESTAR_TOGETHER_TH: NineStarTogetherWords = {
  main: '本命星 ดาวประจำปีเกิด',
  month: '月命星 ดาวประจำเดือนเกิด',
  star: (s) => `${STARS[s].ja} (${NS.starEn[s]})`,
  tilt: '傾斜 วังเอียง',
  tiltValue: (p) => (p ? `${PALACE_JA[p]} (${dir(p)})` : 'ไม่มี (ดาวทั้งสองเป็น 五黄)'),
  dirs: (y) => `ทิศดีสำหรับย้ายบ้านและเดินทางในปี ${y}`,
  dirsValue: (ps) => (ps.length ? list(ps.map(dir)) : 'ปีนี้ไม่มี ถ้าจะย้ายครั้งใหญ่ให้อยู่ใกล้บ้านไว้ก่อน'),
}
