// Hindu astrology's Compatibility words in Thai (see matchWords.ts). Hindu terms follow the Vedic
// word set (texts.th.ts): ฤกษ์ for the nakshatras, ตารา, คณะ and ราศี for the signs.
import { NAKSHATRA_TH, SIGN_TH } from 'suriyayatra'
import { GANA_TH, TARA_TH } from './texts.th.ts'
import type { Graha } from './vedic.ts'
import type { VedicMatchPlainWords, VedicMatchWords } from './matchWords.ts'

export const VARNA = ['กษัตริย์', 'แพศย์', 'ศูทร', 'พราหมณ์']
export const VASHYA = ['สัตว์สี่เท้า', 'มนุษย์', 'สัตว์น้ำ', 'สัตว์ป่า', 'แมลง']
/** The ตารา names as the Vedic calendar writes them (ชันมะ, สัมปัต and so on). */
export const TARA = TARA_TH.map((t) => t.name)
export const YONI = ['ม้า', 'ช้าง', 'แกะ', 'งู', 'สุนัข', 'แมว', 'หนู', 'วัว', 'ควาย', 'เสือ', 'กวาง', 'ลิง', 'พังพอน', 'สิงโต']
/** "เทวคณะ (นิสัยแบบเทวดา)" and so on: the name and gloss from the Vedic word set, without its description. */
export const GANA = (['Deva', 'Manushya', 'Rakshasa'] as const).map((g) => GANA_TH[g].slice(0, GANA_TH[g].indexOf(')') + 1))
export const NADI = ['อาทิ', 'มัธยะ', 'อันตยะ']
const NAKSHATRA = NAKSHATRA_TH
const GRAHA: Record<Graha, string> = {
  Sun: 'ดาวอาทิตย์', Moon: 'ดาวจันทร์', Mars: 'ดาวอังคาร', Mercury: 'ดาวพุธ', Jupiter: 'ดาวพฤหัสบดี', Venus: 'ดาวศุกร์', Saturn: 'ดาวเสาร์', Rahu: 'ราหู', Ketu: 'เกตุ',
} as Record<Graha, string>
export const KOOTA = { Varna: 'วรรณะ', Vashya: 'วัศยะ', Tara: 'ตารา', Yoni: 'โยนิ', 'Graha Maitri': 'เคราะห์ไมตรี', Gana: 'คณะ', Bhakoot: 'ภกูฏ', Nadi: 'นาฑี' } as const
/** The Moon-sign lords in the plain words (the seven planets that rule signs). */
const PLAIN_GRAHA: Record<string, string> = { Sun: 'ดาวอาทิตย์', Moon: 'ดาวจันทร์', Mars: 'ดาวอังคาร', Mercury: 'ดาวพุธ', Jupiter: 'ดาวพฤหัสบดี', Venus: 'ดาวศุกร์', Saturn: 'ดาวเสาร์' }
const grahaTh = (g: Graha) => PLAIN_GRAHA[g] ?? g

export const VEDIC_MATCH_TH: VedicMatchWords = {
  kootaName: (k) => KOOTA[k],
  varna: (b, g) => `วรรณะ${VARNA[b]}กับ${VARNA[g]} ดูความเชื่อและมุมมองทางธรรม`,
  vashya: (b, g) => `${VASHYA[b]}กับ${VASHYA[g]} ดูว่าใครดึงดูดใคร`,
  tara: (b, g) => `${TARA[b]}กับ${TARA[g]} ดูโชคที่ฤกษ์ของแต่ละคนนำมาให้อีกฝ่าย`,
  yoni: (b, g) => `${YONI[b]}กับ${YONI[g]} ดูความเข้ากันทางกายและสัญชาตญาณ`,
  maitri: (b, g) => `${GRAHA[b]}กับ${GRAHA[g]} เจ้าราศีของดาวจันทร์ ดูว่าความคิดเข้ากันแค่ไหน`,
  gana: (b, g) => `${GANA[b]} กับ${GANA[g]} ดูอุปนิสัย`,
  bhakoot: (n) => `ราศีของดาวจันทร์${n === 1 ? 'เดียวกัน' : n === 7 ? 'ตรงข้ามกัน' : `ห่างกัน ${Math.min(n, 14 - n)} และ ${Math.max(n, 14 - n)} ราศี`} ดูความเป็นอยู่ของครอบครัวและเรื่องเงิน`,
  nadi: (b, g) => `นาฑี${NADI[b]}กับ${NADI[g]} ดูสุขภาพและลูก`,
  moonStars: (boy, nb, sb, girl, ng, sg) => `ฤกษ์ของดาวจันทร์ ${boy} ฤกษ์${NAKSHATRA[nb]} ในราศี${SIGN_TH[sb]} ${girl} ฤกษ์${NAKSHATRA[ng]} ในราศี${SIGN_TH[sg]}`,
  groomSide: (boy) => `อัษฏกูฏเขียนไว้สำหรับเจ้าบ่าวกับเจ้าสาว ในที่นี้อ่าน ${boy} เป็นฝ่ายเจ้าบ่าว`,
  kootaLine: (name, got, max, text) => `${name} ${got} จาก ${max} คะแนน ${text}`,
  nadiDosha: 'นาฑีโทษ ดาวจันทร์ทั้งสองอยู่นาฑีเดียวกัน ตำราถือเป็นเรื่องใหญ่ แต่โหรอาจเห็นว่าโทษนี้หักล้างไปแล้ว เช่น เมื่อดาวจันทร์อยู่ราศีเดียวกันและมีเจ้าราศีเดียวกัน',
  bhakootDosha: 'ภกูฏโทษ ราศีของดาวจันทร์ทั้งสองห่างกันในระยะที่ไม่ดี แต่มักหักล้างได้เมื่อเจ้าราศีของดาวจันทร์ทั้งสองเป็นดาวดวงเดียวกันหรือเป็นมิตรกัน',
  gunaHead: (total, level) => `${total} จาก 36 คะแนน ${{ excellent: 'ดีเยี่ยม', good: 'ดีมาก', mixed: 'พอใช้', hard: 'ต่ำกว่าเกณฑ์ปกติ' }[level]}`,
  workHead: (got) => `${got} จาก 21 คะแนน ในกูฏที่ใช้ดูเรื่องงาน`,
  workNote: 'อัษฏกูฏทำไว้ดูคู่แต่งงาน ถ้าดูคู่ทำงาน โหรจะดูตารา (โชค) เคราะห์ไมตรี (ความคิดเข้ากัน) คณะ (อุปนิสัย) และภกูฏ (เงินที่หาร่วมกัน) เป็นหลัก',
  kinHead: (got) => `${got} จาก 21 คะแนน ในกูฏที่ใช้ดูไมตรีและอุปนิสัย`,
  kinNote: 'อัษฏกูฏทำไว้ดูคู่แต่งงาน ถ้าดูครอบครัวหรือเพื่อน โหรจะดูตารา (โชค) เคราะห์ไมตรี (ความคิดเข้ากัน) คณะ (อุปนิสัย) และภกูฏ (ความเจริญที่มีร่วมกัน) เป็นหลัก',
  mangalBoth: 'ทั้งคู่มีกุชโทษ (มังคลิกโทษ โทษของดาวอังคารที่ดูก่อนแต่งงาน) ตำราว่าจึงหักล้างกันไป',
  mangalOne: (has, not) => `${has} มีกุชโทษ (มังคลิกโทษ โทษของดาวอังคารที่ดูก่อนแต่งงาน) แต่ ${not} ไม่มี ตำราเตือนเรื่องนี้ก่อนแต่งงาน โหรหลายคนจะให้แก้เคล็ดหรือหาเหตุที่หักล้างโทษ`,
}

export const VEDIC_MATCH_PLAIN_TH: VedicMatchPlainWords = {
  groomSide: (boy) => `ตำราเขียนไว้สำหรับเจ้าบ่าวกับเจ้าสาว ในที่นี้อ่าน ${boy} เป็นฝ่ายเจ้าบ่าว`,
  moonStars: 'การดูคู่แบบฮินดูเทียบดาวจันทร์ตอนเกิดของทั้งคู่ ว่าอยู่ฤกษ์ไหนและราศีไหน',
  koota: {
    Varna: 'มุมมองชีวิต',
    Vashya: 'แรงดึงดูดระหว่างกัน',
    Tara: 'โชคที่ให้กัน',
    Yoni: 'ความเข้ากันทางกาย',
    'Graha Maitri': 'ความคิด',
    Gana: 'อุปนิสัย',
    Bhakoot: 'ครอบครัวและเงินทอง',
    Nadi: 'สุขภาพและลูก',
  },
  kootaLine: (area, got, max, gotText) => `เรื่อง${area} ${got >= max * 0.75 ? 'ดี' : got <= max * 0.25 ? 'ไม่ค่อยดี' : 'พอใช้'} (${gotText} จาก ${max} คะแนน)`,
  kootaTerm: (name, gotText, max, detail) => `${name} ${gotText}/${max} ${detail}`,
  kootaDetail: {
    varna: (b, g) => `วรรณะ${VARNA[b]}กับ${VARNA[g]}`,
    vashya: (b, g) => `${VASHYA[b]}กับ${VASHYA[g]}`,
    tara: (b, g) => `${TARA[b]}กับ${TARA[g]}`,
    yoni: (b, g) => `${YONI[b]}กับ${YONI[g]}`,
    maitri: (b, g) => `${grahaTh(b)}กับ${grahaTh(g)} เจ้าราศีของดาวจันทร์`,
    gana: (b, g) => `${GANA[b]} กับ${GANA[g]}`,
    bhakoot: (n) => `ราศีของดาวจันทร์${n === 1 ? 'เดียวกัน' : n === 7 ? 'ตรงข้ามกัน' : `ห่างกัน ${Math.min(n, 14 - n)} และ ${Math.max(n, 14 - n)} ราศี`}`,
    nadi: (b, g) => `นาฑี${NADI[b]}กับ${NADI[g]}`,
  },
  fourChecks: (work) =>
    work
      ? 'การดูคู่แบบฮินดูทำไว้ดูคู่แต่งงาน ถ้าดูคนที่ทำงานด้วยกัน จะนับแค่สี่ข้อจากแปดข้อ คือโชค ความคิด อุปนิสัย และเงินที่หาร่วมกัน'
      : 'การดูคู่แบบฮินดูทำไว้ดูคู่แต่งงาน ถ้าดูครอบครัวหรือเพื่อน จะนับแค่สี่ข้อจากแปดข้อ คือโชค ความคิด อุปนิสัย และความเจริญที่มีร่วมกัน',
  fourChecksTerm: `อัษฏกูฏ: ${KOOTA.Tara} ${KOOTA['Graha Maitri']} ${KOOTA.Gana} ${KOOTA.Bhakoot}`,
  nadiDosha: 'ดาวจันทร์ของทั้งคู่อยู่กลุ่มเดียวกัน ซึ่งตำราโยงกับสุขภาพและลูก แต่โหรอาจเห็นว่าหักล้างไปแล้ว',
  bhakootDosha: 'ราศีของดาวจันทร์ทั้งสองห่างกันในระยะที่ไม่ดี ซึ่งตำราโยงกับเรื่องครอบครัวและเงินที่ตึง แต่มักหักล้างได้',
  mangalBoth: 'ทั้งคู่มีโทษดาวอังคารที่ตำราดูก่อนแต่งงาน จึงหักล้างกันไป',
  mangalOne: (has, not) => `${has} มีโทษดาวอังคารที่ตำราดูก่อนแต่งงาน แต่ ${not} ไม่มี ตำราเตือนเรื่องนี้ไว้ โหรหลายคนจะให้แก้เคล็ดหรือหาสิ่งที่หักล้าง`,
  doshaTerm: { nadi: 'นาฑีโทษ', bhakoot: 'ภกูฏโทษ', mangal: 'กุชโทษ (มังคลิกโทษ)' },
}
