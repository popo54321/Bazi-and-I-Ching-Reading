import { Suspense, useEffect, useState } from 'react'
import { PageArtContext, applyLook } from './systems/pageTheme.ts'
import PageGuard from './shared/PageGuard.tsx'
import { useSyncMe } from './people/useSyncMe.ts'
import PersonSwitch from './people/PersonSwitch.tsx'
import { LANGS, tr, useLang, pick } from './i18n/lang.ts'
import { HOME, TABS, tabOf } from './app/tabs.tsx'
import { APP_WORDS as UI_WORDS } from './app/words.ts'
import { IS_NEXT } from './core/channel/channel.ts'
import { Cow, CowFace } from './mascot/Cow.tsx'

// The tabs, their order, their home-page links, their pages and their looks all come
// from the registry: the shell's own tabs in src/app/tabs.tsx and each section's
// in src/sections/ (see HANDOVER "How to add a section"). Each page loads when
// its tab is first opened (src/core/ui/lazyPage.ts).

const fromHash = () => tabOf(location.hash).id

const ignoreArt = () => {}

export default function App() {
  const [tab, setTab] = useState<string>(fromHash)
  useSyncMe()
  const [lang, setLang] = useLang()
  // Each tab wears its section's look (today the Holy Moo look everywhere); only the
  // arts' own sections inside a page are themed.
  const current = tabOf(tab)
  useEffect(() => applyLook(current.look), [current.look])
  // Links such as <a href="#today"> switch tabs too.
  useEffect(() => {
    const onHash = () => {
      setTab(fromHash())
      window.scrollTo({ top: 0 })
    }
    window.addEventListener('hashchange', onHash)
    return () => window.removeEventListener('hashchange', onHash)
  }, [])
  const choose = (id: string) => {
    if (!TABS.some((t) => t.id === id)) return
    setTab(id)
    history.replaceState(null, '', `#${id}`)
    window.scrollTo({ top: 0 })
  }
  return (
    <PageArtContext.Provider value={ignoreArt}>
    <div className="app">
      <header className="app-header">
        <h1>
          <button className="brand" onClick={() => choose(HOME)} aria-label={pick(UI_WORDS, lang).backHome}>
            <CowFace />
            <span>
              Holy Moo
              {IS_NEXT && <span className="test-badge">{pick(UI_WORDS, lang).testVersion}</span>}
              <small>{pick(UI_WORDS, lang).tagline}</small>
            </span>
          </button>
        </h1>
        <div className="header-tools">
        <PersonSwitch onEdit={() => choose('people')} />
        <div className="lang-switch" role="group" aria-label="Language / ภาษา">
          {LANGS.map((l) => (
            <button key={l.id} className={lang === l.id ? 'active' : ''} aria-pressed={lang === l.id} onClick={() => setLang(l.id)}>
              {l.label}
            </button>
          ))}
        </div>
        </div>
        <nav className="app-tabs">
          {TABS.filter((t) => t.header !== false).map((t) => (
            <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => choose(t.id)}>
              {tr(t.label, lang)}
            </button>
          ))}
        </nav>
      </header>
      <main key={lang}>
        <PageGuard key={tab} page={tab}>
          <Suspense
            fallback={
              <p className="moo-loading small">
                <Cow size={56} /> {pick(UI_WORDS, lang).loading}
              </p>
            }
          >
            <current.Page go={choose} tabs={TABS} />
          </Suspense>
        </PageGuard>
      </main>
      <footer className="app-footer">
        <b>{pick(UI_WORDS, lang).entertainmentOnly}</b>{' '}
        {pick(UI_WORDS, lang).allInBrowser}
      </footer>
    </div>
    </PageArtContext.Provider>
  )
}
