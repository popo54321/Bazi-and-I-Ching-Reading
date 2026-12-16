// Flying Stars feng shui's Read together words in Thai (see togetherWords.ts).
import { PALACE_TH as DIR_TH } from '../../core/luoshu/index.ts'
import { thaiList as list } from '../../i18n/thai.ts'
import type { Palace } from './flyingstars.ts'
import type { FlyingStarsTogetherWords } from './togetherWords.ts'
import { TH as FS } from './words.th.ts'

/** "ทิศเหนือ", or the middle. */
const dir = (p: Palace) => (p === 'C' ? 'ตรงกลาง' : `ทิศ${DIR_TH[p]}`)

export const FLYINGSTARS_TOGETHER_TH: FlyingStarsTogetherWords = {
  gua: '命卦 เลขกั้ว',
  guaValue: (kua, group) => `${kua} ลักษณ์ ${FS.kua[kua].trigram} กลุ่ม${FS.group[group]}`,
  good: 'ทิศดี',
  avoid: 'ทิศที่ควรเลี่ยง',
  mansions: (xs) => list(xs.map(({ dir: d, m }) => `${dir(d)} (${FS.mansion[m].zh} ${FS.mansion[m].en})`)),
  home: 'บ้าน',
  noHome: 'ยังไม่ได้เพิ่มบ้าน เพิ่มได้ในส่วนฮวงจุ้ยเพื่อดูผังดาวเหินของบ้าน',
}
