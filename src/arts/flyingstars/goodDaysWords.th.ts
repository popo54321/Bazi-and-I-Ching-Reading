// Flying Stars feng shui's Good days words in Thai (see goodDaysWords.ts). Chinese terms stay
// in Chinese; directions and animals use the art's own Thai names.
import { OFFICER_TH, thActivity as act } from '../../core/almanac/almanac.ts'
import { addTerm, joinTermed, withTerm } from '../../calendar/gooddays/term.ts'
import { ANIMAL } from '../../calendar/gooddays/hours.th.ts'
import type { Branch } from '../../core/ganzhi/index.ts'
import { PALACE_TH as DIR_TH, STARS, type Palace, type Star } from '../../core/luoshu/index.ts'
import { thaiList as list } from '../../i18n/thai.ts'
import type { FlyingStarsGdWords, FsMansion } from './goodDaysWords.ts'
import { TH as FS } from './words.th.ts'

const semi = (xs: string[]) => xs.join(' · ')
const officer = (zh: string) => (OFFICER_TH[zh] ? `${zh} (${OFFICER_TH[zh]})` : zh)
const dir = (p: Palace) => `ทิศ${DIR_TH[p]}`
const dirs = (ps: Palace[]) => list(ps.map(dir))
const animal = (b: Branch) => ANIMAL[b]
const FS_NAME: Record<Star, string> = { 1: 'หนึ่งขาว', 2: 'สองดำ', 3: 'สามเขียวหยก', 4: 'สี่เขียว', 5: 'ห้าเหลือง', 6: 'หกขาว', 7: 'เจ็ดแดง', 8: 'แปดขาว', 9: 'เก้าม่วง' }
const ja2 = (s: Star) => STARS[s].ja.slice(0, 2)
const FS_WHY = {
  ruling: 'ดาวครองยุค 9',
  white: 'ดาวขาว',
  scholarGood: 'ดาวบัณฑิตและความรัก ดีสำหรับเรื่องนี้',
  scholar: 'ดาวบัณฑิตที่อ่อนโยน',
  quarrel: 'ดาววิวาท',
  robbery: 'ดาวโจร',
  sickness: 'ดาวโรค',
  five: 'ห้าเหลือง',
}

export const FLYINGSTARS_GD_TH: FlyingStarsGdWords = {
  star: (s) => `${ja2(s)} (${FS_NAME[s]})`,
  s9: (name) => `ดาวประจำวัน ${name}: ดาวครองยุค 9 (2024–2043) สว่างและเหมาะกับงานฉลอง`,
  white: (name) => `ดาวประจำวัน ${name}: หนึ่งในสามดาวขาว ดีกับเรื่องส่วนใหญ่`,
  s4Good: (name) => `ดาวประจำวัน ${name}: ดาวบัณฑิตและความรัก ดีสำหรับเรื่องนี้`,
  s4: (name) => `ดาวประจำวัน ${name}: ดาวอ่อนโยน หนุนการเรียนและความรัก`,
  s3: (name) => `ดาวประจำวัน ${name}: ดาววิวาท ทะเลาะและนินทากันง่าย`,
  s7: (name) => `ดาวประจำวัน ${name}: ดาวโจร ระวังเงินและข้อตกลง`,
  s2: (name) => `ดาวประจำวัน ${name}: ดาวโรค`,
  s5Block: (name) => `ดาวประจำวัน ${name}: ห้าเหลืองเข้ากลางผัง ห้ามขึ้นบ้านใหม่หรือเปิดหน้าดินวันนี้`,
  s5: (name) => `ดาวประจำวัน ${name}: ห้าเหลือง ดาวเคราะห์ที่หนักที่สุด`,
  officer: (zh) => `วัน${officer(zh)}`,
  breaker: (off) => `${off} (月破 วันแตกของเดือน): เลี่ยงการเริ่มเรื่องสำคัญ`,
  verdict: (off, reasons) => `${off}: ${semi(reasons)}`,
  goodOfficer: (off) => `${off}: เทพประจำวันฝ่ายดี`,
  closeOfficer: (off) => `${off}: ไม่ดีสำหรับเริ่มเรื่องใหม่`,
  nothing: 'ปฏิทินบอกว่าวันนี้ไม่เหมาะกับอะไรเลย',
  yearBreaker: (b, yb) => `歲破日 วันแตกของปี: กิ่งของวัน ${b} ชงกับ ${yb} ของปี เป็นวันร้ายที่สุดในรอบปี`,
  clashBirth: (b) => `วันนี้ชงกับกิ่งปีเกิดของคุณ ${b}`,
  affliction: { y5: 'ปี 五黃', y2: 'ปี 二黑', ySanSha: 'ปี 三煞', yBreak: '歲破', m5: 'เดือน 五黃', m2: 'เดือน 二黑', mBreak: '月破' },
  afflicted: (p, what) => `${dir(p)} (${list(what)})`,
  travelAvoid: (xs) => `ทิศที่มีดาวร้าย อย่ามุ่งหน้าไป: ${semi(xs)}`,
  houseAvoid: (xs) => `อย่าเปิดหน้าดิน ซ่อมแซม หรือย้ายไปทาง: ${semi(xs)}`,
  kuaClear: (kua, ds) => `ทิศดีตามเลขกัว ${kua} ของคุณที่ไม่มีดาวร้ายในเดือนนี้: ${list(ds.map((d) => `${dir(d.p)} (${FS.mansion[d.m].zh} ${FS.mansion[d.m].en})`))}`,
  kuaNone: (kua) => `ทิศดีทุกทิศตามเลขกัว ${kua} ของคุณมีดาวร้ายทับในเดือนนี้`,
  slotsNote:
    'ยามคู่ทั้งสิบสองของวันตามเวลานาฬิกา กับดาวเหินประจำยาม (時家紫白 เดินขึ้นหลังเหมายันและเดินลงหลังครีษมายัน) ให้คะแนนจากดาวนั้นเทียบกับเรื่องที่ทำ จากยามแตก (ยามที่ชงกิ่งของวัน) และจากการชงกับปีเกิดของคุณ ไม่มีเทพประจำยามที่เชื่อถือได้ จึงไม่ได้ใช้',
  hourWhy: FS_WHY,
  hourStar: (s, why) => `${ja2(s)} ${FS_WHY[why]}`,
  hourBreaker: (b) => `ยามแตก ชงกับวัน ${b}`,
  hourClashBirth: (b) => `ชงกับปีเกิดของคุณ ${b}`,
  hourLabel: (o) => `ยาม ${o.branch} (${animal(o.branch)}) ดาว ${o.star} ${ja2(o.star)}${o.late ? ' ยาม 子 ช่วงดึก นับเป็นของวันถัดไป' : o.branch === '子' ? ' ยาม 子 ช่วงต้น' : ''}`,
}

// ---------- Plain Thai ----------

const ziPart = (branch: Branch, part: -1 | 0 | 1, late: string) => (part === 1 ? ` ${late}` : branch === '子' ? ' ช่วงต้น' : '')
const MANSION: Record<FsMansion, string> = { shengQi: 'ความสำเร็จ', tianYi: 'สุขภาพ', yanNian: 'ความสัมพันธ์', fuWei: 'ความสงบ' }
const MANSION_ZH: Record<FsMansion, string> = { shengQi: '生氣', tianYi: '天醫', yanNian: '延年', fuWei: '伏位' }
const FS_WHY_PLAIN = {
  ruling: 'ดาวที่ดีที่สุดของยุคนี้',
  white: 'ดาวขาวที่ให้โชค',
  scholarGood: 'หนุนการเรียนและความรัก ดีกับเรื่องนี้',
  scholar: 'ดาวอ่อนโยนที่หนุนการเรียน',
  quarrel: 'ทำให้ทะเลาะกันง่าย',
  robbery: 'ระวังเสียเงินและของหาย',
  sickness: 'ระวังเจ็บป่วย',
  five: 'ดาวร้ายที่สุด',
}
const BAD_DIRS = 'ทิศที่มีดาวร้าย: 五黃 二黑 三煞 歲破 月破'

export const FLYINGSTARS_GD_PLAIN_TH: FlyingStarsGdWords = {
  ...FLYINGSTARS_GD_TH,
  star: (s: Star) => `${ja2(s)} ${FS_NAME[s]}`,
  s9: (name) => withTerm('ดาวประจำวันเป็นดาวที่ดีที่สุดของยุค 20 ปีนี้ เหมาะกับงานฉลอง', `ดาวประจำวัน ${name} ยุค 9 (2024–2043)`),
  white: (name) => withTerm('ดาวประจำวันเป็นหนึ่งในสามดาวขาวที่ให้โชค ดีกับเรื่องส่วนใหญ่', `ดาวประจำวัน ${name}`),
  s4Good: (name) => withTerm('ดาวประจำวันหนุนการเรียนและความรัก ดีกับเรื่องนี้', `ดาวประจำวัน ${name}`),
  s4: (name) => withTerm('ดาวประจำวันอ่อนโยน หนุนการเรียนและความรัก', `ดาวประจำวัน ${name}`),
  s3: (name) => withTerm('ดาวประจำวันทำให้ทะเลาะและนินทากันง่าย', `ดาวประจำวัน ${name}`),
  s7: (name) => withTerm('ดาวประจำวันนำการเสียเงินและของหาย ระวังเงินและข้อตกลง', `ดาวประจำวัน ${name}`),
  s2: (name) => withTerm('ดาวประจำวันนำความเจ็บป่วย', `ดาวประจำวัน ${name}`),
  s5Block: (name) => withTerm('ดาวประจำวันเป็นดาวร้ายที่สุดและอยู่กลางผัง ห้ามขึ้นบ้านใหม่หรือเปิดหน้าดินวันนี้', `ดาวประจำวัน ${name}`),
  s5: (name) => withTerm('ดาวประจำวันเป็นดาวร้ายที่หนักที่สุด', `ดาวประจำวัน ${name}`),
  officer: (zh) => `วัน${officer(zh)}`,
  breaker: (off) => withTerm('วันแตกของเดือน เลี่ยงการเริ่มเรื่องสำคัญ', off, '月破'),
  verdict: (off, reasons) => addTerm(joinTermed(reasons.map(fsPlainTh), ' · '), off),
  goodOfficer: (off) => withTerm('วันดีในรอบสิบสองวันของปฏิทิน', off),
  closeOfficer: (off) => withTerm('วันปิดในรอบสิบสองวันของปฏิทิน ไม่ดีกับการเริ่มเรื่องใหม่', off),
  yearBreaker: (b, yb) => withTerm('วันร้ายที่สุดในรอบปี เพราะวันนี้ขัดกับตัวปีเอง', `歲破日 วันแตกของปี ${b} ชง ${yb}`),
  clashBirth: (b) => withTerm('วันนี้ขัดกับปีเกิดของคุณ', `ชง ${b}`),
  affliction: { y5: 'ดาวร้ายที่สุดของปี', y2: 'ดาวเจ็บป่วยของปี', ySanSha: 'ทิศอันตรายของปี', yBreak: 'ขัดกับปี', m5: 'ดาวร้ายที่สุดของเดือน', m2: 'ดาวเจ็บป่วยของเดือน', mBreak: 'ขัดกับเดือน' },
  travelAvoid: (xs) => withTerm(`ทิศที่ไม่ควรมุ่งหน้าไป: ${xs.join(' · ')}`, BAD_DIRS),
  houseAvoid: (xs) => withTerm(`อย่าเปิดหน้าดิน ซ่อมแซม หรือย้ายไปทาง: ${xs.join(' · ')}`, BAD_DIRS),
  kuaClear: (kua, ds) => withTerm(`ทิศดีประจำตัวคุณที่ไม่มีดาวร้ายในเดือนนี้: ${list(ds.map((d) => `${dirs([d.p])} (${MANSION[d.m]})`))}`, `เลขกัว ${kua}: ${ds.map((d) => MANSION_ZH[d.m]).join(' ')}`),
  kuaNone: (kua) => withTerm('ทิศดีประจำตัวคุณทุกทิศมีดาวร้ายทับในเดือนนี้', `เลขกัว ${kua}`),
  slotsNote: withTerm('แบ่งวันเป็นช่วงละสองชั่วโมง แต่ละช่วงมีดาวของตัวเอง ให้คะแนนจากความหมายของดาวนั้นต่อเรื่องที่ทำ ดูว่ายามนั้นขัดกับวันหรือไม่ และขัดกับปีเกิดของคุณหรือไม่', '時家紫白 ดาวเหินประจำยาม'),
  hourWhy: FS_WHY_PLAIN,
  hourStar: (s, why) => withTerm(FS_WHY_PLAIN[why], `ดาว ${ja2(s)}`),
  hourBreaker: (b) => withTerm('ขัดกับวัน', `ยามแตก ${b}`),
  hourClashBirth: (b) => withTerm('ขัดกับปีเกิดของคุณ', `ชง ${b}`),
  hourLabel: (o) => withTerm(`ยาม${animal(o.branch)}${ziPart(o.branch, o.late ? 1 : 0, 'ช่วงดึก นับเป็นของวันถัดไป')}`, `${o.branch} ดาว ${o.star} ${ja2(o.star)}`),
}

/** คำตัดสินจากปฏิทินฮวงจุ้ย (words.th.ts) โดยเอาคำจีนออก */
function fsPlainTh(s: string): string {
  return s.replace(' แต่เป็นวันปิด (閉) ', ' แต่เป็นวันปิด ').replace(/^閉 วันปิด: /, 'วันปิด: ').replace(/^破 วันแตก \(月破\): /, 'วันแตกของเดือน: ').replace('เทพประจำวันดี แต่', 'วันดีในรอบสิบสองวัน แต่')
    .replace(/^ปฏิทินบอกว่า (.+) ทำได้(.*)$/, (_, ws: string, rest: string) => withTerm(`ปฏิทินบอกว่าวันนี้${list(ws.split(' ').map(act))}ได้${rest}`, `宜 ${ws}`))
    .replace(/^ปฏิทินให้เลี่ยง (.+)$/, (_, ws: string) => withTerm(`ปฏิทินให้เลี่ยง${list(ws.split(' ').map(act))}`, `忌 ${ws}`))
}
