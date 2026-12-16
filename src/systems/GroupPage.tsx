import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { ChartResult } from '../chart/engine/chart'
import BaziView from './bazi/BaziView'
import FlyingStarsView from './flyingstars/FlyingStarsView'
import { groupText, readyArts, useOpenSections, type GroupInfo } from './groups'
import { tr, useLang } from '../i18n/lang'
import NineStarView from './ninestar/NineStarView'
import { useNameEntry } from './numerology/names'
import NumerologyView from './numerology/NumerologyView'
import SajuView from './saju/SajuView'
import { systemText, type SystemId } from './systems'
import ThaiView from './thai/ThaiView'
import { GROUP_THEME, groupThemeStyle, themeStyle } from './themes'
import TogetherCard from './TogetherCard'
import { readTogether } from './together'
import VedicView from './vedic/VedicView'
import WesternView from './western/WesternView'
import ZiweiView from './ziwei/ZiweiView'
import './themes.css'

/** One art's full existing view. */
function ArtView({ id, chart, name, personId }: { id: SystemId; chart: ChartResult; name?: string; personId: string }): ReactNode {
  switch (id) {
    case 'bazi':
      return <BaziView chart={chart} name={name} />
    case 'ziwei':
      return <ZiweiView chart={chart} name={name} />
    case 'flyingstars':
      return <FlyingStarsView chart={chart} name={name} />
    case 'ninestar':
      return <NineStarView chart={chart} name={name} />
    case 'saju':
      return <SajuView chart={chart} name={name} />
    case 'thai':
      return <ThaiView chart={chart} name={name} />
    case 'vedic':
      return <VedicView chart={chart} name={name} />
    case 'western':
      return <WesternView chart={chart} name={name} />
    case 'numerology':
      return <NumerologyView chart={chart} name={name} personId={personId} />
  }
}

const scrollTo = (id: string) => {
  // Wait a frame so a section that was just opened has its content.
  requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))
}

export default function GroupPage({
  group,
  chart,
  name,
  personId,
  focus,
  onFocused,
}: {
  group: GroupInfo
  chart: ChartResult
  name?: string
  personId: string
  /** An art to open and scroll to once. */
  focus?: SystemId | null
  onFocused?: () => void
}) {
  const [lang] = useLang()
  const g = groupText(group, lang)
  const arts = useMemo(() => readyArts(group), [group])
  const [isOpen, setOpen] = useOpenSections()
  const [today] = useState(() => new Date())
  // The numerology names, as the numerology section reads them (the saved birth name, or the person's name).
  const entry = useNameEntry(personId)
  const birthName = entry.birth ?? name
  const { current, thai, y } = entry
  const together = useMemo(
    () => readTogether(group.id, arts, chart, { today, personId, names: { birth: birthName, current, thai, y } }, lang),
    [group.id, arts, chart, today, personId, birthName, current, thai, y, lang],
  )

  const jump = (id: SystemId) => {
    setOpen(id, true)
    scrollTo(`art-${id}`)
  }

  // Open and scroll to the art asked for (from an old saved choice or the All systems page), once.
  useEffect(() => {
    if (!focus) return
    if (arts.includes(focus)) {
      setOpen(focus, true)
      scrollTo(`art-${focus}`)
    }
    onFocused?.()
  }, [focus, arts, setOpen, onFocused])

  return (
    <div className="group-page">
      <header className="card group-head art-theme" style={groupThemeStyle(group.id)} data-art={GROUP_THEME[group.id]}>
        <h2>
          {tr({ en: `${g.name} tradition`, th: `ศาสตร์${g.name}` })} {group.native !== group.name && <span className="native">{group.native}</span>}
        </h2>
        <p>{g.origin}</p>
        {g.extra && (
          <p className="small">
            {g.extra} <a href="#iching">{tr({ en: 'Open the I Ching tab', th: 'เปิดแท็บอี้จิง' })}</a>
          </p>
        )}
      </header>

      {arts.length > 1 && (
        <nav className="jump-bar" aria-label={tr({ en: `${g.name} arts`, th: `ศาสตร์${g.name}` })}>
          <span className="small muted">{tr({ en: 'Jump to:', th: 'ไปที่:' })}</span>
          <button className="person-chip" onClick={() => scrollTo(`together-${group.id}`)}>
            {tr({ en: 'Read together', th: 'อ่านรวมกัน' })}
          </button>
          {arts.map((id) => {
            const s = systemText(id, lang)
            return (
              <button key={id} className="person-chip jump-chip" style={themeStyle(id)} onClick={() => jump(id)}>
                {s.name} <span className="small">{s.native.split(' · ')[0]}</span>
              </button>
            )
          })}
        </nav>
      )}

      <TogetherCard group={g} together={together} onJump={(id) => jump(id as SystemId)} />

      {arts.map((id) => {
        const s = systemText(id, lang)
        const open = isOpen(id)
        return (
          <section key={id} id={`art-${id}`} className={`art-section art-theme${open ? '' : ' closed'}`} style={themeStyle(id)} data-art={id}>
            <div className="art-head">
              <h2>
                {s.name} <span className="native">{s.native.split(' · ')[0]}</span>
              </h2>
              <button className="btn secondary art-toggle" aria-expanded={open} aria-controls={`art-body-${id}`} onClick={() => setOpen(id, !open)}>
                {open ? tr({ en: 'Hide', th: 'ซ่อน' }) : tr({ en: 'Show', th: 'แสดง' })}
              </button>
            </div>
            {open && (
              <div className="art-body" id={`art-body-${id}`}>
                <ArtView id={id} chart={chart} name={name} personId={personId} />
              </div>
            )}
          </section>
        )
      })}
    </div>
  )
}
