import type { ReactNode } from 'react'
import { BRANCHES } from '../../core/ganzhi/index.ts'
import { pick, useLang } from '../../i18n/lang.ts'
import { ZIWEI_WORDS } from './words.ts'
import type { ZiweiChart } from './chart.ts'
import type { StarPlacement } from './stars.ts'
import { brightMark, starPlain, ZIWEI_VIEW } from './plainView.ts'
import { ZIWEI_VIEW_WORDS as W } from './viewWords.ts'

/** The standard ring layout: 巳午未申 on top, 寅丑子亥 at the bottom. */
const GRID: { pos: number; row: number; col: number }[] = [
  ['巳', 1, 1], ['午', 1, 2], ['未', 1, 3], ['申', 1, 4],
  ['辰', 2, 1], ['酉', 2, 4],
  ['卯', 3, 1], ['戌', 3, 4],
  ['寅', 4, 1], ['丑', 4, 2], ['子', 4, 3], ['亥', 4, 4],
].map(([b, row, col]) => ({ pos: BRANCHES.indexOf(b as (typeof BRANCHES)[number]), row: row as number, col: col as number }))

function Star({ s, plain, hua, bright }: { s: StarPlacement; plain: string; hua?: string; bright?: string }) {
  const mark = brightMark(s.brightness)
  return (
    <span className={`zw-star zw-${s.kind}`} title={[s.name, s.brightness && `${s.brightness} ${bright ?? ''}`, s.hua && `化${s.hua}`].filter(Boolean).join(' · ')}>
      {plain}
      {mark && <sup className="zw-bright">{mark}</sup>}
      {s.hua && <span className={`zw-hua zw-hua-${s.hua}`}>{hua}</span>} <span className="zw-cn">{s.name}</span>
    </span>
  )
}

export interface BoardMarks {
  decade?: number
  year?: number
  minor?: number
  month?: number
  day?: number
}

export default function Board({ chart, marks = {}, selected, onSelect, centre }: { chart: ZiweiChart; marks?: BoardMarks; selected?: number; onSelect?: (pos: number) => void; centre: ReactNode }) {
  const [lang] = useLang()
  const w = pick(ZIWEI_WORDS, lang)
  const v = ZIWEI_VIEW[lang]
  const star = (st: StarPlacement) => <Star key={st.name} s={st} plain={starPlain(st.name, w, v, lang)} hua={st.hua && v.hua[st.hua]} bright={st.brightness && v.bright[st.brightness]} />
  return (
    <div className="zw-board-wrap">
      <div className="zw-board">
        {GRID.map(({ pos, row, col }) => {
          const p = chart.palaces[pos]
          const cls = ['zw-cell', pos === chart.ming && 'is-ming', marks.decade === pos && 'is-decade', marks.year === pos && 'is-year', selected === pos && 'is-selected'].filter(Boolean).join(' ')
          const main = p.stars.filter((s) => s.kind === 'main')
          const aux = p.stars.filter((s) => s.kind !== 'main' && s.kind !== 'minor')
          const minor = p.stars.filter((s) => s.kind === 'minor')
          return (
            <button key={pos} className={cls} style={{ gridRow: row, gridColumn: col }} onClick={() => onSelect?.(pos)} title={w.palace[p.name].theme}>
              <div className="zw-stars">
                <div className="zw-mains">{main.length ? main.map(star) : <span className="zw-empty">{pick(W).noMainStar}</span>}</div>
                <div className="zw-auxs">{aux.map(star)}</div>
                {minor.length > 0 && (
                  <div className="zw-minor" title={minor.map((s) => `${s.name} ${w.minor[s.name] ?? ''}`).join(' · ')}>
                    {v.more(minor.length)}
                  </div>
                )}
              </div>
              <div className="zw-foot">
                <span className="zw-tags">
                  {marks.decade === pos && <span className="zw-tag t-decade" title="大限">{v.tag.decade}</span>}
                  {marks.year === pos && <span className="zw-tag t-year" title="流年">{v.tag.year}</span>}
                  {marks.minor === pos && <span className="zw-tag t-minor" title="小限">{v.tag.minor}</span>}
                  {marks.month === pos && <span className="zw-tag t-month" title="流月">{v.tag.month}</span>}
                  {marks.day === pos && <span className="zw-tag t-day" title="流日">{v.tag.day}</span>}
                </span>
                <span className="zw-name">
                  <b>{v.box[p.name]}</b>
                  {p.isBody && (
                    <span className="zw-body" title="身宮">
                      {v.laterLife}
                    </span>
                  )}{' '}
                  <span className="zw-cn">{p.name}</span>
                </span>
                <span className="zw-gz">
                  {p.decade && <span className="zw-dec">{v.ages(p.decade.start, p.decade.end)} </span>}
                  <span className="zw-cn">
                    {p.stem}
                    {p.branch}
                  </span>
                </span>
              </div>
            </button>
          )
        })}
        <div className="zw-centre">{centre}</div>
      </div>
    </div>
  )
}
