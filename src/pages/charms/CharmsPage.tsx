// Charms (ROADMAP step 13): lucky stones and gems, and a maker for your own
// lucky bracelet. The data is in src/sections/charms/data.ts.
import { useState } from 'react'
import { pick, useLang } from '../../i18n/lang.ts'
import { useWords } from '../../core/text/t.ts'
import { usePageArt } from '../../systems/pageTheme.ts'
import { CHARM_RECIPES, STONES } from '../../sections/charms/data.ts'
import { CHARM_WISHES, STONE_COLOURS, type CharmWish, type Stone, type StoneColour } from '../../sections/charms/types.ts'
import type { Both } from '../../sections/content.types.ts'
import { EmptyShelf, Lines, Part, Pills, ShelfCard, ShelfDetail, ShelfIntro, ShelfList, Sources } from '../shelf/Shelf.tsx'
import { recipesFor, suggestStones } from './bracelet.ts'
import { filterStones } from './filters.ts'
import { CHARMS_WORDS } from './words.ts'

function StoneDetail({ s, onBack }: { s: Stone; onBack: () => void }) {
  const [lang] = useLang()
  const w = useWords(CHARMS_WORDS)
  const t = (b: Both) => pick(b, lang)
  return (
    <ShelfDetail title={t(s.names)} sub={[lang === 'th' ? s.names.en : s.names.th, s.colours.map((c) => w.colours[c]).join(', ')].join(' · ')} onBack={onBack}>
      <Part title={w.saidToHelp}>
        <p>{t(s.saidToHelp)}</p>
        <p className="small muted">{s.wishes.map((x) => w.wish[x]).join(', ')}</p>
      </Part>
      {s.whatItIs && (
        <Part title={w.whatItIs}>
          <p>{t(s.whatItIs)}</p>
        </Part>
      )}
      <Part title={w.howToWear}>
        <Lines items={s.wear.map(t)} />
      </Part>
      <Part title={w.care}>
        <Lines items={s.care.map(t)} />
      </Part>
      {s.caution && (
        <Part title={w.watchOut} tone="care">
          <p>{t(s.caution)}</p>
        </Part>
      )}
      <Sources sources={s.sources} />
    </ShelfDetail>
  )
}

function Maker({ onOpen }: { onOpen: (id: string) => void }) {
  const [lang] = useLang()
  const w = useWords(CHARMS_WORDS)
  const t = (b: Both) => pick(b, lang)
  const [wish, setWish] = useState<CharmWish | null>(null)
  const [colour, setColour] = useState<StoneColour | null>(null)
  if (!STONES.length) return <EmptyShelf pose="bracelet" />
  const choice = { wish, colours: colour ? [colour] : [] }
  const stones = suggestStones(STONES, choice)
  const recipes = recipesFor(CHARM_RECIPES, choice)
  const stoneName = (id: string) => {
    const s = STONES.find((x) => x.id === id)
    return s ? t(s.names) : id
  }
  return (
    <>
      <p>{w.makerIntro}</p>
      <div className="shelf-filters">
        <Pills label={w.forWhat} options={CHARM_WISHES.map((id) => ({ id, label: w.wish[id] }))} value={wish} onChange={setWish} />
        <Pills label={w.colour} options={STONE_COLOURS.map((id) => ({ id, label: w.colours[id] }))} value={colour} onChange={setColour} />
      </div>
      {!wish && !colour ? (
        <p className="muted">{w.pickFirst}</p>
      ) : (
        <>
          <h3>{w.fitStones}</h3>
          {stones.length ? (
            <div className="shelf-cards">
              {stones.map((s) => (
                <ShelfCard key={s.id} title={t(s.names)} text={t(s.saidToHelp)} tags={s.wishes.map((x) => w.wish[x])} onOpen={() => onOpen(s.id)} />
              ))}
            </div>
          ) : (
            <p className="muted">{w.noFit}</p>
          )}
          {recipes.map((r) => (
            <Part key={r.id} title={`${w.recipes}: ${t(r.names)}`}>
              <Lines items={r.stones.map((x) => `${stoneName(x.stone)}: ${w.beads(x.beads)}`)} />
              <h4>{w.steps}</h4>
              <ol>
                {r.steps.map((s) => (
                  <li key={s.en}>{t(s)}</li>
                ))}
              </ol>
            </Part>
          ))}
        </>
      )}
    </>
  )
}

export default function CharmsPage() {
  usePageArt(null)
  const [lang] = useLang()
  const w = useWords(CHARMS_WORDS)
  const t = (b: Both) => pick(b, lang)
  const [shelf, setShelf] = useState<'stones' | 'maker'>('stones')
  const [wish, setWish] = useState<CharmWish | null>(null)
  const [colour, setColour] = useState<StoneColour | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const show = (id: string | null) => {
    setOpen(id)
    window.scrollTo({ top: 0 })
  }
  const stone = open ? STONES.find((s) => s.id === open) : undefined
  if (stone) return <div className="shelf-page"><StoneDetail s={stone} onBack={() => show(null)} /></div>

  const stones = filterStones(STONES, wish, colour)
  return (
    <div className="shelf-page charms-page">
      <ShelfIntro pose="bracelet" cowAlt={w.cowAlt} title={w.title} notice={w.notice}>
        <p>{w.intro}</p>
      </ShelfIntro>
      <div className="shelf-switch" role="group" aria-label={w.title}>
        {(['stones', 'maker'] as const).map((s) => (
          <button key={s} className={`btn${shelf === s ? '' : ' secondary'}`} aria-pressed={shelf === s} onClick={() => setShelf(s)}>
            {w[s]}
          </button>
        ))}
      </div>
      {shelf === 'stones' ? (
        <>
          <div className="shelf-filters">
            <Pills label={w.forWhat} options={CHARM_WISHES.map((id) => ({ id, label: w.wish[id] }))} value={wish} onChange={setWish} />
            <Pills label={w.colour} options={STONE_COLOURS.map((id) => ({ id, label: w.colours[id] }))} value={colour} onChange={setColour} />
          </div>
          <ShelfList pose="bracelet" total={STONES.length} shown={stones.length} onReset={() => { setWish(null); setColour(null) }}>
            {stones.map((s) => (
              <ShelfCard key={s.id} title={t(s.names)} sub={s.colours.map((c) => w.colours[c]).join(', ')} text={t(s.saidToHelp)} tags={s.wishes.map((x) => w.wish[x])} onOpen={() => show(s.id)} />
            ))}
          </ShelfList>
        </>
      ) : (
        <Maker onOpen={show} />
      )}
    </div>
  )
}
