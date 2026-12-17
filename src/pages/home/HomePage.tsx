// The home page: the Holy Moo cow says hello with today's luck in one line,
// then one big tile per section (from the sections registry) with its tabs, a
// smaller tile for each planned section, and the shell's other tabs.
import { Suspense, lazy } from 'react'
import InstallButton from '../../install/InstallButton.tsx'
import AppCard, { APP_CARD_ID } from '../../install/AppCard.tsx'
import { INSTALL_WORDS } from '../../install/words.ts'
import '../../install/install.css'
import { GROUPS, groupText, saveGroupChoice, type GroupId } from '../../systems/groups.ts'
import { pick, useLang } from '../../i18n/lang.ts'
import { usePageArt } from '../../systems/pageTheme.ts'
import { useActivePerson } from '../../people/usePerson.ts'
import { DEFAULT_FORM } from '../../chart/formState.ts'
import { Cow } from '../../mascot/Cow.tsx'
import { SectionPicture } from './pictures.tsx'
import './home.css'
import { HOME_PAGE_WORDS as W } from './words.ts'

// Today's line works out every art for today, so its code loads after the page.
const TodayLine = lazy(() => import('../today/TodayLine.tsx'))

/** A link to one tab, in the reader's language. */
export interface HomeLink {
  id: string
  label: string
  note: string
  icon: string
}

/** One section's tile: its name, a line on what it holds, and its tabs. */
export interface HomeSection {
  id: string
  name: string
  note: string
  links: HomeLink[]
  /** A planned section, not started yet: a small tile under "Coming later". */
  placeholder?: boolean
}

interface Props {
  sections: HomeSection[]
  /** The shell's own tabs (About the arts, Birth details). */
  more: HomeLink[]
  onGo: (tab: string) => void
}

function Links({ links, onGo }: { links: HomeLink[]; onGo: (tab: string) => void }) {
  return (
    <div className="moo-links">
      {links.map((l) => (
        <button key={l.id} className="moo-link" onClick={() => onGo(l.id)}>
          <span className="moo-link-icon" aria-hidden="true">
            {l.icon}
          </span>
          <span>
            <strong>{l.label}</strong>
            <span className="small muted">{l.note}</span>
          </span>
        </button>
      ))}
    </div>
  )
}

export default function HomePage({ sections, more, onGo }: Props) {
  usePageArt(null)
  const [lang] = useLang()
  const w = pick(W, lang)
  const { person } = useActivePerson()
  const hasPerson = JSON.stringify(person.form) !== JSON.stringify(DEFAULT_FORM)
  const name = hasPerson ? person.form.name.trim() : ''
  const ready = sections.filter((s) => !s.placeholder)
  const planned = sections.filter((s) => s.placeholder)
  const openGroup = (g: GroupId) => {
    saveGroupChoice(g)
    onGo('read')
  }

  return (
    <div className="moo-home">
      <section className="moo-hero card">
        <Cow size={150} title={w.cowHello} className="moo-hero-cow" />
        <div className="moo-hero-text">
          <p className="moo-hello">{w.hello(name)}</p>
          <h2>{w.luckToday(name)}</h2>
          <Suspense fallback={<p className="moo-luck">…</p>}>
            <TodayLine />
          </Suspense>
          {!hasPerson && <p className="small muted">{w.generalReading}</p>}
          <div className="moo-hero-actions">
            <button className="btn" onClick={() => onGo('today')}>
              {w.seeToday}
            </button>
            {!hasPerson && (
              <button className="btn secondary" onClick={() => onGo('people')}>
                {w.enterBirthDetails}
              </button>
            )}
          </div>
        </div>
      </section>
      <p className="moo-fun small">{w.entertainmentOnly}</p>
      <InstallButton />
      <a className="get-app-link small" href={`#${APP_CARD_ID}`} onClick={(e) => (e.preventDefault(), document.getElementById(APP_CARD_ID)?.scrollIntoView({ behavior: 'smooth' }))}>
        🤖 {pick(INSTALL_WORDS, lang).jumpToGetTheApp} ↓
      </a>

      <h2 className="moo-h">{w.pickTopic}</h2>
      <div className="moo-sections">
        {ready.map((s) => (
          <section key={s.id} className={`moo-tile moo-tile-${s.id} card`}>
            <div className="moo-tile-head">
              <SectionPicture id={s.id} />
              <div>
                <h3>{s.name}</h3>
                <p className="small muted">{s.note}</p>
              </div>
            </div>
            <Links links={s.links} onGo={onGo} />
            {s.id === 'charts' && (
              <div className="moo-cultures">
                <p className="small">{w.byCulture}</p>
                <div className="moo-culture-row">
                  {GROUPS.map((g) => {
                    const t = groupText(g, lang)
                    return (
                      <button key={g.id} className="moo-culture" aria-label={w.cultureReadings(t.name)} onClick={() => openGroup(g.id)}>
                        {t.name}
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </section>
        ))}
      </div>

      {planned.length > 0 && (
        <>
          <h2 className="moo-h">{w.comingLater}</h2>
          <p className="small muted">{w.laterNote}</p>
          <div className="moo-soon">
            {planned.map((s) => (
              <button key={s.id} className={`moo-soon-card moo-planned-${s.id}`} onClick={() => onGo(s.links[0]?.id ?? s.id)}>
                <span className="moo-link-icon" aria-hidden="true">
                  {s.links[0]?.icon}
                </span>
                <span>
                  <strong>{s.name}</strong>
                  <span className="small muted">{s.note}</span>
                  <span className="moo-soon-tag small">{w.placeholder}</span>
                </span>
              </button>
            ))}
          </div>
        </>
      )}

      {more.length > 0 && (
        <>
          <h2 className="moo-h">{w.more}</h2>
          <Links links={more} onGo={onGo} />
        </>
      )}

      <AppCard />
    </div>
  )
}
