// Calendar export for Nine Star Ki (Japan) and Korean Saju.
import { lifeStage } from '../../../chart/engine/chart'
import { pairKey, SIX_CLASH } from '../../../calendar/interactions'
import { tenGod, type Branch } from '../../../shared/ganzhi'
import { localToUtc } from '../../../chart/engine/time'
import { dayDirections, monthPeriod, nineStarChart, nineStarMonth, PALACE_EN, relation, solarYearMonth, yearPeriod, type DayInfo, type DirectionInfo, type NineStarChart, type Period } from '../../../systems/ninestar/ninestar'
import { nineStarReading, nineStarText, starName } from '../../../systems/ninestar/reading'
import { MARK_TEXT, PALACE_THEME, ROKUYO_TEXT } from '../../../systems/ninestar/texts'
import { koreanMonth, type KoreanDay } from '../../../systems/saju/almanac'
import { BRANCH_KO, BRANCH_TTI, STAGE_KO, TEN_GOD_KO, gzKo } from '../../../systems/saju/korean'
import { sajuReading, sajuText, sajuYearOf, seunLine } from '../../../systems/saju/reading'
import { sajuChart, seun, type SajuChart } from '../../../systems/saju/saju'
import { VERDICT_KO } from '../../../systems/saju/texts'
import { byMonths, cached, type ExportPerson } from '../context'
import { dashList as list } from '../../../core/text'
import { WEEKDAY, type DayRef } from '../range'
import { isoOf } from '../../../core/time'
import type { ArtExport } from './types'

const wd = (d: DayRef) => `${d.iso} ${WEEKDAY[d.weekday]}`
const noonIn = (d: DayRef, tz: string) => localToUtc({ year: d.year, month: d.month, day: d.day, hour: 12, minute: 0 }, tz)

// ---------- Nine Star Ki ----------

const ns = (p: ExportPerson): NineStarChart => cached(p.chart, 'ninestar', () => nineStarChart(p.chart))
const dirLine = (dirs: DirectionInfo[]) => {
  const pick = (s: DirectionInfo['status']) => dirs.filter((d) => d.status === s).map((d) => PALACE_EN[d.palace])
  return `best ${list(pick('best'))}; good ${list(pick('good'))}; avoid ${list(pick('bad'))}`
}
const periodLine = (p: Period) => `centre ${starName(p.center)}; your star in ${PALACE_THEME[p.mine].name}; directions: ${dirLine(p.dirs)}`

export const nineStarExport: ArtExport = {
  id: 'ninestar',
  title: 'Nine Star Ki 九星気学 with the Japanese almanac 暦',
  school: () => 'Modern Nine Star Ki (九星気学, as set by Sonoda Shinjirō): years from 立春 and months from the 節 solar terms; day stars switch at the 甲子 day nearest each solstice (no special rule for the rare 240-day gap); 六曜 from the lunar date; 天赦日, 一粒万倍日, 不成就日, 寅の日, 巳の日 and 三隣亡 by the usual almanac tables.',
  timing: () => 'Day lines follow the calendar date (Japanese almanac days, midnight to midnight). Year and month boards change at the 節 solar terms.',
  profile: (p, today) => nineStarText(ns(p), p.name, today),
  reading: (p) => nineStarReading(ns(p)),
  periods: (ctx) => {
    const c = ns(ctx.person)
    const out: string[] = []
    const seenY = new Set<number>()
    const seenM = new Set<string>()
    for (const d of ctx.days) {
      const s = solarYearMonth(noonIn(d, 'Asia/Tokyo'))
      if (!seenY.has(s.year)) {
        seenY.add(s.year)
        out.push(`Year from 立春 ${s.year} (${s.yearBranch}): ${periodLine(yearPeriod(c, s.year))}`)
      }
      const k = `${s.year}-${s.month}`
      if (seenM.has(k)) continue
      seenM.add(k)
      out.push(`Month ${s.monthBranch} (in force on ${d.iso}): ${periodLine(monthPeriod(c, s.year, s.month))}`)
    }
    return out
  },
  dayFields: 'date weekday | day stem-branch | lunar month/day | 六曜 | day star | special days | day star against your main star | your day directions (for short trips and errands)',
  days: (ctx) => {
    const c = ns(ctx.person)
    const all: Map<string, DayInfo> = byMonths(ctx, nineStarMonth, (x) => isoOf(x.date))
    return ctx.days.map((d) => {
      const x = all.get(d.iso)!
      return [
        wd(d),
        x.ganzhi,
        `${x.lunar.month}/${x.lunar.day}`,
        `${x.rokuyo} ${ROKUYO_TEXT[x.rokuyo].en}`,
        starName(x.star),
        list(x.marks.map((m) => `${m} ${MARK_TEXT[m].en} (${MARK_TEXT[m].good ? 'good' : 'bad'})`)),
        relation(c.honmei, x.star),
        dirLine(dayDirections(c, x)),
      ].join(' | ')
    })
  },
  notes: () => [`六曜: ${Object.entries(ROKUYO_TEXT).map(([k, v]) => `${k} ${v.en}: ${v.text}`).join('; ')}.`, 'Relations: same, supports-you and you-support are easy; you-control is workable; controls-you is the hard one.'],
}

// ---------- Korean Saju ----------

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

