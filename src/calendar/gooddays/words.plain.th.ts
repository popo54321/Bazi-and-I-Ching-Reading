// ภาษาไทยแบบเข้าใจง่ายสำหรับหน้าหาฤกษ์ (ROADMAP 8e). Same shape as TH in words.th.ts: every
// reason, note and label leads with everyday Thai, and the art's own term follows after the
// TERM mark (term.ts) for the screen to show in small grey type. Entries left as TH were
// plain already. Today and the other pages keep using TH, so their text does not change.
import type { Branch, PillarName } from '../../core/ganzhi'
import type { Role } from '../purposes'
import { THAI_GD_PLAIN_TH } from '../../arts/thai/goodDaysWords.th'
import { NINESTAR_GD_PLAIN_TH } from '../../arts/ninestar/goodDaysWords.th'
import { FLYINGSTARS_GD_PLAIN_TH } from '../../arts/flyingstars/goodDaysWords.th'
import { NUMEROLOGY_GD_PLAIN_TH } from '../../arts/numerology/goodDaysWords.th'
import type { GoodDaysWords } from './words'
import { ANIMAL, EL, TH, acts, god, list, officer } from './words.th'
import { joinTermed, pt, termOf, textOf, withTerm } from './term'
import { WESTERN_GD_PLAIN_TH } from '../../arts/western/goodDaysWords.plain.th'
import { VEDIC_GD_PLAIN_TH } from '../../arts/vedic/goodDaysWords.plain.th'
import { ZIWEI_GD_PLAIN_TH } from '../../arts/ziwei/goodDaysWords.plain.th'
import { SAJU_GD_PLAIN_TH } from '../../arts/saju/goodDaysWords.plain.th'

const godTerm = (lucky: boolean, g: string) => `${lucky ? '黃道 ทางเหลือง' : '黑道 ทางดำ'} ${god(g)}`
const ziPart = (branch: Branch, part: -1 | 0 | 1, late: string) => (part === 1 ? ` ${late}` : branch === '子' ? ' ช่วงต้น' : '')

const ROLE: Record<Role, string> = { Wealth: 'เรื่องเงิน', Output: 'ไอเดียและผลงาน', Influence: 'ตำแหน่งและอำนาจ', Resource: 'คนช่วยเหลือและการเรียนรู้', Companion: 'เพื่อนและพวกพ้อง' }
const PILLAR: Record<PillarName, string> = { year: 'ปีเกิด', month: 'เดือนเกิด', day: 'วันเกิด', hour: 'เวลาเกิด' }

export const PLAIN_TH: GoodDaysWords = {
  ...TH,
  comma: (xs) => withTerm(list(xs.map(textOf)), ...xs.map(termOf)),
  semi: (xs) => joinTermed(xs, ' · '),

  chinese: {
    ...TH.chinese,
    pathHour: (lucky, g) => withTerm(lucky ? 'ยามดีตามปฏิทินจีน' : 'ยามไม่ดีตามปฏิทินจีน', godTerm(lucky, g)),
    clashDay: withTerm('ขัดกับตัววันเอง', '日破'),
    clashMyDay: (b) => withTerm('ขัดกับดวงเกิดของคุณ', `ชงกิ่งวัน ${b}`),
    clashMyYear: (b) => withTerm('ขัดกับปีเกิดของคุณ', `ชงกิ่งปี ${b}`),
    hourLabel: (stem, branch, part) => withTerm(`ยาม${ANIMAL[branch]}${ziPart(branch, part, 'ช่วงดึก นับเป็นของวันถัดไป')}`, `${stem}${branch}`),
    bestWhy: (f) => [
      ...(f.lucky ? [withTerm('ยามดี', `黃道 ${god(f.god)}`)] : []),
      ...(f.fits.length ? [`เหมาะกับ${acts(f.fits)}`] : []),
      ...(f.el ? [`ธาตุ${EL[f.el]}ของยามนี้ช่วยคุณ`] : []),
    ],
    best: (range, gz, why) => withTerm(`${range}${why.length ? `: ${list(why.map(textOf))}` : ''}`, `ยาม ${gz}`, ...why.map(termOf)),
    slotsNote: (chart) => withTerm(`แบ่งวันเป็นช่วงละสองชั่วโมง ให้คะแนนจากยามดียามร้ายในปฏิทินจีน${chart ? ' และดวงเกิดของคุณ' : ''}`, '時辰 ยามทางเหลืองและทางดำ'),
    dayPillar: () => '',
    day: (f) => {
      const reasons: string[] = []
      const warnings: string[] = []
      if (f.nothing) warnings.push(withTerm('ปฏิทินจีนว่าวันนี้ไม่เหมาะกับเรื่องสำคัญเลย', '诸事不宜'))
      if (f.suits.length) reasons.push(withTerm(`ปฏิทินจีนว่าวันนี้เหมาะกับ${acts(f.suits)}`, `宜 ${f.suits.join(' ')}`))
      if (f.avoid.length) warnings.push(withTerm(`ปฏิทินจีนให้เลี่ยง${acts(f.avoid)}วันนี้`, `忌 ${f.avoid.join(' ')}`))
      if (f.yellow) reasons.push(withTerm('วันดีตามปฏิทินจีน', godTerm(true, f.god)))
      else warnings.push(withTerm('วันไม่ดีตามปฏิทินจีน', godTerm(false, f.god)))
      const off = `建除 ${officer(f.officer)}`
      if (f.officerGood === true) reasons.push(withTerm('ในรอบสิบสองวันของปฏิทิน วันนี้เป็นวันดี', off))
      else if (f.officerGood === false) warnings.push(withTerm('ในรอบสิบสองวันของปฏิทิน วันนี้เป็นวันอ่อน ไม่ดีกับการเริ่มเรื่องใหม่', off))
      if (f.mansion) reasons.push(withTerm('กลุ่มดาวประจำวันนี้เป็นกลุ่มดี', `二十八宿 ${f.mansion}`))
      const p = f.person
      if (p) {
        if (p.clashDay) warnings.push(withTerm('วันนี้ขัดกับวันเกิดของคุณ ไม่ดีกับตัวคุณเอง', `ชงกิ่งวัน ${p.day} (破日 ของคุณ)`))
        if (p.clashYear) warnings.push(withTerm('วันนี้ขัดกับปีเกิดของคุณ (ปีนักษัตรของคุณ)', `ชงกิ่งปี ${p.year}`))
        const note = (n: (typeof p.notes)[number]) =>
          n.kind === 'el'
            ? withTerm(`ธาตุ${EL[n.el]}ของวัน${n.good ? 'ช่วยคุณ' : 'ไม่ดีกับคุณ'}`, n.what === 'stem' ? 'ก้านฟ้าของวัน' : 'กิ่งดินของวัน')
            : withTerm(`ขัดกับ${list(n.with.map((x) => PILLAR[x]))}ของคุณ`, n.zh)
        if (p.verdict === 'favourable') reasons.push(pt`วันนี้เข้ากับดวงเกิดของคุณ: ${PLAIN_TH_COMMA(p.notes.filter((n) => n.kind === 'el' && n.good).map(note))}`)
        if (p.verdict === 'challenging') warnings.push(pt`วันนี้ไม่ค่อยเข้ากับดวงเกิดของคุณ: ${PLAIN_TH_COMMA(p.notes.map(note))}`)
        for (const h of p.harmony) reasons.push(withTerm('วันนี้เข้ากันได้ดีกับวันเกิดของคุณ', h.zh))
        if (p.helps.length) reasons.push(withTerm(`วันนี้นำ${list(p.helps.map((r) => ROLE[r]))}มา ช่วยเรื่องที่จะทำ`, '十神 สิบเทพ'))
      }
      return { reasons, warnings }
    },
  },

  thai: THAI_GD_PLAIN_TH,

  western: WESTERN_GD_PLAIN_TH,

  japanese: NINESTAR_GD_PLAIN_TH,

  korean: SAJU_GD_PLAIN_TH,

  numerology: NUMEROLOGY_GD_PLAIN_TH,

  flyingstars: FLYINGSTARS_GD_PLAIN_TH,

  ziwei: ZIWEI_GD_PLAIN_TH,

  vedic: VEDIC_GD_PLAIN_TH,
}

function PLAIN_TH_COMMA(xs: string[]): string {
  return withTerm(list(xs.map(textOf)), ...xs.map(termOf))
}
