// The Fortune telling tab: one button per art, each with its own page. The arts
// and their order come from the fortune registry (src/arts/oracles.ts).
import { useState } from 'react'
import { tr, useLang, pick } from '../../i18n/lang.ts'
import { ORACLES } from '../../arts/oracles.ts'
import type { OracleId } from '../../arts/types.ts'
import { KEYS, read, write } from '../../core/store/index.ts'
import '../../people/people.css'
import { FORTUNE_PAGE_WORDS as W } from './words.ts'

function saved(): OracleId {
  const v = read(KEYS.fortuneArt)
  return ORACLES.find((a) => a.id === v)?.id ?? 'plum'
}

export default function FortunePage() {
  const [lang] = useLang()
  const [art, setArt] = useState<OracleId>(saved)
  const choose = (a: OracleId) => {
    setArt(a)
    write(KEYS.fortuneArt, a) // storage blocked: the choice holds for this visit
  }
  const Page = (ORACLES.find((a) => a.id === art) ?? ORACLES[0]).View
  return (
    <div className="fortune-page">
      <div className="system-pills fortune-pills" role="tablist" aria-label={pick(W, lang).fortuneTellingArts}>
        {ORACLES.map((a) => (
          <button key={a.id} role="tab" aria-selected={a.id === art} className={`person-chip${a.id === art ? ' active' : ''}`} onClick={() => choose(a.id)}>
            {tr(a.name, lang)}
          </button>
        ))}
      </div>
      <Page />
    </div>
  )
}
