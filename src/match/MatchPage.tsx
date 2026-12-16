// The Compatibility page: two saved people compared in every art, for a partner or for business.
import { useMemo, useState } from 'react'
import '../calendar/calendar.css'
import './match.css'
import { gdPerson } from '../calendar/gooddays/person'
import { activePerson, personLabel, usePeople, type Person } from '../people/people'
import { chartFor } from '../people/personChart'
import { useZiHourRule, type ZiHourRule } from '../shared/settings'
import { useNameEntry } from '../systems/numerology/names'
import { usePageArt } from '../systems/pageTheme'
import CopyText from '../systems/CopyText'
import { compare, matchText, type Match } from './match'
import type { ArtMatch, MatchPerson, MatchTone, Purpose } from './types'

const KEY = 'bazi.match.v1'
interface Saved {
  a?: string
  b?: string
  purpose?: Purpose
}
const loadSaved = (): Saved => {
  try {
    return JSON.parse(globalThis.localStorage?.getItem(KEY) ?? '{}') ?? {}
  } catch {
    return {}
  }
}

const TONE_WORD: Record<MatchTone, string> = { good: 'Good', mixed: 'Mixed', hard: 'Hard' }
const OVERALL: Record<MatchTone, Record<Purpose, string>> = {
  good: { love: 'On the whole, the arts favour this match.', business: 'On the whole, the arts favour working together.' },
  mixed: { love: 'The arts are split: real ease in some places, work needed in others.', business: 'The arts are split: it works best with clear roles and agreed rules.' },
  hard: { love: 'On the whole, the arts see more friction than ease. It calls for patience and care, and does not rule the match out.', business: 'On the whole, the arts see friction in working together. Put roles and money in writing.' },
}

function toMatchPerson(p: Person | undefined, label: string, zi: ZiHourRule, names: MatchPerson['names']): MatchPerson | null {
  if (!p) return null
  const { chart } = chartFor(p.form, zi)
  return chart ? { ...gdPerson(chart, label), names } : null
}

function ArtCard({ m }: { m: ArtMatch }) {
  return (
    <div className={`card mt-art mt-${m.tone}`}>
      <h3>
        {m.name} <span className="muted">{m.native}</span> <span className={`mt-tone ${m.tone}`}>{TONE_WORD[m.tone]}</span>
        <span className="mt-score small muted"> {m.score} of 100</span>
      </h3>
      <p className="mt-headline">
        <b>{m.headline}.</b> <span className="small muted">Compared: {m.method}.</span>
      </p>
      <ul className="mt-points">
        {m.points.map((p, k) => (
          <li key={k} className={p.tone}>
            <span className="mt-mark" aria-label={p.tone === 'good' ? 'helps' : p.tone === 'hard' ? 'strains' : 'note'}>
              {p.tone === 'good' ? '+' : p.tone === 'hard' ? '−' : '·'}
            </span>
            <span className="small">{p.text}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Summary({ m, a, b }: { m: Match; a: string; b: string }) {
  return (
    <div className={`card mt-summary mt-${m.tone}`}>
      <h3>
        {a} and {b}: <span className={`mt-tone ${m.tone}`}>{TONE_WORD[m.tone]}</span>
      </h3>
      <p>
        {OVERALL[m.tone][m.purpose]} {m.good} of {m.arts.length} arts say good{m.hard ? `, ${m.hard} hard` : ''}; the average score is {m.score} of 100.
      </p>
      <div className="mt-bars" aria-label="Score in each art">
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
      {m.strengths.length > 0 && (
        <>
          <p className="mt-sub">Where you help each other most</p>
          <ul className="small">
            {m.strengths.map((p, k) => (
              <li key={k}>
                <b>{p.art}:</b> {p.text}
              </li>
            ))}
          </ul>
        </>
      )}
      {m.cautions.length > 0 && (
        <>
          <p className="mt-sub">Where to take care</p>
          <ul className="small">
            {m.cautions.map((p, k) => (
              <li key={k}>
                <b>{p.art}:</b> {p.text}
              </li>
            ))}
          </ul>
        </>
      )}
      {m.skipped.length > 0 && (
        <p className="small muted">
          Left out: {m.skipped.map((s) => `${s.name} (${s.why})`).join('; ')}.
        </p>
      )}
    </div>
  )
}

export default function MatchPage() {
  usePageArt(null)
  const s = usePeople()
  const [zi] = useZiHourRule()
  const [saved, setSaved] = useState<Saved>(loadSaved)
  const update = (x: Saved) => {
    const next = { ...saved, ...x }
    setSaved(next)
    try {
      globalThis.localStorage?.setItem(KEY, JSON.stringify(next))
    } catch {
      /* storage full or blocked */
    }
  }
  const people = s.people
  const pa = activePerson(s)
  const pb = people.find((p) => p.id === saved.b && p.id !== pa?.id) ?? people.find((p) => p.id !== pa?.id)
  const purpose: Purpose = saved.purpose ?? 'love'
  const namesA = useNameEntry(pa?.id)
  const namesB = useNameEntry(pb?.id)
  const nA = JSON.stringify(namesA)
  const nB = JSON.stringify(namesB)
  const result = useMemo(() => {
    const label = (p: Person | undefined) => (p ? personLabel(p, people.indexOf(p)) : '')
    const a = toMatchPerson(pa, label(pa), zi, JSON.parse(nA))
    const b = toMatchPerson(pb, label(pb), zi, JSON.parse(nB))
    return a && b ? { a, b, m: compare(a, b, purpose) } : null
  }, [people, pa, pb, zi, purpose, nA, nB])

  const pick = (which: 'a' | 'b', value: string, other?: Person) => (
    <select value={value} onChange={(e) => update({ [which]: e.target.value })}>
      {people.map((p, i) =>
        p.id === other?.id ? null : (
          <option key={p.id} value={p.id}>
            {personLabel(p, i)} · {p.form.date}
          </option>
        ),
      )}
    </select>
  )

  return (
    <div className="calendar match-page">
      <h2>Compatibility 合婚</h2>
      <p className="muted">Two saved people, compared in each art the way that art matches couples or partners. Every art has its own method, so they will not always agree.</p>
      {people.length < 2 || !pa || !pb ? (
        <p className="card">Compatibility needs two people. Add a second person on the Birth details tab, then come back here.</p>
      ) : (
        <>
          <div className="controls">
            <p className="small">
              First person: <b>{personLabel(pa, people.indexOf(pa))}</b> <span className="muted">(change at the top of the page)</span>
            </p>
            <label>
              Second person {pick('b', pb.id, pa)}
            </label>
            <label>
              Match for
              <select value={purpose} onChange={(e) => update({ purpose: e.target.value as Purpose })}>
                <option value="love">Partner or marriage</option>
                <option value="business">Business or work</option>
              </select>
            </label>
          </div>
          {!result ? (
            <p className="card">One of these people has incomplete birth details. Check them on the Birth details tab.</p>
          ) : (
            <>
              <Summary m={result.m} a={result.a.name} b={result.b.name} />
              {result.m.arts.map((x) => (
                <ArtCard key={x.art} m={x} />
              ))}
              <CopyText text={matchText(result.m, result.a, result.b)} label="Copy the comparison" />
              <details className="small muted mt-how">
                <summary>How the scores work</summary>
                <ul>
                  <li>Each art starts at 50 of 100. What helps the match adds points and what strains it takes them away. An art scoring 60 or more says good, 40 or less says hard, and anything between is mixed.</li>
                  <li>In each art’s list, + is something that helps the match, − is something that strains it, and · is background with no effect on the score.</li>
                  <li>The Hindu score is the Ashtakoota total out of 36, read on Drik Panchang’s scale: 21 or more is good, 17 to 20 middling. A Nadi dosha or a one-sided Mangal dosha holds a good result down to mixed.</li>
                  <li>Overall, the match is called good or hard when clearly more arts lean that way, by at least a third of them.</li>
                  <li>Zi Wei needs a birth time for at least one person. With no birth time, Western and Thai leave out the rising sign.</li>
                  <li>For two men, two women or a business match, the arts that read a bride and a groom put the first person on the groom’s side.</li>
                </ul>
              </details>
            </>
          )}
        </>
      )}
    </div>
  )
}
