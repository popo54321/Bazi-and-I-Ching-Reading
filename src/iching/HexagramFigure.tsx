import type { Hexagram } from './data'

/** Draws a hexagram top line first, as it is read on the page. */
export default function HexagramFigure({ hex, title, moving, bodyPosition }: { hex: Hexagram; title: string; moving?: number; bodyPosition?: 'upper' | 'lower' }) {
  return (
    <figure className="hex-fig">
      <figcaption>{title}</figcaption>
      <div className="hex-lines" aria-label={`${hex.fullZh}, lines from top`}>
        {[5, 4, 3, 2, 1, 0].map((i) => (
          <div key={i} className={`hex-line ${hex.lines[i] ? 'yang' : 'yin'}${moving === i + 1 ? ' moving' : ''}${bodyPosition && (i >= 3) === (bodyPosition === 'upper') ? ' body' : ''}`}>
            <span />
            {!hex.lines[i] && <span />}
            {moving === i + 1 && <em>{hex.lines[i] ? '○' : '×'}</em>}
          </div>
        ))}
      </div>
      <div className="hex-name">
        <b>{hex.fullZh}</b>
        <span className="small muted"> {hex.num}. {hex.en}</span>
      </div>
    </figure>
  )
}
