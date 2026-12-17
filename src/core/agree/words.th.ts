// The Thai words of how the arts are combined. The English is in words.ts.
import { thaiList } from '../../i18n/thai.ts'
import { CUT } from './types.ts'
import type { AgreeWords } from './words.types.ts'

export const TH: AgreeWords = {
  verdict: { veryGood: 'ดีมาก', good: 'ดี', split: 'เห็นต่าง', mixed: 'กลาง ๆ', avoid: 'ควรเลี่ยง' },
  noView: 'ไม่มีความเห็น',
  topic: { work: 'การงาน', money: 'การเงิน', love: 'ความรัก', health: 'สุขภาพ', travel: 'การเดินทาง', study: 'การเรียน', home: 'บ้านและครอบครัว' },
  topicIn: { work: 'การงาน', money: 'การเงิน', love: 'ความรัก', health: 'สุขภาพ', travel: 'การเดินทาง', study: 'การเรียน', home: 'บ้านและครอบครัว' },
  match: { overall: 'ภาพรวม', talking: 'การพูดคุย', money: 'เรื่องเงิน', family: 'ครอบครัว', passion: 'ความดึงดูดใจ' },
  tradition: { chinese: 'จีน', japanese: 'ญี่ปุ่น', korean: 'เกาหลี', thaiIndian: 'ไทยและอินเดีย', western: 'ตะวันตก' },
  traditionNative: { chinese: '中華', japanese: '日本', korean: '한국', thaiIndian: 'ไทย · भारत', western: 'Western' },
  agreeCount: (agree, total) => (total === 1 ? 'มีสายเดียวที่ดูเรื่องนี้' : `${agree} ใน ${total} สายเห็นตรงกัน`),
  onlyOne: (t) => `มีแค่สาย${t}ที่ดูเรื่องนี้`,
  forPurpose: (v, p) =>
    ({
      veryGood: `ดีมากสำหรับ${p}`,
      good: `ดีสำหรับ${p}`,
      split: `แต่ละสายเห็นไม่ตรงกันเรื่อง${p}`,
      mixed: `ไม่ดีไม่ร้ายสำหรับ${p}`,
      avoid: `ควรเลี่ยงสำหรับ${p}`,
    })[v],
  noViewFor: (p) => `ไม่มีสายไหนดูเรื่อง${p}`,
  fromTopics: ({ good, split, avoid, mixed }) => {
    const parts = [good.length ? `ดีเรื่อง${thaiList(good)}` : '', split.length ? `ยังไม่ชัดเรื่อง${thaiList(split)}` : '', avoid.length ? `ไม่ใช่วันของ${thaiList(avoid)}` : ''].filter(Boolean)
    if (!parts.length) return mixed.length ? 'วันธรรมดา ไม่มีเรื่องไหนเด่น' : 'ไม่มีสายไหนดูวันนี้'
    return parts.join(' ')
  },
  mostlySplit: 'แต่ละสายเห็นไม่ตรงกันเกือบทุกเรื่อง',
  splitLine: (yes, no) => `สาย${thaiList(yes)}ว่าดี ส่วนสาย${thaiList(no)}ว่าไม่ดี`,
  saysYes: (t, why) => `สาย${t}ว่าดี${why ? `: ${why}` : ''}`,
  saysNo: (t, why) => `สาย${t}ว่าไม่ดี${why ? `: ${why}` : ''}`,
  settled: (own, others) => `ตัดสินตามสายที่คุณถือ คือสาย${own}${others.length ? ` ส่วนสาย${thaiList(others)}มองกลับกัน` : ''}`,
  follow: (t) => `ถือตามสาย${t}`,
  nearestDay: (d) => `วันดีที่ใกล้ที่สุดที่ไม่มีสายไหนค้าน: ${d}`,
  noNearestDay: (n) => `อีก ${n} วันข้างหน้าไม่มีวันดีที่ทุกสายยอมรับ`,
  noNearestMonth: 'เดือนถัดไปในหน้านี้ไม่มีเดือนดีที่ทุกสายยอมรับ',
  nearestMonth: (m) => `เดือนดีที่ใกล้ที่สุดที่ไม่มีสายไหนค้าน: ${m}`,
  firmHead: 'มีข้อห้าม',
  firmNote: 'มีสองสาย (หรือสายที่คุณถือ) ห้ามเรื่องนี้ไว้ ผลรวมจึงไม่เกินกลาง ๆ ไม่ว่าสายอื่นจะว่าอย่างไร',
  firmSoft: 'มีสายเดียวที่ห้าม นับเป็นเสียงค้านหนักของสายนั้น แต่ไม่ได้กดผลรวมลงเอง',
  firmBy: (art) => `${art}มีข้อห้ามเรื่องนี้`,
  whereHead: 'เรื่องไหนเห็นตรงกัน เรื่องไหนเห็นต่าง',
  whereHelp: '👍 ว่าดี 👎 ว่าไม่ดี — กลาง ๆ แตะแถวไหนก็ได้เพื่อดูว่าแต่ละสายและแต่ละศาสตร์ว่าอย่างไร',
  tapHint: 'แตะเพื่อดูรายละเอียด',
  rowFor: (p) => p,
  tradSays: (s) => (s >= CUT.strong ? 'ว่าดีมาก' : s >= CUT.good ? 'ว่าดี' : s <= -CUT.strong ? 'ว่าไม่ดีเลย' : s <= CUT.avoid ? 'ว่าไม่ดี' : 'กลาง ๆ'),
  artSays: (s) => (s == null ? 'ไม่มีความเห็น' : s >= 1.5 ? 'ว่าดีมาก' : s >= 0.5 ? 'ว่าดี' : s <= -1.5 ? 'ว่าไม่ดีเลย' : s <= -0.5 ? 'ว่าไม่ดี' : 'กลาง ๆ'),
  halfMood: 'นับครึ่งเดียว เพราะให้อารมณ์เดียวทั้งวัน',
  halfHour: 'นับครึ่งเดียว เพราะไม่รู้เวลาเกิด',
  double: (why) => `นับสองเท่า: ${why}`,
  forPurposeWhy: 'สายนี้ขึ้นชื่อเรื่องนี้',
  ownWhy: 'สายที่คุณถือ',
  pickerLabel: 'คุณถือสายไหนมากที่สุด',
  pickerNone: 'ไม่ได้ถือสายไหน ให้น้ำหนักเท่ากัน',
  pickerHelp: 'สายที่คุณถือจะนับสองเท่า และถ้าแต่ละสายเห็นต่างกัน จะตัดสินตามสายนี้ ข้อห้ามของสายนี้จะกดผลไว้ไม่เกินกลาง ๆ และข้อห้ามทุกข้อจะขึ้นเตือนเสมอไม่ว่าเลือกสายไหน',
  pickerNote: (t) => `คุณถือสาย${t} สายนี้นับสองเท่าและใช้ตัดสินเมื่อเห็นต่างกัน`,
  hideSplit: 'ซ่อนวันที่เห็นต่างกัน',
  splitOn: (ts) => `เห็นต่างเรื่อง${thaiList(ts)}`,
  splitBadge: 'เห็นต่าง',
  calendarKey: 'มุมสองสีคือวันที่แต่ละสายเห็นไม่ตรงกัน',
  monthSides: (topic, yes, no) => `${topic}: สาย${thaiList(yes)}มองว่าเดือนนี้ดี ส่วนสาย${thaiList(no)}มองว่าหนัก`,
  matchSplit: 'แต่ละสายเห็นต่างกันในเรื่องนี้ เลยแสดงไว้ทั้งสองฝ่าย เรื่องคู่ไม่ตัดสินตามสายที่คุณถือ',
  splitHour: 'เห็นต่าง',
}
