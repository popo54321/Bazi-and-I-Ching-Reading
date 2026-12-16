// Thai astrology's Year ahead words in Thai (see yearAheadWords.ts). Years stay in the Western count.
import type { YMD } from '../../core/time/index.ts'
import { thaiList as list } from '../../i18n/thai.ts'
import { TH as THAI_TH } from './words.th.ts'
import type { ThaiPoint, ThaiYaWords } from './yearAheadWords.ts'

const SHORT = ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.']
const date = (d: YMD) => `${d.day} ${SHORT[d.month - 1]} ${d.year}`
const thaiPoint = (x: ThaiPoint) => (x === 'ascendant' ? 'ลัคนา' : THAI_TH.body(x))
const days = (t: { from: YMD; to: YMD }) => (t.from.month === t.to.month ? `${t.from.day} ถึง ${date(t.to)}` : `${date(t.from)} ถึง ${date(t.to)}`)

export const THAI_YA_TH: ThaiYaWords = {
  title: (houses) => `เรื่อง${list(houses.slice(0, 3).map((h) => THAI_TH.houseLower(h)))}มีความเคลื่อนไหว`,
  trigger: (t) => `${days(t)} มีความเคลื่อนไหวเรื่อง${list(t.houses.map((h) => THAI_TH.houseLower(h)))}`,
  term: (t) => {
    const hits = [
      { verb: 'กุม', pts: t.joins.map(thaiPoint) },
      { verb: 'เล็ง', pts: t.faces.map(thaiPoint) },
    ]
      .filter((g) => g.pts.length)
      .map((g) => `${g.verb}${list(g.pts)}ของคุณ`)
    return `${THAI_TH.body(t.body)}ใน${THAI_TH.sign(t.sign)} ${hits.join(' และ')}`
  },
  join: (xs) => [...new Set(xs)].join(' '),
  joinTerms: (xs) => `ดาวจร: ${xs.join(' ')}`,
}
