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
  comingSoon: 'เร็ว ๆ นี้',
  soonNote: 'หมวดใหม่ที่กำลังทำอยู่ เสร็จหมวดไหนจะขึ้นที่นี่',
  herbs: 'สมุนไพรและตำรับยา',
  herbsNote: 'พืชสมุนไพรจากตะวันออกและตะวันตก แต่ละอย่างช่วยเรื่องอะไร',
  charms: 'เครื่องราง',
  charmsNote: 'หินมงคล และวิธีร้อยกำไลนำโชคเอง',
  pray: 'ที่ขอพร',
  prayNote: 'อยากขอเรื่องความรัก งาน เงิน หรือสุขภาพ ควรไปไหว้ที่ไหน และไหว้อย่างไร',
  more: 'อื่น ๆ',
  cowHello: 'เจ้าวัว Holy Moo มีวงทองลอยเหนือหัว กำลังโบกมือทักทาย',
  cowHerbs: 'เจ้าวัวถือกิ่งสมุนไพร',
  cowBracelet: 'เจ้าวัวอวดกำไลลูกปัด',
  cowWai: 'เจ้าวัวพนมมือไหว้',
}
