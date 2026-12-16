// The About the arts page: one long article per art, with buttons to switch between them.
import { useEffect, useState } from 'react'
import '../../people/people.css'
import './learn.css'
import { usePageArt } from '../../systems/pageTheme.ts'
import { ARTICLES, articlesFor } from '../../learn/articles/index.ts'
import { useLang, type Lang, pick } from '../../i18n/lang.ts'
import type { Article, ArticleId } from '../../learn/types.ts'
import { KEYS, read, write } from '../../core/store/index.ts'
import { LEARN_PAGE_WORDS as W } from './words.ts'

function savedChoice(): ArticleId {
  const v = read(KEYS.learn)
  return ARTICLES.find((a) => a.id === v)?.id ?? ARTICLES[0].id
}

const anchor = (a: Article, k: number) => `learn-${a.id}-${k}`

function ArticleView({ a, lang }: { a: Article; lang: Lang }) {
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  return (
    <article className="learn-article">
      <header className="card learn-head">
        <h2>
          {a.name} <span className="learn-native">{a.native}</span>
        </h2>
        <p>{a.summary}</p>
        <nav aria-label={pick(W, lang).sections} className="learn-toc">
          <b className="small">{pick(W, lang).onThisPage}</b>
          <ol>
            {a.sections.map((s, k) => (
              <li key={k}>
                <button className="link" onClick={() => jump(anchor(a, k))}>
                  {s.heading}
                </button>
              </li>
            ))}
            {a.terms.length > 0 && (
              <li>
                <button className="link" onClick={() => jump(anchor(a, -1))}>
                  {pick(W, lang).wordsToKnow}
                </button>
              </li>
            )}
            {a.sources.length > 0 && (
              <li>
                <button className="link" onClick={() => jump(anchor(a, -2))}>
                  {pick(W, lang).furtherReading}
                </button>
              </li>
            )}
          </ol>
        </nav>
      </header>

      {a.sections.map((s, k) => (
        <section key={k} id={anchor(a, k)} className="card learn-section">
          <h3>
            {s.heading}
            {s.term ? <span className="small muted learn-term learn-head-term">{s.term}</span> : null}
          </h3>
          {s.paras.map((p, j) => (
            <p key={j}>{p}</p>
          ))}
          {s.list && (
            <ul>
              {s.list.map((x, j) =>
                typeof x === 'string' ? (
                  <li key={j}>{x}</li>
                ) : (
                  <li key={j}>
                    <span className="learn-lead">
                      <b>{x.lead}</b>
                      {x.term ? <span className="small muted learn-term"> {x.term}</span> : null}
                    </span>
                    {x.text}
                  </li>
                ),
              )}
            </ul>
          )}
        </section>
      ))}

      {a.terms.length > 0 && (
        <section id={anchor(a, -1)} className="card learn-section">
          <h3>{pick(W, lang).wordsToKnow}</h3>
          <dl className="learn-terms">
            {a.terms.map((t) => (
              <div key={t.term}>
                <dt>
                  {t.plain} <span className="small muted learn-term">{t.term}</span>
                </dt>
                <dd>{t.meaning}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {a.sources.length > 0 && (
        <section id={anchor(a, -2)} className="card learn-section">
          <h3>{pick(W, lang).furtherReading}</h3>
          <ul>
            {a.sources.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </section>
      )}
    </article>
  )
}

export default function LearnPage() {
  const [lang] = useLang()
  const list = articlesFor(lang)
  const [id, setId] = useState<ArticleId>(savedChoice)
  const a = list.find((x) => x.id === id) ?? list[0]
  usePageArt(a.id === 'combine' ? null : a.id)
  useEffect(() => {
    write(KEYS.learn, a.id)
  }, [a.id])
  const choose = (next: ArticleId) => {
    setId(next)
    window.scrollTo({ top: 0 })
  }
  return (
    <div className="learn-page">
      <h2 className="learn-title">{pick(W, lang).aboutTheArts}</h2>
      <p className="muted">
        {pick(W, lang).whereEachArtComes}
      </p>
      <div className="system-pills learn-pills" role="tablist" aria-label={pick(W, lang).arts}>
        {list.map((x) => (
          <button key={x.id} role="tab" aria-selected={x.id === a.id} className={`person-chip${x.id === a.id ? ' active' : ''}`} onClick={() => choose(x.id)}>
            {x.name}
          </button>
        ))}
      </div>
      <ArticleView key={a.id} a={a} lang={lang} />
      <div className="learn-next">
        {(() => {
          const k = list.indexOf(a)
          const next = list[(k + 1) % list.length]
          return (
            <button className="person-chip" onClick={() => choose(next.id)}>
              {pick(W, lang).next} {next.name} →
            </button>
          )
        })()}
      </div>
    </div>
  )
}
