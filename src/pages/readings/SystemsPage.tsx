import { FAMILIES, groupInfo, groupText, type GroupId } from '../../systems/groups'
import { tr, useLang } from '../../i18n/lang'
import { systemText } from '../../systems/systems'
import { GROUP_THEME, groupThemeStyle, themeStyle } from '../../systems/themes'
import type { ArtId } from '../../arts/types'
import '../../people/people.css'
import '../../systems/themes.css'

export default function SystemsPage({ onPick, onPickGroup }: { onPick: (id: ArtId) => void; onPickGroup: (id: GroupId) => void }) {
  const [lang] = useLang()
  return (
    <section className="systems-page">
      <div className="card">
        <h2>{tr({ en: 'Choose a tradition', th: 'เลือกสายศาสตร์' })}</h2>
        <p className="muted">
          {tr({
            en: 'The arts are grouped by where they came from: the East Asian family (China, Korea, Japan), the Indian and Thai family, and the West. Arts of one tradition share their roots and often read the same thing in different ways, so each family opens on one page with a summary of where they agree.',
            th: 'ศาสตร์ต่างๆ จัดกลุ่มตามที่มา คือกลุ่มเอเชียตะวันออก (จีน เกาหลี ญี่ปุ่น) กลุ่มอินเดียและไทย และกลุ่มตะวันตก ศาสตร์ในสายเดียวกันมีรากร่วมกันและมักอ่านเรื่องเดียวกันคนละแบบ แต่ละกลุ่มจึงเปิดในหน้าเดียว พร้อมสรุปว่าตรงไหนที่ตรงกัน',
          })}
        </p>
      </div>
      {FAMILIES.map((f) => (
        <div key={f.id} className="systems-family">
          <h2 className="family-title">
            {tr(f.name)} <span className="native small">{f.native}</span>
          </h2>
      {f.groups.map((id) => groupText(groupInfo(id), lang)).map((g) => (
        <div key={g.id} className="systems-group">
          <header className="card group-head art-theme" style={groupThemeStyle(g.id)} data-art={GROUP_THEME[g.id]}>
            <h2>
              {g.name} {g.native !== g.name && <span className="native">{g.native}</span>}
            </h2>
            <p className="small">{g.origin}</p>
            <button className="btn" onClick={() => onPickGroup(g.id)}>
              {g.arts.length > 1 ? tr({ en: `Read the ${g.name} arts together`, th: `อ่านศาสตร์${g.name}ทั้งหมดด้วยกัน` }) : tr({ en: `Read ${g.name}`, th: `อ่านศาสตร์${g.name}` })}
            </button>
          </header>
          <div className="systems-grid">
            {g.arts.map((id) => systemText(id, lang)).map((s) => (
              <article key={s.id} className={`card system-card art-theme${s.ready ? '' : ' soon'}`} style={themeStyle(s.id)} data-art={s.id}>
                <h3>{s.name}</h3>
                <div className="native">{s.native}</div>
                <h4>{tr({ en: 'Origin', th: 'ที่มา' })}</h4>
                <p className="small">{s.origin}</p>
                <h4>{tr({ en: 'How it works', th: 'ทำงานอย่างไร' })}</h4>
                <p className="small">{s.how}</p>
                <h4>{tr({ en: 'Good at', th: 'เก่งเรื่อง' })}</h4>
                <ul className="small">{s.goodAt.map((x) => <li key={x}>{x}</li>)}</ul>
                <h4>{tr({ en: 'Limits', th: 'ข้อจำกัด' })}</h4>
                <ul className="small">{s.limits.map((x) => <li key={x}>{x}</li>)}</ul>
                <h4>{tr({ en: 'Needs', th: 'ต้องใช้' })}</h4>
                <p className="small">{s.needs}</p>
                <div style={{ marginTop: '0.6rem' }}>
                  {s.ready ? (
                    <button className="btn" onClick={() => onPick(s.id)}>
                      {tr({ en: `Read with ${s.name}`, th: `อ่านด้วย${s.name}` })}
                    </button>
                  ) : (
                    <span className="muted small">{tr({ en: 'Coming soon', th: 'เร็วๆ นี้' })}</span>
                  )}
                </div>
              </article>
            ))}
          </div>
        </div>
      ))}
        </div>
      ))}
    </section>
  )
}
