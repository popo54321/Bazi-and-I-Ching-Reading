// Places to pray (ROADMAP step 13): which temple or shrine to visit to ask for
// what, and how to pray there; Thailand first, then South-East and East Asia.
// The topic (what to ask for) is the main way in; the country is a second filter.
// The data is in src/sections/pray/data.ts.
import { useState } from 'react'
import { pick, useLang } from '../../i18n/lang.ts'
import { useWords } from '../../core/text/t.ts'
import { usePageArt } from '../../systems/pageTheme.ts'
import { PLACES } from '../../sections/pray/data.ts'
import { PRAY_WISHES, type Country, type Place, type PrayWish } from '../../sections/pray/types.ts'
import type { Both } from '../../sections/content.types.ts'
import { Lines, Part, Picker, ShelfCard, ShelfDetail, ShelfIntro, ShelfList, Sources } from '../shelf/Shelf.tsx'
import { SHELF_WORDS } from '../shelf/words.ts'
import { filterPlaces, mapLink, placeCountries, wishCounts } from './filters.ts'
import { PRAY_WORDS } from './words.ts'
import './pray.css'

/** An icon per topic, beside its name on the topic buttons. */
const WISH_ICON: Record<PrayWish, string> = {
  love: '💗',
  work: '💼',
  money: '💰',
  luck: '🍀',
  study: '📚',
  health: '🩺',
  children: '👶',
  safety: '🧳',
  protection: '🛡️',
  court: '⚖️',
  house: '🏠',
  visa: '✈️',
  charm: '✨',
}

function PlaceDetail({ p, onBack }: { p: Place; onBack: () => void }) {
  const [lang] = useLang()
  const w = useWords(PRAY_WORDS)
  const t = (b: Both) => pick(b, lang)
  const other = lang === 'th' ? p.names.en : p.names.th
  const local = p.names.local?.map((n) => n.text) ?? []
  return (
    <ShelfDetail title={t(p.names)} sub={`${w.kind[p.kind]} · ${t(p.region)}, ${w.countries[p.country]} · ${w.alsoCalled}: ${[other, ...local].join(' · ')}`} onBack={onBack}>
      <Part title={w.why}>
        <p>{t(p.why)}</p>
        <p className="pray-wishes">
          {p.askFor.map((x) => (
            <span key={x} className="shelf-tag small">
              {WISH_ICON[x]} {w.wish[x]}
            </span>
          ))}
        </p>
        <p className="small muted">{w.beliefNote}</p>
      </Part>
      <Part title={w.whoIsThere}>
        <p>{t(p.deity)}</p>
      </Part>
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
      <Part title={w.etiquette}>
        <Lines items={p.etiquette.map(t)} />
      </Part>
      <Part title={w.beforeYouGo} tone="care">
        <p>{t(p.visitNote)}</p>
        <p className="small">{w.notice}</p>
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

/** The topic buttons: what to ask for, with how many places each has. */
function Topics({ value, country, onChange }: { value: PrayWish | null; country: Country | null; onChange: (v: PrayWish | null) => void }) {
  const w = useWords(PRAY_WORDS)
  const all = useWords(SHELF_WORDS).all
  const counts = wishCounts(PLACES, country)
  return (
    <section className="pray-topics-box" aria-labelledby="pray-topics-title">
      <h3 id="pray-topics-title">{w.topicsTitle}</h3>
      <div className="pray-topics" role="group" aria-labelledby="pray-topics-title">
        {PRAY_WISHES.map((id) => (
          <button key={id} className={`pray-topic${value === id ? ' active' : ''}`} aria-pressed={value === id} disabled={!counts[id]} onClick={() => onChange(value === id ? null : id)}>
            <span className="pray-topic-icon" aria-hidden="true">
              {WISH_ICON[id]}
            </span>
            <span className="pray-topic-name">{w.wish[id]}</span>
            <span className="pray-topic-count small">{w.places(counts[id])}</span>
          </button>
        ))}
        <button className={`pray-topic pray-topic-all${value === null ? ' active' : ''}`} aria-pressed={value === null} onClick={() => onChange(null)}>
          <span className="pray-topic-name">{all}</span>
        </button>
      </div>
    </section>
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
  if (place)
    return (
      <div className="shelf-page pray-page">
        <PlaceDetail p={place} onBack={() => show(null)} />
      </div>
    )

  const places = filterPlaces(PLACES, country, wish)
  return (
    <div className="shelf-page pray-page">
      <ShelfIntro pose="wai" cowAlt={w.cowAlt} title={w.title} notice={w.notice}>
        <p>{w.intro}</p>
      </ShelfIntro>
      <Topics value={wish} country={country} onChange={setWish} />
      <div className="shelf-filters">
        <Picker label={w.country} options={placeCountries(PLACES).map((id) => ({ id, label: w.countries[id] }))} value={country} onChange={setCountry} />
      </div>
      {wish && (
        <p className="pray-chosen">
          <strong>
            {WISH_ICON[wish]} {w.wish[wish]}
          </strong>{' '}
          <span className="muted">{w.wishNote[wish]}</span>
          <br />
          <span className="small muted">{w.shownFor(places.length, w.wish[wish])}</span>
        </p>
      )}
      <ShelfList pose="wai" total={PLACES.length} shown={places.length} onReset={() => { setCountry(null); setWish(null) }}>
        {places.map((p) => (
          <ShelfCard key={p.id} title={t(p.names)} sub={`${w.kind[p.kind]} · ${t(p.region)}, ${w.countries[p.country]}`} text={t(p.why)} tags={p.askFor.map((x) => w.wish[x])} onOpen={() => show(p.id)} />
        ))}
      </ShelfList>
    </div>
  )
}
