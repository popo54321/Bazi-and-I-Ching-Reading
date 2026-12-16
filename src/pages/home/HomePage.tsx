// The home page: the Holy Moo cow says hello with today's luck in one line,
// then one big tile per section (from the sections registry) with its tabs, a
// peek at the sections still to come, and the shell's other tabs.
import { Suspense, lazy } from 'react'
import InstallButton from '../../install/InstallButton.tsx'
import '../../install/install.css'
import { GROUPS, groupText, saveGroupChoice, type GroupId } from '../../systems/groups.ts'
import { pick, useLang } from '../../i18n/lang.ts'
import { usePageArt } from '../../systems/pageTheme.ts'
import { useActivePerson } from '../../people/usePerson.ts'
import { DEFAULT_FORM } from '../../chart/formState.ts'
import { Cow, type CowPose } from '../../mascot/Cow.tsx'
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
}

interface Props {
  sections: HomeSection[]
  /** The shell's own tabs (About the arts, Birth details). */
  more: HomeLink[]
  onGo: (tab: string) => void
}

/** The sections still to come (ROADMAP step 13), each with its cow. */
const SOON: { pose: CowPose; title: 'herbs' | 'charms' | 'pray'; note: 'herbsNote' | 'charmsNote' | 'prayNote'; alt: 'cowHerbs' | 'cowBracelet' | 'cowWai' }[] = [
  { pose: 'herbs', title: 'herbs', note: 'herbsNote', alt: 'cowHerbs' },
  { pose: 'bracelet', title: 'charms', note: 'charmsNote', alt: 'cowBracelet' },
  { pose: 'wai', title: 'pray', note: 'prayNote', alt: 'cowWai' },
]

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

      <h2 className="moo-h">{w.pickTopic}</h2>
      <div className="moo-sections">
        {sections.map((s) => (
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

      <h2 className="moo-h">{w.comingSoon}</h2>
      <p className="small muted">{w.soonNote}</p>
      <div className="moo-soon">
        {SOON.map((s) => (
          <div key={s.pose} className="moo-soon-card">
            <Cow pose={s.pose} size={88} title={w[s.alt]} />
            <div>
              <strong>{w[s.title]}</strong>
              <span className="small muted">{w[s.note]}</span>
            </div>
          </div>
        ))}
      </div>

      {more.length > 0 && (
        <>
          <h2 className="moo-h">{w.more}</h2>
          <Links links={more} onGo={onGo} />
        </>
      )}
    </div>
  )
}
