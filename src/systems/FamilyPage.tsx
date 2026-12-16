// One family of traditions on one page: the family's story, then each of its
// cultures with that culture's own look, summary and arts.
import { useEffect } from 'react'
import type { ChartResult } from '../chart/engine/chart'
import { tr } from '../i18n/lang'
import GroupPage from './GroupPage'
import { groupInfo, groupText, type FamilyInfo, type GroupId } from './groups'
import type { SystemId } from './systems'
import { groupThemeStyle } from './themes'

const scrollTo = (id: string) => requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' }))

export default function FamilyPage({
  family,
  group,
  chart,
  name,
  personId,
  focus,
  onFocused,
}: {
  family: FamilyInfo
  /** The culture asked for; the page scrolls to it when it is not the first. */
  group: GroupId
  chart: ChartResult
  name?: string
  personId: string
  focus?: SystemId | null
  onFocused?: () => void
}) {
  useEffect(() => {
    if (group !== family.groups[0] && !focus) scrollTo(`group-${group}`)
  }, [group, family, focus])
  const cultures = family.groups.map(groupInfo)
  const label = (g: (typeof cultures)[number]) => groupText(g).name
  return (
    <div className="family-page">
      <header className="card family-head">
        <h2>
          {tr(family.name)} <span className="native">{family.native}</span>
        </h2>
        <p>{tr(family.origin)}</p>
        {cultures.length > 1 && (
          <nav className="jump-bar" aria-label={tr(family.name)}>
            <span className="small muted">{tr({ en: 'Jump to:', th: 'ไปที่:' })}</span>
            {cultures.map((g) => (
              <button key={g.id} className="person-chip" style={groupThemeStyle(g.id)} onClick={() => scrollTo(`group-${g.id}`)}>
                {label(g)} <span className="small">{g.native}</span>
              </button>
            ))}
          </nav>
        )}
      </header>
      {cultures.map((g) => (
        <div key={g.id} id={`group-${g.id}`} className="family-culture">
          <GroupPage group={g} chart={chart} name={name} personId={personId} focus={focus} onFocused={onFocused} />
        </div>
      ))}
    </div>
  )
}
