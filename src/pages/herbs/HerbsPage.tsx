// Herbs and remedies (ROADMAP step 13): plants from East to West, what each is
// used for, and the remedies made from them, with safety notes on every entry.
// The data is in src/sections/herbs/data.ts.
import { useState } from 'react'
import { pick, useLang } from '../../i18n/lang.ts'
import { useWords } from '../../core/text/t.ts'
import { usePageArt } from '../../systems/pageTheme.ts'
import { HERBS, REMEDIES } from '../../sections/herbs/data.ts'
import { HERB_REGIONS, HERB_USES, type Herb, type HerbRegion, type HerbUse, type Remedy, type Safety } from '../../sections/herbs/types.ts'
import type { Both } from '../../sections/content.types.ts'
import { Lines, Part, Picker, SearchBox, ShelfCard, ShelfDetail, ShelfIntro, ShelfList, Sources } from '../shelf/Shelf.tsx'
import { filterHerbs, filterRemedies } from './filters.ts'
import { HERBS_WORDS } from './words.ts'

type Shelf = 'herbs' | 'remedies'
type Open = { kind: Shelf; id: string } | null

function SafetyPart({ safety }: { safety: Safety }) {
  const [lang] = useLang()
  const w = useWords(HERBS_WORDS)
  const rows = (['pregnancy', 'medicines', 'allergies', 'other'] as const).filter((k) => safety[k])
  return (
    <Part title={w.takeCare} tone="care">
      {rows.length > 0 && (
        <ul>
          {rows.map((k) => (
            <li key={k}>
              <b>{w[k]}:</b> {pick(safety[k]!, lang)}
            </li>
          ))}
        </ul>
      )}
      <p className="small">{w.notice}</p>
    </Part>
  )
}

function HerbDetail({ h, onBack }: { h: Herb; onBack: () => void }) {
  const [lang] = useLang()
  const w = useWords(HERBS_WORDS)
  const t = (b: Both) => pick(b, lang)
  const other = lang === 'th' ? h.names.en : h.names.th
  const local = h.names.local?.map((n) => `${t(n.lang)}: ${n.text}`) ?? []
  return (
    <ShelfDetail title={t(h.names)} sub={`${w.alsoCalled}: ${[other, ...local].join(' · ')} · ${h.latin}`} onBack={onBack}>
      <Part title={w.goodFor}>
        <ul>
          {h.goodFor.map((g) => (
            <li key={g.use}>
              <b>{w.use[g.use]}:</b> {t(g.text)}
            </li>
          ))}
        </ul>
        <p className="small muted">{w.beliefNote}</p>
        <p className="small muted">
          {w.partsUsed}: {h.parts.map((p) => w.part[p]).join(', ')} · {w.where}: {h.regions.map((r) => w.region[r]).join(', ')}
        </p>
      </Part>
      <Part title={w.howUsed}>
        <Lines items={h.howUsed.map(t)} />
      </Part>
      <Part title={w.whatStudiesSay}>
        <p>{t(h.known)}</p>
      </Part>
      {h.lore && h.lore.length > 0 && (
        <Part title={w.folkBeliefs}>
          <Lines items={h.lore.map(t)} />
          <p className="small muted">{w.loreNote}</p>
        </Part>
      )}
      <SafetyPart safety={h.safety} />
      <Sources sources={h.sources} />
    </ShelfDetail>
  )
}

function RemedyDetail({ r, onBack }: { r: Remedy; onBack: () => void }) {
  const [lang] = useLang()
  const w = useWords(HERBS_WORDS)
  const t = (b: Both) => pick(b, lang)
  const herbName = (id: string) => {
    const h = HERBS.find((x) => x.id === id)
    return h ? t(h.names) : id
  }
  return (
    <ShelfDetail title={t(r.names)} sub={w.region[r.region]} onBack={onBack}>
      <Part title={w.remedyFor}>
        <p>{t(r.whatFor)}</p>
      </Part>
      <Part title={w.inIt}>
        <Lines items={[...r.herbs.map((x) => ({ name: herbName(x.herb), amount: x.amount })), ...(r.others ?? []).map((x) => ({ name: t(x.name), amount: x.amount }))].map((x) => (x.amount ? `${x.name}: ${t(x.amount)}` : x.name))} />
      </Part>
      <Part title={w.howToMake}>
        <ol>
          {r.steps.map((s) => (
            <li key={s.en}>{t(s)}</li>
          ))}
        </ol>
      </Part>
      <SafetyPart safety={r.safety} />
      <Sources sources={r.sources} />
    </ShelfDetail>
  )
}

export default function HerbsPage() {
  usePageArt(null)
  const [lang] = useLang()
  const w = useWords(HERBS_WORDS)
  const t = (b: Both) => pick(b, lang)
  const [shelf, setShelf] = useState<Shelf>('herbs')
  const [region, setRegion] = useState<HerbRegion | null>(null)
  const [use, setUse] = useState<HerbUse | null>(null)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<Open>(null)
  const show = (o: Open) => {
    setOpen(o)
    window.scrollTo({ top: 0 })
  }

  const herb = open?.kind === 'herbs' ? HERBS.find((h) => h.id === open.id) : undefined
  const remedy = open?.kind === 'remedies' ? REMEDIES.find((r) => r.id === open.id) : undefined
  if (herb) return <div className="shelf-page"><HerbDetail h={herb} onBack={() => show(null)} /></div>
  if (remedy) return <div className="shelf-page"><RemedyDetail r={remedy} onBack={() => show(null)} /></div>

  const herbs = filterHerbs(HERBS, region, use, query)
  // How many entries each place has on the shelf being shown, beside its name in the drop-down.
  const regionCount = (r: HerbRegion) => (shelf === 'herbs' ? filterHerbs(HERBS, r, use, query).length : filterRemedies(REMEDIES, r, use, query, HERBS).length)
  const remedies = filterRemedies(REMEDIES, region, use, query, HERBS)
  const reset = () => {
    setRegion(null)
    setUse(null)
    setQuery('')
  }
  return (
    <div className="shelf-page herbs-page">
      <ShelfIntro pose="herbs" cowAlt={w.cowAlt} title={w.title} notice={w.notice}>
        <p>{w.intro}</p>
      </ShelfIntro>
      <div className="shelf-switch" role="group" aria-label={w.title}>
        {(['herbs', 'remedies'] as const).map((s) => (
          <button key={s} className={`btn${shelf === s ? '' : ' secondary'}`} aria-pressed={shelf === s} onClick={() => setShelf(s)}>
            {w[s]}
          </button>
        ))}
      </div>
      <div className="shelf-filters">
        <SearchBox label={w.search} hint={w.searchHint} value={query} onChange={setQuery} />
        <div className="shelf-pickers">
          <Picker label={w.forWhat} options={HERB_USES.map((id) => ({ id, label: w.use[id] }))} value={use} onChange={setUse} />
          <Picker label={w.where} options={HERB_REGIONS.map((id) => ({ id, label: `${w.region[id]} (${regionCount(id)})` }))} value={region} onChange={setRegion} />
        </div>
      </div>
      {shelf === 'herbs' ? (
        <ShelfList pose="herbs" total={HERBS.length} shown={herbs.length} onReset={reset}>
          {herbs.map((h) => (
            <ShelfCard key={h.id} title={t(h.names)} sub={h.latin} text={h.goodFor[0] ? t(h.goodFor[0].text) : ''} tags={h.goodFor.map((g) => w.use[g.use])} onOpen={() => show({ kind: 'herbs', id: h.id })} />
          ))}
        </ShelfList>
      ) : (
        <ShelfList pose="herbs" total={REMEDIES.length} shown={remedies.length} onReset={reset}>
          {remedies.map((r) => (
            <ShelfCard key={r.id} title={t(r.names)} sub={w.region[r.region]} text={t(r.whatFor)} tags={r.uses.map((u) => w.use[u])} onOpen={() => show({ kind: 'remedies', id: r.id })} />
          ))}
        </ShelfList>
      )}
    </div>
  )
}
