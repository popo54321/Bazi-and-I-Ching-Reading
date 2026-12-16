// Places to pray (ROADMAP step 13): which temple or shrine to visit to ask for
// what, and how to pray there; Thailand first, then the rest of Asia. The data
// is in src/sections/pray/data.ts.
import { useState } from 'react'
import { pick, useLang } from '../../i18n/lang.ts'
import { useWords } from '../../core/text/t.ts'
import { usePageArt } from '../../systems/pageTheme.ts'
import { PLACES } from '../../sections/pray/data.ts'
import { PRAY_WISHES, type Country, type Place, type PrayWish } from '../../sections/pray/types.ts'
import type { Both } from '../../sections/content.types.ts'
import { Lines, Part, Picker, Pills, ShelfCard, ShelfDetail, ShelfIntro, ShelfList, Sources } from '../shelf/Shelf.tsx'
import { filterPlaces, mapLink, placeCountries } from './filters.ts'
import { PRAY_WORDS } from './words.ts'

function PlaceDetail({ p, onBack }: { p: Place; onBack: () => void }) {
  const [lang] = useLang()
  const w = useWords(PRAY_WORDS)
  const t = (b: Both) => pick(b, lang)
  return (
    <ShelfDetail title={t(p.names)} sub={`${w.kind[p.kind]} · ${t(p.region)}, ${w.countries[p.country]}`} onBack={onBack}>
      <Part title={w.why}>
        <p>{t(p.why)}</p>
        <p className="small muted">
          {w.askFor}: {p.askFor.map((x) => w.wish[x]).join(', ')}
        </p>
      </Part>
      {p.deity && (
        <Part title={w.whoIsThere}>
          <p>{t(p.deity)}</p>
        </Part>
      )}
      <Part title={w.howToPray}>
        <ol>
          {p.howToPray.map((s) => (
            <li key={s.en}>{t(s)}</li>
          ))}
        </ol>
      </Part>
      <Part title={w.offerings}>
        <Lines items={p.offerings.map(t)} />
      </Part>
      <Part title={w.beforeYouGo} tone="care">
        <p>{t(p.visitNote)}</p>
        <p>
          <a href={mapLink(p)} target="_blank" rel="noreferrer">
            {w.map}
          </a>
        </p>
      </Part>
      <Sources sources={p.sources} />
    </ShelfDetail>
  )
}

export default function PrayPage() {
  usePageArt(null)
  const [lang] = useLang()
  const w = useWords(PRAY_WORDS)
  const t = (b: Both) => pick(b, lang)
  const [country, setCountry] = useState<Country | null>(null)
  const [wish, setWish] = useState<PrayWish | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const show = (id: string | null) => {
    setOpen(id)
    window.scrollTo({ top: 0 })
  }
  const place = open ? PLACES.find((p) => p.id === open) : undefined
  if (place) return <div className="shelf-page"><PlaceDetail p={place} onBack={() => show(null)} /></div>

  const places = filterPlaces(PLACES, country, wish)
  return (
    <div className="shelf-page pray-page">
      <ShelfIntro pose="wai" cowAlt={w.cowAlt} title={w.title} notice={w.notice}>
        <p>{w.intro}</p>
      </ShelfIntro>
      <div className="shelf-filters">
        <Pills label={w.askFor} options={PRAY_WISHES.map((id) => ({ id, label: w.wish[id] }))} value={wish} onChange={setWish} />
        <Picker label={w.country} options={placeCountries(PLACES).map((id) => ({ id, label: w.countries[id] }))} value={country} onChange={setCountry} />
      </div>
      <ShelfList pose="wai" total={PLACES.length} shown={places.length} onReset={() => { setCountry(null); setWish(null) }}>
        {places.map((p) => (
          <ShelfCard key={p.id} title={t(p.names)} sub={`${t(p.region)}, ${w.countries[p.country]}`} text={t(p.why)} tags={p.askFor.map((x) => w.wish[x])} onOpen={() => show(p.id)} />
        ))}
      </ShelfList>
    </div>
  )
}
