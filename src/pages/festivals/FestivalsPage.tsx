// Festivals and offerings (ROADMAP J8): the main Thai, Chinese, Indian and
// Japanese festivals of a year, with the dates worked out for that year, what each
// is for, what to offer and what people do, and links to Good days. The data is in
// src/sections/festivals/.
import { useState } from 'react'
import { pick, useLang } from '../../i18n/lang.ts'
import { useWords } from '../../core/text/t.ts'
import { usePageArt } from '../../systems/pageTheme.ts'
import type { TabProps } from '../../sections/types.ts'
import type { Both } from '../../sections/content.types.ts'
import { FESTIVALS } from '../../sections/festivals/data.ts'
import { FESTIVAL_YEARS, festivalDate } from '../../sections/festivals/dates.ts'
import { CULTURES, type Culture, type Festival, type GoodDaysLink } from '../../sections/festivals/types.ts'
import { askGoodDays } from '../gooddays/handoff.ts'
import { addDays } from '../../core/time/date.ts'
import { Lines, Part, Pills, ShelfCard, ShelfDetail, ShelfIntro, ShelfList, Sources } from '../shelf/Shelf.tsx'
import { dateLabel, festivalsOf, goodDaysFrom, isOver, nextFestival, daysBetween } from './list.ts'
import { FESTIVAL_WORDS } from './words.ts'
import './festivals.css'

const CULTURE_ICON: Record<Culture, string> = { thai: '🪷', chinese: '🏮', indian: '🪔', japanese: '⛩️' }

/** Today in Thai time, where the app's users mostly are. */
function todayYmd() {
  const d = new Date(Date.now() + 7 * 3_600_000)
  return { year: d.getUTCFullYear(), month: d.getUTCMonth() + 1, day: d.getUTCDate() }
}

function GoodDaysLinks({ f, year, go }: { f: Festival; year: number; go: (tab: string) => void }) {
  const [lang] = useLang()
  const w = useWords(FESTIVAL_WORDS)
  const today = todayYmd()
  const open = (l: GoodDaysLink) => {
    // Search the days around the festival in the year shown, or next time it comes if those are past.
    let date = festivalDate(f.id, year)
    if (date && daysBetween(today, addDays(date.start, l.from + l.days - 1)) < 0) date = festivalDate(f.id, today.year + 1) ?? festivalDate(f.id, today.year)
    if (!date) return
    askGoodDays({ purpose: l.purpose, from: goodDaysFrom(date, l.from), days: l.days })
    go('gooddays')
  }
  return (
    <Part title={w.goodDays}>
      <p className="small muted">{w.goodDaysIntro}</p>
      <ul className="festival-goodday-list">
        {f.goodDays!.map((l) => (
          <li key={l.purpose + l.from}>
            <span>{pick(l.why, lang)}</span>{' '}
            <button className="btn small" onClick={() => open(l)}>
              {w.findDay}
            </button>
          </li>
        ))}
      </ul>
    </Part>
  )
}

function FestivalDetail({ f, year, onBack, go }: { f: Festival; year: number; onBack: () => void; go: (tab: string) => void }) {
  const [lang] = useLang()
  const w = useWords(FESTIVAL_WORDS)
  const t = (x: Both) => pick(x, lang)
  const other = lang === 'th' ? f.names.en : f.names.th
  const local = f.names.local?.map((n) => n.text) ?? []
  const date = festivalDate(f.id, year)
  const later = [1, 2, 3].map((n) => ({ y: year + n, d: festivalDate(f.id, year + n) })).filter((x) => x.d)
  return (
    <ShelfDetail title={`${CULTURE_ICON[f.culture]} ${t(f.names)}`} sub={`${w.cultures[f.culture]} · ${w.alsoCalled}: ${[other, ...local].join(' · ')}`} onBack={onBack}>
      <Part title={w.when}>
        <p>{t(f.when)}</p>
        <p>
          <strong>{year}:</strong> {date ? dateLabel(date, w) : w.noDate}
        </p>
        {later.length > 0 && (
          <p className="small muted">
            {w.laterYears}: {later.map((x) => `${x.y}: ${dateLabel(x.d!, w)}`).join(' · ')}
          </p>
        )}
      </Part>
      <Part title={w.whatFor}>
        <p>{t(f.whatFor)}</p>
        <p className="small muted">{w.beliefNote}</p>
      </Part>
      <Part title={w.offerings}>
        <Lines items={f.offerings.map(t)} />
      </Part>
      <Part title={w.whatToDo}>
        <Lines items={f.whatToDo.map(t)} />
      </Part>
      {f.avoid && f.avoid.length > 0 && (
        <Part title={w.avoid} tone="care">
          <Lines items={f.avoid.map(t)} />
        </Part>
      )}
      {f.goodDays && f.goodDays.length > 0 && <GoodDaysLinks f={f} year={year} go={go} />}
      <Sources sources={f.sources} />
    </ShelfDetail>
  )
}

/** The year shown, with Previous and Next buttons, inside the years every calendar covers. */
function YearSwitch({ year, onChange }: { year: number; onChange: (y: number) => void }) {
  const w = useWords(FESTIVAL_WORDS)
  return (
    <div className="festival-year" role="group" aria-label={w.year}>
      <button className="btn" onClick={() => onChange(year - 1)} disabled={year <= FESTIVAL_YEARS.from} aria-label={w.prevYear}>
        ‹ {year - 1}
      </button>
      <strong className="festival-year-now">{year}</strong>
      <button className="btn" onClick={() => onChange(year + 1)} disabled={year >= FESTIVAL_YEARS.to} aria-label={w.nextYear}>
        {year + 1} ›
      </button>
    </div>
  )
}

export default function FestivalsPage({ go }: TabProps) {
  usePageArt(null)
  const [lang] = useLang()
  const w = useWords(FESTIVAL_WORDS)
  const t = (x: Both) => pick(x, lang)
  const today = todayYmd()
  const [year, setYear] = useState(today.year)
  const [culture, setCulture] = useState<Culture | null>(null)
  const [open, setOpen] = useState<string | null>(null)
  const show = (id: string | null) => {
    setOpen(id)
    window.scrollTo({ top: 0 })
  }
  const festival = open ? FESTIVALS.find((f) => f.id === open) : undefined
  if (festival)
    return (
      <div className="shelf-page festivals-page">
        <FestivalDetail f={festival} year={year} onBack={() => show(null)} go={go} />
      </div>
    )

  const list = festivalsOf(FESTIVALS, year, culture)
  const next = nextFestival(FESTIVALS, today, culture)
  return (
    <div className="shelf-page festivals-page">
      <ShelfIntro pose="greet" cowAlt={w.cowAlt} title={w.title} notice={w.notice}>
        <p>{w.intro}</p>
      </ShelfIntro>
      {next && (
        <button className="festival-next" onClick={() => show(next.f.id)}>
          {CULTURE_ICON[next.f.culture]} {w.nextUp(t(next.f.names), next.days)}
        </button>
      )}
      <div className="shelf-filters">
        <YearSwitch year={year} onChange={setYear} />
        <Pills label={w.culture} options={CULTURES.map((id) => ({ id, label: `${CULTURE_ICON[id]} ${w.cultures[id]}` }))} value={culture} onChange={setCulture} />
      </div>
      <p className="small muted">{w.shown(list.length, year)}</p>
      <ShelfList pose="greet" total={FESTIVALS.length} shown={list.length} onReset={() => setCulture(null)}>
        {list.map(({ f, date }) => (
          <ShelfCard
            key={f.id}
            title={`${CULTURE_ICON[f.culture]} ${t(f.names)}`}
            sub={dateLabel(date, w)}
            text={t(f.whatFor)}
            tags={[w.cultures[f.culture], ...(isOver(date, today) ? [w.passed] : [])]}
            onOpen={() => show(f.id)}
          />
        ))}
      </ShelfList>
    </div>
  )
}
