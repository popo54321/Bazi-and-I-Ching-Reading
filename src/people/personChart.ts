import { computeChart, type ChartInput, type ChartResult } from '../chart/engine/chart.ts'
import { chartForArt, type ThaiDayStart } from '../chart/engine/artTime.ts'
import type { TimeNote, TimeNotes } from '../chart/ChartForm.tsx'
import { birthWeekday } from 'suriyayatra'
import { thaiDayStart } from '../arts/thai/thai.ts'
import { formToInput, type FormState } from '../chart/formState.ts'
import { BRANCH_INFO, type Branch } from '../core/ganzhi/index.ts'
import type { ZiHourRule } from '../shared/settings.ts'
import type { Lang } from '../i18n/lang.ts'
import { tFor } from '../core/text/index.ts'
import { pad2, type Place } from '../core/time/index.ts'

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

/** The birth place of a chart, when it has coordinates. */
export function birthPlace(c: ChartResult): Place | null {
  const { latitude, longitude, timeZone, placeName } = c.input
  return latitude != null && longitude != null ? { name: placeName || 'birth place', latitude, longitude, timeZone } : null
}

const HOUR_RANGE: Record<string, string> = {
  子: '23:00 to 01:00', 丑: '01:00 to 03:00', 寅: '03:00 to 05:00', 卯: '05:00 to 07:00', 辰: '07:00 to 09:00', 巳: '09:00 to 11:00',
  午: '11:00 to 13:00', 未: '13:00 to 15:00', 申: '15:00 to 17:00', 酉: '17:00 to 19:00', 戌: '19:00 to 21:00', 亥: '21:00 to 23:00',
}
const HOUR_RANGE_TH: Record<string, string> = Object.fromEntries(Object.entries(HOUR_RANGE).map(([k, v]) => [k, v.replace(' to ', ' ถึง ')]))
const ANIMAL_TH: Record<string, string> = { 子: 'ชวด', 丑: 'ฉลู', 寅: 'ขาล', 卯: 'เถาะ', 辰: 'มะโรง', 巳: 'มะเส็ง', 午: 'มะเมีย', 未: 'มะแม', 申: 'วอก', 酉: 'ระกา', 戌: 'จอ', 亥: 'กุน' }
const hhmm = (h: number, m: number) => `${pad2(h)}:${pad2(m)}`
const pillarText = (c: ChartResult, k: 'day' | 'hour') => {
  const p = c.pillars.find((x) => x.key === k)
  return p ? `${p.stem}${p.branch}` : ''
}

/** Plain notes, in English or Thai, on whether sun time and the 23:00 rule change this birth's chart.
 *  Each note leads with everyday words; the pillars (辛未 day, 癸巳 hour) go in `term`, shown in small grey type. */
export function timeNotes(form: FormState, ziHourRule: ZiHourRule, lang: Lang = 'en'): TimeNotes {
  const t = tFor(lang)
  if (form.timeUnknown) return { solar: { text: t('Birth time unknown, so this setting has no effect.', 'ไม่ทราบเวลาเกิด ตัวเลือกนี้จึงไม่มีผล') } }
  const out: TimeNotes = {}
  const slot = (b: string) => (lang === 'th' ? HOUR_RANGE_TH[b] : HOUR_RANGE[b])
  const hourName = (b: string) => t(`${b} ${BRANCH_INFO[b as Branch].animal} hour`, `ยาม ${b} ${ANIMAL_TH[b]}`)
  try {
    const clock = computeChart(personInput({ ...form, useTrueSolarTime: false }, ziHourRule))
    const sun = computeChart(personInput({ ...form, useTrueSolarTime: true }, ziHourRule))
    if (sun.input.longitude === undefined) {
      out.solar = {
        text: t('Counting by the sun needs to know where you were born. Pick a city, or type how far east or west.', 'การนับตามดวงอาทิตย์ต้องรู้ว่าเกิดที่ไหน เลือกเมือง หรือใส่ว่าไปทางตะวันออกหรือตะวันตกแค่ไหน'),
        term: t('longitude', 'ลองจิจูด'),
      }
    } else {
      const diff = Math.round(sun.solarCorrectionMinutes)
      const hClock = clock.pillars.find((p) => p.key === 'hour')!
      const hSun = sun.pillars.find((p) => p.key === 'hour')!
      const sunAt = hhmm(sun.usedLocalTime.hour, sun.usedLocalTime.minute)
      const base = t(
        `For this birth, ${form.time} on the clock is ${sunAt} by the sun (${Math.abs(diff)} minutes ${diff < 0 ? 'earlier' : 'later'}).`,
        `ดวงนี้เกิดเวลา ${form.time} ตามนาฬิกา ตรงกับ ${sunAt} ตามดวงอาทิตย์ (${diff < 0 ? 'เร็วกว่า' : 'ช้ากว่า'} ${Math.abs(diff)} นาที)`,
      )
      const [dc, ds] = [pillarText(clock, 'day'), pillarText(sun, 'day')]
      const [hc, hs] = [pillarText(clock, 'hour'), pillarText(sun, 'hour')]
      if (dc === ds && hc === hs) {
        out.solar = {
          text: t(`${base} Both are in the same two-hour slot, ${slot(hSun.branch)}, so this choice does not change your reading.`, `${base} ทั้งสองแบบอยู่ในยามเดียวกัน คือ ${slot(hSun.branch)} ตัวเลือกนี้จึงไม่เปลี่ยนดวง`),
          term: hourName(hSun.branch),
        }
      } else {
        const dayMoved = dc !== ds
        const hourMoved = hClock.branch !== hSun.branch
        const where = [
          dayMoved ? (diff < 0 ? t('on the day before', 'ตกเป็นวันก่อนหน้า') : t('on the next day', 'ตกเป็นวันถัดไป')) : '',
          hourMoved ? t(`in the ${slot(hSun.branch)} slot instead of ${slot(hClock.branch)}`, `อยู่ในยาม ${slot(hSun.branch)} แทนยาม ${slot(hClock.branch)}`) : '',
        ].filter(Boolean)
        out.solar = {
          text: t(
            `${base} That puts it ${where.join(' and ') || 'at a different point'}, so your reading changes. Traditional practice counts by the sun.`,
            `${base} เวลาเกิดจึง${where.join(' และ') || 'เลื่อนไป'} ดวงจึงเปลี่ยน ตำราดั้งเดิมนับตามดวงอาทิตย์`,
          ),
          term: t(`clock: ${dc} day, ${hc} hour · sun: ${ds} day, ${hs} hour`, `นาฬิกา: วัน ${dc} ยาม ${hc} · ดวงอาทิตย์: วัน ${ds} ยาม ${hs}`),
        }
      }
    }
    const bazi = form.useTrueSolarTime ? sun : clock
    if (bazi.usedLocalTime.hour === 23) {
      const other = computeChart(personInput(form, ziHourRule === 'next-day' ? 'same-day' : 'next-day'))
      const next = pillarText(ziHourRule === 'next-day' ? bazi : other, 'day')
      const sameDay = pillarText(ziHourRule === 'same-day' ? bazi : other, 'day')
      out.zi = {
        text: t(
          'This birth is between 23:00 and midnight, so this choice matters: it decides which day stands for you, and your reading changes with it.',
          'ดวงนี้เกิดระหว่าง 23:00 ถึงเที่ยงคืน ตัวเลือกนี้จึงมีผล เพราะใช้ตัดสินว่าวันไหนคือตัวคุณ ดวงจึงเปลี่ยนตาม',
        ),
        term: t(`next day: ${next} day · same day: ${sameDay} day`, `วันถัดไป: วัน ${next} · วันเดียวกัน: วัน ${sameDay}`),
      }
    } else {
      out.zi = { text: t('This birth is not between 23:00 and midnight, so this choice does not affect it.', 'ดวงนี้ไม่ได้เกิดระหว่าง 23:00 ถึงเที่ยงคืน ตัวเลือกนี้จึงไม่มีผล') }
    }
    for (const [art, en, th] of [['saju', 'Korean Saju', 'ดวงซาจูเกาหลี'], ['ziwei', 'Zi Wei', 'จื่อเวย']] as const) {
      const own = chartForArt(bazi, art)
      if (own === bazi) continue
      const [od, oh, bd, bh] = [pillarText(own, 'day'), pillarText(own, 'hour'), pillarText(bazi, 'day'), pillarText(bazi, 'hour')]
      const term = t(`${en}: ${od} day, ${oh} hour · Bazi: ${bd} day, ${bh} hour`, `${th}: วัน ${od} ยาม ${oh} · ดวงจีน: วัน ${bd} ยาม ${bh}`)
      if (od === bd && oh === bh) {
        out[art] = { text: t(`For this birth, ${en}'s own way gives the same day and two-hour slot as the settings above, so nothing changes.`, `สำหรับดวงนี้ ${th}นับได้วันและยามเดียวกับที่ตั้งไว้ด้านบน จึงไม่มีอะไรเปลี่ยน`) }
        continue
      }
      const ob = own.pillars.find((p) => p.key === 'hour')!.branch
      const bb = bazi.pillars.find((p) => p.key === 'hour')!.branch
      const dayPart = od !== bd ? t(' on a different day', 'เป็นอีกวัน') : ''
      const hourPart =
        ob !== bb
          ? t(`${dayPart ? ' and' : ''} in the ${slot(ob)} slot, where the settings above give ${slot(bb)}`, `${dayPart ? ' และ' : ''}อยู่ในยาม ${slot(ob)} ส่วนที่ตั้งไว้ด้านบนได้ยาม ${slot(bb)}`)
          : ''
      out[art] = {
        text: t(
          `${en}'s own way puts this birth${dayPart || hourPart ? dayPart + hourPart : ' at a different point'}, so its reading differs.`,
          `${th}นับดวงนี้${dayPart || hourPart ? dayPart + hourPart : 'ต่างไปเล็กน้อย'} ดวงของศาสตร์นี้จึงต่างไป`,
        ),
        term,
      }
    }
    out.thai = thaiNote(bazi, lang)
  } catch {
    /* form not complete yet */
  }
  return out
}

const THAI_RULE: Record<ThaiDayStart, string> = { six: '06:00', sunrise: 'sunrise', midnight: 'midnight' }
const THAI_RULE_TH: Record<ThaiDayStart, string> = { six: ' 06:00', sunrise: 'ดวงอาทิตย์ขึ้น', midnight: 'เที่ยงคืน' }
/** English weekday names by suriyayatra's index (7 is Wednesday night). */
const WEEKDAY_EN = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Wednesday night']

/** The Thai birth day under each rule, so the choice can be seen to matter or not. */
function thaiNote(c: ChartResult, lang: Lang): TimeNote | undefined {
  const t = c.input.time
  if (!t) return undefined
  const day = (rule: ThaiDayStart) => {
    const start = thaiDayStart({ ...c, input: { ...c.input, artTime: { ...c.input.artTime, thaiDayStart: rule } } })
    const w = birthWeekday(c.input.date, t.hour, t.minute, start.minute)
    return { th: w.dayTh, en: WEEKDAY_EN[w.index] }
  }
  const rules = (['six', 'sunrise', 'midnight'] as const).map((r) => ({ r, d: day(r) }))
  const thaiNames = [...new Set(rules.map((x) => `วัน${x.d.th}`))].join(' / ')
  if (rules.every((x) => x.d.th === rules[0].d.th))
    return lang === 'th'
      ? { text: `ทุกแบบให้วันเกิดตามดวงไทยตรงกัน คือวัน${rules[0].d.th}` }
      : { text: `Every rule gives the same Thai birth day for this birth: ${rules[0].d.en}.`, term: thaiNames }
  return lang === 'th'
    ? { text: `ดวงนี้ ${rules.map((x) => `ถ้าขึ้นวันใหม่ตอน${THAI_RULE_TH[x.r]} เป็นวัน${x.d.th}`).join(' ')}` }
    : { text: `For this birth: ${rules.map((x) => `${x.d.en} by ${THAI_RULE[x.r]}`).join(', ')}.`, term: thaiNames }
}

import type { MyChart } from '../arts/bazi/myChart.ts'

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
    birth: `${c.input.date.year}-${pad2(c.input.date.month)}-${pad2(c.input.date.day)}${t ? ` ${pad2(t.hour)}:${pad2(t.minute)}` : ''}`,
    pillars: { year: gz('year')!, month: gz('month')!, day: gz('day')!, hour: gz('hour') },
  }
}
