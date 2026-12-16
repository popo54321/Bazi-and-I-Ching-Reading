// ภาษาไทยแบบเข้าใจง่ายสำหรับโหราศาสตร์ฮินดูในหน้าหาฤกษ์ (ROADMAP 8e). Same shape as VEDIC_GD_TH:
// each reason leads with everyday Thai, and the art's own term follows after the TERM mark
// (src/calendar/gooddays/term.ts). Entries left as VEDIC_GD_TH were plain already.
import { addTerm, pt, termOf, textOf, withTerm } from '../../calendar/gooddays/term.ts'
import { KARANA_NAME_TH, LUNAR_MONTH_TH, TARA_TH, WEEKDAY_TH, YOGA_NAME_TH, tithiNameTh } from './texts.th.ts'
import { karanaName } from './vedic.ts'
import type { NakClass, VedicGdWords } from './goodDaysWords.ts'
import { CHOG, CHOG_GLOSS, NAK, VEDIC_GD_TH } from './goodDaysWords.th.ts'

const NAK_PLAIN: Record<NakClass, string> = { fixed: 'มั่นคง', movable: 'เคลื่อนไหว', fierce: 'ดุ', mixed: 'ผสม', swift: 'ว่องไว', soft: 'อ่อนโยน', sharp: 'แข็งกร้าว' }

export const VEDIC_GD_PLAIN_TH: VedicGdWords = {
  ...VEDIC_GD_TH,
  tithi: (shukla, t) => {
    const n = ((t - 1) % 15) + 1
    const text = t === 15 ? 'วันเพ็ญ' : t === 30 ? 'วันจันทร์ดับ' : `${shukla ? 'ขึ้น' : 'แรม'} ${n} ค่ำ`
    return withTerm(text, `${shukla ? 'ศุกลปักษ์' : 'กฤษณปักษ์'} ${tithiNameTh(t)}`)
  },
  amavasyaRite: withTerm('วันจันทร์ดับ วันทำพิธีให้บรรพบุรุษ', 'อมาวสยา'),
  amavasya: withTerm('วันจันทร์ดับ ไม่เริ่มเรื่องใหม่', 'อมาวสยา'),
  rikta: (tn) => addTerm(pt`${tn} เป็นวัน "ว่าง" ตามตำราฮินดู เลี่ยงการเริ่มงานมงคล`, 'ดิถีริกตา'),
  goodTithi: (tn) => addTerm(pt`${tn}: วันดีตามตำราฮินดู`, 'ดิถี'),
  lateWaning: (tn) => addTerm(pt`${tn}: ปลายข้างแรม กำลังอ่อนสำหรับงานแต่งและขึ้นบ้านใหม่`, 'ดิถี'),
  ekadashi: withTerm('วันถือศีลอดและบูชา', 'เอกาทศี'),
  purnima: withTerm('วันเพ็ญ วันศักดิ์สิทธิ์สำหรับบูชา', 'ปูรณิมา'),
  sankranti: withTerm('ดวงอาทิตย์ย้ายราศีวันนี้ ตำราเลี่ยงไม่ใช้หาเวลาดี', 'สงกรานต์'),
  nakClass: NAK_PLAIN,
  nak: (n, cls) => withTerm(`กลุ่มดาวแบบ${NAK_PLAIN[cls]}`, `นักษัตร${NAK[n]} กลุ่ม${VEDIC_GD_TH.nakClass[cls]}`),
  nakSuits: (nn) => pt`ดวงจันทร์อยู่${nn} ตำราว่าเหมาะกับเรื่องนี้`,
  nakAvoid: (nn) => pt`ดวงจันทร์อยู่${nn} ตำราเลี่ยงสำหรับงานอ่อนโยนและงานมงคล`,
  nakPlain: (nn) => pt`ดวงจันทร์อยู่${nn}`,
  nakMoves: (n, time) => withTerm(`ดวงจันทร์ย้ายเข้ากลุ่มดาวถัดไปเวลา ${time}`, `นักษัตร${NAK[n]}`),
  beneficDay: (wd) => withTerm(`${WEEKDAY_TH[wd]}เป็นวันที่ดีกับการเริ่มงานมงคล`, 'วันของดาวศุภเคราะห์'),
  harshDay: (wd) => withTerm(`${WEEKDAY_TH[wd]}เป็นวันแรง ไม่เหมาะกับเริ่มงานมงคล`, 'วันของดาวบาปเคราะห์'),
  loanTuesday: withTerm('ธรรมเนียมว่ากู้เงินวันอังคารแล้วใช้คืนยาก', 'มังคลวาร'),
  repayTuesday: withTerm('ธรรมเนียมว่าใช้หนี้วันอังคารแล้วหนี้จะไม่กลับมาอีก', 'มังคลวาร'),
  noHaircut: (wd) => withTerm(`ตามตำราโบราณ ห้ามตัดผม${WEEKDAY_TH[wd]}`, 'ตำราเกษากรรม'),
  mahapata: (y) => withTerm('ดวงอาทิตย์กับดวงจันทร์จับคู่กันแบบร้ายที่สุดแบบหนึ่ง ไม่ใช้หาเวลาดีเลย', `โยค${YOGA_NAME_TH[y]} มหาปาตะ`),
  badYoga: (y) => withTerm('ดวงอาทิตย์กับดวงจันทร์ตอนเช้าจับคู่กันแบบไม่ดี', `โยค${YOGA_NAME_TH[y]}`),
  goodYoga: (y) => withTerm('ดวงอาทิตย์กับดวงจันทร์วันนี้จับคู่กันแบบดี', `โยค${YOGA_NAME_TH[y]}`),
  vishti: (from, to) => withTerm(`อย่าจัดงานมงคลช่วง ${from}–${to ?? 'หลังเที่ยงคืน'} เป็นช่วงไม่ดี`, 'กรณะวิษฏิ (ภัทรา)'),
  taraGood: (tara, birthNak) => withTerm(`ดาวของวันดีกับคุณเมื่อนับจากดาวตอนเกิด ${TARA_TH[tara].text}`, `ตาราพละ: ${TARA_TH[tara].name} (${TARA_TH[tara].en}) จากนักษัตร${NAK[birthNak]}`),
  taraBad: (tara) => withTerm(`ดาวของวันไม่ดีกับคุณเมื่อนับจากดาวตอนเกิด ${TARA_TH[tara].text.replace('ฤกษ์ที่ยากที่สุด', 'วันที่ยากที่สุด')}`, `ตาราพละ: ${TARA_TH[tara].name} (${TARA_TH[tara].en})`),
  taraNeutral: (tara) => withTerm('ดาวของวันตรงกับดาวตอนเกิดของคุณ อ่อนไหว ให้วันนี้เรียบ ๆ ไว้', `ตาราพละ: ${TARA_TH[tara].name} (${TARA_TH[tara].en})`),
  chandrashtamaBlock: withTerm('ดวงจันทร์อยู่ตำแหน่งที่ยากที่สุดสำหรับคุณ เป็นช่วงที่อ่อนไหวที่สุดของเดือน', 'จันทราษฏมะ ราศีที่ 8 จากดวงจันทร์กำเนิด'),
  chandrashtama: withTerm('ดวงจันทร์อยู่ตำแหน่งที่ยากที่สุดสำหรับคุณ', 'จันทราษฏมะ ราศีที่ 8 จากดวงจันทร์กำเนิด'),
  cbGood: (house) => withTerm('วันนี้ดวงจันทร์มีกำลังสำหรับคุณ', `จันทรพละ: ราศีที่ ${house} จากดวงจันทร์กำเนิด`),
  cbBad: (house) => withTerm('วันนี้ดวงจันทร์อ่อนกำลังสำหรับคุณ', `จันทรพละ: ราศีที่ ${house} จากดวงจันทร์กำเนิด`),
  kharmas: (dhanu) => withTerm(`เดือนที่ไม่จัดงานแต่งและขึ้นบ้านใหม่ (ดวงอาทิตย์อยู่${dhanu ? 'ราศีธนู' : 'ราศีมีน'})`, 'ขรมาส'),
  chaturmas: (m) => withTerm('สี่เดือนที่เทพบรรทม งานแต่งและขึ้นบ้านใหม่ต้องรอ', `จาตุรมาส (${LUNAR_MONTH_TH[m]})`),
  adhika: (m) => withTerm('เดือนแทรกในปฏิทินฮินดู เลี่ยงงานพิธี', `อธิกมาส ${LUNAR_MONTH_TH[m]}`),
  shukraAsta: withTerm('ดาวศุกร์จมอยู่ในแสงดวงอาทิตย์ ไม่จัดงานแต่งและขึ้นบ้านใหม่', 'ศุกร์อัสตะ'),
  guruAsta: withTerm('ดาวพฤหัสบดีจมอยู่ในแสงดวงอาทิตย์ ไม่จัดงานแต่งและขึ้นบ้านใหม่', 'คุรุอัสตะ'),
  panchakaFuneral: withTerm('ดวงจันทร์อยู่ราศีกุมภ์หรือมีน ถ้าเผาศพตอนนี้ต้องทำพิธีแก้ด้วยหุ่นห้าตัว', 'ปัญจกะ'),
  panchakaBed: (bed) => withTerm(`ห้าม${bed ? 'ทำหรือตั้งเตียง' : 'มุงหลังคา'}ขณะดวงจันทร์อยู่ราศีกุมภ์หรือมีน`, 'ปัญจกะ'),
  panchakaSouth: withTerm('อย่าออกเดินทางไปทางทิศใต้วันนี้', 'ปัญจกะ'),
  best: (o) =>
    withTerm(
      `${o.from}–${o.to}${o.abhijit === 'is' ? ' ช่วงเที่ยงที่ดี' : o.abhijit === 'takes' ? ' รวมช่วงเที่ยงที่ดี' : ''} พ้นช่วงร้าย ${o.rahuFrom}–${o.rahuTo}${o.bhadra ? ' และช่วงไม่ดีครึ่งวัน' : ''}`,
      o.abhijit ? 'อภิชิตมุหูรตะ' : null,
      'ราหูกาล',
      o.bhadra ? 'ภัทรา' : null,
    ),
  panchang: (o) => withTerm(`อาทิตย์ขึ้นเวลา ${o.sunrise}`, `ปัญจางค์: ${termOf(o.tithi) ?? o.tithi} นักษัตร${NAK[o.nak]} โยค${YOGA_NAME_TH[o.yoga]} กรณะ${KARANA_NAME_TH[karanaName(o.karana)] ?? ''}`),
  slotsNote: withTerm(
    'กลางวันและกลางคืนแบ่งเป็นอย่างละแปดช่วง นับจากอาทิตย์ขึ้นและอาทิตย์ตก ตามปฏิทินอินเดียเหนือส่วนใหญ่ ช่วงร้ายขึ้นว่าไม่ดี ช่วงเที่ยงที่ดีขึ้นว่าดี ก่อนอาทิตย์ขึ้นยังนับเป็นคืนของวันก่อน',
    'โจฆฑิยะ ราหูกาล ยมคัณฑะ คุลิกกาล วิษฏิ อภิชิตมุหูรตะ',
  ),
  chog: (name) => withTerm(`ช่วง${CHOG_GLOSS[name] ?? ''}`, `โจฆฑิยะ${CHOG[name] ?? ''}`),
  chogNote: {
    amrit: 'ช่วงที่ดีที่สุด ทำได้ทุกงาน',
    shubh: 'มงคล ดีกับงานพิธีและการเริ่มงาน',
    labh: 'ผลได้ ดีกับธุรกิจและการเรียน',
    chalGood: 'เคลื่อนไหว เป็นช่วงสำหรับการเดินทาง',
    chal: 'เคลื่อนไหว กลาง ๆ เหมาะกับการเดินทางที่สุด',
    udvegGov: 'ความกังวล แต่ดีกับการติดต่อราชการ',
    udveg: 'ความกังวล เลี่ยงการเริ่มงานใหม่',
    kaal: 'สูญเสีย เลี่ยงการเริ่มงานใหม่',
    rog: 'เจ็บป่วย เลี่ยงการเริ่มงานใหม่',
  },
  bar: {
    rahu: { name: withTerm('ช่วงร้าย', 'ราหูกาล'), note: 'ไม่เริ่มเรื่องใหม่' },
    yama: { name: withTerm('ช่วงร้าย', 'ยมคัณฑะ'), note: 'ไม่เริ่มเรื่องใหม่' },
    gulika: { name: withTerm('ช่วงร้าย', 'คุลิกกาล'), note: 'เลี่ยงการเริ่มเรื่องใหม่' },
    vishti: { name: withTerm('ช่วงไม่ดีครึ่งวัน', 'วิษฏิ (ภัทรา)'), note: 'ห้ามทำงานมงคล' },
  },
  barJoin: (names) => withTerm([...new Set(names.map(textOf))].join(' + '), ...names.map(termOf)),
  abhijit: withTerm('ช่วงเที่ยงที่ดี', 'อภิชิตมุหูรตะ'),
  abhijitNote: 'ช่วงแห่งชัยชนะตอนเที่ยงวัน เริ่มอะไรก็ดี',
}
