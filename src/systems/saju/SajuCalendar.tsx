import { useMemo, useState } from 'react'
import NumberInput from '../../shared/NumberInput'
import { lifeStage, naYinOf } from '../../chart/engine/chart'
import { activePerson, usePeople } from '../../people/people'
import { chartFor } from '../../people/personChart'
import { pairKey, SIX_CLASH } from '../../calendar/interactions'
import { useZiHourRule } from '../../shared/settings'
import { tenGod, type Branch, type Stem } from '../../shared/ganzhi'
import { koreanMonth, type KoreanDay } from './almanac'
import { BRANCH_KO, BRANCH_TTI, STAGE_KO, STEM_KO, TEN_GOD_KO, gzKo } from './korean'
import '../../calendar/calendar.css'
import './saju.css'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const WEEK_KO = ['일', '월', '화', '수', '목', '금', '토']
const KEY = 'bazi.sajuCalendar'
const MIN = 1900
const MAX = 2100

interface Me {
  name: string
  dayStem: Stem
  dayBranch: Branch
  yearBranch: Branch
}

function useMe(): Me | null {
  const s = usePeople()
  const [zi] = useZiHourRule()
  return useMemo(() => {
    // The person marked as "me", or else the person picked on the Read page.
    const p = s.people.find((x) => x.id === s.meId) ?? activePerson(s)
    if (!p) return null
    const { chart } = chartFor(p.form, zi)
    if (!chart) return null
    const day = chart.pillars.find((x) => x.key === 'day')!
    const year = chart.pillars.find((x) => x.key === 'year')!
    return { name: p.form.name.trim() || 'you', dayStem: day.stem, dayBranch: day.branch, yearBranch: year.branch }
  }, [s, zi])
}

const clashes = (a: Branch, b: Branch) => SIX_CLASH.has(pairKey(a, b))
const lunarText = (d: KoreanDay) => `${d.lunar.leap ? '윤' : ''}${d.lunar.month}.${d.lunar.day}`

export default function SajuCalendar() {
  const [ym, setYm] = useState<{ year: number; month: number }>(() => {
    const now = new Date()
    try {
      return { year: now.getFullYear(), month: now.getMonth() + 1, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
    } catch {
      return { year: now.getFullYear(), month: now.getMonth() + 1 }
    }
  })
  const [selected, setSelected] = useState<number>()
  const [today] = useState(() => {
    const n = new Date()
    return { year: n.getFullYear(), month: n.getMonth() + 1, day: n.getDate() }
  })
  const me = useMe()
  const set = (p: Partial<typeof ym>) => {
    const n = { ...ym, ...p }
    setYm(n)
    setSelected(undefined)
    localStorage.setItem(KEY, JSON.stringify(n))
  }
  const ok = Number.isInteger(ym.year) && ym.year >= MIN && ym.year <= MAX
  const days = useMemo(() => (ok ? koreanMonth(ym.year, ym.month) : []), [ym, ok])
  const sel = selected ? days[selected - 1] : undefined
  const isToday = (d: KoreanDay) => d.date.year === today.year && d.date.month === today.month && d.date.day === today.day

  return (
    <div className="calendar saju-cal">
      <h2>Korean calendar 만세력 · 음력, 일진 and 손 없는 날</h2>
      <div className="controls">
        <label>
          Year <NumberInput value={ym.year} min={1800} max={2200} size={6} onValue={(year) => set({ year })} />
        </label>
        <label>
          Month
          <select value={ym.month} onChange={(e) => set({ month: Number(e.target.value) })}>
            {MONTHS.map((m, k) => (
              <option key={m} value={k + 1}>{m}</option>
            ))}
          </select>
        </label>
        <button className="btn" onClick={() => set({ year: today.year, month: today.month })}>This month</button>
      </div>
      {!ok && <p className="error">This calendar covers {MIN} to {MAX}.</p>}
      <p className="small muted">
        Lunar dates (음력) and solar terms (절기) follow Korean Standard Time, as the Korea Astronomy and Space Science Institute publishes them, so a few dates differ by a day from Chinese calendars. Each day shows its 일진 (日辰, day pillar) and its 12직 (十二直), the twelve day officers used to pick days.
        {me && <> Days whose branch clashes (충) with {me.name === 'you' ? 'your' : `${me.name}'s`} day branch {BRANCH_KO[me.dayBranch]} ({me.dayBranch}) are marked 충; open a day to see how it meets that chart.</>}
      </p>
      <div className="legend">
        <span><span className="sw" style={{ boxShadow: 'inset 0 -4px 0 var(--wood)' }} /> good officer (제 정 집 위 성 개)</span>
        <span><span className="sw" style={{ boxShadow: 'inset 0 -4px 0 var(--fire)' }} /> bad officer (파 폐)</span>
        <span><span className="tag son">손</span> no-spirit day, good for moving</span>
        <span><span className="tag term">절기</span> solar term</span>
        <span><span className="tag hol">명절</span> holiday</span>
        {me && <span><span className="tag clash">충</span> clashes your day branch</span>}
        <span><span className="sw" style={{ outline: '2px solid var(--gold)' }} /> today</span>
      </div>
      <div className="grid">
        {WEEK.map((w, k) => (
          <div key={w} className="wd">{w} {WEEK_KO[k]}</div>
        ))}
        {Array.from({ length: days[0]?.weekday ?? 0 }, (_, k) => <div key={`x${k}`} />)}
        {days.map((d) => {
          const tone = d.officer.tone === 'good' ? 'off-good' : d.officer.tone === 'bad' ? 'off-bad' : ''
          const pub = d.holidays.some((h) => h.publicHoliday)
          return (
            <button
              key={d.date.day}
              className={`day ${tone}${isToday(d) ? ' today' : ''}${selected === d.date.day ? ' selected' : ''}${pub ? ' holiday' : ''}${d.weekday === 0 ? ' sun' : ''}`}
              onClick={() => setSelected(d.date.day)}
            >
              <span className="date">{d.date.day}</span>
              <span className="ko-small">음 {lunarText(d)}</span>
              <span className="iljin">{d.ilJin.stem}{d.ilJin.branch}</span>
              <span className="ko-small">{STEM_KO[d.ilJin.stem]}{BRANCH_KO[d.ilJin.branch]}일 · {d.officer.ko}</span>
              {d.terms.map((t) => <span key={t.ko} className="tag term">{t.ko}</span>)}
              {d.holidays.filter((h) => !d.terms.some((t) => t.ko === h.ko)).slice(0, 1).map((h) => <span key={h.ko} className="tag hol">{h.ko}</span>)}
              {d.sonEomneun && <span className="tag son">손없음</span>}
              {me && clashes(d.ilJin.branch, me.dayBranch) && <span className="tag clash">충</span>}
            </button>
          )
        })}
      </div>
      {sel && <DayDetail d={sel} me={me} />}
      <section className="small">
        <h3>How to read this calendar</h3>
        <p>
          <b>손 없는 날</b> (days without 손): Korean folk belief says a wandering spirit called 손 moves round the four directions and rests only on lunar days ending in 9 or 0 (the 9th, 10th, 19th, 20th, 29th and 30th). These days are still the most popular for moving house and opening a shop, and removal firms charge more on them.
        </p>
        <p>
          <b>12직</b> (twelve officers) repeat in a fixed order from 건 (建), which falls on the day whose branch matches the month branch; the month changes at each 절 (the solar terms 입춘, 경칩, 청명 and so on), when one officer repeats. The old rhyme says 建滿平收 are middling, 除危定執 are good, 成開 can be used for anything, and 閉破 should be avoided.
        </p>
      </section>
    </div>
  )
}

function DayDetail({ d, me }: { d: KoreanDay; me: Me | null }) {
  const o = d.officer
  return (
    <section className="detail">
      <h3>
        {d.date.year}년 {d.date.month}월 {d.date.day}일 ({WEEK_KO[d.weekday]}) · {d.date.day} {MONTHS[d.date.month - 1]} {d.date.year}
      </h3>
      <p>
        음력 (lunar) {d.lunar.year}년 {d.lunar.leap ? '윤' : ''}{d.lunar.month}월 {d.lunar.day}일, a {d.lunar.big ? '대월 (30-day month)' : '소월 (29-day month)'}.
      </p>
      <p>
        일진 (day pillar) <b>{gzKo(d.ilJin.stem, d.ilJin.branch)}일</b>, the {BRANCH_TTI[d.ilJin.branch]} day; 납음 {naYinOf(d.ilJin.stem + d.ilJin.branch)}. The month branch (월건) is {BRANCH_KO[d.monthBranch]} ({d.monthBranch}).
      </p>
      <p className={o.tone === 'good' ? 'good-text' : o.tone === 'bad' ? 'bad-text' : ''}>
        <b>12직 {o.ko} ({o.hanja}, {o.en}):</b> good for {o.goodFor}; avoid {o.avoid}.
      </p>
      {d.terms.map((t) => (
        <p key={t.ko}>
          <b>{t.ko} ({t.hanja}, {t.en})</b> at {t.time} Korean time.{t.jie ? ` A 절: the saju month of ${BRANCH_KO[t.monthBranch!]} (${t.monthBranch}) begins.` : ' A 중기 (mid-month term).'}
        </p>
      ))}
      {d.holidays.map((h) => (
        <p key={h.ko}>
          <b>{h.ko}</b>{h.hanja ? ` (${h.hanja})` : ''}: {h.en}{h.publicHoliday ? ' (public holiday in Korea)' : ''}.
        </p>
      ))}
      {d.sonEomneun && <p className="good-text"><b>손 없는 날:</b> a traditional day for moving house, opening a shop or starting a big job.</p>}
      {me && (
        <p className="personal">
          <b>For {me.name}:</b> the day stem is your {TEN_GOD_KO[tenGod(me.dayStem, d.ilJin.stem)].ko} ({TEN_GOD_KO[tenGod(me.dayStem, d.ilJin.stem)].en.toLowerCase()}), and your 일간 is at the {STAGE_KO[lifeStage(me.dayStem, d.ilJin.branch)].ko} stage.
          {clashes(d.ilJin.branch, me.dayBranch) && <> <span className="bad-text">The day branch {d.ilJin.branch} clashes (충) with your day branch {me.dayBranch}: avoid big personal decisions, signing or moving today.</span></>}
          {clashes(d.ilJin.branch, me.yearBranch) && <> <span className="bad-text">It also clashes with your year branch {me.yearBranch} ({BRANCH_TTI[me.yearBranch]}띠), which Korean almanacs flag for your zodiac sign.</span></>}
        </p>
      )}
    </section>
  )
}
