import { useMemo, useState } from 'react'
import { KEYS, useMonthState } from '../../core/store'
import NumberInput from '../../shared/NumberInput'
import { lifeStage, naYinOf } from '../../chart/engine/chart'
import { activePerson, usePeople } from '../../people/people'
import { chartFor } from '../../people/personChart'
import { pairKey, SIX_CLASH, tenGod, type Branch, type Stem } from '../../core/ganzhi'
import { useZiHourRule } from '../../shared/settings'
import { koreanMonth, type KoreanDay } from './almanac'
import { BRANCH_KO, BRANCH_TTI, STAGE_KO, STEM_KO, TEN_GOD_KO, gzKo } from './korean'
import { pick, useLang, type Lang } from '../../i18n/lang'
import { tFor } from '../../core/text'
import { HOLIDAY_TH, OFFICER_TH, TERM_TH } from './almanac.th'
import { SAJU_WORDS } from './words'
import { EXTRA_HOLIDAY_TH, SAJU_CAL } from './plainCalendar'
import { CN_DAY, officerWord } from '../../calendar/plainDay'
import Tech from '../../calendar/Tech'
import { BAZI_WORDS } from '../../reading/baziWords'
import '../../calendar/calendar.css'
import './saju.css'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const MONTHS_TH = ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม']
const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const WEEK_TH = ['อา', 'จ', 'อ', 'พ', 'พฤ', 'ศ', 'ส']
const WEEK_KO = ['일', '월', '화', '수', '목', '금', '토']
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
  const [ym, setYm] = useMonthState(KEYS.sajuCalendar)
  const [selected, setSelected] = useState<number>()
  const [today] = useState(() => {
    const n = new Date()
    return { year: n.getFullYear(), month: n.getMonth() + 1, day: n.getDate() }
  })
  const me = useMe()
  const [lang] = useLang()
  const t = tFor(lang)
  const pc = SAJU_CAL[lang]
  const months = lang === 'th' ? MONTHS_TH : MONTHS
  const whose = me && (me.name === 'you' ? t('your', 'ของคุณ') : lang === 'th' ? `ของ${me.name}` : `${me.name}'s`)
  const set = (p: Partial<typeof ym>) => {
    setYm(p)
    setSelected(undefined)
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
        <span><span className="sw" style={{ boxShadow: 'inset 0 -4px 0 var(--wood)' }} /> {pc.legendGood} <span className="cal-term">(제 정 집 위 성 개)</span></span>
        <span><span className="sw" style={{ boxShadow: 'inset 0 -4px 0 var(--fire)' }} /> {pc.legendBad} <span className="cal-term">(파 폐)</span></span>
        <span><span className="tag son">{pc.move}</span> {pc.legendMove} <span className="cal-term">(손 없는 날)</span></span>
        <span><span className="tag term">{pc.termName}</span> {pc.legendTerm} <span className="cal-term">(절기)</span></span>
        <span><span className="tag hol">{pc.holidayName}</span> {pc.legendHoliday}</span>
        {me && <span><span className="tag clash">{pc.clash}</span> {pc.legendClash} <span className="cal-term">(충)</span></span>}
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
              <span className={`plain-word ${d.officer.tone === 'plain' ? '' : d.officer.tone}`} title={`12직 ${d.officer.ko} ${d.officer.hanja}`}>{officerWord(d.officer.hanja, lang)}</span>
              {d.terms.map((x) => <span key={x.ko} className="tag term" title={x.ko}>{lang === 'th' ? TERM_TH[x.ko] : x.en}</span>)}
              {d.holidays.filter((h) => !d.terms.some((x) => x.ko === h.ko)).slice(0, 1).map((h) => <span key={h.ko} className="tag hol" title={h.ko}>{lang === 'th' ? (HOLIDAY_TH[h.ko] ?? EXTRA_HOLIDAY_TH[h.ko] ?? h.en) : h.en}</span>)}
              {d.sonEomneun && <span className="tag son" title="손 없는 날">{pc.move}</span>}
              {me && clashes(d.ilJin.branch, me.dayBranch) && <span className="tag clash" title="충">{pc.clash}</span>}
              <span className="cal-term" title={`음력 ${lunarText(d)} · 일진 ${STEM_KO[d.ilJin.stem]}${BRANCH_KO[d.ilJin.branch]}일`}>음 {lunarText(d)} {d.ilJin.stem}{d.ilJin.branch}</span>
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

export function DayDetail({ d, me, lang }: { d: KoreanDay; me: Me | null; lang: Lang }) {
  const o = d.officer
  const th = lang === 'th'
  const pc = SAJU_CAL[lang]
  const cn = CN_DAY[lang]
  const god = me ? tenGod(me.dayStem, d.ilJin.stem) : null
  const stage = me ? STAGE_KO[lifeStage(me.dayStem, d.ilJin.branch)] : null
  const ot = OFFICER_TH[o.ko]
  const months = th ? MONTHS_TH : MONTHS
  const forWho = me ? (me.name === 'you' ? (th ? 'คุณ' : 'you') : me.name) : ''
  const dayClash = me ? clashes(d.ilJin.branch, me.dayBranch) : false
  const yearClash = me ? clashes(d.ilJin.branch, me.yearBranch) : false
  return (
    <section className="detail">
      <h3>
        {d.date.day} {months[d.date.month - 1]} {d.date.year} <span className="cal-term">{d.date.year}년 {d.date.month}월 {d.date.day}일 ({WEEK_KO[d.weekday]})</span>
      </h3>
      <p className={o.tone === 'good' ? 'good-text' : o.tone === 'bad' ? 'bad-text' : ''}>
        <b>{officerWord(o.hanja, lang)}.</b> {th ? cn.officerLine(ot.goodFor, ot.avoid) : cn.officerLine(o.goodFor, o.avoid)}
      </p>
      {d.sonEomneun && (
        <p className="good-text">
          <b>{pc.move}:</b> {pc.moveLine} <span className="cal-term">손 없는 날</span>
        </p>
      )}
      {d.terms.map((x) => (
        <p key={x.ko}>
          <b>{pc.termName}:</b> {th ? TERM_TH[x.ko] : x.en} {pc.at(x.time)} <span className="cal-term">{x.ko} {x.hanja}</span>
        </p>
      ))}
      {d.holidays.map((h) => (
        <p key={h.ko}>
          <b>{pc.holidayName}:</b> {th ? (HOLIDAY_TH[h.ko] ?? EXTRA_HOLIDAY_TH[h.ko] ?? h.en) : h.en}
          {h.publicHoliday ? pc.publicHoliday : ''} <span className="cal-term">{h.ko}{h.hanja ? ` ${h.hanja}` : ''}</span>
        </p>
      ))}
      {me && god && (
        <p className="personal">
          <b>{pc.forWho(forWho)}</b> {cn.theme(BAZI_WORDS[lang].rolePlain[god].theme, null)}
          {!dayClash && !yearClash && <> {pc.noClash}</>}
          {th ? (
            <>
              {dayClash && <> <span className="bad-text">วันนี้ชงกับวันเกิดของคุณ ควรเลี่ยงการตัดสินใจเรื่องใหญ่ส่วนตัว การเซ็นสัญญา และการย้ายบ้าน</span></>}
              {yearClash && <> <span className="bad-text">ยังชงกับปีนักษัตรของคุณ (ปี{BAZI_WORDS.th.animal[me.yearBranch]}) ด้วย ปฏิทินเกาหลีเตือนคนปีนี้ไว้</span></>}
            </>
          ) : (
            <>
              {dayClash && <> <span className="bad-text">The day clashes with your birth day: avoid big personal decisions, signing or moving today.</span></>}
              {yearClash && <> <span className="bad-text">It also clashes with your birth year (the {BAZI_WORDS.en.animal[me.yearBranch]}), which Korean almanacs warn about.</span></>}
            </>
          )}
        </p>
      )}
      <Tech art={pc.art}>
        {th ? (
          <>
            <p>
              음력 (จันทรคติ) {d.lunar.year}년 {d.lunar.leap ? '윤' : ''}{d.lunar.month}월 {d.lunar.day}일 เป็น{d.lunar.big ? 'เดือนใหญ่ 대월 (30 วัน)' : 'เดือนเล็ก 소월 (29 วัน)'}
            </p>
            <p>
              일진 (เสาวัน) <b>{gzKo(d.ilJin.stem, d.ilJin.branch)}일</b> วัน {BRANCH_TTI[d.ilJin.branch]} 납음 {naYinOf(d.ilJin.stem + d.ilJin.branch)} กิ่งเดือน (월건) คือ {BRANCH_KO[d.monthBranch]} ({d.monthBranch})
            </p>
            <p>
              12직 (เจ้าวัน) {o.ko} ({o.hanja} {ot.name})
            </p>
            {d.terms.map((x) => (
              <p key={x.ko}>
                {x.ko} ({x.hanja}){x.jie ? ` เป็น 절 เดือนซาจู ${BRANCH_KO[x.monthBranch!]} (${x.monthBranch}) เริ่มวันนี้` : ' เป็น 중기 (สารทกลางเดือน)'}
              </p>
            ))}
            {me && god && stage && (
              <p>
                ก้านของวันเป็น {TEN_GOD_KO[god].ko} ({pick(SAJU_WORDS, lang).godName[god]}) ของคุณ และ 일간 (ธาตุประจำตัว) ของคุณอยู่ในช่วง {stage.ko}
                {dayClash && ` กิ่งของวัน ${d.ilJin.branch} ชง (충) กิ่งวัน ${me.dayBranch}`}
                {yearClash && ` และชงกิ่งปี ${me.yearBranch} (${BRANCH_TTI[me.yearBranch]}띠)`}
              </p>
            )}
          </>
        ) : (
          <>
            <p>
              음력 (lunar) {d.lunar.year}년 {d.lunar.leap ? '윤' : ''}{d.lunar.month}월 {d.lunar.day}일, a {d.lunar.big ? '대월 (30-day month)' : '소월 (29-day month)'}.
            </p>
            <p>
              일진 (day pillar) <b>{gzKo(d.ilJin.stem, d.ilJin.branch)}일</b>, the {BRANCH_TTI[d.ilJin.branch]} day; 납음 {naYinOf(d.ilJin.stem + d.ilJin.branch)}. The month branch (월건) is {BRANCH_KO[d.monthBranch]} ({d.monthBranch}).
            </p>
            <p>
              12직 (day officer) {o.ko} ({o.hanja}, {o.en}).
            </p>
            {d.terms.map((x) => (
              <p key={x.ko}>
                {x.ko} ({x.hanja}): {x.jie ? `a 절, so the saju month of ${BRANCH_KO[x.monthBranch!]} (${x.monthBranch}) begins.` : 'a 중기 (mid-month term).'}
              </p>
            ))}
            {me && god && stage && (
              <p>
                The day stem is your {TEN_GOD_KO[god].ko} ({TEN_GOD_KO[god].en.toLowerCase()}), and your 일간 (day stem) is at the {stage.ko} stage.
                {dayClash && ` The day branch ${d.ilJin.branch} clashes (충) with your day branch ${me.dayBranch}.`}
                {yearClash && ` It also clashes with your year branch ${me.yearBranch} (${BRANCH_TTI[me.yearBranch]}띠).`}
              </p>
            )}
          </>
        )}
      </Tech>
    </section>
  )
}
