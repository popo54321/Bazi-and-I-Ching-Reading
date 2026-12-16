// Western astrology's lucky colours: the colours of the planets that rule the Sun sign and the
// rising sign, for the lucky colours card (src/lucky). No lucky numbers: the art has none.
import type { Tr } from '../../i18n/lang.ts'
import type { GdPerson } from '../../calendar/gooddays/person.ts'
import { sw, type ArtLuck, type LuckRow, type Swatch } from '../../lucky/lucky.ts'

type WPlanet = 'Sun' | 'Moon' | 'Mercury' | 'Venus' | 'Mars' | 'Jupiter' | 'Saturn'
const W_NAME: Record<WPlanet, Tr> = {
  Sun: { en: 'the Sun', th: 'อาทิตย์' }, Moon: { en: 'the Moon', th: 'จันทร์' }, Mercury: { en: 'Mercury', th: 'พุธ' }, Venus: { en: 'Venus', th: 'ศุกร์' },
  Mars: { en: 'Mars', th: 'อังคาร' }, Jupiter: { en: 'Jupiter', th: 'พฤหัส' }, Saturn: { en: 'Saturn', th: 'เสาร์' },
}
/** Traditional planetary colours (as in William Lilly, 1647, simplified). */
const W_COLOURS: Record<WPlanet, Swatch[]> = {
  Sun: [sw('#e0a52b', 'gold', 'ทอง'), sw('#e0822b', 'orange', 'ส้ม')],
  Moon: [sw('#f4f1ea', 'white', 'ขาว'), sw('#b8bcc4', 'silver', 'เงิน')],
  Mercury: [sw('#9a9a8e', 'dove grey', 'เทานกพิราบ'), sw('#d9b13b', 'mixed yellow', 'เหลืองหม่น')],
  Venus: [sw('#2f8a4f', 'green', 'เขียว'), sw('#e9c8d4', 'pale pink', 'ชมพูอ่อน')],
  Mars: [sw('#c8312b', 'red', 'แดง')],
  Jupiter: [sw('#4a3a8a', 'royal purple', 'ม่วงเข้ม'), sw('#2f5fa0', 'blue', 'น้ำเงิน')],
  Saturn: [sw('#1d1d22', 'black', 'ดำ'), sw('#4a3f35', 'dark brown', 'น้ำตาลเข้ม')],
}
const W_RULER: WPlanet[] = ['Mars', 'Venus', 'Mercury', 'Moon', 'Sun', 'Mercury', 'Venus', 'Mars', 'Jupiter', 'Saturn', 'Saturn', 'Jupiter']
const W_SIGN: Tr[] = [
  { en: 'Aries', th: 'เมษ' }, { en: 'Taurus', th: 'พฤษภ' }, { en: 'Gemini', th: 'เมถุน' }, { en: 'Cancer', th: 'กรกฎ' }, { en: 'Leo', th: 'สิงห์' }, { en: 'Virgo', th: 'กันย์' },
  { en: 'Libra', th: 'ตุลย์' }, { en: 'Scorpio', th: 'พิจิก' }, { en: 'Sagittarius', th: 'ธนู' }, { en: 'Capricorn', th: 'มังกร' }, { en: 'Aquarius', th: 'กุมภ์' }, { en: 'Pisces', th: 'มีน' },
]

/** Colours of the planets that rule the Sun sign and, when known, the rising sign. */
export function westernLuck(sunSign: number, ascSign: number | null): ArtLuck {
  const sr = W_RULER[sunSign]
  const rows: LuckRow[] = [
    { occasion: { en: 'Every day, your Sun sign', th: 'ทุกวัน ตามราศีอาทิตย์' }, colours: W_COLOURS[sr], why: { en: `${W_SIGN[sunSign].en} is ruled by ${W_NAME[sr].en}`, th: `ราศี${W_SIGN[sunSign].th}มีดาว${W_NAME[sr].th}เป็นเจ้าราศี` } },
  ]
  if (ascSign !== null && W_RULER[ascSign] !== sr) {
    const ar = W_RULER[ascSign]
    rows.push({ occasion: { en: 'First impressions, your rising sign', th: 'ภาพลักษณ์ภายนอก ตามลัคนา' }, colours: W_COLOURS[ar], why: { en: `${W_SIGN[ascSign].en} rising is ruled by ${W_NAME[ar].en}`, th: `ลัคนาราศี${W_SIGN[ascSign].th}มีดาว${W_NAME[ar].th}เป็นเจ้าราศี` } })
  }
  rows.push({ occasion: { en: 'Love and charm', th: 'ความรัก เสน่ห์' }, colours: W_COLOURS.Venus, why: { en: 'Venus rules love in every chart', th: 'ดาวศุกร์ดูแลเรื่องความรักในทุกดวง' } })
  rows.push({ occasion: { en: 'Money and growth', th: 'การเงิน การเติบโต' }, colours: W_COLOURS.Jupiter, why: { en: 'Jupiter, the greater benefic, rules increase', th: 'ดาวพฤหัส ดาวศุภเคราะห์ใหญ่ ดูแลความงอกเงย' } })
  return {
    art: 'western',
    title: { en: 'Western planet colours', th: 'สีตามดาวแบบตะวันตก' },
    basis: { en: 'From the traditional ruling planets and their colours. Western astrology has no fixed lucky numbers, so none are given.', th: 'มาจากดาวเจ้าราศีแบบดั้งเดิมและสีของดาว โหราศาสตร์ตะวันตกไม่มีเลขมงคลที่ตายตัว จึงไม่ได้ใส่เลขไว้' },
    rows,
  }
}

export function westernPerson(p: GdPerson): ArtLuck | null {
  return p.western ? westernLuck(p.western.planets[0].signIndex, p.western.asc ? p.western.asc.signIndex : null) : null
}
