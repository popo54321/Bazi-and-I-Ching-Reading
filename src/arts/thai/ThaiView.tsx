import { useMemo } from 'react'
import type { ChartResult } from '../../chart/engine/chart.ts'
import ReadingView from '../../reading/ReadingView.tsx'
import CopyText from '../../systems/CopyText.tsx'
import { DAY_PLANET_EN, DAY_PLANET_TH, S, THAI_DIGIT, mahaNowNext, rasiSvg, thaiChart, SIGN_EN, lunarEn, type ThaiChart } from './thai.ts'
import { THAI_VIEW } from './plainView.ts'
import { plainLed } from '../../systems/plainLed.ts'
import { Head, Note } from '../../systems/PlainTerm.tsx'
import { thaiReading, thaiText } from './reading.ts'
import { WEEKDAY_TEXT } from './texts.ts'
import { THAI_WORDS } from './words.ts'
import '../../arts/western/western.css'
import { pick, useLang } from '../../i18n/lang.ts'
import './thai.css'
import { THAI_VIEW_WORDS as W } from './viewWords.ts'

export default function ThaiView({ chart: base, name }: { chart: ChartResult; name?: string }) {
  const [lang] = useLang()
  const th = lang === 'th'
  const w = pick(THAI_WORDS, lang)
  const chart = useMemo(() => thaiChart(base), [base])
  const reading = useMemo(() => thaiReading(chart, lang), [chart, lang])
  const shown = useMemo(() => plainLed(reading), [reading])
  const svg = useMemo(() => rasiSvg(chart), [chart])
  const wd = w.weekday[chart.weekday.planet]
  const hex = WEEKDAY_TEXT[chart.weekday.planet].hex
  const v = THAI_VIEW[lang]
  return (
    <>
      <section className="card thai-chart">
        <div className="western-top">
          {svg ? (
            <div className="rasi" role="img" aria-label={pick(W).thaiBirthChartDrawing} dangerouslySetInnerHTML={{ __html: svg }} />
          ) : null}
          <div className="western-side">
            <h2>
              {v.title[0]} <Note>{v.title[1]}</Note>
            </h2>
            {th ? (
              <p>
                เกิด<b style={{ color: hex }}>วัน{chart.weekday.dayTh}</b> · {chart.lunar.label} · ปี{chart.animal} · พ.ศ. {chart.be}
              </p>
            ) : (
              <p>
                {v.born} <b style={{ color: hex }}>{wd.day}</b> <Note>({chart.weekday.dayTh})</Note> · {v.moonDate}: {lunarEn(chart.lunar)} <Note>({chart.lunar.label})</Note> · {v.animalYear} {chart.animalEn}{' '}
                <Note>(ปี{chart.animal})</Note> · {v.buddhistYear} {chart.be}
              </p>
            )}
            {chart.lagna && (
              <p>
                {v.rising[0]}: <b>{th ? w.sign(chart.lagna.sign) : SIGN_EN[chart.lagna.sign]}</b>{' '}
                <Note>
                  {v.rising[1]} {th ? '' : S.SIGN_TH[chart.lagna.sign]} {chart.lagna.degree}°
                </Note>
              </p>
            )}
            {chart.tanusesh ? (
              <p>
                {v.wellPlanet[0]}: <b>{th ? `ดาว${DAY_PLANET_TH[chart.tanusesh]}` : DAY_PLANET_EN[chart.tanusesh]}</b>{' '}
                <Note>
                  {v.wellPlanet[1]} {THAI_DIGIT[chart.tanusesh]} {th ? '' : DAY_PLANET_TH[chart.tanusesh]}
                </Note>
              </p>
            ) : null}
            {!chart.timeKnown && <p className="small muted">{v.noTime}</p>}
            {chart.timeKnown && !chart.lagna && <p className="small muted">{v.noPlace}</p>}
            {chart.lagnaFrom === 'bangkok' && <p className="small muted">{v.bangkok}</p>}
            <p className="small muted">{v.legend}</p>
            <details className="tech small">
              <summary>{v.details}</summary>
              {v.method}
            </details>
          </div>
        </div>
        <div className="table-wrap">
          <table className="planet-table thai-planets stack">
            <thead>
              <tr>
                <th><Head l={v.col.planet} /></th>
                <th><Head l={v.col.house} /></th>
                <th><Head l={v.col.strength} /></th>
                <th><Head l={v.col.star} /></th>
              </tr>
            </thead>
            <tbody>
              {chart.planets.map((p) => (
                <tr key={p.key}>
                  <td>
                    <b>{th ? `ดาว${p.th}` : p.en}</b> <Note>{THAI_DIGIT[p.num]}{th ? '' : ` ${p.th}`}</Note>
                    <div className="small">{w.plainBody[p.key].label}</div>
                    <div className="small">
                      {th ? `${v.inSign}${S.SIGN_TH[p.sign]}` : `${v.inSign} ${SIGN_EN[p.sign]}`}{' '}
                      <Note>
                        {th ? '' : `${S.SIGN_TH[p.sign]} `}
                        {p.degree}°{String(p.minute).padStart(2, '0')}′
                      </Note>
                    </div>
                    {p.retrograde ? <div className="small muted">{v.retro}</div> : null}
                  </td>
                  <td data-label={v.col.house[0]}>{p.house ? <>{w.plainArea[p.house - 1]} <Note>{v.houseTerm(p.house, S.HOUSE_TH[p.house - 1])}</Note></> : '–'}</td>
                  <td className="small" data-label={v.col.strength[0]}>
                    {p.dignities.length ? (
                      p.dignities.map((d) => (
                        <div key={d}>
                          {v.dignity[d]} <Note>{S.DIGNITY_TH[d]}</Note>
                        </div>
                      ))
                    ) : (
                      <span className="muted">{v.ordinary}</span>
                    )}
                  </td>
                  <td className="small" data-label={v.col.star[0]}>
                    {v.reuk[p.nakshatra.reuk]} <Note>{p.nakshatra.th}</Note>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <h3>
          {v.taksaTitle[0]} <Note>{v.taksaTitle[1]}</Note>
        </h3>
        <p className="small">{v.taksaIntro}</p>
        <div className="taksa-grid">
          {(Object.keys(chart.taksa) as (keyof typeof chart.taksa)[]).map((k) => {
            const p = chart.taksa[k]
            const bad = k === 'กาลกิณี'
            return (
              <div key={k} className={`taksa-cell${bad ? ' bad' : ''}`} style={{ borderColor: WEEKDAY_TEXT[p].hex }}>
                <div className="taksa-place">{w.taksa[k].en}</div>
                <div className="small muted">{k}</div>
                <div className="small"><span className="swatch" style={{ background: WEEKDAY_TEXT[p].hex }} /> <b>{th ? `สี${w.weekday[p].colour}` : w.weekday[p].colour}</b>{bad ? <span className="bad-text"> · {v.avoid}</span> : null}</div>
                <div className="small muted">{th ? `ดาว${DAY_PLANET_TH[p]}` : DAY_PLANET_EN[p]} {THAI_DIGIT[p]}</div>
              </div>
            )
          })}
        </div>
        <LifeChapter chart={chart} />
      </section>
      <ReadingView reading={shown} title={pick(W).yourReading} />
      <CopyText text={thaiText(chart, name)} />
    </>
  )
}

/** ดาวเสวยอายุ: the life chapter now, the years it covers, the next one, and all eight on a bar. */
export function LifeChapter({ chart }: { chart: ThaiChart }) {
  const [lang] = useLang()
  const w = pick(THAI_WORDS, lang)
  const v = THAI_VIEW[lang].chapter
  const { index, now, next, ends } = mahaNowNext(chart)
  if (!now) return null
  const name = (p: keyof typeof DAY_PLANET_TH) => (lang === 'th' ? `ดาว${DAY_PLANET_TH[p]}` : DAY_PLANET_EN[p])
  return (
    <div className="thai-chapter">
      <h3>
        {v.title[0]} <Note>{v.title[1]}</Note>
      </h3>
      <p className="small">{v.intro}</p>
      <p>
        <b>{v.now({ theme: w.plainMaha[now.lord].theme, from: w.date(now.start), to: w.date(now.end), ageFrom: now.startAge, ageTo: ends[index] })}</b>{' '}
        {w.plainMaha[now.lord].tip} <Note>{v.term(name(now.lord), DAY_PLANET_TH[now.lord])}</Note>
      </p>
      <p className="small">
        {next ? v.next({ theme: w.plainMaha[next.lord].theme, from: w.date(next.start), age: next.startAge }) : v.last}
        {next ? <Note>{v.term(name(next.lord), DAY_PLANET_TH[next.lord])}</Note> : null}
      </p>
      <div className="chapter-bar" role="img" aria-label={v.bar}>
        {chart.mahaRound.map((r, i) => (
          <div
            key={r.lord}
            className={`chapter-seg${i === index ? ' now' : ''}`}
            style={{ flexGrow: ends[i] - r.startAge, background: WEEKDAY_TEXT[r.lord].hex }}
            title={`${name(r.lord)} · ${w.date(r.start)} – ${w.date(r.end)}`}
          >
            <span>{THAI_DIGIT[r.lord]}</span>
          </div>
        ))}
      </div>
      <div className="chapter-ages small muted" aria-hidden="true">
        {chart.mahaRound.map((r, i) => (
          <span key={r.lord} style={{ flexGrow: ends[i] - r.startAge }} className={i === index ? 'now' : ''}>
            {r.startAge}
          </span>
        ))}
      </div>
      <p className="small muted">{v.bar}</p>
    </div>
  )
}
