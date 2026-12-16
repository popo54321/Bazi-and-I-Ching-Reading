// The Thai words of the 小六壬 page. The English is in pageWords.ts.
import type { XiaoliurenPageWords } from './pageWords.types.ts'

export const TH: XiaoliurenPageWords = {
  countedTo: (name) => `นับมาหยุดที่ ${name}`,
  theOldVerseAs: 'บทกลอนเก่าตามที่พิมพ์กันทั่วไป (ถ้อยคำในแต่ละเล่มต่างกันเล็กน้อย)',
  copyTheAnswer: 'คัดลอกคำตอบ',
  pickADateAnd: 'เลือกวันและเวลาก่อน',
  enterThreeWholeNumbers: 'ใส่จำนวนเต็มที่มากกว่า 0 สามตัว',
  fingerCountingAQuick: 'นับนิ้ว: คำตอบเร็ว ๆ',
  aQuickAnswerCounted: 'คำตอบเร็วที่นับเอาบนนิ้วมือ บนมือมีหกจุด แต่ละจุดให้คำตอบต่างกัน เดือน วัน และยามตามจันทรคติเป็นตัวกำหนดว่าจะนับไปหยุดที่จุดไหน',
  traditionCreditsItTo: 'ตำนานว่าเป็นของหลี่ฉุนเฟิง 李淳風 สมัยราชวงศ์ถัง อีกชื่อคือ 馬前課 “ดูหน้าม้า” เพราะนั่งบนหลังม้าก็นับได้',
  yourQuestionOptionalNot: 'คำถามของคุณ (ไม่ใส่ก็ได้ ไม่มีการบันทึก)',
  willTheParcelArrive: 'พัสดุจะมาถึงในสัปดาห์นี้ไหม',
  kindOfQuestion: 'เรื่องที่ถาม',
  countBy: 'นับจาก:',
  theTimeYouAsk: 'เวลาที่ถาม',
  threeNumbers: 'ตัวเลขสามตัว',
  timeYouAsk: 'เวลาที่ถาม',
  now: 'ตอนนี้',
  number: (_x, x2) => `ตัวเลขตัวที่ ${x2}`,
  theFirstLunarMonth: 'เดือนอ้าย (เดือนแรกตามจันทรคติ) เริ่มที่สงบใหญ่ (大安) นับต่อไปจนถึงเดือนที่ถาม จากจุดนั้นนับวันตามจันทรคติ แล้วนับยามต่อ (ยามชวด 子 เป็น 1 ยามฉลู 丑 เป็น 2 ไล่ไปเรื่อย ๆ)',
  threeNumbersThatCome: 'ตัวเลขสามตัวที่นึกขึ้นมาใช้แทนเดือน วัน และยาม แล้วนับแบบเดียวกัน',
  count: 'นับ',
}
