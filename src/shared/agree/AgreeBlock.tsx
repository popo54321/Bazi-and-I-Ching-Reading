// How the arts combine, on screen (Po approved, 16 December 2026), in three layers:
// 1. the headline: one result and one sentence ("Good for signing a contract. 3 of 4 traditions agree.");
// 2. "Where they agree, where they differ": one row per topic with each tradition's 👍, 👎 or —;
// 3. a tapped row: each tradition's view, then each art in it, plain words first, terms in small type.
// A split shows who says what, the nearest day (or month) every tradition agrees on, and
// "Follow …" buttons that set the user's tradition; a firm don't always shows as a warning.
import { useState, type ReactNode } from 'react'
import { ART_BASE } from '../../arts/base.ts'
import type { ArtId } from '../../arts/ids.ts'
import { AGREE_WORDS, CUT, followChoices, TRADITIONS, type AgreeWords, type RowResult, type TraditionId, type TraditionView, type Verdict } from '../../core/agree/index.ts'
import { pick, tr, type Lang } from '../../i18n/lang.ts'
import { useTradition } from '../tradition.ts'
import './agree.css'

/** One row of the table: a topic, the purpose or a match topic. */
export interface AgreeRow {
  key: string
  label: string
  result: RowResult
}

/** Finds the nearest day or month (from the one shown) on which every tradition agrees for a row: its label, or null. */
export type FindNearest = (key: string) => string | null

const words = (lang: Lang): AgreeWords => pick(AGREE_WORDS, lang)
const tradName = (t: TraditionId, lang: Lang) => words(lang).tradition[t]
const artName = (a: string, lang: Lang) => (a in ART_BASE ? tr(ART_BASE[a as ArtId].names.short, lang) : a)
const artNative = (a: string) => (a in ART_BASE ? ART_BASE[a as ArtId].names.native : '')

/** A tradition's mark in a row: 👍 yes, 👎 no, — neither. */
const markOf = (score: number) => (score >= CUT.good ? '👍' : score <= CUT.avoid ? '👎' : '—')

/** The result as a small coloured label; a split is drawn in two colours. */
export function VerdictBadge({ v, lang }: { v: Verdict | null; lang: Lang }) {
  const w = words(lang)
  return <span className={`agree-badge ${v ?? 'none'}`}>{v ? w.verdict[v] : w.noView}</span>
}

/** The firm don'ts of a result, always shown. */
function FirmWarnings({ r, lang }: { r: RowResult; lang: Lang }) {
  if (!r.firm.length) return null
  const w = words(lang)
  return (
    <div className="agree-firm" role="note">
      <b>⚠ {w.firmHead}</b>
      <ul>
        {r.firm.map((f, i) => (
          <li key={i}>
            {w.firmBy(artName(f.art, lang))} <span className="agree-term muted">{f.text}</span>
          </li>
        ))}
      </ul>
      <span className="agree-term">{r.capped ? w.firmNote : w.firmSoft}</span>
    </div>
  )
}

/** The strongest art's reason in a tradition, for the "who says what and why" line. */
const whyOf = (v: TraditionView) => [...v.arts].sort((a, b) => Math.abs(b.score ?? 0) - Math.abs(a.score ?? 0))[0]?.why ?? ''

/** A split: who says yes and no and why, or how the user's tradition settled it; the nearest agreed day; the Follow buttons. */
export function SplitNote({ r, lang, nearest, rowKey, follow = true }: { r: RowResult; lang: Lang; nearest?: FindNearest; rowKey: string; follow?: boolean }) {
  const w = words(lang)
  const [, setOwn] = useTradition()
  if (!r.sides) return null
  if (r.settledBy) {
    const others = [...r.sides.yes, ...r.sides.no].filter((v) => v.tradition !== r.settledBy).map((v) => tradName(v.tradition, lang))
    return <p className="agree-split-note small">{w.settled(tradName(r.settledBy, lang), others)}</p>
  }
  return (
    <div className="agree-split-note small">
      <p>{w.splitLine(r.sides.yes.map((v) => tradName(v.tradition, lang)), r.sides.no.map((v) => tradName(v.tradition, lang)))}</p>
      <ul className="agree-sides">
        {r.sides.yes.slice(0, 1).map((v) => (
          <li key={v.tradition} className="yes">
            {w.saysYes(tradName(v.tradition, lang), whyOf(v))}
          </li>
        ))}
        {r.sides.no.slice(0, 1).map((v) => (
          <li key={v.tradition} className="no">
            {w.saysNo(tradName(v.tradition, lang), whyOf(v))}
          </li>
        ))}
      </ul>
      {nearest && <Nearest find={nearest} rowKey={rowKey} lang={lang} />}
      {follow && (
        <p className="agree-follow">
          {followChoices(r).map((t) => (
            <button key={t} className="btn secondary" onClick={() => setOwn(t)}>
              {w.follow(tradName(t, lang))}
            </button>
          ))}
        </p>
      )}
    </div>
  )
}

/** The nearest agreed day, worked out only when a split is shown. */
function Nearest({ find, rowKey, lang }: { find: FindNearest; rowKey: string; lang: Lang }) {
  const found = find(rowKey)
  return <p className="agree-nearest">{found ?? words(lang).noNearestDay(60)}</p>
}

/** The headline: the result, one sentence and how many traditions agree; the split note and firm don'ts under it. */
export function AgreeHeadline({ r, sentence, lang, nearest, rowKey = 'purpose', follow = true, lead }: { r: RowResult; sentence: string; lang: Lang; nearest?: FindNearest; rowKey?: string; follow?: boolean; lead?: ReactNode }) {
  const w = words(lang)
  return (
    <div className={`agree-head${r.verdict === 'split' ? ' is-split' : ''}`}>
      <p className="agree-head-line">
        {lead}
        <VerdictBadge v={r.verdict} lang={lang} /> <span className="agree-sentence">{sentence}</span>{' '}
        {r.total > 0 && r.verdict !== 'split' && <span className="small muted">{w.agreeCount(r.agree, r.total)}</span>}
      </p>
      {r.sides && (r.verdict === 'split' || r.settledBy) && <SplitNote r={r} lang={lang} nearest={nearest} rowKey={rowKey} follow={follow} />}
      <FirmWarnings r={r} lang={lang} />
    </div>
  )
}

/** "Where they agree, where they differ": one row per topic; tap a row for each tradition and each art. */
export function AgreeRows({ rows, lang, nearest, follow = true, note }: { rows: AgreeRow[]; lang: Lang; nearest?: FindNearest; follow?: boolean; note?: ReactNode }) {
  const w = words(lang)
  const [open, setOpen] = useState<string | null>(null)
  const [own] = useTradition()
  return (
    <section className="agree-rows" aria-label={w.whereHead}>
      <h4>{w.whereHead}</h4>
      <p className="small muted">{w.whereHelp}</p>
      {note}
      <ul>
        {rows.map((row) => {
          const r = row.result
          const isOpen = open === row.key
          return (
            <li key={row.key} className={`agree-row v-${r.verdict ?? 'none'}${r.raw === 'split' ? ' was-split' : ''}`}>
              <button className="agree-row-head" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : row.key)}>
                <span className="agree-row-label">{row.label}</span>
                <VerdictBadge v={r.verdict} lang={lang} />
                <span className="agree-marks small">
                  {TRADITIONS.map((t) => {
                    const v = r.traditions.find((x) => x.tradition === t)
                    return v ? (
                      <span key={t} className="agree-mark" title={`${tradName(t, lang)}: ${w.tradSays(v.score)}`}>
                        {tradName(t, lang)} {markOf(v.score)}
                      </span>
                    ) : null
                  })}
                </span>
              </button>
              {r.firm.length > 0 && !isOpen && <span className="agree-row-firm small">⚠ {w.firmHead}</span>}
              {isOpen && <RowDetail r={r} rowKey={row.key} lang={lang} own={own} nearest={nearest} follow={follow} />}
            </li>
          )
        })}
      </ul>
    </section>
  )
}

/** A tapped row: each tradition's view, then each art inside it. */
function RowDetail({ r, rowKey, lang, own, nearest, follow }: { r: RowResult; rowKey: string; lang: Lang; own: TraditionId | null; nearest?: FindNearest; follow: boolean }) {
  const w = words(lang)
  return (
    <div className="agree-detail small">
      {r.total > 0 && r.verdict !== 'split' && <p className="muted">{w.agreeCount(r.agree, r.total)}</p>}
      {r.sides && (r.verdict === 'split' || r.settledBy) && <SplitNote r={r} lang={lang} nearest={nearest} rowKey={rowKey} follow={follow} />}
      <FirmWarnings r={r} lang={lang} />
      {r.traditions.map((v) => (
        <div key={v.tradition} className="agree-trad">
          <p>
            <b>{tradName(v.tradition, lang)}</b> {w.tradSays(v.score)} {markOf(v.score)} <span className="agree-term">{w.traditionNative[v.tradition]}</span>
            {v.weight > 1 && <span className="agree-term"> · {w.double(v.tradition === own ? (v.weight > 2 ? `${w.ownWhy}, ${w.forPurposeWhy}` : w.ownWhy) : w.forPurposeWhy)}</span>}
          </p>
          <ul>
            {v.arts.map((a) => (
              <li key={a.art}>
                {artName(a.art, lang)}: {w.artSays(a.score)}
                {a.why && <span className="agree-why"> · {a.why}</span>}
                <span className="agree-term">
                  {' '}
                  {artNative(a.art)}
                  {a.half === 'mood' ? ` · ${w.halfMood}` : a.half === 'hour' ? ` · ${w.halfHour}` : ''}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ))}
      {!r.traditions.length && <p className="muted">{w.noView}</p>}
    </div>
  )
}

/** The arts in a tradition, by name, for the picker: "Bazi, Zi Wei, Feng shui, Nine Star Ki". */
const ASTRO = new Set<ArtId>(['thai', 'vedic', 'western'])
function artsIn(t: TraditionId, lang: Lang): string {
  const ids = (Object.keys(ART_BASE) as ArtId[]).filter((id) => ART_BASE[id].tradition === t)
  const names = ids.map((id) => (lang === 'th' ? ART_BASE[id].names.exportTh : `${ART_BASE[id].names.exportLabel[0]}${ASTRO.has(id) ? ' astrology' : ''}`))
  return names.join(lang === 'th' ? ' ' : ', ')
}

/** "Which tradition do you follow most?": none, or one of the four. */
export function TraditionPicker({ lang, compact = false }: { lang: Lang; compact?: boolean }) {
  const w = words(lang)
  const [own, setOwn] = useTradition()
  return (
    <div className={`agree-picker${compact ? ' compact' : ''}`}>
      <label>
        <span>{w.pickerLabel}</span>{' '}
        <select value={own ?? ''} onChange={(e) => setOwn((e.target.value || null) as TraditionId | null)}>
          <option value="">{w.pickerNone}</option>
          {TRADITIONS.map((t) => (
            <option key={t} value={t}>
              {`${w.tradition[t]} (${artsIn(t, lang)})`}
            </option>
          ))}
        </select>
      </label>
      {!compact && <p className="small muted">{w.pickerHelp}</p>}
    </div>
  )
}
