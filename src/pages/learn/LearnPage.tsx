// The About the arts page: one long article per art, with buttons to switch between them.
import { useEffect, useState } from 'react'
import '../../people/people.css'
import './learn.css'
import { usePageArt } from '../../systems/pageTheme'
import { ARTICLES, articlesFor } from '../../learn/articles'
import { tr, useLang, type Lang } from '../../i18n/lang'
import type { Article, ArticleId } from '../../learn/types'
import { KEYS, read, write } from '../../core/store'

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
        <nav aria-label={tr({ en: 'Sections', th: 'หัวข้อ' }, lang)} className="learn-toc">
          <b className="small">{tr({ en: 'On this page', th: 'ในหน้านี้' }, lang)}</b>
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
                  {tr({ en: 'Words to know', th: 'ศัพท์ที่ควรรู้' }, lang)}
                </button>
              </li>
            )}
            {a.sources.length > 0 && (
              <li>
                <button className="link" onClick={() => jump(anchor(a, -2))}>
                  {tr({ en: 'Further reading', th: 'อ่านเพิ่มเติม' }, lang)}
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
          <h3>{tr({ en: 'Words to know', th: 'ศัพท์ที่ควรรู้' }, lang)}</h3>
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
          <h3>{tr({ en: 'Further reading', th: 'อ่านเพิ่มเติม' }, lang)}</h3>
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
  usePageArt(a.id === 'iching' ? null : a.id)
  useEffect(() => {
    write(KEYS.learn, a.id)
  }, [a.id])
  const choose = (next: ArticleId) => {
    setId(next)
    window.scrollTo({ top: 0 })
  }
  return (
    <div className="learn-page">
      <h2 className="learn-title">{tr({ en: 'About the arts', th: 'เกี่ยวกับศาสตร์' }, lang)}</h2>
      <p className="muted">
        {tr({
          en: 'Where each art comes from, what people use it for and how it works. Pick an art to read about it.',
          th: 'แต่ละศาสตร์มาจากไหน คนใช้ดูเรื่องอะไร และทำงานอย่างไร เลือกศาสตร์ที่อยากอ่านได้เลย',
        }, lang)}
      </p>
      <div className="system-pills learn-pills" role="tablist" aria-label={tr({ en: 'Arts', th: 'ศาสตร์' }, lang)}>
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
              {tr({ en: 'Next:', th: 'ถัดไป:' }, lang)} {next.name} →
            </button>
          )
        })()}
      </div>
    </div>
  )
}
