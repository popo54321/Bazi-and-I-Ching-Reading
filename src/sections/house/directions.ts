// The person's good and bad directions for the Lucky home page, from the Flying
// Stars art's own Eight Mansions working (八宅), so the two pages always agree.
// Pages may not reach inside an art's folder (structure.test.ts), so they come here.
import type { ChartResult } from '../../chart/engine/chart.ts'
import type { Lang } from '../../i18n/lang.ts'
import { solarYearMonth } from '../../core/luoshu/index.ts'
import { BAD_MANSIONS, GOOD_MANSIONS, kuaProfile, type MansionStar } from '../../arts/flyingstars/flyingstars.ts'
import { FLYINGSTARS_WORDS } from '../../arts/flyingstars/words.ts'
import { PLAIN_FS_VIEW } from '../../arts/flyingstars/plainView.ts'

export type { MansionStar }

export interface DirectionRow {
  star: MansionStar
  /** The direction: "North-east". */
  dir: string
  /** What it brings, in a few plain words. */
  meaning: string
  /** The star's Chinese name: 生氣. */
  zh: string
}

export interface PersonDirections {
  /** The feng shui year (it starts on about 4 February). */
  solarYear: number
  male: boolean
  good: DirectionRow[]
  bad: DirectionRow[]
}

export function personDirections(chart: ChartResult, lang: Lang): PersonDirections {
  const kua = kuaProfile(solarYearMonth(chart.utcMillis).year, chart.input.gender)
  const fs = FLYINGSTARS_WORDS[lang]
  const row = (star: MansionStar): DirectionRow => ({ star, dir: fs.palace[kua.dirs[star]], meaning: PLAIN_FS_VIEW[lang].mansion[star], zh: fs.mansion[star].zh })
  return { solarYear: kua.solarYear, male: kua.gender === 'male', good: GOOD_MANSIONS.map(row), bad: BAD_MANSIONS.map(row) }
}
