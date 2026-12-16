// The Thai words of the home page. The English is in words.ts.
import type { HomePageWords } from './words.types.ts'

export const TH: HomePageWords = {
  hello: (name) => (name ? `สวัสดีจ้า ${name}` : 'สวัสดีจ้า'),
  luckToday: (name) => (name ? `ดวงวันนี้ของ ${name}` : 'ดวงวันนี้'),
  generalReading: 'นี่เป็นดวงแบบทั่วไป ใส่วันเกิดก่อน แล้วเจ้าวัวจะดูดวงของคุณเองให้ทุกวัน',
  seeToday: 'ดูช่วงเวลาดีวันนี้',
  enterBirthDetails: 'ใส่ข้อมูลวันเกิด',
  entertainmentOnly: 'เพื่อความบันเทิงเท่านั้น ทุกอย่างคำนวณจากกฎของศาสตร์ดั้งเดิม แต่บอกไม่ได้ว่าอะไรจะเกิดขึ้นจริง',
  pickTopic: 'อยากดูเรื่องไหนดี',
  byCulture: 'อ่านดวงตามแบบของแต่ละวัฒนธรรม',
  cultureReadings: (name) => `อ่านดวงแบบ${name}`,
  comingLater: 'จะมีตามมา',
  laterNote: 'หมวดที่วางแผนจะเพิ่ม ตอนนี้เป็นแค่ที่ว่างไว้ ยังไม่มีเนื้อหา',
  placeholder: 'ที่ว่างไว้ ยังไม่เริ่มทำ',
  more: 'อื่น ๆ',
  cowHello: 'เจ้าวัว Holy Moo มีวงทองลอยเหนือหัว กำลังโบกมือทักทาย',
}
