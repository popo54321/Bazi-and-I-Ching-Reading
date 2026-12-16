import { label, type Reduced } from './numerology.ts'
import type { NumerologyWords } from './words.ts'
import type { PlainNumerologyView, TileKey } from './plainView.ts'

/** A number tile: the plain title first, the number and what it is about, then the numerologists' name in small grey type. */
export default function Tile({ k, r, sub, w, pv }: { k: TileKey; r: Reduced; sub: string; w: NumerologyWords; pv: PlainNumerologyView }) {
  return (
    <div className={`nu-tile${r.master ? ' master' : ''}`}>
      <span className="nu-tile-title">{pv.tile[k][0]}</span>
      <span className="nu-tile-num">{label(r)}</span>
      <span className="nu-tile-name">{w.bare(r.value)}</span>
      <span className="small">{w.theme[r.value]}</span>
      <span className="nu-term">
        {pv.tile[k][1]} · {sub}
      </span>
      {r.master && <span className="nu-badge gold">{pv.master}</span>}
      {r.karmic && <span className="nu-badge red">{pv.karmic(r.karmic)}</span>}
    </div>
  )
}
