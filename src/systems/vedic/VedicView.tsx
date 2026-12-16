import { useMemo, useState } from 'react'
import type { ChartResult } from '../../chart/engine/chart'
import ReadingView from '../../reading/ReadingView'
import CopyText from '../CopyText'
import { NorthChart, SouthChart, type ChartMark } from './Charts'
import { extrasIn, flags, strength, vedicExtras, vedicFromChart, vedicReading, vedicText } from './reading'
import { VEDIC_WORDS } from './words'
import { DIGNITY_SHORT_TH } from './texts.th'
import {
  GRAHAS,
  GRAHA_ABBR,
  GRAHA_DEV,
  GRAHA_SA,
  NAKSHATRAS,
  RASHI,
  SIGN_EN,
  VARA,
  YOGAS,
  fmtDate,
  fmtDm,
  fmtDms,
  karanaName,
  ordinal,
  type VedicChart,
} from './vedic'
import { pick, tr, useLang, type Lang } from '../../i18n/lang'
import './vedic.css'

type Style = 'north' | 'south'
const STYLE_KEY = 'bazi.vedicStyle'

/** Short planet marks for the Thai chart, as Thai almanacs write the weekdays. */
const GRAHA_ABBR_TH: Record<(typeof GRAHAS)[number], string> = { Sun: 'อา', Moon: 'จ', Mars: 'อ', Mercury: 'พ', Jupiter: 'พฤ', Venus: 'ศ', Saturn: 'ส', Rahu: 'รา', Ketu: 'เก' }

function marksFor(c: VedicChart, signOf: (p: (typeof GRAHAS)[number]) => number, withDeg: boolean, lang: Lang): ChartMark[][] {
  const out: ChartMark[][] = Array.from({ length: 12 }, () => [])
  const th = lang === 'th'
  const w = VEDIC_WORDS.th
  for (const p of GRAHAS) {
    const x = c.grahas.find((y) => y.key === p)!
    const st = strength(c, p)
    out[signOf(p)].push({
      label: `${th ? GRAHA_ABBR_TH[p] : GRAHA_ABBR[p]}${withDeg ? Math.floor(x.deg) : ''}${x.retro && p !== 'Rahu' && p !== 'Ketu' ? 'ᴿ' : ''}${x.combust ? 'ᶜ' : ''}`,
      tone: x.dignity === 'debilitated' ? 'weak' : st === 'strong' ? 'strong' : undefined,
      title: th ? `${w.graha(p)} ${fmtDm(x.deg)} ${w.signName(x.sign)} ${DIGNITY_SHORT_TH[x.dignity]}` : `${p} ${fmtDm(x.deg)} ${SIGN_EN[x.sign]}, ${x.dignity}`,
    })
  }
  return out
}

export default function VedicView({ chart: base, name }: { chart: ChartResult; name?: string }) {
  const [lang] = useLang()
  const th = lang === 'th'
  const w = pick(VEDIC_WORDS, lang)
  const chart = useMemo(() => vedicFromChart(base), [base])
  const [today] = useState(() => new Date())
  const exEn = useMemo(() => vedicExtras(chart, today), [chart, today])
  const ex = useMemo(() => extrasIn(exEn, chart, lang), [exEn, chart, lang])
  const reading = useMemo(() => vedicReading(chart, { gender: base.input.gender, today, extras: ex }, lang), [chart, base.input.gender, today, ex, lang])
  const [style, setStyleState] = useState<Style>(() => (globalThis.localStorage?.getItem(STYLE_KEY) as Style) || 'north')
  const setStyle = (s: Style) => {
    setStyleState(s)
    globalThis.localStorage?.setItem(STYLE_KEY, s)
  }
  const [openMaha, setOpenMaha] = useState<number | null>(null)
  const tz = chart.place?.timeZone ?? base.input.timeZone
  const Chart = style === 'north' ? NorthChart : SouthChart
  const pc = chart.panchang
  const now = ex.now
  const at = today.getTime()
  const moon = chart.grahas[1]
  const date = (ms: number) => (th ? w.date(ms, tz) : fmtDate(ms, tz))
  const planet = (p: (typeof GRAHAS)[number]) => (th ? w.graha(p) : p)
  const satHouse = ex.saturn.house

  return (
    <>
      <section className="card vd-card">
        <h2>{tr({ en: 'ज्योतिष · Vedic birth chart', th: 'ज्योतिष · ดวงกำเนิดแบบโหราศาสตร์ฮินดู' })}</h2>
        {th ? (
          <p>
            {chart.lagnaKnown ? (
              <>
                ลัคนา <b>{w.signName(chart.lagna.sign)} {fmtDm(chart.lagna.deg)}</b> ·{' '}
              </>
            ) : null}
            ดาวจันทร์ <b>{w.signName(moon.sign)}</b> ใน<b>{w.nak(moon.nak)}</b> บาทที่ {moon.pada} · ดาวอาทิตย์ <b>{w.signName(chart.grahas[0].sign)}</b>
            {now && (
              <>
                {' '}· ทศาตอนนี้ <b>{w.graha(now.maha.lord)}–{w.graha(now.antar.lord)}</b>
              </>
            )}
          </p>
        ) : (
          <p>
            {chart.lagnaKnown ? (
              <>
                Lagna (rising sign) <b>{RASHI[chart.lagna.sign]} {fmtDm(chart.lagna.deg)}</b> <span className="small muted">({SIGN_EN[chart.lagna.sign]})</span> ·{' '}
              </>
            ) : null}
            Moon <b>{RASHI[moon.sign]}</b> in <b>{NAKSHATRAS[moon.nak]}</b> pada {moon.pada} · Sun <b>{RASHI[chart.grahas[0].sign]}</b>
            {now && (
              <>
                {' '}· Period now <b>{now.maha.lord}–{now.antar.lord}</b>
              </>
            )}
          </p>
        )}
        {!chart.lagnaKnown && (
          <p className="small muted">
            {th
              ? `${chart.timeKnown ? 'ใส่ละติจูดของสถานที่เกิดเพื่อหาลัคนา' : 'ไม่มีเวลาเกิด จึงไม่รู้ลัคนา'} แอปจึงใช้ราศีของดาวจันทร์เป็นภพที่ 1 แทน (จันทรลัคนา) ถ้าวันนั้นดาวจันทร์ย้ายฤกษ์ ฤกษ์และวันที่ของทศาอาจคลาดได้`
              : `${chart.timeKnown ? 'Add the birth place latitude to find the lagna.' : 'No birth time, so the lagna is unknown.'} The Moon’s sign is used as the first house (Chandra lagna); the nakshatra and dasha dates may be off if the Moon changed nakshatra that day.`}
          </p>
        )}
        <div className="vd-toolbar">
          <span className="small muted">{tr({ en: 'Chart style:', th: 'แบบผังดวง:' })}</span>
          <button className={`person-chip${style === 'north' ? ' active' : ''}`} onClick={() => setStyle('north')}>{tr({ en: 'North Indian', th: 'แบบอินเดียเหนือ' })}</button>
          <button className={`person-chip${style === 'south' ? ' active' : ''}`} onClick={() => setStyle('south')}>{tr({ en: 'South Indian', th: 'แบบอินเดียใต้' })}</button>
        </div>
        <div className="vd-charts">
          <Chart title={tr({ en: 'Rasi D1', th: 'ราศีจักร D1' })} lagnaSign={chart.lagna.sign} marks={marksFor(chart, (p) => chart.grahas.find((x) => x.key === p)!.sign, true, lang)} lagnaKnown={chart.lagnaKnown} />
          <Chart title={tr({ en: 'Navamsa D9', th: 'นวางศ์ D9' })} lagnaSign={chart.lagna.d9} marks={marksFor(chart, (p) => chart.grahas.find((x) => x.key === p)!.d9, false, lang)} lagnaKnown={chart.lagnaKnown} />
          <Chart title={tr({ en: 'Dasamsa D10', th: 'ทศางศ์ D10' })} lagnaSign={chart.lagna.d10} marks={marksFor(chart, (p) => chart.grahas.find((x) => x.key === p)!.d10, false, lang)} lagnaKnown={chart.lagnaKnown} />
        </div>
        <p className="small muted">
          {th
            ? style === 'north'
              ? 'แบบอินเดียเหนือ: ช่องข้าวหลามตัดบนสุดคือภพที่ 1 (ลัคนา) แล้วนับภพทวนเข็มนาฬิกา ตัวเลขเล็กคือราศี (1 เมษ ถึง 12 มีน)'
              : 'แบบอินเดียใต้: ราศีอยู่กับที่ (มีนอยู่มุมซ้ายบน แล้วเวียนตามเข็มนาฬิกา) ช่องลัคนามีคำว่าลัคนาและเส้นเฉียงกำกับ (ถ้าไม่รู้ลัคนาจะเขียนว่า ล.จันทร์ คือจันทรลัคนา)'
            : style === 'north'
              ? 'North Indian style: the top diamond is the 1st house (lagna) and houses run anticlockwise; the small numbers are the signs (1 Aries to 12 Pisces).'
              : 'South Indian style: the signs stay fixed (Pisces top left, running clockwise) and the lagna is marked Asc with a slanted line.'}{' '}
          {tr({
            en: 'Su Sun, Mo Moon, Ma Mars, Me Mercury, Ju Jupiter, Ve Venus, Sa Saturn, Ra Rahu, Ke Ketu; ᴿ retrograde, ᶜ combust; green strong, red debilitated. Navamsa (D9) is the chart of marriage and inner strength, Dasamsa (D10) of career.',
            th: 'อา ดาวอาทิตย์ จ ดาวจันทร์ อ ดาวอังคาร พ ดาวพุธ พฤ ดาวพฤหัสบดี ศ ดาวศุกร์ ส ดาวเสาร์ รา ดาวราหู เก ดาวเกตุ ส่วน ᴿ คือพักร์ (เดินถอยหลัง) ᶜ คืออัสตังคต สีเขียวคือมีกำลัง สีแดงคือนิจ นวางศ์ (D9) เป็นผังของการแต่งงานและกำลังภายใน ทศางศ์ (D10) เป็นผังของอาชีพ',
          })}
        </p>
        <p className="small muted">
          {th
            ? `ใช้จักรราศีแบบนิรายนะ อยนางศ์ลาหิรี (จิตรปักษ์) ${fmtDms(chart.ayanamsa)} นับภพราศีละภพ และใช้ราหูเกตุแบบเฉลี่ย ตามที่โหรและโปรแกรมของอินเดียส่วนใหญ่ใช้เป็นค่าตั้งต้น`
            : `Sidereal zodiac, Lahiri (Chitrapaksha) ayanamsa ${fmtDms(chart.ayanamsa)}, whole-sign houses and mean nodes, as most Indian astrologers and software use by default.`}
        </p>
        <div className="table-wrap">
          <table className="planet-table vd-table">
            <thead>
              {th ? (
                <tr><th>ดาว</th><th>ตำแหน่ง</th><th>ภพ</th><th>ฤกษ์ · บาท · เจ้าฤกษ์</th><th>กำลัง</th><th>D9</th></tr>
              ) : (
                <tr><th>Graha</th><th>Position</th><th>House</th><th>Nakshatra · pada · lord</th><th>Dignity</th><th>D9</th></tr>
              )}
            </thead>
            <tbody>
              {chart.lagnaKnown && (
                <tr>
                  <td>{tr({ en: 'Lagna', th: 'ลัคนา' })}</td>
                  <td>{fmtDm(chart.lagna.deg)} {th ? w.signName(chart.lagna.sign) : RASHI[chart.lagna.sign]}</td>
                  <td>1</td>
                  <td>{th ? w.nak(chart.lagna.nak) : NAKSHATRAS[chart.lagna.nak]} {chart.lagna.pada} · {planet(chart.lagna.nakLord)}</td>
                  <td />
                  <td>{th ? w.signName(chart.lagna.d9) : SIGN_EN[chart.lagna.d9]}</td>
                </tr>
              )}
              {chart.grahas.map((x) => {
                const f = flags(chart, x.key, w)
                return (
                  <tr key={x.key}>
                    <td>{GRAHA_DEV[x.key]} <span className="small muted">{th ? w.graha(x.key) : `${x.key} (${GRAHA_SA[x.key]})`}</span></td>
                    <td>{th ? `${fmtDm(x.deg)} ${w.signName(x.sign)}` : <>{fmtDm(x.deg)} {RASHI[x.sign]} <span className="small muted">{SIGN_EN[x.sign]}</span></>}</td>
                    <td>{x.house}</td>
                    <td>{th ? w.nak(x.nak) : NAKSHATRAS[x.nak]} {x.pada} · <span className="small">{planet(x.nakLord)}</span></td>
                    <td className={`small ${x.dignity === 'debilitated' ? 'bad-text' : ['exalted', 'moolatrikona', 'own sign'].includes(x.dignity) ? 'good-text' : ''}`}>
                      {th ? DIGNITY_SHORT_TH[x.dignity] : x.dignity}
                      {f.length ? `${th ? ' · ' : '; '}${f.map((s) => s.split(' (')[0]).join(th ? ' ' : ', ')}` : ''}
                    </td>
                    <td className="small">{th ? w.signName(x.d9) : SIGN_EN[x.d9]}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <h3>{tr({ en: 'पञ्चाङ्ग · Birth panchang', th: 'पञ्चाङ्ग · ปัญจางค์วันเกิด' })}</h3>
        {th ? (
          <p className="small">
            ดิถี <b>{pc.paksha === 'Shukla' ? 'ศุกลปักษ์' : 'กฤษณปักษ์'} {w.tithiName(pc.tithi)}</b> · วาร <b>{w.vara(pc.vara)}</b> · ฤกษ์ <b>{w.nak(pc.nakshatra)}</b> · โยค <b>{w.yogaName(pc.yoga)}</b> · กรณ <b>{w.karanaName(karanaName(pc.karana))}</b>
          </p>
        ) : (
          <p className="small">
            Tithi <b>{pc.paksha} {pc.tithiName}</b> · Vara <b>{VARA[pc.vara]}</b> · Nakshatra <b>{NAKSHATRAS[pc.nakshatra]}</b> · Yoga <b>{YOGAS[pc.yoga]}</b> · Karana <b>{karanaName(pc.karana)}</b>
          </p>
        )}

        <h3>{tr({ en: 'विंशोत्तरी दशा · Vimshottari dasha', th: 'विंशोत्तरी दशा · วิมโศตตรีทศา' })}</h3>
        <p className="small muted">
          {th
            ? `ทศาที่เหลือตอนเกิด: ${w.graha(chart.dasha.balance.lord)} ${chart.dasha.balance.years.toFixed(2)} ปี (ปีละ 365.25 วัน) กดที่มหาทศาเพื่อดูอันตรทศาข้างใน`
            : `Balance at birth: ${chart.dasha.balance.lord} ${chart.dasha.balance.years.toFixed(2)} years. Years of 365.25 days. Click a period to see its sub-periods (antardashas).`}
        </p>
        <div className="vd-dasha">
          {chart.dasha.mahas.slice(0, 10).map((m, i) => {
            const cur = at >= m.start && at < m.end
            const open = openMaha === i || (openMaha === null && cur)
            return (
              <div key={i} className={`vd-maha${cur ? ' current' : ''}`}>
                <button className="vd-maha-head" onClick={() => setOpenMaha(open ? -1 : i)}>
                  <b>{planet(m.lord)}</b> <span className="small">{date(m.start)} – {date(m.end)}</span>
                </button>
                {open && (
                  <ul className="vd-antars small">
                    {m.antars.map((a, j) => (
                      <li key={j} className={at >= a.start && at < a.end ? 'current' : ''}>
                        {planet(m.lord)}–{planet(a.lord)}: {date(a.start)} – {date(a.end)}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            )
          })}
        </div>

        <h3>{tr({ en: 'योग · Yogas and doshas', th: 'योग · โยคและโทษ' })}</h3>
        <ul className="small">
          {ex.yogas.map((y) => (
            <li key={y.id} className={y.strong ? 'good-text' : ''}>
              <b>{y.name}</b>: {y.formedBy}
            </li>
          ))}
          {ex.yogas.length === 0 && <li>{tr({ en: 'No major yoga fully formed.', th: 'ไม่มีโยคใหญ่ที่ครบเงื่อนไข' })}</li>}
          {ex.doshas.map((d) => (
            <li key={d.id} className={d.status === 'present' ? 'bad-text' : ''}>
              <b>{d.name}</b>:{' '}
              {th
                ? d.status === 'present' ? 'มี' : d.status === 'cancelled' ? 'มีแต่ถูกหักล้าง' : d.status === 'partial' ? 'มีบางส่วน (ไม่นับ)' : 'ไม่มี'
                : d.status === 'present' ? 'present' : d.status === 'cancelled' ? 'cancelled' : d.status === 'partial' ? 'partial (not counted)' : 'not present'}
            </li>
          ))}
          <li>
            {th ? (
              <>
                <b>ดาวเสาร์</b>: อยู่{w.signName(ex.saturn.sign)}{' '}
                {satHouse === 12 || satHouse === 1 || satHouse === 2 ? <span className="bad-text">ตอนนี้อยู่ในสาเฑสาตี</span> : `ภพที่ ${satHouse} นับจากดาวจันทร์ (ไม่ใช่สาเฑสาตี)`}
              </>
            ) : (
              <>
                <b>Saturn</b>: in {SIGN_EN[ex.saturn.sign]}, {satHouse === 12 || satHouse === 1 || satHouse === 2 ? <span className="bad-text">Sade Sati now</span> : `${ordinal(satHouse)} from your Moon (no Sade Sati)`}
              </>
            )}
          </li>
        </ul>
      </section>
      <ReadingView reading={reading} title={tr({ en: 'Profile reading', th: 'คำทำนายดวงกำเนิด' })} />
      <CopyText text={vedicText(chart, name, today, exEn)} />
    </>
  )
}
