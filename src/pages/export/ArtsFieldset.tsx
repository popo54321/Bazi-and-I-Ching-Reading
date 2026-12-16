import { FAMILIES, familyArts } from '../../systems/groups.ts'
import { tr, type Lang, pick } from '../../i18n/lang.ts'
import { groupThemeStyle, themeStyle } from '../../systems/themes.ts'
import { ART_BASE } from '../../arts/registry.ts'
import type { ArtId } from '../../arts/types.ts'
import { ALL_ARTS } from './options.ts'
import { EXPORT_PAGE_WORDS as W } from './words.ts'

/** The arts to export: a button per culture, all or none, and a box per art. */
export default function ArtsFieldset({ arts, pickOnly, toggleArt, lang }: { arts: ArtId[]; pickOnly: (ids: ArtId[]) => void; toggleArt: (id: ArtId, on: boolean) => void; lang: Lang }) {
  const w = pick(W, lang)
  return (
    <fieldset className="export-fs">
      <legend>{w.arts}</legend>
      <div className="export-shortcuts">
        {FAMILIES.map((f) => (
          <button key={f.id} type="button" className="person-chip" style={groupThemeStyle(f.groups[0])} onClick={() => pickOnly(familyArts(f))} title={w.tickOnlyTheArts(tr(f.name, 'en'), tr(f.name, 'th'))}>
            {tr(f.name)} <span className="small">{f.native}</span>
          </button>
        ))}
        <button type="button" className="person-chip" onClick={() => pickOnly(ALL_ARTS)}>
          {w.all}
        </button>
        <button type="button" className="person-chip" onClick={() => pickOnly([])}>
          {w.noArts}
        </button>
      </div>
      <div className="export-arts">
        {ALL_ARTS.map((id) => (
          <label key={id} className={`export-art${arts.includes(id) ? ' on' : ''}`} style={themeStyle(id)}>
            <input type="checkbox" checked={arts.includes(id)} onChange={(e) => toggleArt(id, e.target.checked)} /> {lang === 'th' ? ART_BASE[id].names.exportTh : ART_BASE[id].names.exportLabel[0]} <span className="small">{ART_BASE[id].names.exportLabel[1]}</span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}
