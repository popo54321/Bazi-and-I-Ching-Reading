// The Thai words of the Korean Saju reading views. The English is in viewWords.ts.
import type { SajuViewWords } from './viewWords.types.ts'

export const TH: SajuViewWords = {
  koreanChartsRunRight: 'ดวงเกาหลีอ่านจากขวาไปซ้าย 년주 (เสาปี) อยู่ขวาสุด 시주 (เสาชั่วโมง) อยู่ซ้ายสุด 십성 (สิบเทพ) อ่านเทียบกับ 일간 지장간 (ก้านแฝง) แสดง 여기 중기 และ 정기 พร้อมจำนวนวันที่แต่ละตัวคุมหลังสารทของเดือน (월률분야) 12운성 คือช่วงชีวิตของ 일간 ในแต่ละกิ่ง ส่วน 자좌 คือช่วงของก้านแต่ละตัวในกิ่งของเสาตัวเอง 12신살 นับจากกิ่งปี (년) และจากกิ่งวัน (일)',
  atBirthTheRuling: (x, stem, role, day, term) => `ตอนเกิด ก้านที่คุมเดือน (사령) คือ ${x}${stem} (${role}) วันที่ ${day} หลัง ${term}`,
  profileReading: 'คำทำนายดวงกำเนิด',
}
