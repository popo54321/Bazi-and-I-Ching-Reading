import type { ArtId } from '../../arts/types.ts'
import { ART_NAMES } from '../../calendar/gooddays/types.ts'
import type { FamilyId } from '../../systems/groups.ts'
import { tr, type Lang, pick } from '../../i18n/lang.ts'
import ArtMethods from './ArtMethods.tsx'
import { GD_GROUPS, artInGroup, type Choice } from './choices.ts'
import { GOODDAYS_PAGE_WORDS as W } from './words.ts'

/** The buttons for all cultures, one culture or one art, and what the choice weighs. */
export default function ArtPicker({ art, setArt, chosenGroup, arts, all, lang }: { art: Choice; setArt: (a: Choice) => void; chosenGroup: FamilyId | null; arts: ArtId[]; all: boolean; lang: Lang }) {
  const w = pick(W, lang)
  return (
    <>
      <div className="gd-arts">
        <button className={`person-chip${art === 'all' ? ' active' : ''}`} onClick={() => setArt('all')}>
          {w.allCulturesTogether}
        </button>
      </div>
      <div className="gd-cultures">
        {GD_GROUPS.filter((g) => g.gdArts.length > 1).map((g) => (
          <div key={g.id} className={`gd-culture-row${chosenGroup === g.id || g.gdArts.includes(art as ArtId) ? ' active' : ''}`}>
            <button className={`person-chip${art === `group:${g.id}` ? ' active' : ''}`} onClick={() => setArt(`group:${g.id}`)}>
              {tr(g.name, lang)}
              {g.native !== g.name.en && <span className="small"> {g.native}</span>} · {w.all(g.gdArts.length)}
            </button>
            {g.gdArts.map((a) => (
              <button key={a} className={`person-chip sub${art === a ? ' active' : ''}`} onClick={() => setArt(a)}>
                {artInGroup(a, lang)} <span className="small">{ART_NAMES[a].native}</span>
              </button>
            ))}
          </div>
        ))}
        <div className="gd-culture-row">
          {GD_GROUPS.filter((g) => g.gdArts.length === 1).map((g) => (
            <button key={g.id} className={`person-chip${art === g.gdArts[0] ? ' active' : ''}`} onClick={() => setArt(g.gdArts[0])}>
              {tr(g.name, lang)} <span className="small">{g.native}</span>
            </button>
          ))}
        </div>
      </div>
      {art === 'all' ? (
        <p className="small muted">
          {w.eachArtJudgesEvery}
        </p>
      ) : (
        <>
          {all && (
            <p className="small muted">
              {w.theArtsReadTogether(GD_GROUPS.find((x) => x.id === chosenGroup)?.name.en, (() => { const g = GD_GROUPS.find((x) => x.id === chosenGroup); return g ? tr(g.name, lang) : '' })())}
            </p>
          )}
          <ArtMethods arts={arts} lang={lang} />
        </>
      )}
    </>
  )
}
