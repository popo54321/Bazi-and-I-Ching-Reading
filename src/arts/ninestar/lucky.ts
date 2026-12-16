// Nine Star Ki's lucky colours and numbers: the main star's own colour and the stars that feed
// it, for a person (lucky/forPerson.ts gathers every art's).
import type { GdPerson } from '../../calendar/gooddays/person.ts'
import type { Element } from '../../core/ganzhi/index.ts'
import type { Tr } from '../../i18n/lang.ts'
import { generatedBy, sw, type ArtLuck, type Swatch } from '../../lucky/lucky.ts'
import { STARS } from './ninestar.ts'
import { TH as NINESTAR_TH } from './words.th.ts'

const NS_COLOUR: Record<number, Swatch> = {
  1: sw('#f4f1ea', 'white', 'ขาว'), 2: sw('#1d1d22', 'black', 'ดำ'), 3: sw('#2c7a7b', 'jade blue', 'ฟ้าอมเขียว'), 4: sw('#2f8a4f', 'green', 'เขียว'),
  5: sw('#d9b13b', 'yellow', 'เหลือง'), 6: sw('#f4f1ea', 'white', 'ขาว'), 7: sw('#c8312b', 'red', 'แดง'), 8: sw('#f4f1ea', 'white', 'ขาว'), 9: sw('#6b3fa0', 'purple', 'ม่วง'),
}
const NS_ELEMENT: Record<number, Element> = { 1: 'Water', 2: 'Earth', 3: 'Wood', 4: 'Wood', 5: 'Earth', 6: 'Metal', 7: 'Metal', 8: 'Earth', 9: 'Fire' }

/** The main star’s own colour and number, and the colours of the stars that feed it. */
export function nineStarLuck(honmei: number, starName: string | Tr): ArtLuck {
  const name: Tr = typeof starName === 'string' ? { en: starName, th: starName } : starName
  const feeder = generatedBy(NS_ELEMENT[honmei])
  const feeders = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((s) => NS_ELEMENT[s] === feeder)
  return {
    art: 'ninestar',
    title: { en: 'Nine Star Ki 九星', th: 'เก้าดาว 九星' },
    basis: { en: `Your main star is ${name.en}. Its name carries its colour and its number.`, th: `ดาวประจำปีเกิดของคุณคือ ${name.th ?? name.en} ชื่อดาวบอกทั้งสีและเลขของดาว` },
    rows: [
      { occasion: { en: 'Every day, your own star', th: 'ทุกวัน ดาวของคุณเอง' }, colours: [NS_COLOUR[honmei]], numbers: [honmei], why: { en: 'the colour in your star’s name', th: 'สีในชื่อดาวของคุณ' } },
      {
        occasion: { en: 'Support and recovery', th: 'มีคนหนุน ฟื้นตัว' },
        colours: [...new Map(feeders.map((s) => [NS_COLOUR[s].hex, NS_COLOUR[s]])).values()],
        numbers: feeders,
        why: { en: 'stars whose element feeds yours (相生)', th: 'ดาวที่ธาตุหนุนธาตุของคุณ (相生)' },
      },
    ],
  }
}

function nineStarPerson(p: GdPerson): ArtLuck | null {
  if (!p.nineStar) return null
  const s = STARS[p.nineStar.honmei]
  return nineStarLuck(p.nineStar.honmei, { en: `${s.ja} (${s.en})`, th: `${s.ja} (${NINESTAR_TH.starEn[p.nineStar.honmei]})` })
}

export const ninestarLucky = { person: nineStarPerson }
