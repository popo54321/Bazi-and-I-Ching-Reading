import { ELEMENT_CN, type Element } from '../shared/ganzhi'
import { STRUCTURE_ZH, type ChartAnalysis, type PillarKey } from '../shared/analysis'
import type { ChartResult } from './engine/chart'
import { pick, tr, useLang } from '../i18n/lang'
import { thaiList } from '../i18n/thai'
import { BAZI_WORDS } from '../reading/baziWords'
import { patternFacts, relFacts, strengthFacts } from '../reading/baziReading'

function ElChip({ e, name }: { e: Element; name: string }) {
  return (
    <span className={`chip el-${e}`}>
      <span className="cn">{ELEMENT_CN[e]}</span> {name}
    </span>
  )
}

function Bars({ rows }: { rows: { label: React.ReactNode; percent: number; cls?: string; extra?: string }[] }) {
  const max = Math.max(...rows.map((r) => r.percent), 1)
  return (
    <div className="elements">
      {rows.map((r, i) => (
        <div key={i} className="el-row">
          <span className="el-name">{r.label}</span>
          <div className="bar">
            <div className={`fill ${r.cls ?? 'bg-accent'}`} style={{ width: `${(r.percent / max) * 100}%` }} />
          </div>
          <span className="small">
            {r.percent}% {r.extra && <span className="muted">{r.extra}</span>}
          </span>
        </div>
      ))}
    </div>
  )
}

export default function ChartAnalysisView({ chart }: { chart: ChartResult }) {
  const a: ChartAnalysis = chart.analysis
  const s = a.strength
  const [lang] = useLang()
  const w = pick(BAZI_WORDS, lang)
  const t = (en: string, th: string) => tr({ en, th }, lang)
  const th = lang === 'th'
  const PILLAR = (k: PillarKey) => (th ? `เสา${w.pillarCap[k]}` : w.pillarCap[k])
  const pf = patternFacts(a, chart.pillars.map((p) => ({ key: p.key, stem: p.stem, branch: p.branch })))
  return (
    <>
      <section className="card">
        <h2>{t('Strength and useful elements 身強弱 · 喜用神', 'กำลังของดวงและธาตุที่เป็นคุณ 身強弱 · 喜用神')}</h2>
        {th ? (
          <p className="verdict">
            ธาตุประจำตัว<b>{w.strength[s.label]}</b> (แรงหนุน {s.supportPercent}%) <b className="cn">{a.pattern.zh}</b> {w.patternName(a.pattern.tenGod, a.pattern.en)}
          </p>
        ) : (
          <p className="verdict">
            Day Master is <b>{s.label}</b> ({s.supportPercent}% support). Pattern <b className="cn">{a.pattern.zh}</b> {a.pattern.en}.
          </p>
        )}
        <div className="chips-row">
          <span className="muted small">{t('Favourable 喜用', 'ธาตุที่เป็นคุณ 喜用')}</span>
          {s.favourable.map((e) => (
            <ElChip key={e} e={e} name={w.element[e]} />
          ))}
        </div>
        <div className="chips-row">
          <span className="muted small">{t('Unfavourable 忌', 'ธาตุที่เป็นโทษ 忌')}</span>
          {s.unfavourable.map((e) => (
            <ElChip key={e} e={e} name={w.element[e]} />
          ))}
        </div>
        <ul className="small">
          {w.reasoning(strengthFacts(s, chart.dayMaster.element)).map((r) => (
            <li key={r}>{r}</li>
          ))}
          <li>{pf ? w.patternDetail(pf) : a.pattern.detail}</li>
        </ul>
        <p className="small muted">{w.strengthNote}</p>
      </section>

      <section className="card two-col">
        <div>
          <h3>{t('Ten Gods profile 十神', 'สิบเทพในดวง 十神')}</h3>
          <Bars rows={a.tenGods.map((g) => ({ label: <><span className="cn">{g.key}</span> {w.tenGod[g.key]}</>, percent: g.percent, extra: th ? `${g.points} แต้ม` : `${g.points} pts` }))} />
        </div>
        <div>
          <h3>{t('Five structures 五行結構', 'ห้ากลุ่มธาตุ 五行結構')}</h3>
          <Bars rows={a.structures.map((x) => ({ label: <><span className="cn">{STRUCTURE_ZH[x.key]}</span> {w.structure[x.key]}</>, percent: x.percent, extra: th ? `${x.points} แต้ม` : `${x.points} pts` }))} />
        </div>
      </section>

      <section className="card">
        <h2>{t('Symbolic stars 神煞', 'ดาวมงคลและดาวร้าย 神煞')}</h2>
        {a.stars.length === 0 ? (
          <p className="small muted">{t('No common symbolic stars fall in this chart.', 'ดวงนี้ไม่มีดาวที่พบบ่อย')}</p>
        ) : (
          <table className="table small">
            <thead>
              <tr>
                <th>{t('Star', 'ดาว')}</th>
                <th>{t('In pillar', 'อยู่ในเสา')}</th>
                <th>{t('Found from', 'หาจาก')}</th>
                <th>{t('Traditional meaning', 'ความหมายตามตำรา')}</th>
              </tr>
            </thead>
            <tbody>
              {a.stars.map((st, i) => (
                <tr key={i}>
                  <td>
                    <span className="cn">{st.zh}</span> {w.starName(st.zh)}
                  </td>
                  <td>
                    {PILLAR(st.pillar)} <span className="cn">{st.branch}</span>
                  </td>
                  <td>{PILLAR(st.from)}</td>
                  <td>{w.starMeaning(st.zh)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
        {th ? (
          <p className="small muted">
            กิ่งช่องว่าง 空亡: นับจากเสาวัน <span className="cn">{a.kongWang.byDay.join('')}</span> นับจากเสาปี{' '}
            <span className="cn">{a.kongWang.byYear.join('')}</span>
            {a.kongWang.hits.length > 0 &&
              ` ช่องว่างในดวงของคุณ: ${thaiList(a.kongWang.hits.map((h) => `${PILLAR(h.pillar)} ${h.branch} (นับจากเสา${w.pillarCap[h.by]})`))} สิ่งที่เสาที่ตกช่องว่างสัญญาไว้มักรู้สึกว่างเปล่า จนกว่าจะมีการชงหรือการประสานมาเติม`}
          </p>
        ) : (
          <p className="small muted">
            Void branches 空亡: by day pillar <span className="cn">{a.kongWang.byDay.join('')}</span>, by year pillar{' '}
            <span className="cn">{a.kongWang.byYear.join('')}</span>.
            {a.kongWang.hits.length > 0 &&
              ` Void in your chart: ${a.kongWang.hits.map((h) => `${PILLAR(h.pillar)} ${h.branch} (by ${h.by})`).join(', ')}. A void pillar's promise tends to feel empty until a clash or combination fills it.`}
          </p>
        )}
      </section>

      <section className="card">
        <h2>{t('Interactions in your chart 刑沖合害', 'การประสานและการชงในดวง 刑沖合害')}</h2>
        {a.interactions.length === 0 ? (
          <p className="small muted">{t('No combinations or clashes between your own pillars.', 'เสาในดวงของคุณไม่มีการประสานหรือการชงกัน')}</p>
        ) : (
          <ul className="small">
            {a.interactions.map((r, i) => (
              <li key={i} className={`tone-${r.tone}`}>
                <span className="cn">{r.zh}</span> {w.relName(r.zh, r.en)}: {w.relDetail(relFacts(r))} (
                {th ? `เสา${thaiList(r.pillars.map((p) => w.pillarCap[p]))}` : r.pillars.map((p) => PILLAR(p)).join(' and ')})
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="card">
        <h2>{t('Palaces and life trigram 宮位 · 命卦', 'เสาแฝงและเลขกัว 宮位 · 命卦')}</h2>
        <table className="table small">
          <tbody>
            {chart.palaces.map((p) => (
              <tr key={p.zh}>
                <td>
                  <span className="cn">{p.zh}</span> {w.palaceName(p.zh, p.en)}
                </td>
                <td className="cn">
                  {p.pillar} {p.naYin}
                </td>
                <td>{w.palaceMeaning(p.zh, p.meaning)}</td>
              </tr>
            ))}
            {a.mingGua && (
              <tr>
                <td>
                  <span className="cn">命卦</span> {t('Ming Gua', 'เลขกัว')}
                </td>
                <td>
                  {a.mingGua.number} <span className="cn">{th ? a.mingGua.trigram.split(' ')[0] : a.mingGua.trigram}</span>
                </td>
                {th ? (
                  <td>
                    กลุ่ม{w.guaGroup[a.mingGua.group]} ทิศประจำตัวคือทิศ{w.direction(a.mingGua.direction)} ทิศที่ดีที่สุดสำหรับเงินและสุขภาพ (生氣) คือทิศ
                    {w.direction(a.mingGua.bestDirection)}
                  </td>
                ) : (
                  <td>
                    {a.mingGua.group} group. Home direction {a.mingGua.direction}; best direction for wealth and health (生氣){' '}
                    {a.mingGua.bestDirection}.
                  </td>
                )}
              </tr>
            )}
          </tbody>
        </table>
      </section>
    </>
  )
}
