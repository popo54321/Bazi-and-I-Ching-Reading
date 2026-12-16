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
import { pick, tr, useLang, type Lang } from '../../i18n/lang'
import { HOLIDAY_TH, OFFICER_TH, TERM_TH } from './almanac.th'
import { SAJU_WORDS } from './words'
import '../../calendar/calendar.css'
import './saju.css'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const MONTHS_TH = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม']
const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const WEEK_TH = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส']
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
    const p = activePerson(s)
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
  const [lang] = useLang()
  const t = (en: string, th: string) => tr({ en, th }, lang)
  const months = lang === 'th' ? MONTHS_TH : MONTHS
  const whose = me && (me.name === 'you' ? t('your', 'ของคุณ') : lang === 'th' ? `ของ${me.name}` : `${me.name}'s`)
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
      <h2>{t('Korean calendar 만세력 · 음력, 일진 and 손 없는 날', 'ปฏิทินเกาหลี 만세력 · 음력 일진 และ 손 없는 날')}</h2>
      <div className="controls">
        <label>
          {t('Year', 'ปี')} <NumberInput value={ym.year} min={1800} max={2200} size={6} onValue={(year) => set({ year })} />
        </label>
        <label>
          {t('Month', 'เดือน')}
          <select value={ym.month} onChange={(e) => set({ month: Number(e.target.value) })}>
            {months.map((m, k) => (
              <option key={m} value={k + 1}>{m}</option>
            ))}
          </select>
        </label>
        <button className="btn" onClick={() => set({ year: today.year, month: today.month })}>{t('This month', 'เดือนนี้')}</button>
      </div>
      {!ok && <p className="error">{lang === 'th' ? `ปฏิทินนี้ครอบคลุมปี ${MIN} ถึง ${MAX}` : `This calendar covers ${MIN} to ${MAX}.`}</p>}
      <p className="small muted">
        {t(
          'Lunar dates (음력) and solar terms (절기) follow Korean Standard Time, as the Korea Astronomy and Space Science Institute publishes them, so a few dates differ by a day from Chinese calendars. Each day shows its 일진 (日辰, day pillar) and its 12직 (十二直), the twelve day officers used to pick days.',
          'วันทางจันทรคติ (음력) และสารท (절기) ใช้เวลามาตรฐานเกาหลี ตามที่สถาบันดาราศาสตร์และอวกาศเกาหลีประกาศ บางวันจึงต่างจากปฏิทินจีนหนึ่งวัน แต่ละวันแสดง 일진 (日辰 เสาวัน) และ 12직 (十二直) คือเจ้าวันสิบสองตัวที่ใช้เลือกวัน',
        )}
        {me && (
          <>
            {' '}
            {lang === 'th'
              ? `วันที่กิ่งปะทะ (충) กับกิ่งวัน${whose} ${BRANCH_KO[me.dayBranch]} (${me.dayBranch}) มีเครื่องหมาย 충 กดที่วันเพื่อดูว่าวันนั้นสัมพันธ์กับดวงนี้อย่างไร`
              : `Days whose branch clashes (충) with ${whose} day branch ${BRANCH_KO[me.dayBranch]} (${me.dayBranch}) are marked 충; open a day to see how it meets that chart.`}
          </>
        )}
      </p>
      <div className="legend">
        <span><span className="sw" style={{ boxShadow: 'inset 0 -4px 0 var(--wood)' }} /> {t('good officer', 'เจ้าวันดี')} (제 정 집 위 성 개)</span>
        <span><span className="sw" style={{ boxShadow: 'inset 0 -4px 0 var(--fire)' }} /> {t('bad officer', 'เจ้าวันร้าย')} (파 폐)</span>
        <span><span className="tag son">손</span> {t('no-spirit day, good for moving', 'วันไร้วิญญาณเร่ร่อน เหมาะกับการย้ายบ้าน')}</span>
        <span><span className="tag term">절기</span> {t('solar term', 'สารท')}</span>
        <span><span className="tag hol">명절</span> {t('holiday', 'วันหยุด')}</span>
        {me && <span><span className="tag clash">충</span> {t('clashes your day branch', 'ปะทะกิ่งวันของคุณ')}</span>}
        <span><span className="sw" style={{ outline: '2px solid var(--gold)' }} /> {t('today', 'วันนี้')}</span>
      </div>
      <div className="grid">
        {WEEK.map((w, k) => (
          <div key={w} className="wd">{lang === 'th' ? WEEK_TH[k] : w} {WEEK_KO[k]}</div>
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
      {sel && <DayDetail d={sel} me={me} lang={lang} />}
      <section className="small">
        {lang === 'th' ? (
          <>
            <h3>วิธีอ่านปฏิทินนี้</h3>
            <p>
              <b>손 없는 날</b> (วันไม่มี 손): ความเชื่อพื้นบ้านเกาหลีว่าวิญญาณเร่ร่อนชื่อ 손 เวียนไปตามสี่ทิศ และหยุดพักเฉพาะวันจันทรคติที่ลงท้ายด้วย 9 หรือ 0 (วันที่ 9, 10, 19, 20, 29 และ 30) วันเหล่านี้ยังเป็นวันยอดนิยมสำหรับย้ายบ้านและเปิดร้าน บริษัทขนย้ายถึงกับคิดราคาแพงขึ้นในวันนี้
            </p>
            <p>
              <b>12직</b> (เจ้าวันสิบสองตัว) วนตามลำดับตายตัว เริ่มจาก 건 (建) ซึ่งตกในวันที่กิ่งตรงกับกิ่งเดือน เดือนเปลี่ยนที่ 절 แต่ละครั้ง (สารท 입춘 경칩 청명 และต่อไป) ตอนนั้นเจ้าวันตัวหนึ่งจะซ้ำ กลอนโบราณว่า 建滿平收 พอใช้ได้ 除危定執 ดี 成開 ใช้ได้ทุกเรื่อง ส่วน 閉破 ควรเลี่ยง
            </p>
          </>
        ) : (
          <>
            <h3>How to read this calendar</h3>
            <p>
              <b>손 없는 날</b> (days without 손): Korean folk belief says a wandering spirit called 손 moves round the four directions and rests only on lunar days ending in 9 or 0 (the 9th, 10th, 19th, 20th, 29th and 30th). These days are still the most popular for moving house and opening a shop, and removal firms charge more on them.
            </p>
            <p>
              <b>12직</b> (twelve officers) repeat in a fixed order from 건 (建), which falls on the day whose branch matches the month branch; the month changes at each 절 (the solar terms 입춘, 경칩, 청명 and so on), when one officer repeats. The old rhyme says 建滿平收 are middling, 除危定執 are good, 成開 can be used for anything, and 閉破 should be avoided.
            </p>
          </>
        )}
      </section>
    </div>
  )
}

function DayDetail({ d, me, lang }: { d: KoreanDay; me: Me | null; lang: Lang }) {
  const o = d.officer
  const god = me ? tenGod(me.dayStem, d.ilJin.stem) : null
  const stage = me ? STAGE_KO[lifeStage(me.dayStem, d.ilJin.branch)].ko : ''
  if (lang === 'th') {
    const ot = OFFICER_TH[o.ko]
    const forWho = me ? (me.name === 'you' ? 'คุณ' : me.name) : ''
    return (
      <section className="detail">
        <h3>
          {d.date.year}년 {d.date.month}월 {d.date.day}일 ({WEEK_KO[d.weekday]}) · {d.date.day} {MONTHS_TH[d.date.month - 1]} {d.date.year}
        </h3>
        <p>
          음력 (จันทรคติ) {d.lunar.year}년 {d.lunar.leap ? '윤' : ''}{d.lunar.month}월 {d.lunar.day}일 เป็น{d.lunar.big ? 'เดือนใหญ่ 대월 (30 วัน)' : 'เดือนเล็ก 소월 (29 วัน)'}
        </p>
        <p>
          일진 (เสาวัน) <b>{gzKo(d.ilJin.stem, d.ilJin.branch)}일</b> วัน {BRANCH_TTI[d.ilJin.branch]} 납음 {naYinOf(d.ilJin.stem + d.ilJin.branch)} กิ่งเดือน (월건) คือ {BRANCH_KO[d.monthBranch]} ({d.monthBranch})
        </p>
        <p className={o.tone === 'good' ? 'good-text' : o.tone === 'bad' ? 'bad-text' : ''}>
          <b>12직 {o.ko} ({o.hanja} {ot.name}):</b> เหมาะกับ{ot.goodFor} ควรเลี่ยง{ot.avoid}
        </p>
        {d.terms.map((x) => (
          <p key={x.ko}>
            <b>{x.ko} ({x.hanja} {TERM_TH[x.ko]})</b> เวลา {x.time} ตามเวลาเกาหลี{x.jie ? ` เป็น 절 เดือนซาจู ${BRANCH_KO[x.monthBranch!]} (${x.monthBranch}) เริ่มวันนี้` : ' เป็น 중기 (สารทกลางเดือน)'}
          </p>
        ))}
        {d.holidays.map((h) => (
          <p key={h.ko}>
            <b>{h.ko}</b>{h.hanja ? ` (${h.hanja})` : ''}: {HOLIDAY_TH[h.ko] ?? h.en}{h.publicHoliday ? ' (วันหยุดราชการเกาหลี)' : ''}
          </p>
        ))}
        {d.sonEomneun && <p className="good-text"><b>손 없는 날:</b> วันตามธรรมเนียมสำหรับย้ายบ้าน เปิดร้าน หรือเริ่มงานใหญ่</p>}
        {me && god && (
          <p className="personal">
            <b>สำหรับ{forWho}:</b> ก้านของวันเป็น {TEN_GOD_KO[god].ko} ({pick(SAJU_WORDS, lang).godName[god]}) ของคุณ และ 일간 ของคุณอยู่ในช่วง {stage}
            {clashes(d.ilJin.branch, me.dayBranch) && <> <span className="bad-text">กิ่งของวัน {d.ilJin.branch} ปะทะ (충) กับกิ่งวันของคุณ {me.dayBranch} วันนี้ควรเลี่ยงการตัดสินใจเรื่องใหญ่ส่วนตัว การเซ็นสัญญา และการย้ายบ้าน</span></>}
            {clashes(d.ilJin.branch, me.yearBranch) && <> <span className="bad-text">ยังปะทะกับกิ่งปีของคุณ {me.yearBranch} ({BRANCH_TTI[me.yearBranch]}띠) ด้วย ซึ่งปฏิทินเกาหลีเตือนไว้สำหรับนักษัตรของคุณ</span></>}
          </p>
        )}
      </section>
    )
  }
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
