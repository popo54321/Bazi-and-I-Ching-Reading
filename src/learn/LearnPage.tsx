// The About the arts page: one long article per art, with buttons to switch between them.
import { useEffect, useState } from 'react'
import '../people/people.css'
import './learn.css'
import { usePageArt } from '../systems/pageTheme'
import { ARTICLES } from './articles'
import type { Article, ArticleId } from './types'

const KEY = 'bazi.learn.v1'

function savedChoice(): ArticleId {
  const v = globalThis.localStorage?.getItem(KEY)
  return ARTICLES.find((a) => a.id === v)?.id ?? ARTICLES[0].id
}

const anchor = (a: Article, k: number) => `learn-${a.id}-${k}`

function ArticleView({ a }: { a: Article }) {
  const jump = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  return (
    <article className="learn-article">
      <header className="card learn-head">
        <h2>
          {a.name} <span className="learn-native">{a.native}</span>
        </h2>
        <p>{a.summary}</p>
        <nav aria-label="Sections" className="learn-toc">
          <b className="small">On this page</b>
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
                  Words to know
                </button>
              </li>
            )}
            {a.sources.length > 0 && (
              <li>
                <button className="link" onClick={() => jump(anchor(a, -2))}>
                  Further reading
                </button>
              </li>
            )}
          </ol>
        </nav>
      </header>

      {a.sections.map((s, k) => (
        <section key={k} id={anchor(a, k)} className="card learn-section">
          <h3>{s.heading}</h3>
          {s.paras.map((p, j) => (
            <p key={j}>{p}</p>
          ))}
          {s.list && (
            <ul>
              {s.list.map((x, j) => (
                <li key={j}>{x}</li>
              ))}
            </ul>
          )}
        </section>
      ))}

      {a.terms.length > 0 && (
        <section id={anchor(a, -1)} className="card learn-section">
          <h3>Words to know</h3>
          <dl className="learn-terms">
            {a.terms.map((t) => (
              <div key={t.term}>
                <dt>{t.term}</dt>
                <dd>{t.meaning}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {a.sources.length > 0 && (
        <section id={anchor(a, -2)} className="card learn-section">
          <h3>Further reading</h3>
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
  const [id, setId] = useState<ArticleId>(savedChoice)
  const a = ARTICLES.find((x) => x.id === id) ?? ARTICLES[0]
  usePageArt(a.id === 'iching' ? null : a.id)
  useEffect(() => {
    globalThis.localStorage?.setItem(KEY, a.id)
  }, [a.id])
  const choose = (next: ArticleId) => {
    setId(next)
    window.scrollTo({ top: 0 })
  }
  return (
    <div className="learn-page">
      <h2 className="learn-title">About the arts</h2>
      <p className="muted">Where each art comes from, what people use it for and how it works. Pick an art to read about it.</p>
      <div className="system-pills learn-pills" role="tablist" aria-label="Arts">
        {ARTICLES.map((x) => (
          <button key={x.id} role="tab" aria-selected={x.id === a.id} className={`person-chip${x.id === a.id ? ' active' : ''}`} onClick={() => choose(x.id)}>
            {x.name}
          </button>
        ))}
      </div>
      <ArticleView key={a.id} a={a} />
      <div className="learn-next">
        {(() => {
          const k = ARTICLES.indexOf(a)
          const next = ARTICLES[(k + 1) % ARTICLES.length]
          return (
            <button className="person-chip" onClick={() => choose(next.id)}>
              Next: {next.name} →
            </button>
          )
        })()}
      </div>
    </div>
  )
}
