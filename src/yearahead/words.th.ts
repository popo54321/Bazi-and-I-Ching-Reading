// The Year ahead page's month and date texts in Thai, the same shape as EN in
// words.ts. Years stay in the Western count. Each art's terms come from that
// art's own Thai word set, so the page reads the same as the art's reading.
import type { YMD } from '../calendar/gooddays/types'
import type { Verdict } from '../shared/flow'
import type { Element, TenGod } from '../shared/ganzhi'
import { thaiList } from '../i18n/thai'
import { ELEMENT, TH as BAZI_TH } from '../reading/baziWords.th'
import { TH as NINESTAR_TH } from '../systems/ninestar/words.th'
import { PALACE_TH } from '../systems/ziwei/texts.th'
import { PERSONAL_MONTH_TH, PERSONAL_YEAR_TH } from '../systems/numerology/texts.th'
import { TH as THAI_TH } from '../systems/thai/words.th'
import { TH as WESTERN_TH } from '../systems/western/words.th'
import type { Samjae, Strength, ThaiPoint, YaWords } from './words'

const MONTHS = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม']
const SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']
const date = (d: YMD) => `${d.day} ${SHORT[d.month - 1]} ${d.year}`
const list = thaiList

/** The Vimshottari lords as Thai astrologers name them. */
const GRAHA: Record<string, string> = {
  Sun: 'ดาวอาทิตย์', Moon: 'ดาวจันทร์', Mars: 'ดาวอังคาร', Mercury: 'ดาวพุธ', Jupiter: 'ดาวพฤหัสบดี',
  Venus: 'ดาวศุกร์', Saturn: 'ดาวเสาร์', Rahu: 'ราหู', Ketu: 'เกตุ',
}
const graha = (g: string) => GRAHA[g] ?? g
const STRENGTH: Record<Strength, string> = { strong: 'มีกำลัง', mixed: 'กำลังปานกลาง', weak: 'อ่อนกำลัง' }
const VERDICT: Record<Verdict, string> = { favourable: 'ปีที่เป็นคุณ', mixed: 'ปีกลาง ๆ มีทั้งดีและไม่ดี', challenging: 'ปีที่ต้องระวัง' }
const theme = (g: TenGod) => BAZI_TH.rolePlain[g].theme

const SAMJAE: Record<Samjae, string> = {
  들삼재: 'ปีแรกในสามปีที่ต้องระวังของคุณ (들삼재 ขาเข้า)',
  눌삼재: 'ปีกลางในสามปีที่ต้องระวังของคุณ (눌삼재 ขาอยู่)',
  날삼재: 'ปีสุดท้ายในสามปีที่ต้องระวังของคุณ (날삼재 ขาออก)',
}

/** A planet or point in the Western chart, with the career point spelt out. */
const westernPoint = (b: string) => (b === 'Midheaven' ? 'จุดกลางฟ้า (จุดการงาน)' : WESTERN_TH.point[b as keyof typeof WESTERN_TH.point])
const thaiPoint = (x: ThaiPoint) => (x === 'ascendant' ? 'ลัคนา' : THAI_TH.body(x))

export const TH: YaWords = {
  months: MONTHS,
  date,
  monthLabel: (y, m) => `${MONTHS[m - 1]} ${y}`,
  art: {
    bazi: { name: 'ดวงจีน', how: 'เทียบเสาเดือนแบบจีนแต่ละเดือนกับดวงของคุณ' },
    vedic: { name: 'ฮินดู', how: 'ดูว่าคุณอยู่ในมหาทศาและอันตรทศาของดาวดวงไหน (วิมโศตรีทศา)' },
    western: { name: 'ตะวันตก', how: 'ดูดาวพฤหัสบดีถึงดาวพลูโตที่เดินมาทำมุมกับดาวอาทิตย์ ดาวจันทร์ ดาวเคราะห์ใกล้ตัว ลัคนา และจุดกลางฟ้าของคุณ' },
    ninestar: { name: 'เก้าดาว', how: 'ดูว่าดาวประจำตัวของคุณไปอยู่ตำแหน่งไหนในผังของเดือน' },
    ziwei: { name: 'จื่อเวย', how: 'ดูตำหนักประจำเดือนในดวงของคุณ และนับวันดีกับวันที่ต้องระวัง' },
    numerology: { name: 'เลขศาสตร์', how: 'ใช้เลขเดือนส่วนตัวของคุณ' },
    thai: { name: 'ไทย', how: 'ดูดาวจรที่ไปกระทบดวงกำเนิดของคุณ' },
    saju: { name: 'เกาหลี', how: 'ดูปี 삼재 สามปีที่ต้องระวัง' },
  },

  bazi: {
    line: (a, s) => {
      const stem = theme(a.stemTenGod)
      const branch = theme(a.branchTenGod)
      const themes = stem === branch ? stem : `${stem} ส่วนเรื่องรองลงมาคือ${branch}`
      const why: string[] = []
      const weigh = (el: Element, part: string) => {
        if (s.favourable.includes(el)) why.push(`ธาตุ${ELEMENT[el]}ของ${part}เป็นคุณ`)
        else if (s.unfavourable.includes(el)) why.push(`ธาตุ${ELEMENT[el]}ของ${part}ไม่เป็นคุณ`)
      }
      weigh(a.stemElement, 'ก้านฟ้า')
      weigh(a.branchElement, 'กิ่งดิน')
      for (const r of a.relations)
        if (r.type === 'clash') why.push(`ชงกับกิ่งเสา${list(r.with.map((k) => BAZI_TH.pillarCap[k as keyof typeof BAZI_TH.pillarCap] ?? k))}ของคุณ (${r.chars ?? r.detail.split(' ')[0]} ${r.zh})`)
      const shown = why.slice(0, 2)
      return `เรื่องเด่นคือ${themes}${shown.length ? ` ในดวงคุณ ${list(shown)}` : ''}`
    },
    monthTitle: (gz) => `เดือน ${gz} เริ่มราววันที่ 6`,
    yearTitle: (gz) => `เข้าปี ${gz} (立春)`,
    yearText: (line, verdict) => `${line} ปีนี้นับเป็น${VERDICT[verdict]}สำหรับคุณ`,
    luckTitle: (stem, branch) => `เข้าวัยจรสิบปีใหม่ ${stem}${branch}`,
    luckText: (god, line) => `สิบปีข้างหน้านำ${theme(god)}มาให้ ${line}`,
  },
  vedic: {
    monthTitle: (maha, antar) => (maha === antar ? `ช่วง${graha(maha)}` : `ช่วง${graha(maha)}–${graha(antar)}`),
    monthText: (o) =>
      o.maha === o.antar
        ? `อันตรทศาแรกในมหาทศา${graha(o.maha)}ของคุณ ไปจนถึง ${date(o.until)} ${graha(o.maha)}ในดวงคุณ${STRENGTH[o.ms]}`
        : `อันตรทศา${graha(o.antar)}ในมหาทศา${graha(o.maha)}ของคุณ ไปจนถึง ${date(o.until)} ${graha(o.antar)}ในดวงคุณ${STRENGTH[o.as]} ส่วน${graha(o.maha)}${STRENGTH[o.ms]}`,
    mahaTitle: (lord) => `เข้ามหาทศา${graha(lord)}`,
    mahaText: (lord, years) => `ตามการนับวิมโศตรี ${graha(lord)}คุมชีวิตคุณไปอีก ${years} ปี`,
    antarTitle: (maha, antar) => `เข้าอันตรทศา${graha(maha)}–${graha(antar)}`,
    antarText: (lord, months, s) => `${graha(lord)}คุมบรรยากาศไปอีก ${months} เดือน และในดวงคุณดาวนี้${STRENGTH[s]}`,
  },
  western: {
    hit: (a) => {
      const verb = a.name === 'Conjunction' || a.name === 'Opposition' ? WESTERN_TH.aspectName[a.name] : `ทำมุม${WESTERN_TH.aspectName[a.name]}กับ`
      return `${westernPoint(a.a)}จร${verb}${westernPoint(a.b)}ของคุณ`
    },
    title: (first) => first,
    text: (names, more) => `${list(names)}${more > 0 ? ` และยังมีมุมที่เบากว่านี้อีก ${more} มุม` : ''}`,
    noneTitle: 'ไม่มีดาวเดินช้าทำมุมสำคัญ',
    noneText: 'เดือนนี้ดาวเดินช้าไม่ได้ทำมุมใกล้กับดาวส่วนตัวของคุณ เดือนนี้จึงไปตามแรงของคุณเอง',
    returnTitle: (body) => (body === 'Jupiter' ? 'ดาวพฤหัสบดีกลับมาที่เดิม' : 'ดาวเสาร์กลับมาที่เดิม'),
    returnText: (body) =>
      body === 'Jupiter'
        ? 'ดาวพฤหัสบดีกลับมาอยู่ตรงที่เคยอยู่ตอนคุณเกิด ราวทุก 12 ปี เป็นรอบใหม่ของการเติบโตและโอกาส'
        : 'ดาวเสาร์กลับมาอยู่ตรงที่เคยอยู่ตอนคุณเกิด ราวทุก 29 ปี เป็นช่วงทบทวนชีวิต และรับผิดชอบแบบผู้ใหญ่ในอีกขั้นหนึ่ง',
    birthdayTitle: 'วันเกิดของคุณ (ดาวอาทิตย์กลับที่เดิม)',
    birthdayText: 'ดาวอาทิตย์กลับมาตรงที่เคยอยู่ตอนคุณเกิด ปีทางโหราศาสตร์ของคุณเริ่มรอบใหม่',
    retroTitle: 'ดาวพุธถอยหลัง',
    retroText: (until) => `ไปจนถึง ${date(until)} ตรวจสัญญา แผนเดินทาง และข้อความให้ดีอีกรอบ เป็นช่วงที่เหมาะกับการทบทวนและเก็บงานให้จบ`,
  },
  ninestar: {
    monthTitle: (p) => `ดาวของคุณอยู่ตำแหน่ง${NINESTAR_TH.palace[p]}: ${NINESTAR_TH.periodPlain[p].short}`,
    monthText: (p) => NINESTAR_TH.periodPlain[p].text,
    yearTitle: (p) => `เข้าปีใหม่ของเก้าดาว: ดาวของคุณย้ายไปตำแหน่ง${NINESTAR_TH.palace[p]}`,
    yearText: (p) => `ทั้งปีเป็น${NINESTAR_TH.periodPlain[p].short} ${NINESTAR_TH.periodPlain[p].text}`,
  },
  ziwei: {
    monthTitle: (name) => `ตำหนักประจำเดือน: ${name} (ตำหนัก${PALACE_TH[name].en})`,
    monthText: (name, good, caution) => `เดือนจันทรคตินี้ ${PALACE_TH[name].period} มีวันดี ${good} วัน และวันที่ต้องระวัง ${caution} วัน`,
    yearTitle: (name) => `ตรุษจีน: ปีนี้ตกที่ตำหนัก${PALACE_TH[name].en} (${name}) ของคุณ`,
    yearText: (name) => `ทั้งปี ${PALACE_TH[name].period}`,
  },
  numerology: {
    monthTitle: (shown) => `เลขเดือนส่วนตัว ${shown}`,
    monthText: (n) => `เดือนนี้เหมาะจะ${PERSONAL_MONTH_TH[n]}`,
    yearTitle: (shown, n) => `เลขปีส่วนตัว ${shown}: ${PERSONAL_YEAR_TH[n].theme}`,
    yearText: (n) => PERSONAL_YEAR_TH[n].text,
  },
  saju: {
    title: (kind) => `ปี 삼재: ${kind}`,
    text: (stem, branch, kind) => `ตั้งแต่ 입춘 ปี ${stem}${branch} เป็น${SAMJAE[kind]} ตามธรรมเนียมเกาหลี ปีแบบนี้ให้เริ่มเรื่องใหญ่แต่พอดีและเตรียมตัวให้พร้อม`,
  },
  thai: {
    title: (n) => `ดาวจรกระทบดวง ${n} ครั้ง`,
    trigger: (o) => {
      const hits = [
        { verb: 'กุม', pts: o.joins.map(thaiPoint) },
        { verb: 'เล็ง', pts: o.faces.map(thaiPoint) },
      ]
        .filter((g) => g.pts.length)
        .map((g) => `${g.verb}${list(g.pts)}ของคุณ`)
      const days = o.from.month === o.to.month ? `${o.from.day} ถึง ${date(o.to)}` : `${date(o.from)} ถึง ${date(o.to)}`
      return `${THAI_TH.body(o.body)}ใน${THAI_TH.sign(o.sign)} ${hits.join(' และ')} (${days}) กระทบเรื่อง${list(o.houses.map((x) => THAI_TH.houseLower(x)))}`
    },
    join: (xs) => xs.join(' '),
  },
}
