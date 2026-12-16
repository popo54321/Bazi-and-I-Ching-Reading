import { FAMILIES, familyArts } from '../../systems/groups'
import { tr, type Lang } from '../../i18n/lang'
import { tFor } from '../../core/text'
import { groupThemeStyle, themeStyle } from '../../systems/themes'
import { ART_BASE } from '../../arts/registry'
import type { ArtId } from '../../arts/types'
import { ALL_ARTS } from './options'

/** The arts to export: a button per culture, all or none, and a box per art. */
export default function ArtsFieldset({ arts, pickOnly, toggleArt, lang }: { arts: ArtId[]; pickOnly: (ids: ArtId[]) => void; toggleArt: (id: ArtId, on: boolean) => void; lang: Lang }) {
  const t = tFor(lang)
  return (
    <fieldset className="export-fs">
      <legend>{t('Arts', 'ศาสตร์')}</legend>
      <div className="export-shortcuts">
        {FAMILIES.map((f) => (
          <button key={f.id} type="button" className="person-chip" style={groupThemeStyle(f.groups[0])} onClick={() => pickOnly(familyArts(f))} title={t(`Tick only the ${tr(f.name, 'en')} arts`, `ติ๊กเฉพาะศาสตร์กลุ่ม${tr(f.name, 'th')}`)}>
            {tr(f.name)} <span className="small">{f.native}</span>
          </button>
        ))}
        <button type="button" className="person-chip" onClick={() => pickOnly(ALL_ARTS)}>
          {t('All', 'ทั้งหมด')}
        </button>
        <button type="button" className="person-chip" onClick={() => pickOnly([])}>
          {t('None', 'ไม่เลือก')}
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
