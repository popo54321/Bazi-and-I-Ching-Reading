import { useMemo, useState } from 'react'
import { BRANCH_INFO, ELEMENT_CN, STEM_INFO, type TenGod } from '../core/ganzhi'
import { assessPillar, flowYears } from '../arts/bazi/flow'
import { lifeStage, type ChartResult } from './engine/chart'
import ChartAnalysisView from './ChartAnalysisView'
import { pick, useLang } from '../i18n/lang'
import { tFor } from '../core/text'
import { BAZI_WORDS, type BaziWords } from '../arts/bazi/words'
import { flowNoteFacts, relFacts } from '../arts/bazi/reading'
import { pad2 } from '../core/time'
import { PLAIN_LUCK, plainFacts } from '../arts/bazi/plainLuck'
import { PLAIN_CHART } from '../arts/bazi/plainChart'


function God({ g, w, plain }: { g: TenGod; w: BaziWords; plain: string }) {
  return (
    <span className="god" title={w.tenGod[g]}>
      <b>{plain}</b>{' '}
      <span className="small muted">
        <span className="cn">{g}</span> {w.tenGod[g]}
      </span>
    </span>
  )
}

/** A grid row heading: the plain words, with the term underneath. */
function RowHead({ label }: { label: [string, string] }) {
  return (
    <div className="rowhead">
      {label[0]}
      <span className="term">{label[1]}</span>
    </div>
  )
}

export default function ChartView({ chart, currentYear }: { chart: ChartResult; currentYear: number }) {
  // Traditional layout reads right to left: Hour, Day, Month, Year.
  const cols = [...chart.pillars].reverse()
  const dm = chart.dayMaster
  const u = chart.usedLocalTime
  const a = chart.analysis
  const simple = useMemo(() => chart.pillars.map((p) => ({ key: p.key, stem: p.stem, branch: p.branch })), [chart])
  const luckAssess = useMemo(
    () => chart.luck.pillars.map((l) => assessPillar(l.stem, l.branch, simple, a.strength)),
    [chart, simple, a.strength],
  )
  const [picked, setPicked] = useState<number | null>(null)
  const [lang] = useLang()
  const w = pick(BAZI_WORDS, lang)
  const t = tFor(lang)
  const pl = PLAIN_LUCK[lang]
  const pc = PLAIN_CHART[lang]

  return (
    <>
      <section className="card">
        <h2>{t('Four pillars', 'สี่เสา')}</h2>
        <p className="small muted">
          {t('Day Master', 'ธาตุประจำตัว')}{' '}
          <b className={`cn el-${dm.element}`}>
            {dm.stem} {STEM_INFO[dm.stem].pinyin}
          </b>{' '}
          · {w.polEl(dm.polarity, dm.element)}
          {t('. Day and hour pillars use ', ' เสาวันและเสายามใช้')}
          {chart.input.useTrueSolarTime ? t('true solar time', 'เวลาสุริยะจริง') : t('clock time', 'เวลานาฬิกา')}{' '}
          {u.year}-{pad2(u.month)}-{pad2(u.day)}
          {chart.input.time && ` ${pad2(u.hour)}:${pad2(u.minute)}`}
          {chart.solarCorrectionMinutes !== 0 &&
            (lang === 'th'
              ? ` (ห่างจากเวลานาฬิกา ${chart.solarCorrectionMinutes > 0 ? '+' : ''}${chart.solarCorrectionMinutes} นาที)`
              : ` (${chart.solarCorrectionMinutes > 0 ? '+' : ''}${chart.solarCorrectionMinutes} min from clock)`)}
          {lang === 'th' ? '' : '.'}
        </p>
        <p className="small">{pc.intro}</p>
        <p className="small">
          <b>{w.polEl(dm.polarity, dm.element)}</b>: {w.dayMaster[dm.stem].image}
        </p>
        <div className="pillars" style={{ gridTemplateColumns: `8rem repeat(${cols.length}, minmax(0, 1fr))` }}>
          <div className="rowhead" />
          {cols.map((p) => (
            <div key={p.key} className="colhead">
              {lang === 'th' ? `เสา${w.pillarCap[p.key]}` : w.pillarCap[p.key]}
              <span className="term">{pc.column[p.key]}</span>
            </div>
          ))}

          <RowHead label={pc.row.god} />
          {cols.map((p) => (
            <div key={p.key}>
              {p.stemTenGod ? (
                <God g={p.stemTenGod} w={w} plain={pl.godShort[p.stemTenGod]} />
              ) : (
                <span className="dm-tag">
                  <b>{pc.you}</b> <span className="small muted">{t('Day Master', 'ธาตุประจำตัว')}</span>
                </span>
              )}
            </div>
          ))}

          <RowHead label={pc.row.stem} />
          {cols.map((p) => (
            <div key={p.key} className={`char el-${p.stemElement}`}>
              <span className="cn big">{p.stem}</span>
              <span className="small">
                {STEM_INFO[p.stem].pinyin} · {w.polEl(STEM_INFO[p.stem].polarity, p.stemElement)}
              </span>
            </div>
          ))}

          <RowHead label={pc.row.branch} />
          {cols.map((p) => (
            <div key={p.key} className={`char el-${p.branchElement}`}>
              <span className="cn big">{p.branch}</span>
              <span className="small">
                {BRANCH_INFO[p.branch].pinyin} · {w.animal[p.branch]} · {w.element[p.branchElement]}
              </span>
            </div>
          ))}

          <RowHead label={pc.row.hidden} />
          {cols.map((p) => (
            <div key={p.key} className="hidden-stems">
              {p.hidden.map((h) => (
                <div key={h.stem} className={h.role}>
                  <span className={`cn el-${h.element}`}>{h.stem}</span> <God g={h.tenGod} w={w} plain={pl.godShort[h.tenGod]} />
                </div>
              ))}
            </div>
          ))}

          <RowHead label={pc.row.naYin} />
          {cols.map((p) => (
            <div key={p.key} className="small">
              {pc.naYin[p.naYin] ?? p.naYin} <span className="cn muted">{p.naYin}</span>
            </div>
          ))}

          <RowHead label={pc.row.stage} />
          {cols.map((p) => (
            <div key={p.key} className="small">
              {pl.phase[p.lifeStage] ?? p.lifeStage}{' '}
              <span className="muted">
                <span className="cn">{p.lifeStage}</span> {w.lifeStage[p.lifeStage]}
              </span>
            </div>
          ))}

          <RowHead label={pc.row.selfSitting} />
          {cols.map((p) => {
            const st = a.selfSitting.find((x) => x.pillar === p.key)?.stage ?? ''
            return (
              <div key={p.key} className="small">
                {pl.phase[st] ?? st}{' '}
                <span className="muted">
                  <span className="cn">{st}</span> {w.lifeStage[st]}
                </span>
              </div>
            )
          })}

          <RowHead label={pc.row.stars} />
          {cols.map((p) => {
            const here = a.stars.filter((s) => s.pillar === p.key)
            const voids = a.kongWang.hits.filter((h) => h.pillar === p.key)
            return (
              <div key={p.key} className="small">
                {here.map((s, i) => (
                  <div key={i} title={w.starMeaning(s.zh)}>
                    {w.starName(s.zh)} <span className="cn muted">{s.zh}</span>
                  </div>
                ))}
                {voids.length > 0 && (
                  <div className="void">
                    {t('empty spot', 'จุดว่าง')} <span className="cn">空亡</span>
                  </div>
                )}
                {here.length === 0 && voids.length === 0 && <span className="muted">{t('none', 'ไม่มี')}</span>}
              </div>
            )
          })}
        </div>
      </section>

      <ChartAnalysisView chart={chart} />

      <section className="card">
        <h2>{t('Five-element balance 五行', 'สมดุลห้าธาตุ 五行')}</h2>
        <div className="elements">
          {chart.elements.map((e) => (
            <div key={e.element} className="el-row">
              <span className={`el-name el-${e.element}`}>
                {w.element[e.element]} <span className="cn muted">{ELEMENT_CN[e.element]}</span>
              </span>
              <div className="bar">
                <div className={`fill bg-${e.element}`} style={{ width: `${e.percent}%` }} />
              </div>
              <span className="small">
                {e.percent}% <span className="muted">({lang === 'th' ? `เห็นได้ ${e.count}` : `${e.count} visible`})</span>
              </span>
            </div>
          ))}
        </div>
        <p className="small muted">
          {t(
            'Visible = stems and branches you can see. Percent uses the 10-point scheme: each stem 10 points, each branch 10 points shared by its hidden stems (6/3/1, 7/3 or 10), and the month branch counted twice because it sets the season.',
            'เห็นได้ คือก้านฟ้าและกิ่งดินที่มองเห็นในดวง ส่วนเปอร์เซ็นต์คิดแบบ 10 แต้ม ก้านฟ้าแต่ละตัวได้ 10 แต้ม กิ่งดินแต่ละตัวได้ 10 แต้มแบ่งให้ก้านแฝงในนั้น (6/3/1, 7/3 หรือ 10) และนับกิ่งเดือนสองเท่าเพราะเป็นตัวกำหนดฤดู',
          )}
        </p>
      </section>

      {(
        <section className="card">
          <h2>{t('Your life in ten-year periods (luck pillars 大運)', 'ชีวิตคุณทีละสิบปี (วัยจร 大運)')}</h2>
          {lang === 'th' ? (
            <p className="small muted">
              ช่วงสิบปีแรกของคุณเริ่มหลังเกิด {chart.luck.startAfter.years} ปี {chart.luck.startAfter.months} เดือน{' '}
              {chart.luck.startAfter.days} วัน ราววันที่ {chart.luck.startDate.year}-{pad2(chart.luck.startDate.month)}-{pad2(chart.luck.startDate.day)} แล้วเปลี่ยนช่วงใหม่ทุกสิบปี
              (วัยจรของคุณ{chart.luck.forward ? 'เดินหน้า' : 'เดินถอยหลัง'})
            </p>
          ) : (
            <p className="small muted">
              Your first ten-year period starts {chart.luck.startAfter.years} years{' '}
              {chart.luck.startAfter.months} months {chart.luck.startAfter.days} days after birth, around{' '}
              {chart.luck.startDate.year}-{pad2(chart.luck.startDate.month)}-{pad2(chart.luck.startDate.day)}, and each new one starts ten years later.
              (The periods run {chart.luck.forward ? 'forward' : 'backward'} through the cycle.)
            </p>
          )}
          <div className="luck">
            {chart.luck.pillars.map((l, i, all) => {
              // Exact changeover: each pillar starts on the same day of the year, ten years apart.
              const md = `${pad2(chart.luck.startDate.month)}-${pad2(chart.luck.startDate.day)}`
              const today = new Date().toISOString().slice(0, 10)
              const starts = (p: { startYear: number }) => `${p.startYear}-${md}`
              const next = all[i + 1]
              const now = currentYear > 0 && starts(l) <= today && (!next || today < starts(next))
              return (
                <div
                  key={l.index}
                  className={`luck-col v-${luckAssess[i]?.verdict}${now ? ' now' : ''}${picked === i ? ' selected' : ''}`}
                  onClick={() => setPicked(picked === i ? null : i)}
                  title={t('Show the ten years in this luck pillar', 'ดูสิบปีในวัยจรนี้')}
                >
                  <div className="small muted">
                    {l.startYear}–{l.endYear}
                  </div>
                  <div className="small">
                    {t('age', 'อายุ')} {l.startAge}
                  </div>
                  <div className="small" title={w.tenGod[l.stemTenGod]}>{pl.godShort[l.stemTenGod]}</div>
                  <div className={`cn big el-${STEM_INFO[l.stem].element}`}>{l.stem}</div>
                  <div className={`cn big el-${BRANCH_INFO[l.branch].element}`}>{l.branch}</div>
                  <div className="small" title={w.tenGod[l.branchTenGod]}>{pl.godShort[l.branchTenGod]}</div>
                  <div className={`verdict-tag ${luckAssess[i]?.verdict}`}>{luckAssess[i] && w.verdict[luckAssess[i].verdict]}</div>
                  <div className="small muted" title={lifeStage(chart.dayMaster.stem, l.branch)}>{pl.phase[lifeStage(chart.dayMaster.stem, l.branch)]}</div>
                  {now && <div className="small now-tag">{t('now', 'ตอนนี้')}</div>}
                </div>
              )
            })}
          </div>
          <p className="small muted">
            {t(
              'Tap a period to see each of its ten years. The top word is what the first five years are about, the bottom word the last five. Green means a good stretch for you, gold a mix, red a harder one.',
              'แตะช่วงไหนก็ได้เพื่อดูทีละปีในช่วงนั้น คำบนคือเรื่องเด่นของห้าปีแรก คำล่างคือเรื่องเด่นของห้าปีหลัง สีเขียวคือช่วงที่ดีสำหรับคุณ สีทองคือมีทั้งดีและไม่ดี สีแดงคือช่วงที่ต้องออกแรงมาก',
            )}
          </p>
          {(() => {
            const idx = picked ?? chart.luck.pillars.findIndex((l) => l.startYear <= currentYear && currentYear <= l.endYear)
            const l = chart.luck.pillars[idx]
            if (!l) return null
            const years = flowYears(l.startYear, l.endYear, chart.input.date.year, simple, a.strength)
            return (
              <>
                <h3>
                  {t(`Year by year, ${l.startYear}–${l.endYear}`, `ทีละปี ${l.startYear}–${l.endYear}`)}{' '}
                  <span className="small muted">
                    ({t('yearly pillars 流年 in', 'ปีจร 流年 ในวัยจร')} <span className="cn">{l.stem + l.branch}</span>)
                  </span>
                </h3>
                {luckAssess[idx] && (
                  <p className="plain-period">{pl.period(plainFacts(luckAssess[idx], a.strength), { from: l.startYear, to: l.endYear, mid: l.startYear + 5 })}</p>
                )}
                <table className="table small luck-years">
                  <thead>
                    <tr>
                      <th>{t('Year', 'ปี')}</th>
                      <th>{t('Overall', 'ภาพรวม')}</th>
                      <th>{t('What to expect', 'สิ่งที่น่าจะเกิด')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {years.map((y) => (
                      <tr key={y.year} className={y.year === currentYear ? 'this-year' : ''}>
                        <td>
                          {y.year}{' '}
                          <span className="muted">
                            {t('age', 'อายุ')} {y.age}
                          </span>
                        </td>
                        <td>
                          <span className={`verdict-tag ${y.verdict}`}>{w.verdict[y.verdict]}</span>
                        </td>
                        <td>
                          {pl.year(plainFacts(y, a.strength))}
                          <details className="tech">
                            <summary>{t('Details for Bazi readers', 'รายละเอียดสำหรับคนที่อ่านดวงจีนเป็น')}</summary>
                            <span className="cn">
                              <span className={`el-${y.stemElement}`}>{y.stem}</span>
                              <span className={`el-${y.branchElement}`}>{y.branch}</span>
                            </span>{' '}
                            · {w.tenGod[y.stemTenGod]} / {w.tenGod[y.branchTenGod]} ·{' '}
                            {[...w.flowNotes(flowNoteFacts(y, a.strength)), ...y.relations.filter((r) => r.type !== 'clash').map((r) => `${r.zh} ${w.relDetail(relFacts(r))}`)].join(
                              lang === 'th' ? ' / ' : '; ',
                            )}
                          </details>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </>
            )
          })()}
        </section>
      )}

      {chart.notes.length > 0 && (
        <section className="card notes">
          <h3>{t('Notes', 'หมายเหตุ')}</h3>
          <ul className="small">
            {chart.notes.map((n) => (
              <li key={n}>{w.engineNote(n)}</li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
