// Dream meanings (ทำนายฝัน, ROADMAP J4): type or pick what you dreamt, and read
// what the Thai dream books, the Chinese Duke of Zhou's dream book and Miller's
// Western dream book (1901) say, with the Thai lucky numbers and where each set
// comes from. The data is in src/sections/dreams/data.ts.
import { useState } from 'react'
import { pick, useLang } from '../../i18n/lang.ts'
import { useWords } from '../../core/text/t.ts'
import { usePageArt } from '../../systems/pageTheme.ts'
import { DREAMS, DREAM_TIMING } from '../../sections/dreams/data.ts'
import { DREAM_THEMES, type Dream, type DreamTheme } from '../../sections/dreams/types.ts'
import type { Both } from '../../sections/content.types.ts'
import { Part, Picker, ShelfCard, ShelfDetail, ShelfIntro, ShelfList, Sources } from '../shelf/Shelf.tsx'
import { filterDreams } from './filters.ts'
import { DREAMS_WORDS } from './words.ts'
import './dreams.css'

function DreamDetail({ d, onBack }: { d: Dream; onBack: () => void }) {
  const [lang] = useLang()
  const w = useWords(DREAMS_WORDS)
  const t = (b: Both) => pick(b, lang)
  const other = lang === 'th' ? d.names.en : d.names.th
  const local = d.names.local?.map((n) => n.text) ?? []
  return (
    <ShelfDetail title={`${d.icon} ${t(d.names)}`} sub={`${w.themes[d.theme]} · ${[other, ...local].join(' · ')}`} onBack={onBack}>
      <Part title={w.inPlainWords}>
        <p>{t(d.calm)}</p>
        <p className="small muted">{w.beliefNote}</p>
      </Part>
      <Part title={`🇹🇭 ${w.thai}`}>
        {d.thai ? (
          <>
            <p>{t(d.thai.says)}</p>
            {d.thai.numbers.length > 0 && (
              <div className="dream-numbers">
                <h4>{w.luckyNumbers}</h4>
                {d.thai.numbers.map((n) => (
                  <p key={n.from.en + n.digits.join()} className="dream-number-row">
                    <span className="dream-digits">
                      {n.digits.map((x) => (
                        <span key={x} className="dream-digit">
                          {x}
                        </span>
                      ))}
                    </span>
                    <span className="small muted">
                      {w.from} {t(n.from)}
                    </span>
                  </p>
                ))}
                <p className="small muted">{w.numbersNote}</p>
              </div>
            )}
          </>
        ) : (
          <p className="muted">{w.notInBook}</p>
        )}
      </Part>
      <Part title={`🇨🇳 ${w.chinese}`}>
        {d.chinese ? (
          <>
            <p>{t(d.chinese.says)}</p>
            <details className="dream-lines">
              <summary className="small">{w.originalLines}</summary>
              <ul lang="zh-Hant">
                {d.chinese.lines.map((l) => (
                  <li key={l}>{l}</li>
                ))}
              </ul>
            </details>
          </>
        ) : (
          <p className="muted">{w.notInBook}</p>
        )}
      </Part>
      <Part title={`📖 ${w.western}`}>{d.western ? <p>{t(d.western.says)}</p> : <p className="muted">{w.notInBook}</p>}</Part>
      <Sources sources={d.sources} />
    </ShelfDetail>
  )
}

/** The three books in plain words, and the Thai belief about the time of night, folded away. */
function About() {
  const [lang] = useLang()
  const w = useWords(DREAMS_WORDS)
  return (
    <section className="dream-about card">
      <details>
        <summary>
          <strong>{w.booksTitle}</strong>
        </summary>
        <ul>
          <li>{w.books.thai}</li>
          <li>{w.books.chinese}</li>
          <li>{w.books.western}</li>
        </ul>
      </details>
      <details>
        <summary>
          <strong>{w.timingTitle}</strong>
        </summary>
        <p>{w.timingNote}</p>
        <ul>
          {DREAM_TIMING.watches.map((x) => (
            <li key={x.when.en}>
              <strong>{pick(x.when, lang)}</strong> {pick(x.says, lang)}
            </li>
          ))}
        </ul>
        <p className="small muted">
          {w.from}{' '}
          {DREAM_TIMING.source.url ? (
            <a href={DREAM_TIMING.source.url} target="_blank" rel="noreferrer">
              {DREAM_TIMING.source.title}
            </a>
          ) : (
            DREAM_TIMING.source.title
          )}
          {DREAM_TIMING.source.by && `, ${DREAM_TIMING.source.by}`}
        </p>
      </details>
    </section>
  )
}

export default function DreamsPage() {
  usePageArt(null)
  const [lang] = useLang()
  const w = useWords(DREAMS_WORDS)
  const t = (b: Both) => pick(b, lang)
  const [query, setQuery] = useState('')
  const [theme, setTheme] = useState<DreamTheme | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const show = (id: string | null) => {
    setOpen(id)
    window.scrollTo({ top: 0 })
  }
  const dream = open ? DREAMS.find((d) => d.id === open) : undefined
  if (dream)
    return (
      <div className="shelf-page dreams-page">
        <DreamDetail d={dream} onBack={() => show(null)} />
      </div>
    )

  const found = filterDreams(DREAMS, query, theme)
  return (
    <div className="shelf-page dreams-page">
      <ShelfIntro pose="dream" cowAlt={w.cowAlt} title={w.title} notice={w.notice}>
        <p>{w.intro}</p>
      </ShelfIntro>
      <div className="shelf-filters dream-filters">
        <label className="shelf-filter dream-search">
          <span className="small muted">{w.search}</span>
          <input type="search" value={query} placeholder={w.searchHint} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <Picker label={w.theme} options={DREAM_THEMES.map((id) => ({ id, label: w.themes[id] }))} value={theme} onChange={setTheme} />
      </div>
      <ShelfList pose="dream" total={DREAMS.length} shown={found.length} onReset={() => { setQuery(''); setTheme(null) }}>
        {found.map((d) => (
          <ShelfCard
            key={d.id}
            title={`${d.icon} ${t(d.names)}`}
            sub={w.themes[d.theme]}
            text={t(d.calm)}
            tags={[d.thai && w.short.thai, d.chinese && w.short.chinese, d.western && w.short.western, ...(d.thai?.numbers[0]?.digits.slice(0, 3).map((x) => `🔢 ${x}`) ?? [])].filter((x): x is string => !!x)}
            onOpen={() => show(d.id)}
          />
        ))}
      </ShelfList>
      <About />
    </div>
  )
}
