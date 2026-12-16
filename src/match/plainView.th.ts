// Thai plain words for the Compatibility page. Same shape as EN in plainView.ts.
// Everyday Thai first; the terms in the small grey notes follow the Thai word
// sets of each art (words.th.ts here, and the Vedic set for ฤกษ์, ตารา, คณะ,
// นาฑี and กุชโทษ), so a term has the same name on the Readings page.
import type { Element } from '../core/ganzhi'
import { ELEMENT as E, TEN_GOD } from '../reading/baziWords.th'
import { TH as FS } from '../systems/flyingstars/words.th'
import type { MansionStar } from '../systems/flyingstars/flyingstars'
import { elKo } from '../systems/saju/korean'
import type { Graha } from '../systems/vedic/vedic'
import type { Aspect } from '../arts/western/western'
import type { MatchPlainWords } from './plainView'
import type { BranchKind } from './words'
import { GANA, KOOTA, NADI, TARA, VARNA, VASHYA, YONI } from './words.th'
import { NUMEROLOGY_MATCH_PLAIN_TH } from '../arts/numerology/matchWords.th'
import { THAI_MATCH_PLAIN_TH } from '../arts/thai/matchWords.th'

const GRAHA: Record<string, string> = { Sun: 'ดาวอาทิตย์', Moon: 'ดาวจันทร์', Mars: 'ดาวอังคาร', Mercury: 'ดาวพุธ', Jupiter: 'ดาวพฤหัสบดี', Venus: 'ดาวศุกร์', Saturn: 'ดาวเสาร์' }
const grahaTh = (g: Graha) => GRAHA[g] ?? g
const W_ELEMENT: Record<string, string> = { Fire: 'ไฟ', Earth: 'ดิน', Air: 'ลม', Water: 'น้ำ' }

const BRANCH_FRAG: Record<BranchKind, string> = {
  same: 'จังหวะชีวิตและนิสัยคล้ายกัน',
  combine: 'ผูกพันกันแน่นมาก',
  trine: 'มุ่งไปทางเดียวกัน',
  clash: 'สัญชาตญาณสวนทางกัน จึงมีปะทะและเรื่องเปลี่ยนกะทันหันได้',
  harm: 'เรื่องเล็กที่ทำให้เจ็บใจและเข้าใจผิดสะสมได้',
  punish: 'ขัดใจกันเรื่องเดิมซ้ำ ๆ ถ้าไม่คุยกันให้จบ',
  destroy: 'แผนที่วางไว้อาจล่มถ้าไม่ตกลงรายละเอียดให้ชัด',
  wonjin: 'หงุดหงิดใส่กันง่ายโดยไม่มีเหตุชัด',
  none: 'ไม่ส่งเสริมและไม่ขัดกัน',
}
const BRANCH_TERM: Record<BranchKind, string> = { same: 'กิ่งเดียวกัน', combine: '六合', trine: '三合', clash: '六沖', harm: '六害', punish: '刑', destroy: '破', wonjin: '원진 怨嗔', none: 'ไม่มีความสัมพันธ์พิเศษ' }

const MANSION_PLAIN: Record<MansionStar, string> = {
  shengQi: 'ความสำเร็จ เงิน และแรงผลักดัน',
  tianYi: 'สุขภาพและความช่วยเหลือจากคนใจดี',
  yanNian: 'ความรัก ความกลมเกลียวในบ้าน และการอยู่ด้วยกันยืนยาว',
  fuWei: 'ความสงบและการเติบโตอย่างมั่นคง',
  huoHai: 'เรื่องติดขัดเล็กน้อยและการทะเลาะเรื่องจุกจิก',
  liuSha: 'ข่าวลือ แรงที่เสียเปล่า และเรื่องบาดหมางระหว่างกัน',
  wuGui: 'การหักหลังและอุบัติเหตุ',
  jueMing: 'ความสูญเสีย ความเจ็บป่วย และแผนพัง',
}
const sajuEl = (e: Element) => `ธาตุ${E[e]} ${elKo(e)}`

export const TH: MatchPlainWords = {
  looksAt: (m) => `ดูจาก${m}`,
  details: (art) => `รายละเอียดสำหรับคนที่อ่าน${art}เป็น`,
  compared: (m) => `ตามตำรา ดูจาก ${m}`,
  method: {
    bazi: 'ธาตุเกิดของทั้งคู่เข้ากันแค่ไหน และแต่ละคนเติมอะไรให้อีกฝ่าย',
    ziwei: 'แต่ละคนส่งผลกับเรื่องไหนในชีวิตของอีกฝ่าย ทั้งเรื่องดีและเรื่องที่ต้องระวัง',
    flyingstars: 'เลขฮวงจุ้ยประจำตัวและทิศที่เหมาะกับทั้งคู่',
    ninestar: 'ธาตุของดาวเกิดของทั้งคู่หนุนกันหรือข่มกัน',
    saju: 'ปีเกิด ความใกล้ชิดกันลึก ๆ และสิ่งที่แต่ละคนเติมให้อีกฝ่าย',
    thai: 'วันเกิดของทั้งคู่ และบุคลิกที่คนอื่นเห็น',
    vedic: 'ดาวจันทร์ตอนเกิดของทั้งคู่ เทียบกันแปดข้อ เต็ม 36 คะแนน และโทษดาวอังคารที่ดูก่อนแต่งงาน',
    vedicWork: 'ดาวจันทร์ตอนเกิดของทั้งคู่ เฉพาะสี่ข้อที่ใช้ดูเรื่องงาน',
    vedicKin: 'ดาวจันทร์ตอนเกิดของทั้งคู่ เฉพาะสี่ข้อที่ใช้ดูอุปนิสัยและไมตรี',
    western: 'ดาวในดวงของทั้งคู่เจอกันอย่างไร ทั้งตัวตน ใจ ความรัก แรงขับ และบุคลิกที่คนอื่นเห็น',
    westernWork: 'ดาวในดวงของทั้งคู่เจอกันอย่างไร ทั้งตัวตน วิธีคิด โชค ความรับผิดชอบ และเป้าหมายการงาน',
    westernKin: 'ดาวในดวงของทั้งคู่เจอกันอย่างไร ทั้งตัวตน ใจ วิธีคิด โชค และความรับผิดชอบ',
    numerology: 'ตัวเลขจากวันเกิดและชื่อ และช่วงชีวิตของแต่ละคนในปีนี้',
  },

  branch: BRANCH_FRAG,
  branchTerm: BRANCH_TERM,
  dayBranch: (love, k) => `${love ? 'ในชีวิตส่วนตัวด้วยกัน' : 'ในชีวิตประจำวัน'} ${BRANCH_FRAG[k]}`,
  dayTerm: (x, y, love, k) => `กิ่งวัน ${x} กับ ${y} ${BRANCH_TERM[k]}${love ? ' (ตำหนักคู่ครอง 夫妻宮)' : ''}`,
  yearAnimals: (x, y, k) => `ปีเกิดของทั้งคู่ (ปี${x}กับปี${y}) ${BRANCH_FRAG[k]}`,
  yearTerm: (x, y, k) => `กิ่งปี ${x} กับ ${y} ${BRANCH_TERM[k]}`,
  stemCombine: 'ดึงดูดกันเองโดยธรรมชาติ ธาตุหลักของทั้งคู่เข้ากันพอดี',
  stemCombineTerm: (x, y, made) => `ธาตุประจำตัว ${x} กับ ${y} เป็น 天干五合 (รวมเป็นธาตุ${E[made as Element] ?? made})`,
  stemClash: 'สัญชาตญาณเรื่องจะลงมือเมื่อไรและอย่างไรต่างกัน',
  stemClashTerm: (x, y) => `ธาตุประจำตัว ${x} กับ ${y} เป็น 天干相沖`,
  godTail: (t) => t,
  godTerm: (me, o, g) => `สิบเทพ: ${o} เป็น${TEN_GOD[g]} (${g}) ของ ${me}`,
  wifeMain: (me, o) => `ตามตำรา ${o} คือคู่แบบที่ดวงของ ${me} มองหา ดูแลกันสม่ำเสมอและสร้างบ้านด้วยกัน`,
  wife: (me, o) => `ดวงของ ${me} ถูกดึงดูดเข้าหา ${o} อบอุ่นและใจกว้าง แต่รักอิสระ`,
  husbandMain: (me, o) => `ตามตำรา ${o} คือคู่แบบที่ดวงของ ${me} มองหา ให้เกียรติกัน มีระเบียบ และจริงจังกับความสัมพันธ์`,
  husband: (me, o) => `${me} รู้สึกถูกดึงดูดเข้าหา ${o} แรง แต่มีแรงกดดันอยู่บ้าง`,
  supply: (good, o, me) => (good ? `${o} มีสิ่งที่ ${me} ขาด อยู่ด้วยกันแล้ว ${me} ได้แรงเติม` : `${o} มีสิ่งที่ ${me} มีเกินอยู่แล้ว ${me} จึงอาจรู้สึกอึดอัดหรือหมดแรง`),
  supplyTerm: (good, o, me, el) => `ธาตุเด่นของ ${o} คือ${el} ${good ? `ธาตุที่ดวงของ ${me} ต้องการ (喜用神)` : `ธาตุที่ดวงของ ${me} มีเกิน (忌神)`}`,
  saju: {
    용신: (o, me) => `${o} มีสิ่งที่ ${me} ต้องการมากที่สุด เป็นแรงหนุนที่ดีมาก`,
    희신: (o, me) => `${o} มีสิ่งที่ช่วยหนุน ${me}`,
    기신: (o, me) => `${o} เติมสิ่งที่ทำให้ ${me} เหนื่อยล้า`,
    구신: (o, me) => `${o} ไปเสริมสิ่งที่ทำให้ ${me} เหนื่อยล้า`,
  },
  sajuTerm: (o, me, e, need) => `ธาตุเด่นของ ${o} คือ${sajuEl(e)} เป็น ${need} ของ ${me}`,
  outerTerm: (x, y, g) => `겉궁합 (ดวงคู่ภายนอก) ${x} กับ ${y}${g ? ` เป็น ${g}` : ''}`,
  innerStem: 'ลึก ๆ แล้วใกล้ชิดกันเองโดยธรรมชาติ ธาตุหลักของทั้งคู่เข้ากันพอดี',
  innerStemTerm: (x, y) => `속궁합 (ดวงคู่ภายใน) ก้านวัน ${x} กับ ${y} เป็น 천간합 (天干合)`,
  innerBranchTerm: (x, y, love, g) => `속궁합 (ดวงคู่ภายใน) กิ่งวัน ${x} กับ ${y} เป็น ${g}${love ? ' (배우자궁)' : ''}`,

  starWhere: { main: 'ในท่าทีที่มีต่อโลก', month: 'ในนิสัยข้างใน' },
  rel: {
    same: () => 'คล้ายกัน เข้ากันง่ายและคุ้นเคย แต่มีจุดบอดเหมือนกัน',
    'supports-you': (a, b) => `${b} คอยหนุนและเติมแรงให้ ${a}`,
    'you-support': (a, b) => `${a} คอยหนุนและเติมแรงให้ ${b}`,
    'you-control': (a, b) => `${a} อาจเผลอข่ม ${b}`,
    'controls-you': (a, b) => `${b} อาจเผลอข่ม ${a} จน ${a} รู้สึกถูกกดดัน`,
  },
  starLine: (where, rel) => `${where} ${rel}`,
  starTerm: (main, x, y, r) => `${main ? '本命星 (ดาวประจำปีเกิด)' : '月命星 (ดาวประจำเดือนเกิด)'} ${x} กับ ${y} เป็น ${r === 'same' ? '比和' : r === 'supports-you' || r === 'you-support' ? '相生' : '相剋'}`,

  area: {
    命宮: 'ชีวิตโดยรวม',
    兄弟: 'เรื่องพี่น้องและเพื่อนสนิท',
    夫妻: 'เรื่องความรัก',
    子女: 'เรื่องลูก',
    財帛: 'เรื่องเงิน',
    疾厄: 'เรื่องสุขภาพ',
    遷移: 'เรื่องเดินทางและชีวิตนอกบ้าน',
    交友: 'เรื่องเพื่อน',
    官祿: 'เรื่องงาน',
    田宅: 'เรื่องบ้านและทรัพย์สิน',
    福德: 'เรื่องความสบายใจ',
    父母: 'เรื่องพ่อแม่',
  },
  hua: {
    祿: (o, me, area) => `${o} นำโชคและเงินทองมาให้ ${me} ใน${area}`,
    權: (o, me, area) => `${o} ทำให้ ${me} มีแรงและมีเสียงมากขึ้นใน${area}`,
    科: (o, me, area) => `${o} ช่วยให้ ${me} มีชื่อเสียงดีใน${area}`,
    忌: (o, me, area) => `${o} อาจทำให้ ${me} กังวลใน${area}`,
  },
  jiMing: (o, me) => `${o} อาจเป็นภาระทางใจของ ${me} โดยตรง`,
  luKey: 'และเป็นเรื่องที่สำคัญกับความสัมพันธ์แบบนี้',
  huaTerm: (stem, star, hua, me, p) => `ก้าน ${stem} ทำให้ ${star} เป็น 化${hua} ในตำหนัก${p}ของ ${me}`,
  mingOn: (o, me, love, area) => (love ? `${o} เป็นคู่แบบที่ดวงของ ${me} มองหา` : `${o} เป็นคนแบบที่ดวงของ ${me} มองหาใน${area}`),
  mingTerm: (o, me, p) => `命宮 ของ ${o} ตกตำหนัก${p}ของ ${me}`,

  mansion: (m, good) => (good ? `เลขฮวงจุ้ยประจำตัวของทั้งคู่เป็นคู่ที่ดี หนุนเรื่อง${MANSION_PLAIN[m]}` : `เลขฮวงจุ้ยประจำตัวของทั้งคู่เป็นคู่ที่ไม่ดี อาจนำ${MANSION_PLAIN[m]}มาให้`),
  mansionTerm: (ka, kb, m) => `กัว ${ka} กับ ${kb} เป็น ${FS.mansion[m].zh} (${FS.mansion[m].en}) 八宅`,
  sameGroup: 'ทิศที่เหมาะกับทั้งคู่เป็นชุดเดียวกัน จัดบ้านหรือโต๊ะทำงานร่วมกันได้ง่าย',
  diffGroup: 'ทิศที่ดีกับคนหนึ่งมักไม่ดีกับอีกคน ให้แต่ละคนมีมุมของตัวเอง',
  groupTerm: (a, ga, b, gb) => (ga === gb ? `ทั้งคู่อยู่กลุ่ม${FS.group[ga]} (${ga === 'East' ? '東四命' : '西四命'})` : `${a} กลุ่ม${FS.group[ga]} ${b} กลุ่ม${FS.group[gb]} (東四命 กับ 西四命)`),

  ...THAI_MATCH_PLAIN_TH,

  groomSide: (boy) => `ตำราเขียนไว้สำหรับเจ้าบ่าวกับเจ้าสาว ในที่นี้อ่าน ${boy} เป็นฝ่ายเจ้าบ่าว`,
  noTimes: 'ไม่รู้เวลาเกิดของคนใดคนหนึ่ง ตำแหน่งดาวจันทร์จึงอาจคลาดไปไม่กี่องศา และไม่ได้ดูบุคลิกที่คนอื่นเห็น (ลัคนา)',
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

  point: {
    Sun: 'ตัวตน',
    Moon: 'ใจและอารมณ์',
    Mercury: 'วิธีคิดและพูด',
    Venus: 'วิธีรัก',
    Mars: 'แรงขับ',
    Jupiter: 'ความใจกว้าง',
    Saturn: 'ความรับผิดชอบ',
    Uranus: 'ความต้องการอิสระ',
    Neptune: 'ความฝัน',
    Pluto: 'ความเข้มข้น',
    Node: 'ทิศทางชีวิต',
    Lilith: 'ด้านที่ซ่อนไว้',
    Ascendant: 'บุคลิกที่คนอื่นเห็น',
    Midheaven: 'เป้าหมายการงาน',
  } as Record<Aspect['a'], string>,
  verb: { Conjunction: 'ผูกอยู่กับ', Opposition: 'สวนทางกับ', Trine: 'ไปด้วยกันได้ดีกับ', Square: 'ขัดกับ', Sextile: 'เข้ากันได้ดีกับ', Quincunx: 'ไม่ค่อยลงรอยกับ' },
  contact: (a, pa, verb, b, pb) => `${pa}ของ ${a} ${verb}${pb}ของ ${b}`,
  contactTerm: (pa, name, pb, orb) => `${pa} ${name} ${pb} ${orb}°`,
  lighter: (n, easy) => `ยังมีจุดเชื่อมเล็ก ๆ อีก ${n} จุด ส่วนใหญ่${easy ? 'ราบรื่น' : 'ตึง'}`,
  lighterTerm: 'มุมดาวรอง',
  sameElement: { Sun: 'แรงขับของทั้งคู่เป็นแบบเดียวกัน', Moon: 'ต้องการทางใจแบบเดียวกัน' },
  complement: { Sun: 'แรงขับของทั้งคู่หนุนกัน', Moon: 'ความต้องการทางใจของทั้งคู่หนุนกัน' },
  elementTerm: (body, x, y) => `${body === 'Sun' ? 'ดาวอาทิตย์' : 'ดาวจันทร์'}อยู่ราศีธาตุ${W_ELEMENT[x] ?? x}${y ? `กับธาตุ${W_ELEMENT[y] ?? y}` : 'ทั้งคู่'}`,

  ...NUMEROLOGY_MATCH_PLAIN_TH,
}
