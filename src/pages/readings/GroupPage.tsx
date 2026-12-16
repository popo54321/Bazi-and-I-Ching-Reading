import { useEffect, useMemo, useState, type ReactNode } from 'react'
import type { ChartResult } from '../../chart/engine/chart'
import { ART_VIEWS } from '../../arts/views'
import { groupText, readyArts, useOpenSections, type GroupInfo } from '../../systems/groups'
import { tr, useLang } from '../../i18n/lang'
import { useNameEntry } from '../../arts/numerology/names'
import { systemText } from '../../systems/systems'
import { GROUP_THEME, groupThemeStyle, themeStyle } from '../../systems/themes'
import TogetherCard from './TogetherCard'
import { readTogether } from '../../systems/together'
import type { ArtId } from '../../arts/types'
import '../../systems/themes.css'

/** One art's full existing view. */
function ArtView({ id, chart, name, personId }: { id: ArtId; chart: ChartResult; name?: string; personId: string }): ReactNode {
  const View = ART_VIEWS[id]
  return <View chart={chart} name={name} personId={personId} />
}

export default function GroupPage({
  group,
  chart,
  name,
  personId,
  focus,
  onFocused,
  onPickArt,
}: {
  group: GroupInfo
  chart: ChartResult
  name?: string
  personId: string
  /** An art to open and scroll to once. */
  focus?: ArtId | null
  onFocused?: () => void
  /** Called when one art is chosen, so the family page can hide the other cultures too. */
  onPickArt?: () => void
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

  // A filter, not a jump: choosing an art shows only that art (opened), so there is no long scroll.
  const [show, setShow] = useState<'all' | 'together' | ArtId>(() => (focus && arts.includes(focus) ? focus : 'all'))
  const pickArt = (id: ArtId) => {
    setOpen(id, true)
    setShow(id)
    onPickArt?.()
  }

  // Show the art asked for (from an old saved choice or the All systems page), once.
  useEffect(() => {
    if (!focus) return
    if (arts.includes(focus)) setOpen(focus, true)
    onFocused?.()
  }, [focus, arts, setOpen, onFocused])
  const chip = (on: boolean) => `person-chip${on ? ' active' : ''}`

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
          <span className="small muted">{tr({ en: 'Show:', th: 'แสดง:' })}</span>
          <button className={chip(show === 'all')} aria-pressed={show === 'all'} onClick={() => setShow('all')}>
            {tr({ en: 'All', th: 'ทั้งหมด' })}
          </button>
          <button className={chip(show === 'together')} aria-pressed={show === 'together'} onClick={() => setShow('together')}>
            {tr({ en: 'Read together', th: 'อ่านรวมกัน' })}
          </button>
          {arts.map((id) => {
            const s = systemText(id, lang)
            return (
              <button key={id} className={`${chip(show === id)} jump-chip`} aria-pressed={show === id} style={themeStyle(id)} onClick={() => pickArt(id)}>
                {s.name} <span className="small">{s.native.split(' · ')[0]}</span>
              </button>
            )
          })}
        </nav>
      )}

      {(show === 'all' || show === 'together') && <TogetherCard group={g} together={together} onJump={(id) => pickArt(id as ArtId)} />}

      {arts.filter((id) => show === 'all' || show === id).map((id) => {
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
