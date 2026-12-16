// The numerology card on the Readings page. Its parts: NamesCard, Tile,
// NameNumbers, LifeChapters, PersonalYears, EssenceTable, ChaldeanCard and
// ThaiCard (with NumberCheck).
import { useMemo, useState } from 'react'
import type { ChartResult } from '../../chart/engine/chart.ts'
import ReadingView from '../../reading/ReadingView.tsx'
import CopyText from '../../systems/CopyText.tsx'
import { setNameEntry, useNameEntry } from './names.ts'
import { numerologyChart, numerologyReading, numerologyText } from './reading.ts'
import { pick, useLang } from '../../i18n/lang.ts'
import { NUMEROLOGY_WORDS } from './words.ts'
import { PLAIN_NU_VIEW } from './plainView.ts'
import NamesCard from './NamesCard.tsx'
import Tile from './Tile.tsx'
import NameNumbers from './NameNumbers.tsx'
import LifeChapters from './LifeChapters.tsx'
import PersonalYears from './PersonalYears.tsx'
import EssenceTable from './EssenceTable.tsx'
import ChaldeanCard from './ChaldeanCard.tsx'
import ThaiCard from './ThaiCard.tsx'
import './numerology.css'
import { NUMEROLOGY_VIEW_WORDS as W } from './viewWords.ts'

export default function NumerologyView({ chart: base, name, personId }: { chart: ChartResult; name?: string; personId?: string }) {
  const id = personId ?? 'default'
  const entry = useNameEntry(id)
  const birthField = entry.birth ?? name ?? ''
  const save = (p: Partial<typeof entry>) => setNameEntry(id, { ...entry, birth: birthField, ...p })
  const [nowMs] = useState(() => Date.now())
  const names = useMemo(() => ({ ...entry, birth: birthField }), [entry, birthField])
  const [lang] = useLang()
  const w = pick(NUMEROLOGY_WORDS, lang)
  const pv = PLAIN_NU_VIEW[lang]
  const c = useMemo(() => numerologyChart(base, names, new Date(nowMs)), [base, names, nowMs])
  const reading = useMemo(() => numerologyReading(c, lang), [c, lang])
  const f = c.full
  const usingStored = entry.birth === undefined && !!name

  return (
    <>
      <NamesCard entry={entry} birthField={birthField} save={save} usingStored={usingStored} f={f} pv={pv} />

      <section className="card nu-chart">
        <h3>{pv.coreTitle}</h3>
        <div className="nu-tiles">
          <Tile w={w} pv={pv} k="lifePath" r={c.date.lifePath} sub={pv.from.date} />
          {f && (
            <>
              <Tile w={w} pv={pv} k="expression" r={f.expression} sub={pv.from.letters} />
              <Tile w={w} pv={pv} k="soul" r={f.soul} sub={pv.from.vowels} />
              <Tile w={w} pv={pv} k="personality" r={f.personality} sub={pv.from.consonants} />
              <Tile w={w} pv={pv} k="maturity" r={c.maturity!} sub={pv.from.maturity} />
            </>
          )}
          <Tile w={w} pv={pv} k="birthday" r={c.date.birthday} sub={pv.from.day(c.birth.day)} />
          <Tile w={w} pv={pv} k="attitude" r={c.date.attitude} sub={pv.from.attitude} />
          {f && <Tile w={w} pv={pv} k="balance" r={f.balance} sub={pv.from.initials} />}
        </div>
        <p className="small muted">{pv.coreNote}</p>

        {f && <NameNumbers c={c} f={f} w={w} pv={pv} />}

        <LifeChapters c={c} w={w} pv={pv} />

        <PersonalYears c={c} w={w} pv={pv} />

        {c.essence.length > 0 && <EssenceTable c={c} w={w} pv={pv} />}
      </section>

      <ChaldeanCard c={c} w={w} pv={pv} />

      <ThaiCard c={c} w={w} />

      <ReadingView reading={reading} title={pick(W).profileReading} />
      <CopyText text={numerologyText(c, name)} />
    </>
  )
}
