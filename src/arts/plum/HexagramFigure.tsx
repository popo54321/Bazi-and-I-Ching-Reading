import type { ReactNode } from 'react'
import { pick, useLang } from '../../i18n/lang.ts'
import type { Hexagram } from './data.ts'
import { PLUM_WORDS } from './words.ts'
import { PLUM_PAGE_WORDS as W } from './pageWords.ts'

/** Draws a hexagram top line first, as it is read on the page. */
export default function HexagramFigure({ hex, title, moving, bodyPosition }: { hex: Hexagram; title: ReactNode; moving?: number; bodyPosition?: 'upper' | 'lower' }) {
  const [lang] = useLang()
  const w = pick(PLUM_WORDS, lang)
  return (
    <figure className="hex-fig">
      <figcaption>{title}</figcaption>
      <div className="hex-lines" aria-label={`${hex.fullZh}, ${pick(W, lang).linesFromTop}`}>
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
        <span className="small muted"> {hex.num}. {w.hexName(hex)}</span>
      </div>
    </figure>
  )
}
