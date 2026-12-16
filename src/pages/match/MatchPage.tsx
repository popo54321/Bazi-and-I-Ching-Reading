// The Compatibility page: two saved people compared in every art, for a couple, work, friends or family.
import { useMemo, useState } from 'react'
import '../../calendar/calendar.css'
import './match.css'
import { personLabel, type Person } from '../../people/people.ts'
import PersonSelect from '../../people/PersonSelect.tsx'
import { personFor, usePersonChart, type PersonView } from '../../people/usePerson.ts'
import { useZiHourRule } from '../../shared/settings.ts'
import { useNameEntry } from '../../arts/numerology/names.ts'
import { usePageArt } from '../../systems/pageTheme.ts'
import CopyText from '../../systems/CopyText.tsx'
import { tr, useLang, type Lang, getLang, pick } from '../../i18n/lang.ts'
import { thaiList } from '../../i18n/thai.ts'
import { compare, matchText, type Match } from '../../match/match.ts'
import { adviceText, matchAdvice, type Advice } from '../../match/advice.ts'
import { ADVICE_WORDS } from '../../match/advice.words.ts'
import { MATCH_PLAIN } from '../../match/plainView.ts'
import { MATCH_WORDS } from '../../match/words.ts'
import { bondOf, isPurpose, PURPOSES, type ArtMatch, type MatchPerson, type MatchTone, type Purpose } from '../../match/types.ts'
import { KEYS, readJson, writeJson } from '../../core/store/index.ts'
import { MATCH_TONE_WORD } from '../../core/tone/index.ts'
import { MATCH_PAGE_WORDS as W } from './words.ts'

const PURPOSE_LABEL: Record<Purpose, { en: string; th: string }> = {
  love: { en: W.en.partnerOrMarriage, th: W.th.partnerOrMarriage },
  business: { en: W.en.businessPartners, th: W.th.businessPartners },
  coworker: { en: W.en.coworkerOrBoss, th: W.th.coworkerOrBoss },
  friend: { en: W.en.friends, th: W.th.friends },
  parent: { en: W.en.parentAndChild, th: W.th.parentAndChild },
  siblings: { en: W.en.brothersAndSisters, th: W.th.brothersAndSisters },
}

interface Saved {
  a?: string
  b?: string
  purpose?: Purpose
}
const loadSaved = (): Saved => {
  return readJson<Saved | null>(KEYS.match, {}) ?? {}
}

const OVERALL: Record<MatchTone, Record<Purpose, { en: string; th: string }>> = {
  good: {
    love: { en: W.en.onTheWholeThe, th: W.th.onTheWholeThe },
    business: { en: W.en.onTheWholeThe2, th: W.th.onTheWholeThe2 },
    coworker: { en: W.en.onTheWholeThe3, th: W.th.onTheWholeThe3 },
    friend: { en: W.en.onTheWholeThe4, th: W.th.onTheWholeThe4 },
    parent: { en: W.en.onTheWholeThe5, th: W.th.onTheWholeThe5 },
    siblings: { en: W.en.onTheWholeThe6, th: W.th.onTheWholeThe6 },
  },
  mixed: {
    love: { en: W.en.theArtsAreSplit, th: W.th.theArtsAreSplit },
    business: { en: W.en.theArtsAreSplit2, th: W.th.theArtsAreSplit2 },
    coworker: { en: W.en.theArtsAreSplit3, th: W.th.theArtsAreSplit3 },
    friend: { en: W.en.theArtsAreSplit4, th: W.th.theArtsAreSplit4 },
    parent: { en: W.en.theArtsAreSplit5, th: W.th.theArtsAreSplit5 },
    siblings: { en: W.en.theArtsAreSplit6, th: W.th.theArtsAreSplit6 },
  },
  hard: {
    love: { en: W.en.onTheWholeThe7, th: W.th.onTheWholeThe7 },
    business: { en: W.en.onTheWholeThe8, th: W.th.onTheWholeThe8 },
    coworker: { en: W.en.onTheWholeThe9, th: W.th.onTheWholeThe9 },
    friend: { en: W.en.onTheWholeThe10, th: W.th.onTheWholeThe10 },
    parent: { en: W.en.onTheWholeThe11, th: W.th.onTheWholeThe11 },
    siblings: { en: W.en.onTheWholeThe12, th: W.th.onTheWholeThe12 },
  },
}

function toMatchPerson(v: PersonView | null | undefined, names: MatchPerson['names']): MatchPerson | null {
  return v ? { ...v.views, names } : null
}

function ArtCard({ m, purpose, lang }: { m: ArtMatch; purpose: Purpose; lang: Lang }) {
  const aw = ADVICE_WORDS[lang === 'th' ? 'th' : 'en']
  const pw = MATCH_PLAIN[lang === 'th' ? 'th' : 'en']
  const ui = pick(W, lang)
  // Everyday words first: the usual verdict for this bond, and what the art looks at. The art's own
  // headline (the Hindu "15 of 36 gunas") and method follow in small grey type and under Details.
  const head = MATCH_WORDS[lang === 'th' ? 'th' : 'en'].headline[m.tone][purpose]
  const bond = bondOf(purpose)
  const methodKey = m.art === 'vedic' || m.art === 'western' ? (purpose === 'love' ? m.art : bond === 'work' ? (`${m.art}Work` as const) : (`${m.art}Kin` as const)) : (m.art as keyof typeof pw.method)
  return (
    <div className={`card mt-art mt-${m.tone}`}>
      <h3>
        {m.name} <span className="muted">{m.native}</span> <span className={`mt-tone ${m.tone}`}>{tr(MATCH_TONE_WORD[m.tone], lang)}</span>
        <span className="mt-score small muted"> {ui.of100(m.score)}</span>
      </h3>
      <p className="mt-headline">
        <b>
          {head}
          {lang === 'th' ? '' : '.'}
        </b>
        {head !== m.headline && <span className="small muted"> {lang === 'th' ? m.headline : `${m.headline}.`}</span>} <span className="small muted mt-looks">{pw.looksAt(pw.method[methodKey])}</span>
      </p>
      <ul className="mt-points">
        {m.points.map((p, k) => {
          const tip = p.topic && m.points.findIndex((q) => q.topic === p.topic) === k ? aw.tip[p.topic][bond] : null
          return (
            <li key={k} className={p.tone}>
              <span className="mt-mark" aria-label={p.tone === 'good' ? ui.helps : p.tone === 'hard' ? ui.strains : ui.note}>
                {p.tone === 'good' ? '+' : p.tone === 'hard' ? '−' : '·'}
              </span>
              <span className="small">
                {p.plain ?? p.text}
                {p.term && <span className="muted mt-term">{p.term}</span>}
                {tip && (
                  <span className="mt-tip">
                    <b>{aw.whatToDo}</b> {tip}
                  </span>
                )}
              </span>
            </li>
          )
        })}
      </ul>
      <details className="small muted mt-tech">
        <summary>{pw.details(m.name)}</summary>
        <p>{pw.compared(m.method)}</p>
        <ul>
          {m.points.map((p, k) => (
            <li key={k}>{p.text}</li>
          ))}
        </ul>
      </details>
    </div>
  )
}

function AdviceBlock({ v, lang }: { v: Advice; lang: Lang }) {
  const w = ADVICE_WORDS[lang === 'th' ? 'th' : 'en']
  const roles = v.roles.flatMap((r) => r.roles.map((x) => ({ name: r.name, ...x })))
  return (
    <>
      {v.works.length > 0 && (
        <>
          <p className="mt-sub">{w.works}</p>
          <ul className="small">
            {v.works.map((p, k) => (
              <li key={k}>
                <b>{p.art}:</b> {p.plain ?? p.text}
              </li>
            ))}
          </ul>
        </>
      )}
      {v.watch.length > 0 && (
        <>
          <p className="mt-sub">{w.watch}</p>
          <ul className="small mt-watch">
            {v.watch.map((x) => (
              <li key={x.topic}>
                <b>{x.title}</b> <span className="muted">({x.arts.join(', ')})</span>
                <span className="mt-tip">
                  <b>{w.whatToDo}</b> {x.tip}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      {(roles.length > 0 || v.roleNotes.length > 0) && (
        <>
          <p className="mt-sub">{w.roles}</p>
          <ul className="small">
            {roles.map((x, k) => (
              <li key={k}>
                <b>{x.name}</b> {x.text} <span className="muted">({x.arts.join(', ')})</span>
              </li>
            ))}
            {v.roleNotes.map((n, k) => (
              <li key={`n${k}`}>{n}</li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}

function Summary({ m, v, a, b, lang }: { m: Match; v: Advice; a: string; b: string; lang: Lang }) {
  const ui = pick(W, lang)
  return (
    <div className={`card mt-summary mt-${m.tone}`}>
      <h3>
        {ui.and(a, b)} <span className={`mt-tone ${m.tone}`}>{tr(MATCH_TONE_WORD[m.tone], lang)}</span>
      </h3>
      <p>
        {tr(OVERALL[m.tone][m.purpose], lang)}{' '}
        {ui.ofArtsSayGood(m.good, m.arts.length, m.hard ? `, ${m.hard} hard` : '', m.score, m.hard ? ` บอกว่ายาก ${m.hard} ศาสตร์` : '')}
      </p>
      <div className="mt-bars" aria-label={ui.scoreInEachArt}>
        {m.arts.map((x) => (
          <div key={x.art} className="mt-bar-row">
            <span className="small">{x.name}</span>
            <span className="mt-bar">
              <span className={`mt-fill ${x.tone}`} style={{ width: `${x.score}%` }} />
            </span>
            <span className="small mt-num">{x.score}</span>
          </div>
        ))}
      </div>
      <AdviceBlock v={v} lang={lang} />
      {m.skipped.length > 0 && (
        <p className="small muted">
          {lang === 'th' ? `ไม่ได้นำมาคิด: ${thaiList(m.skipped.map((s) => `${s.name} (${s.why})`))}` : `Left out: ${m.skipped.map((s) => `${s.name} (${s.why})`).join('; ')}.`}
        </p>
      )}
    </div>
  )
}

export default function MatchPage() {
  usePageArt(null)
  const [lang] = useLang()
  const ui = pick(W, lang)
  const who = usePersonChart()
  const s = who.people
  const [zi] = useZiHourRule()
  const [saved, setSaved] = useState<Saved>(loadSaved)
  const update = (x: Saved) => {
    const next = { ...saved, ...x }
    setSaved(next)
    writeJson(KEYS.match, next) // storage full or blocked: skipped
  }
  const people = s.people
  const pa: Person | undefined = who.person
  const pb = people.find((p) => p.id === saved.b && p.id !== pa?.id) ?? people.find((p) => p.id !== pa?.id)
  const purpose: Purpose = isPurpose(saved.purpose) ? saved.purpose : 'love'
  const namesA = useNameEntry(pa?.id)
  const namesB = useNameEntry(pb?.id)
  const nA = JSON.stringify(namesA)
  const nB = JSON.stringify(namesB)
  // The first person comes from the header; the second is worked out the same way.
  const whoB = useMemo(() => (pb ? personFor(s, pb, zi) : null), [s, pb, zi])
  const result = useMemo(() => {
    const a = toMatchPerson(who.view, JSON.parse(nA))
    const b = toMatchPerson(whoB?.view, JSON.parse(nB))
    if (!a || !b) return null
    const m = compare(a, b, purpose, undefined, lang)
    // The text for an AI chat stays English, whatever the page shows.
    const en = lang === 'en' ? m : compare(a, b, purpose, undefined, 'en')
    return { a, b, m, en, v: matchAdvice(m, a, b, lang), vEn: matchAdvice(en, a, b, 'en') }
  }, [who.view, whoB, purpose, nA, nB, lang])

  return (
    <div className="calendar match-page">
      <h2>
        {ui.compatibility} <span className="muted">合婚</span>
      </h2>
      <p className="muted">
        {ui.twoSavedPeopleCompared}
      </p>
      {people.length < 2 || !pa || !pb ? (
        <p className="card">{ui.compatibilityNeedsTwoPeople}</p>
      ) : (
        <>
          <div className="controls">
            <p className="small">
              {ui.firstPerson} <b>{personLabel(pa, people.indexOf(pa), getLang())}</b> <span className="muted">{ui.changeAtTheTop}</span>
            </p>
            <label>
              {ui.secondPerson} <PersonSelect value={pb.id} onChange={(b) => update({ b })} lang={getLang()} exclude={pa.id} showDate />
            </label>
            <label>
              {ui.matchFor}
              <select value={purpose} onChange={(e) => update({ purpose: e.target.value as Purpose })}>
                {PURPOSES.map((p) => (
                  <option key={p} value={p}>
                    {tr(PURPOSE_LABEL[p], lang)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {!result ? (
            <p className="card">{ui.oneOfThesePeople}</p>
          ) : (
            <>
              <Summary m={result.m} v={result.v} a={result.a.name} b={result.b.name} lang={lang} />
              {result.m.arts.map((x) => (
                <ArtCard key={x.art} m={x} purpose={purpose} lang={lang} />
              ))}
              <CopyText text={matchText(result.en, result.a, result.b, adviceText(result.vEn))} label={ui.copyTheComparison} />
              <details className="small muted mt-how">
                <summary>{ui.howTheScoresWork}</summary>
                <ul>
                  <li>{ui.eachArtStartsAt}</li>
                  <li>{ui.inEachArtS}</li>
                  <li>
                    {ui.theHinduScoreAdds}{' '}
                    <span className="muted">{ui.ashtakootaOnDrikPanchang}</span>
                  </li>
                  <li>{ui.overallTheMatchIs}</li>
                  <li>{ui.ziWeiNeedsA}</li>
                  <li>{ui.forTwoMenTwo}</li>
                </ul>
              </details>
            </>
          )}
        </>
      )}
    </div>
  )
}
