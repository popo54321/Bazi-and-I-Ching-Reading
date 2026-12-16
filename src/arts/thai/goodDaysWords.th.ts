// Thai astrology's Good days words in Thai, normal and plain (see goodDaysWords.ts).
import { termOf, textOf, withTerm } from '../../calendar/gooddays/term.ts'
import { DAY_TH as DAY } from '../../calendar/gooddays/weekdays.ts'
import { thaiList as list } from '../../i18n/thai.ts'
import { DAY_PLANET_TH, S, type DayPlanet } from './thai.ts'
import { TH as THAI } from './words.th.ts'
import type { ThaiGdWords } from './goodDaysWords.ts'

const reukText = (r: S.ReukGroup) => THAI.reuk[r].replace(/^ฤกษ์ของ\S+\s*/, '')

export const THAI_GD_TH: ThaiGdWords = {
  thongchai: 'วันธงชัย วันดีที่สุดของปีนี้สำหรับเริ่มงาน',
  athibodi: 'วันอธิบดี เหมาะกับรับตำแหน่งและติดต่อผู้ใหญ่',
  ubatBlock: 'วันอุบาทว์ของปีนี้ ตำราห้ามทำงานมงคล',
  ubat: 'วันอุบาทว์ของปีนี้',
  lokaBlock: 'วันโลกาวินาศ วันร้ายที่สุดของปีนี้สำหรับเริ่มสิ่งใหม่',
  loka: 'วันโลกาวินาศของปีนี้',
  goodDithi: (names) => `ดิถีดี: ${list(names)}`,
  banBlock: (names) => `วันนี้ตำราห้ามงานมงคล: ${list(names)}`,
  ban: (names) => `วันต้องห้ามตามตำรา: ${list(names)}`,
  badDithi: (names) => `ดิถีร้าย: ${list(names)}`,
  akkhaniroth: (th) => `ดิถีอัคนิโรธ วันนี้ตำราห้าม${th}`,
  kalakiniBlock: (wd) => `${DAY[wd]}เป็นวันกาลกิณีของคุณตามทักษา เลี่ยงเรื่องสำคัญทุกอย่าง`,
  kalakini: (wd) => `${DAY[wd]}เป็นวันกาลกิณีของคุณ`,
  placeServes: (wd, place) => `${DAY[wd]}เป็นวัน${place}ของคุณ (${THAI.taksa[place].en}: ${THAI.taksa[place].text}) ช่วยเรื่องนี้ได้`,
  placeGood: (wd, place) => `${DAY[wd]}เป็นวัน${place}ของคุณ (${THAI.taksa[place].en})`,
  holyPrayer: 'วันพระ วันที่ดีที่สุดสำหรับทำบุญ สวดมนต์ และไปวัด',
  holyAvoid: 'วันพระ ธรรมเนียมเลี่ยงเรื่องนี้ในวันพระ เพราะพระสงฆ์มีกิจของท่าน',
  noWedWednesday: 'ธรรมเนียมห้ามแต่งงานวันพุธ เพราะดาวพุธไม่นิ่ง แต่ชีวิตคู่ควรยั่งยืน',
  samrot7: (friday) => `สมรส 7: เลี่ยงแต่งงานวันขึ้นหรือแรม 7 ค่ำ${friday ? ' โดยเฉพาะถ้าตรงกับวันศุกร์' : ''}`,
  riangmon: 'ดิถีเรียงหมอน วันแต่งงานตามธรรมเนียม',
  noMoveSaturday: 'ธรรมเนียมห้ามขึ้นบ้านใหม่วันเสาร์',
  noHaircutWednesday: 'ธรรมเนียมห้ามตัดผมวันพุธ',
  noCremationFriday: 'ธรรมเนียมห้ามเผาศพวันศุกร์',
  phaophi15: 'เผาผี 15: เลี่ยงเผาศพวัน 15 ค่ำ',
  reukSuits: (r) => `ช่วงเช้าดวงจันทร์ให้${S.REUK_TH[r]} (${THAI.reuk[r]}) เหมาะกับเรื่องนี้`,
  reukHarsh: (r) => `ช่วงเช้าดวงจันทร์ให้${S.REUK_TH[r]} (${THAI.reuk[r]}) เป็นหนึ่งในสามฤกษ์ร้าย`,
  reukPlain: (r) => `ช่วงเช้าดวงจันทร์ให้${S.REUK_TH[r]} (${THAI.reuk[r]})`,
  best: (o) => `${o.from}–${o.to} (ยาม${o.night ? 'กลางคืน' : 'กลางวัน'}ที่ ${o.index} ดาว${DAY_PLANET_TH[o.planet]}เป็นเจ้ายาม${o.why.length ? `: ${list(o.why)}` : ''})`,
  yourPlanet: (place) => `ดาว${place}ของคุณ`,
  kalakiniPlanet: 'ดาวกาลกิณีของคุณ',
  reukName: (r) => S.REUK_TH[r],
  harsh: (r) => `${S.REUK_TH[r]} ซึ่งเป็นฤกษ์ร้าย`,
  watchLabel: (o) => `ยาม${o.night ? 'กลางคืน' : 'กลางวัน'}ที่ ${o.index} (ดาว${DAY_PLANET_TH[o.planet as DayPlanet]})${o.prevWeekday !== null ? ` ของคืน${DAY[o.prevWeekday]}` : ''}`,
  slotsNote:
    'ยามอัฐกาล กลางวันแปดยามเริ่ม 06:00 กลางคืนแปดยามเริ่ม 18:00 ยามละชั่วโมงครึ่ง แต่ละยามมีดาวเป็นเจ้ายาม ให้คะแนนจากทักษาของคุณและฤกษ์ของดวงจันทร์ ก่อน 06:00 ยังนับเป็นยามกลางคืนของวันก่อนตามแบบไทย',
}

export const THAI_GD_PLAIN_TH: ThaiGdWords = {
  ...THAI_GD_TH,
  thongchai: withTerm('วันในสัปดาห์ที่ดีที่สุดของปีนี้ เหมาะกับการเริ่มงาน', 'วันธงชัย'),
  athibodi: withTerm('เหมาะกับรับตำแหน่ง และติดต่อเจ้านายหรือผู้ใหญ่', 'วันอธิบดี'),
  ubatBlock: withTerm('วันร้ายประจำปีนี้ ตำราห้ามจัดงานแต่ง เปิดกิจการ และงานมงคลอื่น', 'วันอุบาทว์'),
  ubat: withTerm('วันร้ายประจำปีนี้', 'วันอุบาทว์'),
  lokaBlock: withTerm('วันที่ร้ายที่สุดของปีนี้สำหรับเริ่มเรื่องใหม่', 'วันโลกาวินาศ'),
  loka: withTerm('วันไม่ดีประจำปีนี้', 'วันโลกาวินาศ'),
  goodDithi: (names) => withTerm('ค่ำนี้เป็นวันดีตามตำรา', `ดิถี ${list(names)}`),
  banBlock: (names) => withTerm('ตำราห้ามจัดงานมงคลในค่ำนี้', list(names)),
  ban: (names) => withTerm('ค่ำนี้ตำราห้ามไว้', list(names)),
  badDithi: (names) => withTerm('ค่ำนี้ไม่ดีตามตำรา', `ดิถี ${list(names)}`),
  akkhaniroth: (th) => withTerm(`ตำราห้าม${th}ในวันนี้`, 'ดิถีอัคนิโรธ'),
  kalakiniBlock: (wd) => withTerm(`${DAY[wd]}เป็นวันอัปมงคลของคนที่เกิดวันเดียวกับคุณ เลี่ยงเรื่องสำคัญทุกอย่าง`, 'วันกาลกิณี ตามทักษา'),
  kalakini: (wd) => withTerm(`${DAY[wd]}เป็นวันอัปมงคลของคุณ`, 'วันกาลกิณี'),
  placeServes: (wd, place) => withTerm(`${DAY[wd]}ให้${THAI.taksa[place].text}กับคุณ ช่วยเรื่องนี้ได้`, `วัน${place} ตามทักษา`),
  placeGood: (wd, place) => withTerm(`${DAY[wd]}เป็นวันดีของคุณ (${THAI.taksa[place].en})`, `วัน${place} ตามทักษา`),
  samrot7: (friday) => withTerm(`เลี่ยงแต่งงานวันขึ้นหรือแรม 7 ค่ำ${friday ? ' โดยเฉพาะถ้าตรงกับวันศุกร์' : ''}`, 'สมรส 7'),
  riangmon: withTerm('วันแต่งงานตามธรรมเนียม', 'ดิถีเรียงหมอน'),
  phaophi15: withTerm('เลี่ยงเผาศพวัน 15 ค่ำ', 'เผาผี 15'),
  reukSuits: (r) => withTerm(`ดวงจันทร์ช่วงเช้าเข้ากับเรื่องนี้ ${reukText(r)}`, S.REUK_TH[r]),
  reukHarsh: (r) => withTerm(`ดวงจันทร์ช่วงเช้าอยู่ตำแหน่งร้าย ${reukText(r)}`, `${S.REUK_TH[r]} ฤกษ์ร้าย`),
  reukPlain: (r) => withTerm(`ดวงจันทร์ช่วงเช้า ${reukText(r)}`, S.REUK_TH[r]),
  best: (o) =>
    withTerm(`${o.from}–${o.to}${o.why.length ? `: ${list(o.why.map(textOf))}` : ''}`, `ยามอัฐกาล ยาม${o.night ? 'กลางคืน' : 'กลางวัน'}ที่ ${o.index} ดาว${DAY_PLANET_TH[o.planet]}`, ...o.why.map(termOf)),
  yourPlanet: (place) => withTerm(`ดาวประจำช่วงนี้ดีกับคุณ (${THAI.taksa[place].en})`, `ดาว${place}`),
  kalakiniPlanet: withTerm('ดาวประจำช่วงนี้เป็นดาวอัปมงคลของคุณ', 'ดาวกาลกิณี'),
  reukName: (r) => withTerm(`ดวงจันทร์${reukText(r).split(' ')[0]}`, S.REUK_TH[r]),
  harsh: (r) => withTerm('ดวงจันทร์อยู่ตำแหน่งร้าย', `${S.REUK_TH[r]} ฤกษ์ร้าย`),
  watchLabel: (o) =>
    withTerm(`ช่วง${o.night ? 'กลางคืน' : 'กลางวัน'}ที่ ${o.index}${o.prevWeekday !== null ? ` ของคืน${DAY[o.prevWeekday]}` : ''}`, `ยาม${o.night ? 'กลางคืน' : 'กลางวัน'} ดาว${DAY_PLANET_TH[o.planet]}`),
  slotsNote: withTerm(
    'แบ่งวันเป็นช่วงละชั่วโมงครึ่ง กลางวันแปดช่วงเริ่ม 06:00 กลางคืนแปดช่วงเริ่ม 18:00 ให้คะแนนแต่ละช่วงจากวันเกิดของคุณและดวงจันทร์ ก่อน 06:00 ยังนับเป็นคืนของวันก่อนตามแบบไทย',
    'ยามอัฐกาล ทักษา ฤกษ์',
  ),
}
