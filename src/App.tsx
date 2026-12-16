import { Suspense, useEffect, useState } from 'react'
import { PageArtContext, applyLook } from './systems/pageTheme'
import PageGuard from './shared/PageGuard'
import { useSyncMe } from './people/useSyncMe'
import PersonSwitch from './people/PersonSwitch'
import { LANGS, tr, useLang } from './i18n/lang'
import { HOME, TABS, tabOf } from './app/tabs'

// The tabs, their order, their atlas links, their pages and their looks all come
// from the registry: the shell's own tabs in src/app/tabs.tsx and each section's
// in src/sections/ (see HANDOVER "How to add a section"). Each page loads when
// its tab is first opened (src/core/ui/lazyPage.ts).

const fromHash = () => tabOf(location.hash).id

const ignoreArt = () => {}

export default function App() {
  const [tab, setTab] = useState<string>(fromHash)
  useSyncMe()
  const [lang, setLang] = useLang()
  // Each tab wears its section's look (today the atlas look everywhere); only the
  // arts' own sections inside a page are themed.
  const current = tabOf(tab)
  useEffect(() => applyLook(current.look), [current.look])
  // Links such as <a href="#iching"> switch tabs too.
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
          <button className="brand" onClick={() => choose(HOME)} aria-label={tr({ en: 'Destiny Atlas: back to the map', th: 'Destiny Atlas: กลับไปที่แผนที่' }, lang)}>
            <span className="seal seal-atlas" aria-hidden="true">命</span>
            <span>
              Destiny Atlas
              <small>{tr({ en: 'Your chart and your good days, from six traditions', th: 'ดวงชะตาและวันดีของคุณ จากหกวัฒนธรรม' }, lang)}</small>
              <small className="culture-marks" aria-hidden="true">
                中 · 日 · 한 · ไทย · भा · W
              </small>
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
          {TABS.map((t) => (
            <button key={t.id} className={tab === t.id ? 'active' : ''} onClick={() => choose(t.id)}>
              {tr(t.label, lang)}
            </button>
          ))}
        </nav>
      </header>
      <main key={lang}>
        <PageGuard key={tab} page={tab}>
          <Suspense fallback={<p className="small muted">{tr({ en: 'Loading…', th: 'กำลังโหลด…' }, lang)}</p>}>
            <current.Page go={choose} tabs={TABS} />
          </Suspense>
        </PageGuard>
      </main>
      <footer className="app-footer">
        <b>{tr({ en: 'For entertainment only. This app cannot predict the future.', th: 'เพื่อความบันเทิงเท่านั้น แอปนี้ทำนายอนาคตไม่ได้' }, lang)}</b>{' '}
        {tr({ en: 'Everything is calculated in your browser.', th: 'ทุกอย่างคำนวณในเบราว์เซอร์ของคุณ' }, lang)}
      </footer>
    </div>
    </PageArtContext.Provider>
  )
}
