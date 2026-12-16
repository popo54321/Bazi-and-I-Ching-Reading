import { useMemo, useState } from 'react'
import type { ChartResult } from '../../chart/engine/chart'
import ReadingView from '../../reading/ReadingView'
import { BRANCH_INFO, STEM_INFO, type Element } from '../../core/ganzhi'
import CopyText from '../../systems/CopyText'
import { BRANCH_KO, ELEMENT_HANJA, ELEMENT_KO, STAGE_KO, STEM_KO, TEN_GOD_KO, elKo, gzKo } from './korean'
import { sajuReading, sajuText, sajuYearOf } from './reading'
import { PILLAR_KO, sajuChart, type SajuChart } from './chart'
import { seun, type SeunYear } from './daeun'
import { pick, tr, useLang, type Lang } from '../../i18n/lang'
import { tFor } from '../../core/text'
import { SAJU_WORDS } from './words'
import { SAJU_VIEW } from './plainView'
import { PLAIN_LUCK } from '../../chart/plainLuck'
import { PLAIN_CHART } from '../../chart/plainChart'
import './saju.css'

const EL_CLASS: Record<Element, string> = { Wood: 'wood', Fire: 'fire', Earth: 'earth', Metal: 'metal', Water: 'water' }

/** A grey note after the plain words: the Korean term. */
function Term({ children }: { children: React.ReactNode }) {
  return <span className="small muted term-note">{children}</span>
}

/** A row heading: plain words, with the Korean term under them. */
function Head({ row }: { row: [string, string] }) {
  return (
    <th>
      {row[0]}
      <span className="saju-term">{row[1]}</span>
    </th>
  )
}

function SajuChartCard({ c, years, yNow, lang }: { c: SajuChart; years: SeunYear[]; yNow: number; lang: Lang }) {
  const w = pick(SAJU_WORDS, lang)
  const t = tFor(lang)
  const cols = [...c.pillars].reverse() // Korean charts read 시 일 월 년 from left to right
  const y = c.yongsin
  const i = c.base.input
  const corr = c.base.solarCorrectionMinutes
  const v = SAJU_VIEW[lang]
  const pl = PLAIN_LUCK[lang]
  const pc = PLAIN_CHART[lang]
  const el = (e: Element) => w.elementPlain[e].word
  const koOnly = (x: string) => x.split(' ')[0]
  return (
      <section className="card saju-chart">
        <h2>
          {v.title} <Term>사주팔자</Term>
        </h2>
        <p>
          <b className={`el-${EL_CLASS[STEM_INFO[c.dm].element]}`}>{v.dayMaster(el(STEM_INFO[c.dm].element), w.stemPlain[c.dm].image)}</b> {v.strength[c.strength.ko]}{' '}
          {v.balance(el(y.yongsin), el(y.huisin), el(y.gisin))}{' '}
          <Term>
            일간 {STEM_KO[c.dm]} {c.dm} · {c.strength.ko} ({c.strength.hanja}) · 용신 {elKo(y.yongsin)} ({y.method}) · 희신 {elKo(y.huisin)} · 기신 {elKo(y.gisin)}
          </Term>
        </p>
        <table className="saju-table">
          <thead>
            <tr>
              <th />
              {cols.map((p) => (
                <th key={p.key}>
                  {w.pillarName[p.key]}
                  <span className="saju-term">{pc.column[p.key]}</span>
                  <span className="saju-term">
                    {PILLAR_KO[p.key].ko} {PILLAR_KO[p.key].hanja}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr className="small">
              <Head row={v.rows.god} />
              {cols.map((p) => (
                <td key={p.key}>
                  <b>{p.stemGod ? pl.godShort[p.stemGod] : v.you}</b>
                  <span className="saju-term">{p.stemGod ? TEN_GOD_KO[p.stemGod].ko : '일간'}</span>
                </td>
              ))}
            </tr>
            <tr className="saju-char">
              <Head row={v.rows.stem} />
              {cols.map((p) => (
                <td key={p.key} className={`el-${EL_CLASS[STEM_INFO[p.stem].element]}`}>
                  <span className="hanja">{p.stem}</span>
                  <span className="hangul">{el(STEM_INFO[p.stem].element)}</span>
                  <span className="saju-term">
                    {STEM_KO[p.stem]}
                    {ELEMENT_KO[STEM_INFO[p.stem].element]}
                  </span>
                </td>
              ))}
            </tr>
            <tr className="saju-char">
              <Head row={v.rows.branch} />
              {cols.map((p) => (
                <td key={p.key} className={`el-${EL_CLASS[BRANCH_INFO[p.branch].element]}`}>
                  <span className="hanja">{p.branch}</span>
                  <span className="hangul">
                    {w.animal[p.branch]} · {el(BRANCH_INFO[p.branch].element)}
                  </span>
                  <span className="saju-term">
                    {BRANCH_KO[p.branch]}
                    {ELEMENT_KO[BRANCH_INFO[p.branch].element]}
                  </span>
                </td>
              ))}
            </tr>
            <tr className="small">
              <Head row={v.rows.branchGod} />
              {cols.map((p) => (
                <td key={p.key}>
                  <b>{pl.godShort[p.branchGod]}</b>
                  <span className="saju-term">{TEN_GOD_KO[p.branchGod].ko}</span>
                </td>
              ))}
            </tr>
            <tr className="small">
              <Head row={v.rows.hidden} />
              {cols.map((p) => (
                <td key={p.key}>
                  {p.hidden.map((h) => (
                    <div key={h.role} title={`${v.hiddenRole[h.role]}, ${v.days(h.days)}`}>
                      {pl.godShort[h.god]}
                      <span className="saju-term">
                        {h.role} {STEM_KO[h.stem]}
                        {h.stem}
                      </span>
                    </div>
                  ))}
                </td>
              ))}
            </tr>
            <tr className="small">
              <Head row={v.rows.stage} />
              {cols.map((p) => (
                <td key={p.key}>
                  <b>{pl.phase[p.stage]}</b>
                  <span className="saju-term">{STAGE_KO[p.stage].ko}</span>
                  <div>
                    {v.own}: {pl.phase[p.selfStage]} <span className="saju-term">자좌 {STAGE_KO[p.selfStage].ko}</span>
                  </div>
                </td>
              ))}
            </tr>
            <tr className="small">
              <Head row={v.rows.shinsal} />
              {cols.map((p) => (
                <td key={p.key}>
                  <div>
                    {v.shinsal[p.byYear]} <span className="saju-term">{v.byYear} · {p.byYear}</span>
                  </div>
                  <div>
                    {v.shinsal[p.byDay]} <span className="saju-term">{v.byDay} · {p.byDay}</span>
                  </div>
                </td>
              ))}
            </tr>
          </tbody>
        </table>
        <p className="small muted">{v.tableNote}</p>
        <details className="tech">
          <summary>{v.details}</summary>
          <p className="small muted">
            {t(
              "Korean charts run right to left: 년주 (year) on the right, 시주 (hour) on the left. 십성 (ten gods) are read against the 일간. 지장간 (hidden stems) show 여기, 중기 and 정기 with the days each rules after the month's solar term (월률분야). 12운성 is your 일간's life stage in each branch; 자좌 is each stem's stage in its own branch. 12신살 are counted from the year branch (년) and from the day branch (일).",
              'ดวงเกาหลีอ่านจากขวาไปซ้าย 년주 (เสาปี) อยู่ขวาสุด 시주 (เสาชั่วโมง) อยู่ซ้ายสุด 십성 (สิบเทพ) อ่านเทียบกับ 일간 지장간 (ก้านแฝง) แสดง 여기 중기 และ 정기 พร้อมจำนวนวันที่แต่ละตัวคุมหลังสารทของเดือน (월률분야) 12운성 คือช่วงชีวิตของ 일간 ในแต่ละกิ่ง ส่วน 자좌 คือช่วงของก้านแต่ละตัวในกิ่งของเสาตัวเอง 12신살 นับจากกิ่งปี (년) และจากกิ่งวัน (일)',
            )}
            {c.saryeong && (
              <>
                {' '}
                {lang === 'th'
                  ? `ตอนเกิด ก้านที่คุมเดือน (사령) คือ ${STEM_KO[c.saryeong.stem]}${c.saryeong.stem} (${c.saryeong.role}) วันที่ ${c.saryeong.day} หลัง ${c.saryeong.term}`
                  : `At birth the ruling stem (사령) was ${STEM_KO[c.saryeong.stem]}${c.saryeong.stem} (${c.saryeong.role}), day ${c.saryeong.day} after ${c.saryeong.term}.`}
              </>
            )}
          </p>
        </details>

        <h3>
          {v.elementsTitle} <Term>오행</Term>
        </h3>
        <div className="saju-elements">
          {c.elements.map((e) => (
            <div key={e.element} className="saju-el">
              <span className={`el-${EL_CLASS[e.element]}`}>
                {el(e.element)} <span className="term-note small muted">{ELEMENT_KO[e.element]} {ELEMENT_HANJA[e.element]}</span>
              </span>
              <span className="bar"><span className={`fill bg-${EL_CLASS[e.element]}`} style={{ width: `${Math.min(100, e.percent * 2)}%` }} /></span>
              <span className="small">{v.seen(e.count)} · {e.percent}%</span>
            </div>
          ))}
        </div>
        <p className="small">
          {v.tests.season}: {c.strength.deukryeong ? v.tests.yes : v.tests.no} · {v.tests.seat}: {c.strength.deukji ? v.tests.yes : v.tests.no} · {v.tests.numbers}:{' '}
          {c.strength.deukse.yes ? v.tests.yes : v.tests.no}
          {c.strength.deuksi !== null && <> · {v.tests.hour}: {c.strength.deuksi ? v.tests.yes : v.tests.no}</>} · {v.support(c.strength.supportPercent)}
          {v.stop} {v.johu}: {v.list(Array.from(new Set(y.johu.map((s) => el(STEM_INFO[s].element)))))}
          {v.stop}{' '}
          <Term>
            득령 {c.strength.deukryeong ? '○' : '×'} · 득지 {c.strength.deukji ? '○' : '×'} · 득세 {c.strength.deukse.yes ? '○' : '×'}
            {c.strength.deuksi !== null && <> · 득시 {c.strength.deuksi ? '○' : '×'}</>} → {c.strength.ko} · 조후 {y.johu.map((s) => `${STEM_KO[s]}${s}`).join(' ')}
          </Term>
        </p>

        <h3>
          {v.daeunTitle} <Term>대운</Term>
        </h3>
        <div className="saju-strip">
          {c.daeun.pillars.map((p) => {
            const cur = p.startYear <= yNow && yNow <= p.endYear
            return (
              <div key={p.index} className={`saju-cell v-${p.verdict}${cur ? ' current' : ''}`}>
                <div className="small">{v.age(p.ageMan)}</div>
                <div className="small muted">만 {p.ageMan} · 세는 {p.ageKorean}</div>
                <div className="small" title={TEN_GOD_KO[p.stemGod].ko}>{pl.godShort[p.stemGod]}</div>
                <div className="gz"><span className={`el-${EL_CLASS[STEM_INFO[p.stem].element]}`}>{p.stem}</span><span className={`el-${EL_CLASS[BRANCH_INFO[p.branch].element]}`}>{p.branch}</span></div>
                <div className="small muted">{STEM_KO[p.stem]}{BRANCH_KO[p.branch]}</div>
                <div className="small" title={TEN_GOD_KO[p.branchGod].ko}>{pl.godShort[p.branchGod]}</div>
                <div className="small muted" title={STAGE_KO[p.stage].ko}>{pl.phase[p.stage]}</div>
                <div className="small muted">{p.startYear}</div>
              </div>
            )
          })}
        </div>
        <p className="small muted">
          {v.daeunNote}{' '}
          {lang === 'th'
            ? `(대운 ${c.daeun.forward ? '순행 เดินหน้า' : '역행 ถอยหลัง'} 대운수 ${c.daeun.daeunsu})`
            : `(대운 ${c.daeun.forward ? '순행, forwards' : '역행, backwards'}; 대운수 ${c.daeun.daeunsu}.)`}
        </p>

        <h3>
          {v.seunTitle} <Term>세운</Term>
        </h3>
        <table className="saju-years">
          <thead>
            <tr className="small">
              {v.seunCols.map((h) => (
                <th key={h}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {years.map((s) => (
              <tr key={s.year} className={`v-${s.verdict}`}>
                <td>{s.year}</td>
                <td>
                  {v.sign(el(STEM_INFO[s.stem].element), w.animal[s.branch])} <span className="saju-term">{gzKo(s.stem, s.branch)}</span>
                </td>
                <td className="small">
                  {v.then(pl.godShort[s.stemGod], pl.godShort[s.branchGod])} · {pl.phase[s.stage]} · {v.shinsal[s.byYear]}
                  {s.samjae && <div>{v.samjae[s.samjae]}</div>}
                  <span className="saju-term">
                    {TEN_GOD_KO[s.stemGod].ko} / {TEN_GOD_KO[s.branchGod].ko} · {STAGE_KO[s.stage].ko} · {s.byYear}
                    {s.samjae ? ` · ${s.samjae}` : ''}
                  </span>
                </td>
                <td className="small">
                  {w.verdictPlain[s.verdict]} <span className="saju-term">{koOnly(w.verdictKo[s.verdict])}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        <p className="small muted">
          {lang === 'th' ? (
            <>
              <b>เวลา:</b> หมอดูเกาหลีอ่านชั่วโมงเกิดตามเวลาสุริยะจริง (진태양시) นาฬิกาเกาหลีตั้งตามเส้นแวง 135°E แต่โซลอยู่ราว 127°E ดวงอาทิตย์ที่โซลจึงช้ากว่านาฬิกาประมาณ 32 นาที แอป 만세력 ของเกาหลีจึงเลื่อนเส้นแบ่งชั่วโมงไปช้าลงราว 30 นาที (23:30, 01:30 และต่อไปเรื่อย ๆ) แอปนี้แก้ให้แบบเดียวกันกับทุกสถานที่เกิด เมื่อเปิดเวลาสุริยะของดวงซาจูเกาหลีไว้ในข้อมูลเกิด (ถ้าไม่ได้ตั้งแยก จะใช้ค่าเดียวกับดวงจีน){' '}
              {i.useTrueSolarTime && i.time ? <>ดวงนี้เปิดไว้: {corr < 0 ? 'ช้ากว่า' : 'เร็วกว่า'}นาฬิกา {Math.abs(corr)} นาที</> : <>ดวงนี้ปิดไว้ จึงใช้เวลาตามนาฬิกา</>}
            </>
          ) : (
            <>
              <b>Time:</b> Korean practice reads the hour by true solar time (진태양시). Korea's clocks follow 135°E, but Seoul lies near 127°E, so the sun in Seoul runs about 32 minutes behind the clock. For this reason Korean 만세력 apps move the hour boundaries about 30 minutes later (23:30, 01:30 and so on). This app applies the same correction for any birth place when sun time is on for Korean Saju in Birth details (it follows the Bazi choice unless you set it separately).{' '}
              {i.useTrueSolarTime && i.time ? <>For this chart it is on: {Math.abs(corr)} minutes {corr < 0 ? 'behind' : 'ahead of'} the clock.</> : <>For this chart it is off, so clock time is used.</>}
            </>
          )}
        </p>
        <details className="tech">
          <summary>{v.details}</summary>
        <p className="small muted">
          {lang === 'th' ? (
            <>
              <b>สำนักที่เลือก:</b> แอปนี้ตามสำนัก 자평 (子平) ซึ่งเป็นสายหลักของเกาหลี คือ 양순음역 (ก้านหยินเดินช่วงชีวิตถอยหลัง) ก้านแฝงแบบ 월률분야 หา 용신 ด้วย 억부 เว้นแต่ฤดูสุดขั้ว จึงให้ 조후 ตาม 궁통보감 นำ และแสดง 12신살 ทั้งจากกิ่งปีและกิ่งวัน
            </>
          ) : (
            <>
              <b>School choices:</b> this follows the mainstream Korean 자평 (子平) school: 양순음역 (yin stems run their life stages backwards), 월률분야 hidden stems, 용신 by 억부 unless the season is extreme, when 조후 from 궁통보감 leads, and 12신살 shown from both year and day branch.
            </>
          )}
        </p>
        </details>
      </section>
  )
}

export default function SajuView({ chart: base, name }: { chart: ChartResult; name?: string }) {
  const c = useMemo(() => sajuChart(base), [base])
  const [now] = useState(() => new Date())
  const [lang] = useLang()
  const reading = useMemo(() => sajuReading(c, now, lang), [c, now, lang])
  const yNow = sajuYearOf(now)
  const years = useMemo(() => seun(c, yNow, 5), [c, yNow])
  return (
    <>
      <SajuChartCard c={c} years={years} yNow={yNow} lang={lang} />
      <ReadingView reading={reading} title={tr({ en: 'Profile reading', th: 'คำทำนายดวงกำเนิด' })} />
      <CopyText text={sajuText(c, name, now)} />
    </>
  )
}
