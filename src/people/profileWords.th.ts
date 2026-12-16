// The Thai words of the person's profile page. The English is in profileWords.ts.
import type { ProfileWords } from './profileWords.types.ts'

export const TH: ProfileWords = {
  loadedFrom: (n, _x, name) => `โหลด ${n} คนจาก ${name} แล้ว`,
  addPerson: '+ เพิ่มคน',
  downloadAll: 'ดาวน์โหลดทั้งหมด',
  loadFromFile: 'โหลดจากไฟล์',
  unlock: (label) => `🔓 ปลดล็อก ${label}`,
  lock: (label) => `🔒 ล็อก ${label}`,
  removeFromThisBrowser: (label) => `ลบ ${label} ออกจากเบราว์เซอร์นี้ไหม`,
  remove: (label) => `ลบ ${label}`,
  everythingStaysInThis: 'ข้อมูลทั้งหมดอยู่ในเบราว์เซอร์นี้ ไม่ได้ส่งไปที่ไหน ดาวน์โหลดเป็นไฟล์เก็บไว้สำรอง หรือใช้ย้ายรายชื่อไปเครื่องอื่นได้',
  isLockedSoThese: (label) => `${label} ล็อกอยู่ ข้อมูลเกิดจึงไม่ถูกแก้หรือลบโดยไม่ตั้งใจ กดปลดล็อกด้านบนถ้าต้องการแก้`,
  yourChineseBirthChart: 'ดวงจีนของคุณแบบย่อ มีเสาละหนึ่งเสาสำหรับปี เดือน วัน และยามที่เกิด ใต้แต่ละเสาบอกธาตุกับนักษัตร กดอ่านดวงเพื่อดูว่าหมายถึงอะไรสำหรับคุณ',
  thisIsYouMarked: 'คนนี้คือคุณ มีป้าย “ฉัน” ในรายชื่อด้านบนของหน้า',
  thisPersonIsMe: 'คนนี้คือฉัน',
  read: (label) => `อ่านดวงของ ${label} →`,
}
