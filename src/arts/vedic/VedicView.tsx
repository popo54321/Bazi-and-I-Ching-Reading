import { useMemo, useState } from 'react'
import { KEYS, read, write } from '../../core/store/index.ts'
import type { ChartResult } from '../../chart/engine/chart.ts'
import ReadingView from '../../reading/ReadingView.tsx'
import CopyText from '../../systems/CopyText.tsx'
import { NorthChart, SouthChart, type ChartMark } from './Charts.tsx'
import { extrasIn, strength, vedicExtras, vedicFromChart, vedicReading, vedicText } from './reading.ts'
import { VEDIC_WORDS } from './words.ts'
import { DIGNITY_SHORT_TH } from './texts.th.ts'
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
} from './vedic.ts'
import { pick, useLang, type Lang } from '../../i18n/lang.ts'
import { VEDIC_VIEW, type Labelled } from './plainView.ts'
import { plainLed } from '../../systems/plainLed.ts'
import { Head, Note } from '../../systems/PlainTerm.tsx'
import '../western/western.css'
import './vedic.css'
import { VEDIC_VIEW_WORDS as W } from './viewWords.ts'

type Style = 'north' | 'south'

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
      title: th
        ? `${w.graha(p)} ${w.signName(x.sign)} ${fmtDm(x.deg)}: ${VEDIC_VIEW.th.dignity[x.dignity] ?? ''} (${DIGNITY_SHORT_TH[x.dignity]})`
        : `${p} in ${SIGN_EN[x.sign]} ${fmtDm(x.deg)}: ${VEDIC_VIEW.en.dignity[x.dignity] ?? x.dignity} (${x.dignity})`,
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
  const shown = useMemo(() => plainLed(reading), [reading])
  const [style, setStyleState] = useState<Style>(() => (read(KEYS.vedicStyle) as Style) || 'north')
  const setStyle = (s: Style) => {
    setStyleState(s)
    write(KEYS.vedicStyle, s)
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

  const v = VEDIC_VIEW[lang]
  const signOf = (n: number) => (th ? w.signName(n) : SIGN_EN[n])
  const starBrief = (n: number) => (th ? w.nakBrief(n) : w.nakBrief(n).split(/ with |, which |; |: /)[0].replace(/[,;]\s*$/, ''))
  const tg = ((pc.tithi - 1) % 15) % 5
  const karana = karanaName(pc.karana)
  const sep = th ? ' ' : ', '

  return (
    <>
      <section className="card vd-card">
        <h2>
          {v.title[0]} <Note>{v.title[1]}</Note>
        </h2>
        <ul className="vd-facts">
          {chart.lagnaKnown && (
            <li>
              {v.rising[0]}: <b>{signOf(chart.lagna.sign)}</b> <span className="small">({w.signPlain[chart.lagna.sign].short})</span>{' '}
              <Note>
                {v.rising[1]} {th ? '' : RASHI[chart.lagna.sign]} {fmtDm(chart.lagna.deg)}
              </Note>
            </li>
          )}
          <li>
            {v.feelings[0]}: <b>{th ? `ดาวจันทร์${w.signName(moon.sign)}` : `Moon in ${SIGN_EN[moon.sign]}`}</b>{sep}{starBrief(moon.nak)}{' '}
            <Note>
              {v.feelings[1]}: {th ? '' : `${RASHI[moon.sign]}, `}
              {th ? w.nak(moon.nak) : NAKSHATRAS[moon.nak]} {v.starTerm(moon.pada)}
            </Note>
          </li>
          <li>
            {v.core[0]}: <b>{th ? `ดาวอาทิตย์${w.signName(chart.grahas[0].sign)}` : `Sun in ${SIGN_EN[chart.grahas[0].sign]}`}</b> <Note>{v.core[1]}{th ? '' : `, ${RASHI[chart.grahas[0].sign]}`}</Note>
          </li>
          {now && (
            <li>
              {v.chapterNow[0]}: <b>{w.planetPlain[now.maha.lord].short}</b>{' '}
              <Note>
                {v.chapterNow[1]} {planet(now.maha.lord)}–{planet(now.antar.lord)}
              </Note>
            </li>
          )}
        </ul>
        {!chart.lagnaKnown && <p className="small muted">{v.noLagna(chart.timeKnown)}</p>}
        <div className="vd-toolbar">
          <span className="small muted">{v.style}</span>
          <button className={`person-chip${style === 'north' ? ' active' : ''}`} onClick={() => setStyle('north')}>{v.north}</button>
          <button className={`person-chip${style === 'south' ? ' active' : ''}`} onClick={() => setStyle('south')}>{v.south}</button>
        </div>
        <div className="vd-charts">
          <Chart title={v.charts.d1[0]} term={v.charts.d1[1]} lagnaSign={chart.lagna.sign} marks={marksFor(chart, (p) => chart.grahas.find((x) => x.key === p)!.sign, true, lang)} lagnaKnown={chart.lagnaKnown} />
          <Chart title={v.charts.d9[0]} term={v.charts.d9[1]} lagnaSign={chart.lagna.d9} marks={marksFor(chart, (p) => chart.grahas.find((x) => x.key === p)!.d9, false, lang)} lagnaKnown={chart.lagnaKnown} />
          <Chart title={v.charts.d10[0]} term={v.charts.d10[1]} lagnaSign={chart.lagna.d10} marks={marksFor(chart, (p) => chart.grahas.find((x) => x.key === p)!.d10, false, lang)} lagnaKnown={chart.lagnaKnown} />
        </div>
        <p className="small muted">
          {style === 'north' ? v.northNote : v.southNote} {v.legend}
        </p>
        <details className="tech small">
          <summary>{v.details}</summary>
          <p>{v.method(fmtDms(chart.ayanamsa))}</p>
          <p>
            {v.d9Line} {chart.lagnaKnown ? `${pick(W).lagna} ${signOf(chart.lagna.d9)}${th ? ' · ' : ', '}` : ''}
            {chart.grahas.map((x) => `${planet(x.key)} ${signOf(x.d9)}`).join(th ? ' · ' : ', ')}
          </p>
        </details>
        <div className="table-wrap">
          <table className="planet-table vd-table stack">
            <thead>
              <tr>
                <th><Head l={v.col.planet} /></th>
                <th><Head l={v.col.house} /></th>
                <th><Head l={v.col.strength} /></th>
                <th><Head l={v.col.star} /></th>
              </tr>
            </thead>
            <tbody>
              {chart.lagnaKnown && (
                <tr>
                  <td>
                    <b>{v.risingRow[0]}</b> <Note>{v.risingRow[1]}</Note>
                    <div className="small">
                      {v.inSign}{th ? '' : ' '}{signOf(chart.lagna.sign)} <Note>{th ? '' : `${RASHI[chart.lagna.sign]} `}{fmtDm(chart.lagna.deg)}</Note>
                    </div>
                  </td>
                  <td data-label={v.col.house[0]}>
                    {w.areaShort[0]} <Note>{v.houseTerm(1)}</Note>
                  </td>
                  <td className="empty" />
                  <td className="small" data-label={v.col.star[0]}>
                    {starBrief(chart.lagna.nak)} <Note>{th ? w.nak(chart.lagna.nak) : NAKSHATRAS[chart.lagna.nak]}{sep}{v.starLord(chart.lagna.pada, planet(chart.lagna.nakLord))}</Note>
                  </td>
                </tr>
              )}
              {chart.grahas.map((x) => {
                const st = strength(chart, x.key)
                const fl = [x.retro && x.key !== 'Rahu' && x.key !== 'Ketu' && v.flag.retro, x.combust && v.flag.combust, x.vargottama && v.flag.vargottama].filter((f): f is Labelled => !!f)
                return (
                  <tr key={x.key}>
                    <td>
                      <b>{planet(x.key)}</b> <Note>{GRAHA_DEV[x.key]}{th ? '' : ` ${GRAHA_SA[x.key]}`}</Note>
                      <div className="small">{w.planetPlain[x.key].word}</div>
                      <div className="small">
                        {v.inSign}{th ? '' : ' '}{signOf(x.sign)} <Note>{th ? '' : `${RASHI[x.sign]} `}{fmtDm(x.deg)}</Note>
                      </div>
                    </td>
                    <td data-label={v.col.house[0]}>
                      {w.areaShort[x.house - 1]} <Note>{v.houseTerm(x.house)}</Note>
                    </td>
                    <td data-label={v.col.strength[0]} className={`small ${x.dignity === 'debilitated' || st === 'weak' ? 'bad-text' : st === 'strong' ? 'good-text' : ''}`}>
                      {v.dignity[x.dignity] ?? x.dignity} <Note>{th ? DIGNITY_SHORT_TH[x.dignity] : x.dignity}</Note>
                      {fl.map((f) => (
                        <div key={f[1]}>
                          {f[0]} <Note>{f[1]}</Note>
                        </div>
                      ))}
                    </td>
                    <td className="small" data-label={v.col.star[0]}>
                      {starBrief(x.nak)} <Note>{th ? w.nak(x.nak) : NAKSHATRAS[x.nak]}{sep}{v.starLord(x.pada, planet(x.nakLord))}</Note>
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <h3>
          {v.dayTitle[0]} <Note>{v.dayTitle[1]}</Note>
        </h3>
        <ul className="small vd-limbs">
          <li>
            {v.limbs.tithi}: <b>{v.moonDay(((pc.tithi - 1) % 15) + 1, pc.paksha === 'Shukla')}</b>{sep}{w.tithiPlain[tg].replace(/^ที่/, '')}{' '}
            <Note>
              {v.limbTerm.tithi} {th ? `${pc.paksha === 'Shukla' ? 'ศุกลปักษ์' : 'กฤษณปักษ์'} ${w.tithiName(pc.tithi)}` : `${pc.paksha} ${pc.tithiName}`}
            </Note>
          </li>
          <li>
            {v.limbs.vara}: <b>{w.weekday(pc.vara)}</b>{sep}{w.varaText[pc.vara]} <Note>{v.limbTerm.vara} {th ? w.vara(pc.vara) : VARA[pc.vara]}</Note>
          </li>
          <li>
            {v.limbs.nak}: <b>{starBrief(pc.nakshatra)}</b> <Note>{v.limbTerm.nak} {th ? w.nak(pc.nakshatra) : NAKSHATRAS[pc.nakshatra]}</Note>
          </li>
          <li>
            {v.limbs.yoga}: <b>{w.yogaGloss[pc.yoga]}</b> <Note>{v.limbTerm.yoga} {th ? w.yogaName(pc.yoga) : YOGAS[pc.yoga]}</Note>
          </li>
          <li>
            {v.limbs.karana}: <b>{w.karanaPlain[karana] ?? w.karanaGloss[karana]}</b> <Note>{v.limbTerm.karana} {th ? w.karanaName(karana) : karana}</Note>
          </li>
        </ul>

        <h3>
          {v.chaptersTitle[0]} <Note>{v.chaptersTitle[1]}</Note>
        </h3>
        <p className="small muted">{v.chaptersNote(planet(chart.dasha.balance.lord), chart.dasha.balance.years.toFixed(2))}</p>
        <div className="vd-dasha">
          {chart.dasha.mahas.slice(0, 10).map((m, i) => {
            const cur = at >= m.start && at < m.end
            const open = openMaha === i || (openMaha === null && cur)
            return (
              <div key={i} className={`vd-maha${cur ? ' current' : ''}`}>
                <button className="vd-maha-head" onClick={() => setOpenMaha(open ? -1 : i)}>
                  <b>{planet(m.lord)}</b> <span className="small">{w.planetPlain[m.lord].short}</span> <span className="small muted">{date(m.start)} – {date(m.end)}</span>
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

        <h3>
          {v.extrasTitle[0]} <Note>{v.extrasTitle[1]}</Note>
        </h3>
        <ul className="small">
          {ex.yogas.map((y) => (
            <li key={y.id} className={y.strong ? 'good-text' : ''}>
              <b>{w.cap(w.plain.yogas.meaning(y.id))}</b> <Note>{y.name}</Note>
              <div className="muted">{y.formedBy}</div>
            </li>
          ))}
          {ex.yogas.length === 0 && <li>{v.noYoga}</li>}
          {ex.doshas.map((d) => (
            <li key={d.id} className={d.status === 'present' ? 'bad-text' : ''}>
              <b>{w.cap(w.doshaPlain[d.id] ?? d.name)}</b>: {v.doshaStatus[d.status]} <Note>{d.name}</Note>
            </li>
          ))}
          <li>
            <b>{v.saturnTitle[0]}</b>:{' '}
            {satHouse === 12 || satHouse === 1 || satHouse === 2 ? (
              <span className="bad-text">
                {v.saturnNow} {v.saturnIn(signOf(ex.saturn.sign))}
              </span>
            ) : (
              v.saturnNot(signOf(ex.saturn.sign), th ? String(satHouse) : ordinal(satHouse))
            )}{' '}
            <Note>{v.saturnTitle[1]}</Note>
          </li>
        </ul>
      </section>
      <ReadingView reading={shown} title={pick(W).yourReading} />
      <CopyText text={vedicText(chart, name, today, exEn)} />
    </>
  )
}
