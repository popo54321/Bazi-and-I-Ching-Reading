import { useMemo, useState } from 'react'
import { KEYS, useMonthState } from '../../core/store'
import NumberInput from '../../shared/NumberInput'
import { activePerson, usePeople } from '../../people/people'
import { chartFor } from '../../people/personChart'
import { useZiHourRule } from '../../shared/settings'
import Board from './Board'
import { STARS, board, dayDirections, monthPeriod, nineStarChart, nineStarMonth, relation, solarYearMonth, type DayInfo, type NineStarChart } from './ninestar'
import { starName } from './reading'
import { MARK_TEXT, ROKUYO_TEXT } from './texts'
import { NINESTAR_WORDS, type NineStarWords } from './words'
import { pick, tr, useLang, type Lang } from '../../i18n/lang'
import { MARK_SHORT, NS_CAL, ROKUYO_SHORT } from './plainCalendar'
import Tech from '../../calendar/Tech'
import '../../calendar/calendar.css'
import './ninestar.css'

const MONTHS: Record<Lang, string[]> = {
  en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
  th: ['มกราคม', 'กุมภาพันธ์', 'มีนาคม', 'เมษายน', 'พฤษภาคม', 'มิถุนายน', 'กรกฎาคม', 'สิงหาคม', 'กันยายน', 'ตุลาคม', 'พฤศจิกายน', 'ธันวาคม'],
}
const WEEK: Record<Lang, string[]> = { en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], th: ['อา.', 'จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.'] }
/** Thai for the six-day cycle (六曜), same keys as ROKUYO_TEXT. */
const ROKUYO_TH: Record<string, { en: string; text: string }> = {
  大安: { en: 'สงบสุขใหญ่', text: 'ดีทั้งวัน เป็นวันยอดนิยมสำหรับแต่งงาน เปิดร้าน และย้ายบ้าน' },
  赤口: { en: 'ปากแดง', text: 'ไม่ดี ยกเว้นช่วงเที่ยง (11 ถึง 13 นาฬิกา) ระวังไฟ ของมีคม และการทะเลาะ' },
  先勝: { en: 'ชนะก่อน', text: 'ดีช่วงเช้า ไม่ดีช่วงบ่าย ทำอะไรให้ทำแต่เช้า' },
  友引: { en: 'ดึงเพื่อน', text: 'ดีช่วงเช้าและเย็น ไม่ดีตอนเที่ยง เหมาะกับงานฉลอง คนมักเลี่ยงจัดงานศพ' },
  先負: { en: 'แพ้ก่อน', text: 'ไม่ดีช่วงเช้า ช่วงบ่ายใช้ได้ อยู่เงียบ ๆ และรอจังหวะ' },
  仏滅: { en: 'วันพระพุทธเจ้าดับขันธ์', text: 'วันที่โชคน้อยที่สุด เลี่ยงงานฉลองและการเริ่มเรื่องใหม่' },
}
/** Thai for the special days, same keys as MARK_TEXT. */
const MARK_TH: Record<string, { en: string; text: string }> = {
  天赦日: { en: 'วันสวรรค์อภัย', text: 'วันที่ดีที่สุดในปฏิทิน มีไม่กี่วันต่อปี เริ่มอะไรวันนี้ก็ราบรื่น' },
  一粒万倍日: { en: 'เมล็ดเดียวงอกเป็นหมื่น', text: 'เริ่มอะไรไว้จะงอกเงยหลายเท่า เหมาะกับเปิดร้าน เริ่มออม หรือซื้อกระเป๋าเงิน แต่หนี้ที่ยืมก็งอกเงยเหมือนกัน' },
  寅の日: { en: 'วันเสือ', text: 'เงินที่จ่ายออกไปจะวนกลับมา เหมาะกับเดินทางและซื้อของ' },
  巳の日: { en: 'วันงู', text: 'วันของเทพีเบ็นไซเท็น เทพแห่งเงินและศิลปะ เหมาะกับเรื่องเงิน ดนตรี และการเรียน' },
  己巳の日: { en: 'วันงูดิน', text: 'วันงูที่แรงที่สุด มีทุก 60 วัน โชคดีมากเรื่องเงิน' },
  不成就日: { en: 'วันไม่สำเร็จ', text: 'เริ่มอะไรไว้มักไม่เป็นผล เลี่ยงการเริ่มเรื่องใหม่และเซ็นสัญญา' },
  三隣亡: { en: 'หายนะสามบ้าน', text: 'คนเลี่ยงงานก่อสร้างและย้ายบ้านในวันนี้' },
}
const ROK_CLASS: Record<string, string> = { 大安: 'rok-taian', 仏滅: 'rok-butsumetsu' }

function useMe() {
  const s = usePeople()
  const [zi] = useZiHourRule()
  return useMemo(() => {
    const me = activePerson(s)
    if (!me) return null
    const { chart } = chartFor(me.form, zi)
    if (!chart) return null
    return { name: me.form.name.trim() || tr({ en: 'you', th: 'คุณ' }), chart: nineStarChart(chart) }
  }, [s, zi])
}

const feelOf = (me: NineStarChart, d: DayInfo) => {
  const r = relation(me.honmei, d.star)
  return r === 'supports-you' || r === 'same' ? 'good' : r === 'controls-you' ? 'bad' : 'neutral'
}

export default function NineStarCalendar() {
  const [lang] = useLang()
  const w = pick(NINESTAR_WORDS, lang)
  const th = lang === 'th'
  const [ym, setYm] = useMonthState(KEYS.ninestarCalendar)
  const [selected, setSelected] = useState<number>()
  const me = useMe()
  const set = (p: Partial<typeof ym>) => {
    setYm(p)
    setSelected(undefined)
  }
  const ok = ym.year >= 1901 && ym.year <= 2099
  const days = useMemo(() => (ok ? nineStarMonth(ym.year, ym.month) : []), [ym, ok])
  const first = new Date(Date.UTC(ym.year, ym.month - 1, 1)).getUTCDay()
  const sel = selected ? days[selected - 1] : undefined
  const solar = useMemo(() => {
    if (!ok || !me) return []
    const a = solarYearMonth(Date.UTC(ym.year, ym.month - 1, 1, 6))
    const b = solarYearMonth(Date.UTC(ym.year, ym.month - 1, 28, 6))
    const ps = [monthPeriod(me.chart, a.year, a.month)]
    if (b.month !== a.month) ps.push(monthPeriod(me.chart, b.year, b.month))
    return ps
  }, [ym, ok, me])

  return (
    <div className="calendar ns-cal">
      <h2>{tr({ en: 'Japanese calendar', th: 'ปฏิทินญี่ปุ่น' }, lang)} 暦 · 九星 {tr({ en: 'and', th: 'และ' }, lang)} 六曜</h2>
      <div className="controls">
        <label>
          {tr({ en: 'Year', th: 'ปี' }, lang)} <NumberInput value={ym.year} min={1800} max={2200} size={6} onValue={(year) => set({ year })} />
        </label>
        <label>
          {tr({ en: 'Month', th: 'เดือน' }, lang)}
          <select value={ym.month} onChange={(e) => set({ month: Number(e.target.value) })}>
            {MONTHS[lang].map((m, k) => (
              <option key={m} value={k + 1}>{m}</option>
            ))}
          </select>
        </label>
      </div>
      {!ok && <p className="error">{tr({ en: 'This calendar covers 1901 to 2099.', th: 'ปฏิทินนี้ครอบคลุมปี 1901 ถึง 2099' }, lang)}</p>}
      <p className="small muted">
        {th ? (
          <>
            แต่ละวันบอกดาวประจำวัน (日家九星) 六曜 (รอบโชคหกวันที่คนญี่ปุ่นยังดูกันก่อนจัดงานแต่งและงานศพ) และวันพิเศษที่ดีหรือไม่ดี
            {me && <> สำหรับ{me.name} ({STARS[me.chart.honmei].ja}) ขอบสีเขียวคือวันที่ดาวประจำวันหนุนดาวของคุณ ขอบสีแดงคือวันที่ดาวประจำวันกดดาวของคุณ</>}
          </>
        ) : (
          <>
            Each day shows its day star (日家九星), its 六曜 (the six-day luck cycle that Japanese people still check for weddings and funerals), and special lucky or unlucky days.
            {me && <> For {me.name} ({STARS[me.chart.honmei].ja}), a green edge marks days whose star supports yours and a red edge days whose star presses on yours.</>}
          </>
        )}
      </p>
      <div className="grid">
        {WEEK[lang].map((d) => (
          <div key={d} className="wd">{d}</div>
        ))}
        {Array.from({ length: first }, (_, k) => <div key={`x${k}`} />)}
        {days.map((d) => {
          const feel = me ? feelOf(me.chart, d) : 'neutral'
          return (
            <button key={d.date.day} className={`day ${ROK_CLASS[d.rokuyo] ?? ''} feel-${feel} ${selected === d.date.day ? 'selected' : ''}`} onClick={() => setSelected(d.date.day)}>
              <span className="date">{d.date.day}</span>
              <span className={`plain-word ${ROKUYO_SHORT[d.rokuyo]?.tone ?? ''}`} title={d.rokuyo}>{tr(ROKUYO_SHORT[d.rokuyo]?.word ?? { en: d.rokuyo }, lang)}</span>
              {d.marks.map((m) => (
                <span key={m} className={`ns-mark ${MARK_TEXT[m].good ? 'good' : 'bad'}`} title={m}>{tr(MARK_SHORT[m] ?? { en: m }, lang)}</span>
              ))}
              <span className="cal-term" title={starName(d.star, w)}>
                <span style={{ color: STARS[d.star].hex }}>{STARS[d.star].ja.slice(0, 2)}</span> {d.rokuyo}
              </span>
            </button>
          )
        })}
      </div>
      {sel && <DayDetail d={sel} me={me?.chart} w={w} lang={lang} />}
      {solar.length > 0 && me && (
        <section>
          <h3>{tr({ en: 'Your directions this month', th: 'ทิศของคุณเดือนนี้' }, lang)}</h3>
          {solar.map((p) => {
            const best = p.dirs.filter((d) => d.status === 'best').map((d) => w.palace[d.palace])
            const bad = p.dirs.filter((d) => d.status === 'bad').map((d) => w.palace[d.palace])
            return (
              <div key={`${p.solarYear}-${p.solarMonth}`} className="ns-month">
                <Board board={p.board} title={th ? `เดือน ${p.branch} ${STARS[p.center].ja} อยู่กลาง` : `${p.branch} month, ${STARS[p.center].ja} centre`} mine={me.chart.honmei} dirs={p.dirs} />
                <p className="small">
                  {th
                    ? `ดาวของคุณอยู่วัง${w.palaceTheme[p.mine].name}: ${w.palaceTheme[p.mine].text} ทิศดีที่สุด: ${best.length ? w.list(best) : 'ไม่มี'} ควรเลี่ยง: ${w.list(bad)}`
                    : `Your star is in the ${w.palaceTheme[p.mine].name}: ${w.palaceTheme[p.mine].text}. Best directions: ${best.join(', ') || 'none'}. Avoid: ${bad.join(', ')}.`}
                </p>
              </div>
            )
          })}
        </section>
      )}
    </div>
  )
}

export function DayDetail({ d, me, w, lang }: { d: DayInfo; me?: NineStarChart; w: NineStarWords; lang: Lang }) {
  const th = lang === 'th'
  const pc = NS_CAL[lang]
  const r = (th ? ROKUYO_TH : ROKUYO_TEXT)[d.rokuyo]
  const dirs = me ? dayDirections(me, d) : undefined
  const dot = th ? '' : '.'
  const rs = ROKUYO_SHORT[d.rokuyo]
  return (
    <section className="detail">
      <h3>
        {d.date.day} {MONTHS[lang][d.date.month - 1]} {d.date.year}
      </h3>
      <p className={rs?.tone === 'good' ? 'good-text' : rs?.tone === 'bad' ? 'bad-text' : ''}>
        <b>{tr(rs?.word ?? { en: d.rokuyo }, lang)}:</b> {r.text}{dot} <span className="cal-term">{pc.sixDay} {d.rokuyo} ({r.en})</span>
      </p>
      {d.marks.map((m) => (
        <p key={m} className={MARK_TEXT[m].good ? 'good-text' : 'bad-text'}>
          <b>{tr(MARK_SHORT[m] ?? { en: m }, lang)}:</b> {(th ? MARK_TH : MARK_TEXT)[m].text}{dot} <span className="cal-term">{m} ({(th ? MARK_TH : MARK_TEXT)[m].en})</span>
        </p>
      ))}
      {me && (
        <p className="personal">
          <b>{tr({ en: 'For you:', th: 'สำหรับคุณ:' }, lang)}</b> {pc.you[feelOf(me, d)]}
        </p>
      )}
      <Board board={board(d.star)} title={tr({ en: 'Day board (for short trips and errands)', th: 'ผังประจำวัน (สำหรับเดินทางใกล้ ๆ และธุระ)' }, lang)} mine={me?.honmei} dirs={dirs} plain lang={lang} />
      <Tech art={pc.art}>
        <p>
          {pc.dayStar}: <b style={{ color: STARS[d.star].hex }}>{starName(d.star, w)}</b> · {d.ganzhi}日 · {tr({ en: 'lunar', th: 'จันทรคติ' }, lang)} {d.lunar.month}/{d.lunar.day}
        </p>
        {me && <p>{th ? `ดาวประจำวันกับ ${STARS[me.honmei].ja} ของคุณ: ${w.relation[relation(me.honmei, d.star)]}` : `The day star and your ${STARS[me.honmei].ja} meet as ${w.relation[relation(me.honmei, d.star)]}.`}</p>}
      </Tech>
    </section>
  )
}
