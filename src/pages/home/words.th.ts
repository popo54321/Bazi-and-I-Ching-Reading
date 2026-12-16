// The Thai words of the Atlas home page. The English is in words.ts.
import type { HomePageWords } from './words.types.ts'

export const TH: HomePageWords = {
  theWest: 'ตะวันตก',
  astrologyNumerology: 'โหราศาสตร์ · เลขศาสตร์',
  india: 'อินเดีย',
  jyotish: 'भारत · โชฺยติษ',
  siam: 'สยาม',
  theMiddleKingdom: 'แผ่นดินจีน',
  korea: 'เกาหลี',
  japan: 'ญี่ปุ่น',
  anAtlasOfFate: 'แผนที่แห่งชะตา',
  chooseWhereToTravel: (_x, x2) => `${x2}เลือกดินแดนที่อยากไป แต่ละแห่งอ่านดวงของคุณตามแบบที่ครูของที่นั่นอ่าน`,
  startByGivingYour: 'เริ่มจากใส่ข้อมูลวันเกิด แล้วเลือกดินแดนบนแผนที่ เพื่ออ่านดวงตามแบบของที่นั่น',
  forEntertainmentOnlyThese: 'เพื่อความบันเทิงเท่านั้น ทุกอย่างคำนวณจากกฎของศาสตร์ดั้งเดิม แต่บอกไม่ได้ว่าอะไรจะเกิดขึ้นจริง',
  enterBirthDetails: 'ใส่ข้อมูลวันเกิด',
  mapOfTheTraditions: 'แผนที่สายศาสตร์ ตะวันตก อินเดีย สยาม แผ่นดินจีน เกาหลี และญี่ปุ่น',
  oracleIsleFortuneTelling: 'เกาะเสี่ยงทาย: ศาสตร์เสี่ยงทาย',
  oracleIsle: 'เกาะเสี่ยงทาย',
  fortuneTelling: 'เสี่ยงทาย 易',
  mareFortunae: 'ทะเลโชคชะตา',
  seaOfHeaven: 'ทะเลสวรรค์ 天海',
  hereTheStarsAre: 'ที่นี่มีคนอ่านดวงดาว',
  readings: (_en, name, xt) => `${xt}: อ่านดวงแบบ${name}`,
  chartsOfFateFrom: 'ดวงชะตาจากหกสายศาสตร์',
  whereToNext: 'ไปไหนต่อดี',
}
