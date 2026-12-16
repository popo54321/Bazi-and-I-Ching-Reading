// The Thai words of the Korean Saju calendar. The English is in calendarWords.ts.
import type { SajuCalendarWords } from './calendarWords.types.ts'

export const TH: SajuCalendarWords = {
  your: 'ของคุณ',
  s: (name) => `ของ${name}`,
  koreanCalendarAnd: 'ปฏิทินเกาหลี 만세력 · 음력 일진 และ 손 없는 날',
  year: 'ปี',
  month: 'เดือน',
  thisMonth: 'เดือนนี้',
  thisCalendarCoversTo: (MIN, MAX) => `ปฏิทินนี้ครอบคลุมปี ${MIN} ถึง ${MAX}`,
  lunarDatesAndSolar: 'วันทางจันทรคติ (음력) และสารท (절기) ใช้เวลามาตรฐานเกาหลี ตามที่สถาบันดาราศาสตร์และอวกาศเกาหลีประกาศ บางวันจึงต่างจากปฏิทินจีนหนึ่งวัน แต่ละวันแสดง 일진 (日辰 เสาวัน) และ 12직 (十二直) คือเจ้าวันสิบสองตัวที่ใช้เลือกวัน',
  daysWhoseBranchClashes: (whose, x, dayBranch) => `วันที่กิ่งปะทะ (충) กับกิ่งวัน${whose} ${x} (${dayBranch}) มีเครื่องหมาย 충 กดที่วันเพื่อดูว่าวันนั้นสัมพันธ์กับดวงนี้อย่างไร`,
  today: 'วันนี้',
}
