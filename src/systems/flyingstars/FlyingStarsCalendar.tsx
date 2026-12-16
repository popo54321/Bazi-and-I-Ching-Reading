import { useMemo, useState } from 'react'
import { KEYS, useMonthState } from '../../core/store'
import NumberInput from '../../shared/NumberInput'
import { activityWord } from '../../calendar/almanac'
import { activePerson, usePeople } from '../../people/people'
import { chartFor } from '../../people/personChart'
import { useZiHourRule } from '../../shared/settings'
import { STARS, board, solarYearMonth } from '../ninestar/ninestar'
import { avoidDay, clashesPerson, fsMonth, type Activity, type FsDay } from './calendarDays'
import { BRANCH_ANIMAL, BRANCHES, monthOverlay, yearBranchOf, yearOverlay, type Overlay, type Palace } from './flyingstars'
import { SimpleGrid } from './FsGrid'
import { homeChart, loadHomes, type Home } from './home'
import { STAR_FS } from './texts'
import { FLYINGSTARS_WORDS, type FlyingStarsWords } from './words'
import { pick, tr, useLang, type Lang } from '../../i18n/lang'
import { officerTone, officerWord } from '../../calendar/plainDay'
import Tech from '../../calendar/Tech'
import '../../calendar/calendar.css'
import './flyingstars.css'

const WEEK: Record<Lang, string[]> = { en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], th: ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'] }
const ACTS: Activity[] = ['move', 'renovate', 'start']

function useMe() {
  const s = usePeople()
  const [zi] = useZiHourRule()
  return useMemo(() => {
    const me = activePerson(s)
    if (!me) return null
    const { chart } = chartFor(me.form, zi)
    if (!chart) return null
    const sy = solarYearMonth(chart.utcMillis).year
    return { name: me.form.name.trim(), yearBranch: yearBranchOf(sy), homes: loadHomes(me.id) }
  }, [s, zi])
}

function marks(o: Overlay, year?: Overlay): Partial<Record<Palace, string[]>> {
  const m: Partial<Record<Palace, string[]>> = {}
  const add = (p: Palace, t: string) => (m[p] = [...(m[p] ?? []), t])
  const a = o.afflictions
  add(a.breaker.palace, year ? '月破' : '歲破')
  add(a.sanSha.palace, '三煞')
  if (!year) add(a.taiSui.palace, '太歲')
  return m
}

export default function FlyingStarsCalendar() {
  const [lang] = useLang()
  const w = pick(FLYINGSTARS_WORDS, lang)
  const th = lang === 'th'
  const P = w.palace
  const where = (p: Palace) => (p === 'C' ? (th ? 'กลางบ้าน' : 'the centre') : th ? `ทิศ${P[p]}` : `the ${P[p]}`)
  const [ym, setYm] = useMonthState(KEYS.flyingstarsCalendar)
  const [selected, setSelected] = useState<number>()
  const [today] = useState(() => new Date())
  const me = useMe()
  const set = (p: Partial<typeof ym>) => {
    setYm(p)
    setSelected(undefined)
  }
  const ok = ym.year >= 1901 && ym.year <= 2099
  const days = useMemo(() => (ok ? fsMonth(ym.year, ym.month, lang) : []), [ym, ok, lang])
  const sel = selected ? days[selected - 1] : undefined
  const periods = useMemo(() => {
    if (!ok) return []
    const a = solarYearMonth(Date.UTC(ym.year, ym.month - 1, 1, 6))
    const b = solarYearMonth(Date.UTC(ym.year, ym.month - 1, 28, 6))
    const ps = [{ y: yearOverlay(a.year), m: monthOverlay(a.year, a.month) }]
    if (b.month !== a.month) ps.push({ y: yearOverlay(b.year), m: monthOverlay(b.year, b.month) })
    return ps
  }, [ym, ok])
  const isToday = (d: FsDay) => d.date.year === today.getFullYear() && d.date.month === today.getMonth() + 1 && d.date.day === today.getDate()

  return (
    <div className="calendar fs-cal">
      <h2>{tr({ en: 'Flying Star calendar', th: 'ปฏิทินดาวเหิน' }, lang)} 玄空擇日 · 通勝</h2>
      <div className="controls">
        <label>
          {tr({ en: 'Year', th: 'ปี' }, lang)} <NumberInput value={ym.year} min={1800} max={2200} size={6} onValue={(year) => set({ year })} />
        </label>
        <label>
          {tr({ en: 'Month', th: 'เดือน' }, lang)}
          <select value={ym.month} onChange={(e) => set({ month: Number(e.target.value) })}>
            {w.monthName.map((m, k) => (
              <option key={m} value={k + 1}>{m}</option>
            ))}
          </select>
        </label>
      </div>
      {!ok && <p className="error">{tr({ en: 'This calendar covers 1901 to 2099.', th: 'ปฏิทินนี้ครอบคลุมปี 1901 ถึง 2099' }, lang)}</p>}
      {th ? (
        <p className="small muted">
          แต่ละวันบอกดาวเหินประจำวันที่อยู่กลางผัง (日家紫白) เทพประจำวันในตงซู (建除十二神) และบอกว่าปฏิทินหนุนการย้ายบ้าน งานก่อสร้าง หรือการเริ่มงานหรือไม่ ป้ายสีเขียวคือสิ่งที่ปฏิทินหนุนในวันนั้น: <span className="fs-leg good">ย้าย</span> ย้ายบ้าน <span className="fs-leg good">สร้าง</span> รีโนเวตหรือขุดดิน <span className="fs-leg good">เริ่ม</span> เปิดกิจการหรือเริ่มงาน ส่วน <span className="fs-leg bad">เลี่ยง</span> คือวันปะทะเดือน (破) และวันที่ปฏิทินปิดทุกเรื่อง กดที่วันเพื่อดูว่าควรเลี่ยงอะไร วันนี้มีกรอบสีเข้ม
          {me && <> มุมสีแดงคือวันที่ชงกับปีนักษัตรของ{me.name ? me.name : 'คุณ'} (ปี{w.animal[BRANCHES.indexOf(me.yearBranch)]}) อย่าทำเรื่องใหญ่ในวันนั้น</>}
        </p>
      ) : (
        <p className="small muted">
          Each day shows the daily flying star in the centre (日家紫白), the Tong Shu day officer (建除十二神) and whether the almanac favours moving house, building work or starting work. Green tags show what the almanac favours that day: <span className="fs-leg good">Move</span> moving house, <span className="fs-leg good">Build</span> renovation or breaking ground, <span className="fs-leg good">Start</span> opening a business or starting work. <span className="fs-leg bad">{tr({ en: 'Avoid', th: 'เลี่ยง' }, lang)}</span> marks the month breaker (破) and days the almanac closes to everything. Click a day for what to avoid. Today has a dark border.
          {me && <> A red corner marks days that clash {me.name ? `${me.name}'s` : 'your'} birth animal ({BRANCH_ANIMAL[BRANCHES.indexOf(me.yearBranch)]}): avoid big steps on those.</>}
        </p>
      )}
      <div className="grid">
        {WEEK[lang].map((d) => (
          <div key={d} className="wd">{d}</div>
        ))}
        {Array.from({ length: days[0]?.weekday ?? 0 }, (_, k) => <div key={`x${k}`} />)}
        {days.map((d) => {
          const clash = me ? clashesPerson(d, me.yearBranch) : false
          return (
            <button key={d.date.day} className={`day fs-day${isToday(d) ? ' fs-today' : ''}${clash ? ' fs-clash' : ''}${selected === d.date.day ? ' selected' : ''}${d.officer === '破' ? ' fs-po' : ''}`} onClick={() => setSelected(d.date.day)}>
              <span className="date">{d.date.day}</span>
              <span className={`plain-word ${officerTone(d.officer) ?? ''}`} title={w.officer[d.officer]?.text}>{officerWord(d.officer, lang)}</span>
              <span className="fs-acts">
                {avoidDay(d) ? (
                  <span className="fs-leg bad">{tr({ en: 'Avoid', th: 'เลี่ยง' }, lang)}</span>
                ) : (
                  ACTS.filter((a) => d.verdicts[a].verdict === 'good').map((a) => (
                    <span key={a} className="fs-leg good">{w.calendar.activityShort[a]}</span>
                  ))
                )}
              </span>
              <span className="cal-term" title={`${STAR_FS[d.star].zh} · 建除 ${w.officer[d.officer]?.zh ?? d.officer} · ${d.ganzhi}`}>
                <span style={{ color: STARS[d.star].hex }}>{d.star}</span> {STAR_FS[d.star].zh.slice(0, 2)} {w.officer[d.officer]?.zh ?? d.officer}
              </span>
            </button>
          )
        })}
      </div>
      {sel && <DayDetail d={sel} clash={me ? clashesPerson(sel, me.yearBranch) : false} w={w} lang={lang} />}
      {periods.length > 0 && (
        <section>
          <h3>{tr({ en: 'Where the bad stars sit this month', th: 'ดาวร้ายเดือนนี้อยู่ตรงไหน' }, lang)}</h3>
          <p className="small muted">
            {tr(
              {
                en: 'Five Yellow (五黃, yellow squares) and the Sickness Star (二黑, grey squares) are the two stars to keep quiet. Do not start renovation or drilling in their sectors, nor where the Year Breaker (歲破), the Month Breaker (月破) or the Three Killings (三煞) fall. Sectors are measured from the centre of the home, south at the top.',
                th: 'ห้าเหลือง (五黃 ช่องสีเหลือง) และดาวโรค (二黑 ช่องสีเทา) เป็นสองดาวที่ต้องปล่อยให้สงบ อย่าเริ่มรีโนเวตหรือเจาะผนังในมุมของสองดาวนี้ และในมุมที่ทิศปะทะปี (歲破) ทิศปะทะเดือน (月破) หรือสามสังหาร (三煞) ตกอยู่ ทุกมุมวัดจากกลางบ้าน ทิศใต้อยู่ด้านบน',
              },
              lang,
            )}
          </p>
          {periods.map(({ y, m }) => (
            <div key={`${m.solarYear}-${m.solarMonth}`} className="fs-period">
              <SimpleGrid board={y.board} title={th ? `ปีตั้งแต่ 4 ก.พ. ${y.solarYear}: ${y.afflictions.branch} (ปี${w.animal[BRANCHES.indexOf(y.afflictions.branch)]})` : `Year from 4 Feb ${y.solarYear}: ${y.afflictions.branch} (${BRANCH_ANIMAL[BRANCHES.indexOf(y.afflictions.branch)]})`} marks={marks(y)} />
              <SimpleGrid board={m.board} title={th ? `เดือน ${m.afflictions.branch} ตั้งแต่ ${w.solarStart((m.solarMonth ?? 1) - 1)}` : `${m.afflictions.branch} month from ${w.solarStart((m.solarMonth ?? 1) - 1)}`} marks={marks(m, y)} />
              <div className="small fs-period-text">
                {th ? (
                  <>
                    <p>
                      <b>ปี {y.solarYear}:</b> 五黃 อยู่{where(y.afflictions.five)} 二黑 อยู่{where(y.afflictions.two)} ไท่ส่วย 太歲 อยู่ที่ {y.afflictions.taiSui.zh} ({Math.round(y.afflictions.taiSui.centre)}°) ทิศปะทะปี 歲破 อยู่ที่ {y.afflictions.breaker.zh} สามสังหาร 三煞 อยู่{where(y.afflictions.sanSha.palace)} ({y.afflictions.sanSha.mountains}) ที่โต๊ะทำงาน อย่าหันหน้าเข้าหาไท่ส่วย และอย่านั่งหันหลังให้สามสังหาร
                    </p>
                    <p>
                      <b>เดือนนี้:</b> 五黃 อยู่{where(m.afflictions.five)} 二黑 อยู่{where(m.afflictions.two)} ทิศปะทะเดือน 月破 อยู่ที่ {m.afflictions.breaker.zh} 三煞 ประจำเดือนอยู่{where(m.afflictions.sanSha.palace)}
                      {m.afflictions.five === y.afflictions.two || m.afflictions.two === y.afflictions.five ? ` เดือนนี้${where(m.afflictions.five === y.afflictions.two ? m.afflictions.five : m.afflictions.two)}มีทั้งเลข 5 และเลข 2 เป็นจุดที่ต้องระวังที่สุด` : ''}
                      {m.afflictions.five === y.afflictions.five ? ` เลข 5 ของเดือนซ้อนกับเลข 5 ของปีที่${where(m.afflictions.five)}` : ''}
                    </p>
                  </>
                ) : (
                  <>
                    <p>
                      <b>Year {y.solarYear}:</b> 五黃 in the {P[y.afflictions.five]}, 二黑 in the {P[y.afflictions.two]}. Grand Duke 太歲 at {y.afflictions.taiSui.zh} ({Math.round(y.afflictions.taiSui.centre)}°), Year Breaker 歲破 at {y.afflictions.breaker.zh}, Three Killings 三煞 in the {P[y.afflictions.sanSha.palace]} ({y.afflictions.sanSha.mountains}). At a desk, do not face the Grand Duke, and do not sit with your back to the Three Killings.
                    </p>
                    <p>
                      <b>This month:</b> 五黃 in the {P[m.afflictions.five]}, 二黑 in the {P[m.afflictions.two]}, Month Breaker 月破 at {m.afflictions.breaker.zh}, monthly 三煞 in the {P[m.afflictions.sanSha.palace]}.
                      {m.afflictions.five === y.afflictions.two || m.afflictions.two === y.afflictions.five ? ` The ${P[m.afflictions.five === y.afflictions.two ? m.afflictions.five : m.afflictions.two]} holds both a 5 and a 2 this month: the most sensitive spot.` : ''}
                      {m.afflictions.five === y.afflictions.five ? ` The month's 5 doubles the year's 5 in the ${P[m.afflictions.five]}.` : ''}
                    </p>
                  </>
                )}
                {me?.homes.map((h) => <HomeNote key={h.id} h={h} y={y} m={m} w={w} lang={lang} />)}
              </div>
            </div>
          ))}
        </section>
      )}
    </div>
  )
}

function HomeNote({ h, y, m, w, lang }: { h: Home; y: Overlay; m: Overlay; w: FlyingStarsWords; lang: Lang }) {
  const c = homeChart(h)
  const P = w.palace
  const visit = Object.entries(m.board).find(([, v]) => v === c.period)![0] as Palace
  if (lang === 'th') {
    const at = (p: Palace) => (p === 'C' ? 'กลางบ้าน' : `ทิศ${P[p]} (ดาวกำเนิด ${c.mountainStars[p]}/${c.facingStars[p]})`)
    return (
      <p>
        <b>{h.name}:</b> เลข 5 ประจำปีอยู่{at(y.afflictions.five)} เลข 5 ประจำเดือนอยู่{at(m.afflictions.five)} เลข 2 ประจำเดือนอยู่{at(m.afflictions.two)} เดือนนี้ดาวประจำยุค {c.period} จรไป{visit === 'C' ? 'กลางบ้าน' : `ทิศ${P[visit]}`}
      </p>
    )
  }
  const at = (p: Palace) => (p === 'C' ? 'centre' : `${P[p]} (natal ${c.mountainStars[p]}/${c.facingStars[p]})`)
  return (
    <p>
      <b>{h.name}:</b> yearly 5 at {at(y.afflictions.five)}, monthly 5 at {at(m.afflictions.five)}, monthly 2 at {at(m.afflictions.two)}. The period star {c.period} visits the {P[visit]} this month.
    </p>
  )
}

export function DayDetail({ d, clash, w, lang }: { d: FsDay; clash: boolean; w: FlyingStarsWords; lang: Lang }) {
  const off = w.officer[d.officer]
  const th = lang === 'th'
  const verdict = (v: string) => (v === 'good' ? tr({ en: 'suitable', th: 'เหมาะ' }, lang) : v === 'bad' ? tr({ en: 'avoid', th: 'ควรเลี่ยง' }, lang) : tr({ en: 'neither listed nor barred', th: 'ปฏิทินไม่ได้ระบุว่าดีหรือห้าม' }, lang))
  const words = (xs: string[]) => xs.map((x) => activityWord(x, lang)).join(', ') || tr({ en: 'nothing listed', th: 'ไม่ได้ระบุ' }, lang)
  const animal = th ? `ปี${w.animal[BRANCHES.indexOf(d.clash)]}` : BRANCH_ANIMAL[BRANCHES.indexOf(d.clash)]
  return (
    <section className="detail">
      <h3>{w.date(d.date.day, d.date.month, d.date.year)}</h3>
      {off && (
        <p className={officerTone(d.officer) === 'good' ? 'good-text' : officerTone(d.officer) === 'bad' ? 'bad-text' : ''}>
          <b>{officerWord(d.officer, lang)}:</b> {off.text}{th ? '' : '.'} <span className="cal-term">{off.zh} {off.en} 建除</span>
        </p>
      )}
      <ul>
        {ACTS.map((a) => {
          const v = d.verdicts[a]
          return (
            <li key={a} className={v.verdict === 'good' ? 'good-text' : v.verdict === 'bad' ? 'bad-text' : ''}>
              <b>{w.calendar.activity[a]}:</b> {verdict(v.verdict)}
              {v.reasons.length ? ` (${v.reasons.join(th ? ' · ' : '; ')})` : ''}
              {th ? '' : '.'}
            </li>
          )
        })}
      </ul>
      {clash && <p className="bad-text">{tr({ en: 'This day clashes your birth animal, so even a suitable day is better left for others.', th: 'วันนี้ชงกับปีนักษัตรของคุณ ถึงจะเป็นวันที่เหมาะ ก็ควรปล่อยให้คนอื่นใช้' }, lang)}</p>}
      <p className="small">
        {th ? `ชงกับคนเกิด${animal} (${d.clash})` : `Clashes people born in the year of the ${animal} (${d.clash}).`}
      </p>
      <p className="small">
        <b>{tr({ en: 'Almanac suits:', th: 'ปฏิทินบอกว่าเหมาะ:' }, lang)}</b> {words(d.yi)}{th ? '' : '.'} <b>{tr({ en: 'Avoid:', th: 'ควรเลี่ยง:' }, lang)}</b> {words(d.ji)}{th ? '' : '.'}
      </p>
      <p className="small">
        {th ? (
          <>
            ดาวประจำวันเลข <b style={{ color: STARS[d.star].hex }}>{d.star}</b> อยู่กลางผัง ดาวประจำวันมีผลเบา ใช้กับงานเล็กและธุระใกล้ ๆ และมีผลมากที่สุดเมื่อเพิ่มเลข 5 หรือ 2 ให้มุมที่มีเลขนั้นอยู่แล้ว
          </>
        ) : (
          <>
            Daily star <b style={{ color: STARS[d.star].hex }}>{d.star}</b> sits in the centre. Day stars are light: they matter for small jobs and short errands, and most when they add a 5 or 2 to a part of the home that already has one.
          </>
        )}
      </p>
      <SimpleGrid board={board(d.star)} title={tr({ en: 'Day board', th: 'ผังประจำวัน' }, lang)} />
      <Tech art={tr({ en: 'feng shui', th: 'ฮวงจุ้ย' }, lang)}>
        <p>
          {d.ganzhi}日 · {STAR_FS[d.star].zh} {th ? '' : `(${STAR_FS[d.star].name})`} · 日家紫白
        </p>
      </Tech>
    </section>
  )
}
