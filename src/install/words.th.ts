// The Thai words of the install button. The English is in words.ts.
import type { InstallWords } from './words.types.ts'

export const TH: InstallWords = {
  installedAsAnApp: 'ติดตั้งเป็นแอปในเครื่องนี้แล้ว ใช้ได้แม้ไม่มีอินเทอร์เน็ต',
  installTheApp: 'ติดตั้งแอป',
  itOpensFullScreen: 'เปิดจากหน้าจอหลักได้แบบเต็มจอ และใช้ได้แม้ไม่มีอินเทอร์เน็ต',
  downloadForAndroid: 'ดาวน์โหลดแอป Android',
  testVersionForNow: 'ตอนนี้ยังเป็นรุ่นทดลอง ก่อนลงรุ่นจริงให้ลบรุ่นนี้ออกก่อน',
  appAndUpdates: 'แอปและการอัปเดต',
  youHave: (date, kind) => `ตอนนี้ใช้ Holy Moo รุ่นวันที่ ${date} (${kind})`,
  kindAndroid: 'แอป Android',
  kindHomeScreen: 'แอปบนหน้าจอหลัก',
  kindWebsite: 'เว็บไซต์',
  updatesArriveByThemselves:
    'รุ่นใหม่มาเอง เว็บและแอปบนหน้าจอหลักเปิดรุ่นล่าสุดทุกครั้งที่ต่อเน็ต ส่วนแอป Android จะดาวน์โหลดรุ่นใหม่ไว้เบื้องหลัง แล้วเปลี่ยนให้ตอนเปิดแอปครั้งหน้าหรือตอนพักแอป รายชื่อคนที่บันทึกไว้ยังอยู่ในเครื่องนี้เหมือนเดิม',
  checkForNewVersion: 'เช็กรุ่นใหม่',
  checking: 'กำลังเช็ก…',
  newVersionReady: 'มีรุ่นใหม่แล้ว',
  updateNow: 'อัปเดตเลย',
  youHaveTheNewest: 'ใช้รุ่นล่าสุดอยู่แล้ว',
  couldNotCheck: 'เช็กไม่ได้ ลองดูว่าต่อเน็ตอยู่ไหม',
  updateHistory: 'ประวัติการอัปเดต',
  hideUpdateHistory: 'ซ่อนประวัติการอัปเดต',
  getTheApp: 'ลง Holy Moo ในมือถือ',
  androidPage: 'หน้าดาวน์โหลด Android',
  iphoneWebApp: 'เว็บแอปสำหรับ iPhone',
  androidSteps:
    'Android: กด “ดาวน์โหลดแอป Android” แล้วเปิดไฟล์ มือถือจะถามว่าให้เบราว์เซอร์ “ติดตั้งแอปที่ไม่รู้จัก” ได้ไหม กดอนุญาตสำหรับไฟล์นี้ ในหน้าดาวน์โหลดมีทุกรุ่นให้เลือก',
  iphoneSteps: 'iPhone หรือ iPad: เปิดเว็บแอปใน Safari แตะแชร์ (รูปสี่เหลี่ยมมีลูกศรชี้ขึ้น) แล้วแตะเพิ่มไปยังหน้าจอโฮม',
  justUpdated: 'Holy Moo อัปเดตเป็นรุ่นล่าสุดให้เองแล้ว',
  downloadingUpdate: (percent) => `กำลังดาวน์โหลดรุ่นใหม่ ${percent}% เปิดแอปครั้งหน้าหรือพักแอปไว้ แอปจะเปลี่ยนเป็นรุ่นใหม่เอง`,
  newAndroidAppNeeded: 'อัปเดตนี้ต้องใช้แอป Android ตัวใหม่ กด “ดาวน์โหลดแอป Android” ด้านล่าง แล้วติดตั้งทับตัวนี้ได้เลย รายชื่อคนที่บันทึกไว้ยังอยู่ครบ',
  movingFromOldApp:
    'เคยลงแอป Android ก่อนวันที่ 17 ธันวาคม 2569? รายชื่อคนที่บันทึกไว้อยู่ใน Chrome ไม่ได้ย้ายไปแอปใหม่เอง ต้องย้ายครั้งเดียว: ในแอปตัวเก่า ไปที่ข้อมูลเกิดแล้วกดดาวน์โหลดทั้งหมด จากนั้นติดตั้งแอปใหม่ แล้วกดโหลดจากไฟล์ในแอปใหม่',
  jumpToGetTheApp: 'ลงแอปใน Android หรือ iPhone',
}
