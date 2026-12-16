import type { ArtId } from '../../arts/types'
import { tr, type Lang } from '../../i18n/lang'
import { ART_PLAIN, artMethod } from './artWords'
import { artInGroup } from './choices'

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
        <summary>{tr({ en: 'Details: how each art decides, in its own terms', th: 'รายละเอียด: หลักของแต่ละศาสตร์ในศัพท์ของศาสตร์นั้น' }, lang)}</summary>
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
