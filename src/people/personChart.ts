import { computeChart, type ChartInput, type ChartResult } from '../chart/engine/chart'
import { chartForArt, type ThaiDayStart } from '../chart/engine/artTime'
import type { TimeNotes } from '../chart/ChartForm'
import { birthWeekday } from 'suriyayatra'
import { thaiDayStart } from '../systems/thai/thai'
import { formToInput, type FormState } from '../chart/formState'
import { BRANCH_INFO } from '../shared/ganzhi'
import type { ZiHourRule } from '../shared/settings'
import { tr, type Lang } from '../i18n/lang'

export function personInput(form: FormState, ziHourRule: ZiHourRule): ChartInput {
  return formToInput({ ...form, ziHourRule })
}

export function chartFor(form: FormState, ziHourRule: ZiHourRule): { chart?: ChartResult; input?: ChartInput; error?: string } {
  try {
    const input = personInput(form, ziHourRule)
    return { chart: computeChart(input), input }
  } catch (e) {
    return { error: (e as Error).message }
  }
}

const HOUR_RANGE: Record<string, string> = {
  子: '23:00 to 01:00', 丑: '01:00 to 03:00', 寅: '03:00 to 05:00', 卯: '05:00 to 07:00', 辰: '07:00 to 09:00', 巳: '09:00 to 11:00',
  午: '11:00 to 13:00', 未: '13:00 to 15:00', 申: '15:00 to 17:00', 酉: '17:00 to 19:00', 戌: '19:00 to 21:00', 亥: '21:00 to 23:00',
}
const HOUR_RANGE_TH: Record<string, string> = Object.fromEntries(Object.entries(HOUR_RANGE).map(([k, v]) => [k, v.replace(' to ', ' ถึง ')]))
const ANIMAL_TH: Record<string, string> = { 子: 'ชวด', 丑: 'ฉลู', 寅: 'ขาล', 卯: 'เถาะ', 辰: 'มะโรง', 巳: 'มะเส็ง', 午: 'มะเมีย', 未: 'มะแม', 申: 'วอก', 酉: 'ระกา', 戌: 'จอ', 亥: 'กุน' }
const pad = (n: number) => String(n).padStart(2, '0')
const hhmm = (h: number, m: number) => `${pad(h)}:${pad(m)}`
const pillarText = (c: ChartResult, k: 'day' | 'hour') => {
  const p = c.pillars.find((x) => x.key === k)
  return p ? `${p.stem}${p.branch}` : ''
}

/** Plain notes, in English or Thai, on whether sun time and the 23:00 rule change this birth's chart. */
export function timeNotes(form: FormState, ziHourRule: ZiHourRule, lang: Lang = 'en'): TimeNotes {
  const t = (en: string, th: string) => tr({ en, th }, lang)
  if (form.timeUnknown) return { solar: t('Birth time unknown, so this setting has no effect.', 'ไม่ทราบเวลาเกิด ตัวเลือกนี้จึงไม่มีผล') }
  const out: TimeNotes = {}
  try {
    const clock = computeChart(personInput({ ...form, useTrueSolarTime: false }, ziHourRule))
    const sun = computeChart(personInput({ ...form, useTrueSolarTime: true }, ziHourRule))
    if (sun.input.longitude === undefined) {
      out.solar = t('Sun time needs the birth place longitude. Pick a city or enter the longitude.', 'เวลาตามดวงอาทิตย์ต้องใช้ลองจิจูดของสถานที่เกิด เลือกเมืองหรือใส่ลองจิจูด')
    } else {
      const diff = Math.round(sun.solarCorrectionMinutes)
      const hClock = clock.pillars.find((p) => p.key === 'hour')
      const hSun = sun.pillars.find((p) => p.key === 'hour')
      const same = pillarText(clock, 'hour') === pillarText(sun, 'hour') && pillarText(clock, 'day') === pillarText(sun, 'day')
      const sunAt = hhmm(sun.usedLocalTime.hour, sun.usedLocalTime.minute)
      const base = t(
        `For this birth, clock time ${form.time} is ${sunAt} by the sun (${Math.abs(diff)} minutes ${diff < 0 ? 'earlier' : 'later'}).`,
        `ดวงนี้เกิดเวลา ${form.time} ตามนาฬิกา ตรงกับ ${sunAt} ตามดวงอาทิตย์ (${diff < 0 ? 'เร็วกว่า' : 'ช้ากว่า'} ${Math.abs(diff)} นาที)`,
      )
      const hb = hSun!.branch
      const dc = pillarText(clock, 'day')
      const ds = pillarText(sun, 'day')
      const hc = `${hClock!.stem}${hClock!.branch}`
      const hs = `${hSun!.stem}${hb}`
      out.solar = same
        ? t(`${base} Both fall in the ${hb} ${BRANCH_INFO[hb].animal} hour (${HOUR_RANGE[hb]}), so this choice does not change the chart.`, `${base} ทั้งสองแบบตกยาม ${hb} (${ANIMAL_TH[hb]} ${HOUR_RANGE_TH[hb]}) ตัวเลือกนี้จึงไม่เปลี่ยนดวง`)
        : t(
            `${base} This changes the chart: clock time gives the ${dc} day and ${hc} hour; sun time gives the ${ds} day and ${hs} hour. Traditional practice uses sun time.`,
            `${base} ตัวเลือกนี้เปลี่ยนดวง เวลานาฬิกาได้วัน ${dc} ยาม ${hc} ส่วนเวลาตามดวงอาทิตย์ได้วัน ${ds} ยาม ${hs} ตำราดั้งเดิมใช้เวลาตามดวงอาทิตย์`,
          )
    }
    const used = (form.useTrueSolarTime ? sun : clock).usedLocalTime
    if (used.hour === 23) {
      const other = computeChart(personInput(form, ziHourRule === 'next-day' ? 'same-day' : 'next-day'))
      const mine = form.useTrueSolarTime ? sun : clock
      const next = pillarText(ziHourRule === 'next-day' ? mine : other, 'day')
      const sameDay = pillarText(ziHourRule === 'same-day' ? mine : other, 'day')
      out.zi = t(
        `This birth is in the 23:00 hour, so the choice matters: the next-day rule gives the ${next} day, the same-day rule the ${sameDay} day.`,
        `ดวงนี้เกิดในยาม 23:00 ตัวเลือกนี้จึงมีผล ถ้านับเป็นวันถัดไปจะได้วัน ${next} ถ้านับเป็นวันเดียวกันจะได้วัน ${sameDay}`,
      )
    } else {
      out.zi = t('This birth is not between 23:00 and midnight, so this choice does not affect it.', 'ดวงนี้ไม่ได้เกิดระหว่าง 23:00 ถึงเที่ยงคืน ตัวเลือกนี้จึงไม่มีผล')
    }
    const bazi = form.useTrueSolarTime ? sun : clock
    for (const [art, en, th] of [['saju', 'Korean Saju', 'ดวงซาจูเกาหลี'], ['ziwei', 'Zi Wei', 'จื่อเวย']] as const) {
      const own = chartForArt(bazi, art)
      if (own === bazi) continue
      const same = pillarText(own, 'day') === pillarText(bazi, 'day') && pillarText(own, 'hour') === pillarText(bazi, 'hour')
      const [od, oh, bd, bh] = [pillarText(own, 'day'), pillarText(own, 'hour'), pillarText(bazi, 'day'), pillarText(bazi, 'hour')]
      out[art] = same
        ? t(`For this birth ${en}'s own choices give the same day and hour as Bazi.`, `สำหรับดวงนี้ ${th} นับได้วันและยามเดียวกับดวงจีน`)
        : t(`${en} counts this birth as the ${od} day and ${oh} hour; Bazi gives the ${bd} day and ${bh} hour.`, `${th} นับดวงนี้เป็นวัน ${od} ยาม ${oh} ส่วนดวงจีนได้วัน ${bd} ยาม ${bh}`)
    }
    out.thai = thaiNote(bazi, lang)
  } catch {
    /* form not complete yet */
  }
  return out
}

const THAI_RULE: Record<ThaiDayStart, string> = { six: '06:00', sunrise: 'sunrise', midnight: 'midnight' }
const THAI_RULE_TH: Record<ThaiDayStart, string> = { six: ' 06:00', sunrise: 'ดวงอาทิตย์ขึ้น', midnight: 'เที่ยงคืน' }

/** The Thai birth day under each rule, so the choice can be seen to matter or not. */
function thaiNote(c: ChartResult, lang: Lang): string | undefined {
  const t = c.input.time
  if (!t) return undefined
  const day = (rule: ThaiDayStart) => {
    const start = thaiDayStart({ ...c, input: { ...c.input, artTime: { ...c.input.artTime, thaiDayStart: rule } } })
    return birthWeekday(c.input.date, t.hour, t.minute, start.minute).dayTh
  }
  const rules = (['six', 'sunrise', 'midnight'] as const).map((r) => ({ r, d: day(r) }))
  if (rules.every((x) => x.d === rules[0].d))
    return tr({ en: `Every rule gives the same Thai birth day for this birth: วัน${rules[0].d}.`, th: `ทุกแบบให้วันเกิดตามดวงไทยตรงกัน คือวัน${rules[0].d}` }, lang)
  return tr(
    {
      en: `For this birth: ${rules.map((x) => `วัน${x.d} by ${THAI_RULE[x.r]}`).join(', ')}.`,
      th: `ดวงนี้ ${rules.map((x) => `ถ้าขึ้นวันใหม่ตอน${THAI_RULE_TH[x.r]} เป็นวัน${x.d}`).join(' ')}`,
    },
    lang,
  )
}

import type { MyChart } from '../shared/myChart'

export function toMyChart(c: ChartResult, name?: string): MyChart {
  const gz = (k: 'year' | 'month' | 'day' | 'hour') => {
    const p = c.pillars.find((x) => x.key === k)
    return p ? p.stem + p.branch : null
  }
  const t = c.input.time
  return {
    name: name || undefined,
    gender: c.input.gender,
    birthYear: c.input.date.year,
    birth: `${c.input.date.year}-${pad(c.input.date.month)}-${pad(c.input.date.day)}${t ? ` ${pad(t.hour)}:${pad(t.minute)}` : ''}`,
    pillars: { year: gz('year')!, month: gz('month')!, day: gz('day')!, hour: gz('hour') },
  }
}
