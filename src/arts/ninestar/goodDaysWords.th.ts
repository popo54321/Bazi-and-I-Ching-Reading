// Nine Star Ki's Good days words in Thai (see goodDaysWords.ts). Japanese terms stay in
// Japanese; directions use the art's own Thai names.
import { withTerm } from '../../calendar/gooddays/term.ts'
import { thaiList as list } from '../../i18n/thai.ts'
import type { Palace, Rokuyo } from './ninestar.ts'
import type { NineStarGdWords } from './goodDaysWords.ts'
import { TH as NS } from './words.th.ts'

export const ROKUYO: Record<Rokuyo, string> = { 大安: 'สงบสุขใหญ่', 赤口: 'ปากแดง', 先勝: 'ชนะก่อน', 友引: 'ดึงเพื่อน', 先負: 'แพ้ก่อน', 仏滅: 'วันพระพุทธเจ้าดับ' }
const rk = (r: Rokuyo) => `${r} (${ROKUYO[r]})`
const dir = (p: Palace) => `ทิศ${NS.palace[p]}`
const dirs = (ps: Palace[]) => list(ps.map(dir))
/** The twelve 刻 by their Thai animal names, 子 (ชวด) first. */
const KOKU_TH = ['ชวด', 'ฉลู', 'ขาล', 'เถาะ', 'มะโรง', 'มะเส็ง', 'มะเมีย', 'มะแม', 'วอก', 'ระกา', 'จอ', 'กุน']
const ROKUYO_TIME: Record<Rokuyo, string | undefined> = {
  大安: 'ได้ทั้งวัน (大安 ดีตลอดวัน)',
  先勝: 'ช่วงเช้าก่อนเที่ยง (先勝 "ใครเร็วคนนั้นชนะ")',
  友引: 'ช่วงเช้าหรือเย็น เลี่ยง 11:00–13:00 (友引)',
  先負: 'ช่วงบ่ายตั้งแต่ 14:00 (先負 "รีบแล้วแพ้")',
  赤口: 'เฉพาะ 11:00–13:00 (赤口 ดีแค่ช่วงเที่ยง)',
  仏滅: undefined,
}

export const NINESTAR_GD_TH: NineStarGdWords = {
  taian: (r) => `${rk(r)}: วันดีที่สุดในหกวัน ทำได้ทุกเรื่อง`,
  tomobikiFuneral: (r) => `${rk(r)}: ห้ามจัดงานศพเด็ดขาด เพราะจะ "ดึงเพื่อน" ตามผู้ตายไป`,
  tomobikiCelebration: (r) => `${rk(r)}: ดีสำหรับงานแต่งและงานฉลอง ซึ่ง "ดึงเพื่อน" มาร่วมยินดี`,
  tomobiki: (r) => `${rk(r)}: ดีช่วงเช้าและช่วงเย็น`,
  sensho: (r) => `${rk(r)}: ช่วงเช้าดี ช่วงบ่ายไม่ดี`,
  senbu: (r) => `${rk(r)}: ช่วงเช้าให้อยู่นิ่ง ๆ ช่วงบ่ายดีกว่า`,
  shakko: (r) => `${rk(r)}: ไม่ดี ยกเว้นช่วงเที่ยง (11:00–13:00)`,
  butsumetsuCelebration: (r) => `${rk(r)}: วันที่โชคร้ายที่สุดในหกวัน ไม่จัดงานแต่งและงานหมั้น`,
  butsumetsuRites: (r) => `${rk(r)}: ไม่ห้ามพิธีเกี่ยวกับผู้ล่วงลับ`,
  butsumetsu: (r) => `${rk(r)}: วันที่โชคร้ายที่สุดในหกวัน คนส่วนใหญ่เลี่ยงการเริ่มเรื่องใหม่และการย้าย`,
  mark: {
    tensha: '天赦日 วันฟ้าอภัย วันที่ดีที่สุดในปฏิทินญี่ปุ่น ฟ้าให้อภัยทุกสิ่ง เริ่มอะไรก็ดี',
    ichiryuLoan: '一粒万倍日 วันเมล็ดเดียวงอกหมื่นเท่า หนี้ที่ก่อวันนี้ก็งอกเงยด้วย จึงเลี่ยงการกู้ยืม',
    ichiryu: '一粒万倍日 วันเมล็ดเดียวงอกหมื่นเท่า สิ่งที่เริ่มวันนี้จะงอกเงย (หนี้ก็เช่นกัน อย่ากู้ยืม)',
    ichiryuFuneral: '一粒万倍日: ความโศกอาจ "งอกเงย" บางคนจึงเลี่ยงจัดงานศพวันนี้',
    fujoju: '不成就日 วันไม่สำเร็จ สิ่งที่เริ่มวันนี้มักไม่ออกดอกออกผล',
    fujojuPlain: '不成就日 วันไม่สำเร็จ',
    sanrinbo: '三隣亡 วันพินาศสามบ้าน ช่างไม่เริ่มงานก่อสร้างวันนี้ (เชื่อว่าไฟจะลามไปสามหลัง)',
    sanrinboMove: '三隣亡: วันที่ช่างก่อสร้างเลี่ยง บางคนรวมการขึ้นบ้านใหม่และการซื้อบ้านด้วย',
    tora: '寅の日 วันเสือ เสือไปได้พันลี้แล้วกลับบ้าน ดีสำหรับการเดินทางและเรื่องเงิน',
    toraWedding: '寅の日 วันเสือ เลี่ยงงานแต่ง (เจ้าสาวอาจ "กลับบ้าน")',
    toraFuneral: '寅の日 วันเสือ เลี่ยงงานศพ (ความตายอาจ "กลับมา")',
    miWedding: '巳の日: บางคนเลี่ยงงานแต่ง เพราะเทพีเบ็นไซเท็นขี้หึง',
  },
  mi: (strong) => `${strong ? '己巳の日' : '巳の日'} วันงูของเทพีเบ็นไซเท็น ดีสำหรับเรื่องเงินและศิลปะ${strong ? ' และเป็นวันที่แรงที่สุด (มาทุก 60 วัน)' : ''}`,
  starSupports: (star, mine) => `ดาวประจำวัน ${star} หนุนดาวประจำตัว ${mine} ของคุณ`,
  starSame: (star) => `ดาวประจำวัน ${star} เป็นธาตุเดียวกับดาวประจำตัวของคุณ`,
  starControls: (star, mine) => `ดาวประจำวัน ${star} ข่มดาวประจำตัว ${mine} ของคุณ วันนี้จะรู้สึกกดดัน`,
  noDirection: 'ปีนี้และเดือนนี้ไม่มีทิศไหนดีกับคุณทั้งสองชั้น ถ้าย้ายตอนนี้จะขัดกับเก้าดาว',
  moveDirections: (ps) => `ทิศดีสำหรับย้ายไป (ปี เดือน และวันตรงกันหมด): ${dirs(ps)}`,
  yearMonthDirections: (ps) => `ทิศดีของปีนี้และเดือนนี้: ${dirs(ps)} (แต่ไม่ดีในวันนี้เอง)`,
  travelDirections: (ps) => `ทิศดีสำหรับเดินทางไปวันนี้: ${dirs(ps)}`,
  rokuyoTime: ROKUYO_TIME,
  best: (r, heads) => `${ROKUYO_TIME[r]}${heads ? ` มุ่งไป${dirs(heads)}` : ''}`,
  rokuyoHours: {
    大安: ['大安: ดีตลอดวัน'],
    先勝: ['先勝: ก่อนเที่ยงเป็นช่วงดี', '先勝: ต้นบ่าย ก่อนถึงช่วงร้าย', '先勝: ช่วงบ่ายที่ไม่ดี', '先勝: ช่วงเย็น พ้นช่วงร้ายแล้ว'],
    友引: ['友引: กลางคืนและช่วงเช้าเป็นช่วงดี', '友引: ช่วงเที่ยงไม่ดี', '友引: ระหว่างเที่ยงกับเย็น', '友引: ช่วงเย็นและกลางคืนเป็นช่วงดี'],
    先負: ['先負: ก่อนเที่ยงไม่ดี', '先負: ต้นบ่าย เริ่มกลับมาดี', '先負: ช่วงบ่ายและเย็นเป็นช่วงดี'],
    仏滅: ['仏滅: ไม่ดีตลอดวัน'],
    赤口: ['赤口: ไม่ดี นอกจากช่วงเที่ยง', '赤口: ดีเฉพาะช่วงเที่ยง', '赤口: ไม่ดี นอกจากช่วงเที่ยง'],
  },
  tomobikiFuneralHour: '友引: ห้ามจัดงานศพไม่ว่ายามไหน',
  butsumetsuRitesHour: '仏滅: ไม่ห้ามพิธีเกี่ยวกับผู้ล่วงลับ',
  kokuLabel: (k, part) => {
    const name = `${'子丑寅卯辰巳午未申酉戌亥'[k]}の刻 (ยาม${KOKU_TH[k]})`
    return part === 'night' ? `${name} เริ่ม 23:00 ของคืนก่อน` : part === 'on' ? `${name} ถึง 01:00` : part === 'first' ? `${name} ช่วงแรก` : part === 'second' ? `${name} ช่วงหลัง` : name
  },
  slotsNote: (r) => `刻 ทั้งสิบสองของวัน (ช่วงละสองชั่วโมงตามนาฬิกา) ให้คะแนนตามช่วงดีร้ายของ ${rk(r)} ตามธรรมเนียม`,
}

const PLAIN_TIME: Record<Rokuyo, string | undefined> = { 大安: 'ได้ทั้งวัน', 先勝: 'ช่วงเช้าก่อนเที่ยง', 友引: 'ช่วงเช้าหรือเย็น เลี่ยง 11:00–13:00', 先負: 'ช่วงบ่ายตั้งแต่ 14:00', 赤口: 'เฉพาะ 11:00–13:00', 仏滅: undefined }
/** "先勝: ก่อนเที่ยงเป็นช่วงดี" → คำไทยนำ ชื่อ 六曜 เป็นคำศัพท์ */
const splitHead = (s: string) => {
  const i = s.indexOf(': ')
  return i < 0 ? s : withTerm(s.slice(i + 2), s.slice(0, i))
}
const mapHours = (r: Record<Rokuyo, string[]>) => Object.fromEntries(Object.entries(r).map(([k, xs]) => [k, xs.map(splitHead)])) as Record<Rokuyo, string[]>

export const NINESTAR_GD_PLAIN_TH: NineStarGdWords = {
  ...NINESTAR_GD_TH,
  taian: (r) => withTerm('วันดีที่สุดในรอบหกวัน ทำได้ทุกเรื่อง', rk(r)),
  tomobikiFuneral: (r) => withTerm('ห้ามจัดงานศพวันนี้ เพราะจะ "ดึงเพื่อน" ตามผู้ตายไป', rk(r)),
  tomobikiCelebration: (r) => withTerm('ดีกับงานแต่งและงานฉลอง ที่ "ดึงเพื่อน" มาร่วมยินดี', rk(r)),
  tomobiki: (r) => withTerm('ดีช่วงเช้าและช่วงเย็น', rk(r)),
  sensho: (r) => withTerm('ช่วงเช้าดี ช่วงบ่ายไม่ดี', rk(r)),
  senbu: (r) => withTerm('ช่วงเช้าอยู่นิ่ง ๆ ไว้ ช่วงบ่ายดีกว่า', rk(r)),
  shakko: (r) => withTerm('ไม่ดี ยกเว้นช่วงเที่ยง (11:00–13:00)', rk(r)),
  butsumetsuCelebration: (r) => withTerm('วันที่ร้ายที่สุดในรอบหกวัน ไม่จัดงานแต่งและงานหมั้น', rk(r)),
  butsumetsuRites: (r) => withTerm('ไม่ห้ามพิธีเกี่ยวกับผู้ล่วงลับ', rk(r)),
  butsumetsu: (r) => withTerm('วันที่ร้ายที่สุดในรอบหกวัน คนส่วนใหญ่เลี่ยงการเริ่มเรื่องใหม่และการย้าย', rk(r)),
  mark: {
    tensha: withTerm('วันที่ดีที่สุดในปฏิทินญี่ปุ่น ฟ้าให้อภัยทุกอย่าง เริ่มอะไรก็ดี', '天赦日 วันฟ้าอภัย'),
    ichiryuLoan: withTerm('อะไรที่เริ่มวันนี้จะงอกเงยหลายเท่า หนี้ก็เช่นกัน อย่ากู้เงิน', '一粒万倍日 วันเมล็ดเดียวงอกหมื่นเท่า'),
    ichiryu: withTerm('อะไรที่เริ่มวันนี้จะงอกเงยหลายเท่า (หนี้ก็เช่นกัน อย่ากู้เงิน)', '一粒万倍日 วันเมล็ดเดียวงอกหมื่นเท่า'),
    ichiryuFuneral: withTerm('ความโศกอาจ "งอกเงย" บางคนจึงเลี่ยงจัดงานศพวันนี้', '一粒万倍日'),
    fujoju: withTerm('วันที่เริ่มอะไรก็มักไม่ออกดอกออกผล', '不成就日 วันไม่สำเร็จ'),
    fujojuPlain: withTerm('วันที่เริ่มอะไรมักไม่สำเร็จ', '不成就日 วันไม่สำเร็จ'),
    sanrinbo: withTerm('ช่างไม่เริ่มงานก่อสร้างวันนี้ (เชื่อว่าไฟจะลามไปสามหลัง)', '三隣亡'),
    sanrinboMove: withTerm('ช่างก่อสร้างเลี่ยงวันนี้ บางคนเลี่ยงการขึ้นบ้านใหม่และซื้อบ้านด้วย', '三隣亡'),
    tora: withTerm('วันเสือ เสือไปได้ไกลแล้วกลับบ้าน ดีกับการเดินทางและเรื่องเงิน', '寅の日'),
    toraWedding: withTerm('วันเสือ เลี่ยงงานแต่ง (เจ้าสาวอาจ "กลับบ้าน")', '寅の日'),
    toraFuneral: withTerm('วันเสือ เลี่ยงงานศพ (ความตายอาจ "กลับมา")', '寅の日'),
    miWedding: withTerm('บางคนเลี่ยงงานแต่งวันนี้ เพราะเทพีเบ็นไซเท็นขี้หึง', '巳の日'),
  },
  mi: (strong) => withTerm(`วันของเทพีเบ็นไซเท็น ดีกับเรื่องเงินและศิลปะ${strong ? ' และเป็นวันที่แรงที่สุด (มาทุก 60 วัน)' : ''}`, strong ? '己巳の日 วันงู' : '巳の日 วันงู'),
  starSupports: (star, mine) => withTerm('พลังของวันหนุนคุณ', `ดาวประจำวัน ${star} ดาวประจำตัว ${mine} (九星 เก้าดาว)`),
  starSame: (star) => withTerm('พลังของวันเข้ากับคุณ', `ดาวประจำวัน ${star} (九星 เก้าดาว)`),
  starControls: (star, mine) => withTerm('พลังของวันกดคุณ วันนี้จะรู้สึกกดดัน', `ดาวประจำวัน ${star} ดาวประจำตัว ${mine} (九星 เก้าดาว)`),
  noDirection: withTerm('ปีนี้และเดือนนี้ไม่มีทิศไหนดีกับคุณทั้งสองชั้น ถ้าย้ายตอนนี้จะขัดกับดาวของคุณ', '九星 เก้าดาว'),
  rokuyoTime: PLAIN_TIME,
  best: (r, heads) => withTerm(`${PLAIN_TIME[r] ?? ''}${heads ? ` มุ่งไป${dirs(heads)}` : ''}`, rk(r)),
  rokuyoHours: mapHours(NINESTAR_GD_TH.rokuyoHours),
  tomobikiFuneralHour: splitHead(NINESTAR_GD_TH.tomobikiFuneralHour),
  butsumetsuRitesHour: splitHead(NINESTAR_GD_TH.butsumetsuRitesHour),
  kokuLabel: (k, part) => {
    const name = `ยาม${KOKU_TH[k]}`
    const text = part === 'night' ? `${name} เริ่ม 23:00 ของคืนก่อน` : part === 'on' ? `${name} ถึง 01:00` : part === 'first' ? `${name} ช่วงแรก` : part === 'second' ? `${name} ช่วงหลัง` : name
    return withTerm(text, `${'子丑寅卯辰巳午未申酉戌亥'[k]}の刻`)
  },
  slotsNote: (r) => withTerm('แบ่งวันเป็นช่วงละสองชั่วโมง ให้คะแนนตามช่วงดีช่วงร้ายของวันนี้ในรอบหกวัน', `刻 六曜 ${rk(r)}`),
}
