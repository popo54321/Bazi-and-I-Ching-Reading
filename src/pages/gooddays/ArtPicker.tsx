import type { ArtId } from '../../arts/types'
import { ART_NAMES } from '../../calendar/gooddays/types'
import type { FamilyId } from '../../systems/groups'
import { tr, type Lang } from '../../i18n/lang'
import { tFor } from '../../core/text'
import ArtMethods from './ArtMethods'
import { GD_GROUPS, artInGroup, type Choice } from './choices'

/** The buttons for all cultures, one culture or one art, and what the choice weighs. */
export default function ArtPicker({ art, setArt, chosenGroup, arts, all, lang }: { art: Choice; setArt: (a: Choice) => void; chosenGroup: FamilyId | null; arts: ArtId[]; all: boolean; lang: Lang }) {
  const T = tFor(lang)
  return (
    <>
      <div className="gd-arts">
        <button className={`person-chip${art === 'all' ? ' active' : ''}`} onClick={() => setArt('all')}>
          {T('All cultures together', 'ทุกวัฒนธรรมรวมกัน')}
        </button>
      </div>
      <div className="gd-cultures">
        {GD_GROUPS.filter((g) => g.gdArts.length > 1).map((g) => (
          <div key={g.id} className={`gd-culture-row${chosenGroup === g.id || g.gdArts.includes(art as ArtId) ? ' active' : ''}`}>
            <button className={`person-chip${art === `group:${g.id}` ? ' active' : ''}`} onClick={() => setArt(`group:${g.id}`)}>
              {tr(g.name, lang)}
              {g.native !== g.name.en && <span className="small"> {g.native}</span>} · {T(`all ${g.gdArts.length}`, `ทั้ง ${g.gdArts.length} ศาสตร์`)}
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
          {T(
              'Each art judges every day by its own classical day-choosing rules, grouped here by the culture it comes from. Days are ranked by how many arts call the day good, less how many say avoid. Open a day to see each art’s reasons and how its hours of the day rate. The arts often disagree; a day most of them accept is the safest choice.',
              'แต่ละศาสตร์ตัดสินทุกวันด้วยหลักเลือกวันแบบดั้งเดิมของตัวเอง และจัดกลุ่มตามวัฒนธรรมที่มา วันต่าง ๆ เรียงตามจำนวนศาสตร์ที่ว่าดี หักด้วยจำนวนที่ว่าควรเลี่ยง เปิดดูวันไหนก็ได้เพื่ออ่านเหตุผลของแต่ละศาสตร์และคะแนนของแต่ละช่วงเวลา ศาสตร์ต่าง ๆ มักเห็นไม่ตรงกัน วันที่ศาสตร์ส่วนใหญ่ยอมรับจึงปลอดภัยที่สุด',
          )}
        </p>
      ) : (
        <>
          {all && (
            <p className="small muted">
              {T(`The ${GD_GROUPS.find((x) => x.id === chosenGroup)?.name.en} arts, read together:`, `ศาสตร์กลุ่ม${(() => { const g = GD_GROUPS.find((x) => x.id === chosenGroup); return g ? tr(g.name, lang) : '' })()}อ่านรวมกัน:`)}
            </p>
          )}
          <ArtMethods arts={arts} lang={lang} />
        </>
      )}
    </>
  )
}
