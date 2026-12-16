import type { ArtId } from '../../arts/types.ts'
import { tr, type Lang, pick } from '../../i18n/lang.ts'
import { ART_PLAIN, artMethod } from './artWords.ts'
import { artInGroup } from './choices.ts'
import { GOODDAYS_PAGE_WORDS as W } from './words.ts'

/** The plain words for the chosen arts, with each art's own terms under a Details toggle. */
export default function ArtMethods({ arts, lang }: { arts: ArtId[]; lang: Lang }) {
  const named = arts.length > 1
  return (
    <div className="small muted">
      {arts.map((a) => (
        <p key={a}>
          {named && <b>{artInGroup(a, lang)}: </b>}
          {tr(ART_PLAIN[a], lang)}
        </p>
      ))}
      <details className="tech">
        <summary>{pick(W, lang).detailsHowEachArt}</summary>
        {arts.map((a) => (
          <p key={a}>
            {named && <b>{artInGroup(a, lang)}: </b>}
            {artMethod(a, lang)}
          </p>
        ))}
      </details>
    </div>
  )
}
