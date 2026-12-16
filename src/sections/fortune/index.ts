// The fortune arts: ask a question and cast an answer (Plum Blossom, 六爻, 小六壬
// and 大六壬), all on the Fortune telling tab, which loads when first opened.
import type { OracleId } from '../../arts/types.ts'
import { lazyPage } from '../../core/ui/lazyPage.ts'
import { ATLAS_LOOK } from '../../systems/pageTheme.ts'
import type { SectionModule } from '../types.ts'

/** The tab's order of the arts (ORACLE_BASE has the same; a test checks). Ids only, so no art code loads here. */
const ORACLE_IDS = ['plum', 'liuyao', 'xiaoliuren', 'daliuren'] as const satisfies readonly OracleId[]

export const fortune: SectionModule = {
  id: 'fortune',
  name: { en: 'Fortune telling', th: 'เสี่ยงทาย' },
  note: { en: 'Ask a question and cast for an answer', th: 'ตั้งคำถาม แล้วเสี่ยงทายหาคำตอบ' },
  arts: ORACLE_IDS,
  look: ATLAS_LOOK,
  tabs: [
    {
      id: 'fortune',
      label: { en: 'Fortune telling', th: 'เสี่ยงทาย' },
      icon: '☯️',
      note: { en: 'Ask a question: Plum Blossom I Ching and more', th: 'ตั้งคำถามแล้วเสี่ยงทาย: เหมยฮัวอี้ชู่ และศาสตร์อื่น' },
      aliases: ['iching'],
      Page: lazyPage(() => import('../../pages/fortune/FortunePage.tsx')),
    },
  ],
}
