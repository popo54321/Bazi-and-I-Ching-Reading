import type { ReactNode } from 'react'
import { BRANCHES } from '../../shared/ganzhi'
import { pick, tr, useLang } from '../../i18n/lang'
import { ZIWEI_WORDS } from './words'
import type { StarPlacement, ZiweiChart } from './ziwei'

/** The standard ring layout: 巳午未申 on top, 寅丑子亥 at the bottom. */
const GRID: { pos: number; row: number; col: number }[] = [
  ['巳', 1, 1], ['午', 1, 2], ['未', 1, 3], ['申', 1, 4],
  ['辰', 2, 1], ['酉', 2, 4],
  ['卯', 3, 1], ['戌', 3, 4],
  ['寅', 4, 1], ['丑', 4, 2], ['子', 4, 3], ['亥', 4, 4],
].map(([b, row, col]) => ({ pos: BRANCHES.indexOf(b as (typeof BRANCHES)[number]), row: row as number, col: col as number }))

function Star({ s }: { s: StarPlacement }) {
  return (
    <span className={`zw-star zw-${s.kind}`}>
      {s.name}
      {s.brightness && <sup className="zw-bright">{s.brightness}</sup>}
      {s.hua && <span className={`zw-hua zw-hua-${s.hua}`}>{s.hua}</span>}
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
                <div className="zw-mains">{main.length ? main.map((s) => <Star key={s.name} s={s} />) : <span className="zw-empty">{tr({ en: 'no main star', th: 'ไม่มีดาวหลัก' })}</span>}</div>
                <div className="zw-auxs">{aux.map((s) => <Star key={s.name} s={s} />)}</div>
                <div className="zw-minor">{minor.map((s) => s.name).join(' ')}</div>
              </div>
              <div className="zw-foot">
                <span className="zw-tags">
                  {marks.decade === pos && <span className="zw-tag t-decade">大限</span>}
                  {marks.year === pos && <span className="zw-tag t-year">流年</span>}
                  {marks.minor === pos && <span className="zw-tag t-minor">小限</span>}
                  {marks.month === pos && <span className="zw-tag t-month">流月</span>}
                  {marks.day === pos && <span className="zw-tag t-day">流日</span>}
                </span>
                <span className="zw-life">{[p.changsheng, p.boshi].filter(Boolean).join(' ')}</span>
                <span className="zw-name">
                  <b>{p.name}</b>
                  {p.isBody && <span className="zw-body">身</span>} <span className="zw-en">{w.palace[p.name].en}</span>
                </span>
                <span className="zw-gz">
                  {p.stem}
                  {p.branch}
                  {p.decade && <span className="zw-dec"> {p.decade.start}–{p.decade.end}</span>}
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
