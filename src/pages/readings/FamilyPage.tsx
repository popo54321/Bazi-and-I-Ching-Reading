// One family of traditions on one page: the family's story, then each of its
// cultures with that culture's own look, summary and arts.
import { useState } from 'react'
import type { ChartResult } from '../../chart/engine/chart.ts'
import { tr, pick } from '../../i18n/lang.ts'
import GroupPage from './GroupPage.tsx'
import { groupInfo, groupText, type FamilyInfo, type GroupId } from '../../systems/groups.ts'
import { groupThemeStyle } from '../../systems/themes.ts'
import type { ArtId } from '../../arts/types.ts'
import { READINGS_PAGE_WORDS as W } from './words.ts'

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
  /** The culture asked for; when it is not the first, the page starts filtered to it. */
  group: GroupId
  chart: ChartResult
  name?: string
  personId: string
  focus?: ArtId | null
  onFocused?: () => void
}) {
  // A filter, not a jump: choosing a culture shows only that culture, so there is no long scroll.
  const [only, setOnly] = useState<GroupId | 'all'>(() => (group !== family.groups[0] && !focus ? group : 'all'))
  const cultures = family.groups.map(groupInfo)
  const shown = only === 'all' ? cultures : cultures.filter((g) => g.id === only)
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
            <span className="small muted">{pick(W).familyFilterLabel}</span>
            <button className={`person-chip${only === 'all' ? ' active' : ''}`} aria-pressed={only === 'all'} onClick={() => setOnly('all')}>
              {pick(W).familyFilterAll}
            </button>
            {cultures.map((g) => (
              <button
                key={g.id}
                className={`person-chip${only === g.id ? ' active' : ''}`}
                aria-pressed={only === g.id}
                style={groupThemeStyle(g.id)}
                onClick={() => setOnly(g.id)}
              >
                {label(g)} <span className="small">{g.native}</span>
              </button>
            ))}
          </nav>
        )}
      </header>
      {shown.map((g) => (
        <div key={g.id} id={`group-${g.id}`} className="family-culture">
          <GroupPage group={g} chart={chart} name={name} personId={personId} focus={focus} onFocused={onFocused} onPickArt={() => setOnly(g.id)} />
        </div>
      ))}
    </div>
  )
}
