// Korean Saju's section of the calendar export (src/export/calendar): the chart and reading, the
// 대운 and 세운 in the range, and one line per day from the Korean almanac (만세력).
import { lifeStage } from '../../chart/engine/chart.ts'
import { pairKey, SIX_CLASH, tenGod, type Branch } from '../../core/ganzhi/index.ts'
import { koreanMonth, type KoreanDay } from './almanac.ts'
import { BRANCH_KO, BRANCH_TTI, STAGE_KO, TEN_GOD_KO, gzKo } from './korean.ts'
import { sajuReading, sajuText, sajuYearOf, seunLine } from './reading.ts'
import { sajuChart } from './chart.ts'
import type { SajuChart } from './chart.types.ts'
import { seun } from './daeun.ts'
import { VERDICT_KO } from './texts.ts'
import { byMonths, cached, type ExportPerson } from '../../export/calendar/context.ts'
import { dashList as list } from '../../core/text/index.ts'
import { WEEKDAY, type DayRef } from '../../export/calendar/range.ts'
import { isoOf } from '../../core/time/index.ts'
import type { ArtExport } from '../../export/calendar/arts/types.ts'

const wd = (d: DayRef) => `${d.iso} ${WEEKDAY[d.weekday]}`

const sj = (p: ExportPerson): SajuChart => cached(p.chart, 'saju', () => sajuChart(p.chart))
const clashes = (a: Branch, b: Branch) => SIX_CLASH.has(pairKey(a, b))

export const sajuExport: ArtExport = {
  id: 'saju',
  title: 'Korean Saju 사주팔자 with the Korean almanac 만세력',
  school: () => 'Mainstream 자평 school: 지장간 by 월률분야 days; 용신 by 억부 with 조후 (궁통보감) deciding in 巳午未 and 亥子丑 months; 12신살 from the year and day branch; 삼재 counted from 입춘; Korean lunar dates computed in KST; 손 없는 날 on lunar days ending in 9 or 0.',
  timing: () => 'Korean lunar dates, 절기 times and the 12직 month are in Korean time (KST, UTC+09:00); day lines follow the calendar date.',
  profile: (p, today) => sajuText(sj(p), p.name, today),
  reading: (p, today) => sajuReading(sj(p), today),
  periods: (ctx) => {
    const c = sj(ctx.person)
    const out: string[] = []
    const y0 = ctx.from.year
    const y1 = ctx.to.year
    for (const d of c.daeun.pillars) {
      if (d.endYear < y0 || d.startYear > y1) continue
      out.push(`대운 ${gzKo(d.stem, d.branch)} ${d.startYear}–${d.endYear} (만 ${d.ageMan}세 from ${c.daeun.startDate.month}/${c.daeun.startDate.day}): ${TEN_GOD_KO[d.stemGod].ko} over ${TEN_GOD_KO[d.branchGod].ko}, 12운성 ${STAGE_KO[d.stage]?.ko ?? d.stage}; ${VERDICT_KO[d.verdict]}${d.relations.length ? `; ${d.relations.join('; ')}` : ''}`)
    }
    const s0 = sajuYearOf(new Date(Date.UTC(ctx.from.year, ctx.from.month - 1, ctx.from.day, 3)))
    const s1 = sajuYearOf(new Date(Date.UTC(ctx.to.year, ctx.to.month - 1, ctx.to.day, 3)))
    for (const y of seun(c, s0, s1 - s0 + 1)) out.push(`세운 (from 입춘) ${seunLine(y, c.gender)}`)
    return out
  },
  dayFields: 'date weekday | 일진 day pillar | 음력 lunar month.day | 12직 officer | 손 없는 날 | 절기 solar term (KST) | holidays | for you (day stem 십성 / 12운성 of your 일간 / 충 clashes)',
  days: (ctx) => {
    const c = sj(ctx.person)
    const all: Map<string, KoreanDay> = byMonths(ctx, koreanMonth, (x) => isoOf(x.date))
    const day = c.pillars.find((p) => p.key === 'day')!
    const year = c.pillars.find((p) => p.key === 'year')!
    return ctx.days.map((d) => {
      const x = all.get(d.iso)
      if (!x) return `${wd(d)} | outside 1900–2100`
      const god = TEN_GOD_KO[tenGod(c.dm, x.ilJin.stem)]
      const stage = STAGE_KO[lifeStage(c.dm, x.ilJin.branch)]
      const cl = [clashes(x.ilJin.branch, day.branch) && `충 your day branch ${day.branch}`, clashes(x.ilJin.branch, year.branch) && `충 your year branch ${year.branch} (${BRANCH_TTI[year.branch]}띠)`]
      return [
        wd(d),
        `${gzKo(x.ilJin.stem, x.ilJin.branch)} ${BRANCH_TTI[x.ilJin.branch]}날`,
        `${x.lunar.leap ? '윤' : ''}${x.lunar.month}.${x.lunar.day}`,
        `${x.officer.ko}(${x.officer.hanja}) ${x.officer.en} ${x.officer.tone}`,
        x.sonEomneun ? '손 없는 날' : '-',
        list(x.terms.map((t) => `${t.ko}(${t.hanja}) ${t.time}${t.jie ? ` ${BRANCH_KO[t.monthBranch!]}월 begins` : ''}`)),
        list(x.holidays.map((h) => `${h.ko} ${h.en}${h.publicHoliday ? ' (public holiday)' : ''}`)),
        `${god.ko}(${god.en}) / ${stage?.ko ?? '-'}(${stage?.en ?? ''}) / ${list(cl)}`,
      ].join(' | ')
    })
  },
}

