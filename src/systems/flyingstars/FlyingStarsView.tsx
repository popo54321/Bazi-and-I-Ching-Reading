import { useMemo, useState } from 'react'
import NumberInput from '../../shared/NumberInput'
import type { ChartResult } from '../../chart/engine/chart'
import { activePerson, usePeople } from '../../people/people'
import ReadingView from '../../reading/ReadingView'
import CopyText from '../CopyText'
import { solarYearMonth } from '../ninestar/ninestar'
import {
  BAD_MANSIONS,
  GOOD_MANSIONS,
  kuaProfile,
  monthOverlay,
  mountainAt,
  mountainLabel,
  natalChart,
  norm,
  periodOfYear,
  periodStart,
  ROWS,
  timely,
  yearOverlay,
  type KuaProfile,
  type MansionStar,
  type Palace,
  type Star,
} from './flyingstars'
import { MountainRing, NatalGrid } from './FsGrid'
import { homeChart, loadHomes, newHomeId, readSectors, saveHomes, visitNote, type Home, type Sector } from './home'
import { chartSummary, flyingStarsReading, flyingStarsText } from './reading'
import { PALACE_ZH } from './texts'
import { FLYINGSTARS_WORDS } from './words'
import { pick, tr, useLang } from '../../i18n/lang'
import './flyingstars.css'

const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as Star[]

export default function FlyingStarsView({ chart: base, name }: { chart: ChartResult; name?: string }) {
  const [lang] = useLang()
  const people = usePeople()
  const personId = activePerson(people).id
  const [today] = useState(() => new Date())
  const solarYear = useMemo(() => solarYearMonth(base.utcMillis).year, [base])
  const gender = base.input.gender
  const kua = useMemo(() => kuaProfile(solarYear, gender), [solarYear, gender])

  const [homesState, setHomesState] = useState<{ id: string; homes: Home[] }>(() => ({ id: personId, homes: loadHomes(personId) }))
  const homes = homesState.id === personId ? homesState.homes : loadHomes(personId)
  if (homesState.id !== personId) setHomesState({ id: personId, homes })
  const setHomes = (hs: Home[]) => {
    setHomesState({ id: personId, homes: hs })
    saveHomes(personId, hs)
  }
  const [editing, setEditing] = useState<Home | null>(null)
  const [openId, setOpenId] = useState<string | null>(null)
  const open = homes.find((h) => h.id === openId) ?? homes[0]

  const reading = useMemo(() => flyingStarsReading({ kua, homes, today }, lang), [kua, homes, today, lang])
  const text = useMemo(() => flyingStarsText({ kua, homes, today }, name), [kua, homes, today, name])

  return (
    <>
      <section className="card fs-chart">
        <h2>玄空飛星 · {tr({ en: 'Feng shui Flying Stars', th: 'ฮวงจุ้ยดาวเหิน' })}</h2>
        <p className="small muted">
          {tr({
            en: 'Two classical schools work together here. Eight Mansions (八宅) gives your personal Gua number (命卦) and your good and bad directions from your birth year. Flying Stars (玄空飛星, Xuan Kong) reads your home from the way it faces and when it was built or moved into, and shows how each year and month changes it.',
            th: 'หน้านี้ใช้ตำราสองสำนักร่วมกัน สำนักแปดทิศ (八宅) ให้เลขกัว (命卦) และทิศดีทิศร้ายประจำตัวจากปีเกิด ส่วนดาวเหิน (玄空飛星) อ่านบ้านจากทิศที่หน้าบ้านหันไปและช่วงที่สร้างหรือย้ายเข้า แล้วบอกว่าแต่ละปีแต่ละเดือนบ้านเปลี่ยนไปอย่างไร',
          })}
        </p>
        <div className="fs-kua">
          <KuaBody kua={kua} />
        </div>
      </section>

      <section className="card fs-homes">
        <h3>{tr({ en: 'Your homes', th: 'บ้านของคุณ' })} 宅</h3>
        <p className="small muted">{tr({ en: 'Save the places you spend time in, such as home and office. They are kept in this browser for this person only.', th: 'บันทึกที่ที่คุณใช้เวลาอยู่ เช่น บ้านและที่ทำงาน ข้อมูลเก็บไว้ในเบราว์เซอร์นี้ เฉพาะของคนนี้เท่านั้น' })}</p>
        <div className="fs-home-tabs">
          {homes.map((h) => (
            <button key={h.id} className={`person-chip${open?.id === h.id ? ' active' : ''}`} onClick={() => setOpenId(h.id)}>
              {h.name}
            </button>
          ))}
          <button className="person-chip" onClick={() => setEditing({ id: newHomeId(), name: homes.length ? tr({ en: 'Office', th: 'ที่ทำงาน' }) : tr({ en: 'Home', th: 'บ้าน' }), facing: 180, period: periodOfYear(solarYearMonth(today.getTime()).year) })}>
            + {tr({ en: 'Add a home', th: 'เพิ่มบ้าน' })}
          </button>
        </div>
        {editing && (
          <HomeForm
            key={editing.id}
            home={editing}
            onCancel={() => setEditing(null)}
            onSave={(h) => {
              const exists = homes.some((x) => x.id === h.id)
              setHomes(exists ? homes.map((x) => (x.id === h.id ? h : x)) : [...homes, h])
              setOpenId(h.id)
              setEditing(null)
            }}
          />
        )}
        {open && !editing && (
          <HomeChart
            key={open.id}
            home={open}
            kua={kua}
            today={today}
            onEdit={() => setEditing(open)}
            onDelete={() => {
              if (!confirm(tr({ en: `Remove ${open.name}?`, th: `ลบ ${open.name} ใช่ไหม` }))) return
              setHomes(homes.filter((h) => h.id !== open.id))
              setOpenId(null)
            }}
          />
        )}
      </section>

      <ReadingView reading={reading} title={tr({ en: 'Profile reading', th: 'คำทำนายดวงกำเนิด' })} />
      <CopyText text={text} />
    </>
  )
}

function KuaBody({ kua }: { kua: KuaProfile }) {
  const [lang] = useLang()
  const w = pick(FLYINGSTARS_WORDS, lang)
  const th = lang === 'th'
  const at = (p: Palace): MansionStar | undefined => (Object.entries(kua.dirs).find(([, v]) => v === p)?.[0] as MansionStar | undefined)
  return (
    <div className="fs-kua-body">
      <div>
        <p className="fs-big">
          {tr({ en: 'Gua', th: 'เลขกัว' })} <b>{kua.kua}</b> <span className="cn">{w.kua[kua.kua].trigram}</span> · {th ? `กลุ่ม${w.group[kua.group]}` : `${kua.group} group`}
        </p>
        <p className="small">
          {th
            ? `ปีสุริยคติ ${kua.solarYear} นับแบบ${kua.gender === 'male' ? 'ผู้ชาย' : 'ผู้หญิง'}${kua.raw === 5 ? ` (เลข 5 กลายเป็น ${kua.kua} สำหรับ${kua.gender === 'male' ? 'ผู้ชาย' : 'ผู้หญิง'} ตามหลักที่ใช้ทั่วไป บางสำนักต่างออกไป)` : ''}`
            : `Solar year ${kua.solarYear}, ${kua.gender} count${kua.raw === 5 ? ` (5 becomes ${kua.kua} for ${kua.gender === 'male' ? 'men' : 'women'}, the usual rule; some schools differ)` : ''}.`}
        </p>
        <ul className="small fs-mansions">
          {GOOD_MANSIONS.map((m) => (
            <li key={m} className="good-text">
              <b className="cn">{w.mansion[m].zh}</b> {w.mansion[m].en}: {w.palace[kua.dirs[m]]}
            </li>
          ))}
          {BAD_MANSIONS.map((m) => (
            <li key={m} className="bad-text">
              <b className="cn">{w.mansion[m].zh}</b> {w.mansion[m].en}: {w.palace[kua.dirs[m]]}
            </li>
          ))}
        </ul>
      </div>
      <div className="fs-sgrid fs-kgrid" aria-label={tr({ en: 'Your directions, south at the top', th: 'ทิศของคุณ ทิศใต้อยู่ด้านบน' })}>
        {ROWS.flat().map((p) => {
          const m = at(p)
          const good = m && GOOD_MANSIONS.includes(m)
          return (
            <div key={p} className={`fs-scell${m ? (good ? ' good' : ' bad') : ''}`}>
              <span className="fs-dir">{p === 'C' ? '' : w.palace[p]}</span>
              {m ? <b className="cn">{w.mansion[m].zh}</b> : <b>{kua.kua}</b>}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function HomeForm({ home, onSave, onCancel }: { home: Home; onSave: (h: Home) => void; onCancel: () => void }) {
  const [lang] = useLang()
  const w = pick(FLYINGSTARS_WORDS, lang)
  const th = lang === 'th'
  const [h, setH] = useState<Home>(home)
  const [yearText, setYearText] = useState(home.year ? String(home.year) : '')
  const facing = norm(Number.isFinite(h.facing) ? h.facing : 0)
  const c = natalChart(h.period, facing)
  const fm = mountainAt(facing)
  const off = Math.abs(Math.round(c.offset * 10) / 10)
  const label = (m: typeof fm) => (th ? `${w.palace[m.palace]} ${(m.index % 3) + 1}` : `${m.pinyin}, ${mountainLabel(m)}`)
  return (
    <div className="fs-form">
      <div className="controls">
        <label>
          {tr({ en: 'Name', th: 'ชื่อ' })}
          <input value={h.name} onChange={(e) => setH({ ...h, name: e.target.value })} />
        </label>
        <label>
          {tr({ en: 'Facing (compass degrees)', th: 'ทิศหน้าบ้าน (องศาเข็มทิศ)' })}
          <NumberInput min={0} max={359.9} step={0.5} size={6} value={h.facing} onValue={(facing) => setH({ ...h, facing })} />
        </label>
        <label className="wide">
          &nbsp;
          <input type="range" min={0} max={359.5} step={0.5} value={facing} onChange={(e) => setH({ ...h, facing: Number(e.target.value) })} aria-label={tr({ en: 'Facing degrees', th: 'องศาหน้าบ้าน' })} />
        </label>
        <label>
          {tr({ en: 'Year built or moved in', th: 'ปีที่สร้างหรือย้ายเข้า' })}
          <input
            type="text"
            inputMode="numeric"
            placeholder={tr({ en: 'e.g. 2019', th: 'เช่น 2019' })}
            value={yearText}
            onChange={(e) => {
              const t = e.target.value.replace(/\D/g, '').slice(0, 4)
              setYearText(t)
              const y = Number(t)
              if (y > 1000 && y < 3000) setH({ ...h, year: y, period: periodOfYear(y) })
            }}
          />
        </label>
        <label>
          {tr({ en: 'Period', th: 'ยุค' })} 元運
          <select value={h.period} onChange={(e) => setH({ ...h, period: Number(e.target.value) as Star })}>
            {PERIODS.map((p) => {
              const s = periodStart(p, h.year ?? 2030)
              return (
                <option key={p} value={p}>
                  {th ? `ยุค ${p}: ${s} ถึง ${s + 19}` : `Period ${p}: ${s} to ${s + 19}`}
                </option>
              )
            })}
          </select>
        </label>
      </div>
      <div className="fs-form-body">
        <MountainRing facing={facing} />
        <div className="small">
          {th ? (
            <p>
              หน้าบ้าน <b>{Math.round(facing * 10) / 10}°</b> อยู่ในทิศย่อย <b className="cn">{fm.zh}</b> ({label(fm)}) หลังบ้านอยู่ที่ <b className="cn">{c.sitting.zh}</b> ({label(c.sitting)}) คือ <b className="cn">{c.sitting.zh}山{c.facing.zh}向</b>
            </p>
          ) : (
            <p>
              Facing <b>{Math.round(facing * 10) / 10}°</b> is in <b className="cn">{fm.zh}</b> ({label(fm)}, {w.palace[fm.palace]}). The back sits in <b className="cn">{c.sitting.zh}</b> ({label(c.sitting)}): <b className="cn">{c.sitting.zh}山{c.facing.zh}向</b>.
            </p>
          )}
          <p>
            {th
              ? c.method === 'replacement'
                ? `ห่างจากกึ่งกลางของ ${fm.zh} ${off}° เอียงไปทาง ${c.leansTo.zh} จึงใช้ผังแทนดาว (替卦)`
                : `ห่างจากกึ่งกลางของ ${fm.zh} ${off}° จึงใช้ผังปกติ (下卦)`
              : c.method === 'replacement'
                ? `${off}° from the middle of ${fm.zh}, leaning to ${c.leansTo.zh}: the replacement chart (替卦) is used.`
                : `${off}° from the middle of ${fm.zh}: the normal chart (下卦) is used.`}
            {c.voidLine && (th ? ` ทิศนี้อยู่บนเส้นแบ่งทิศย่อย (${c.voidLine === 'major' ? '大空亡' : '小空亡'}) ควรวัดใหม่` : ` This is on the line between mountains (${c.voidLine === 'major' ? '大空亡' : '小空亡'}): measure again.`)}
          </p>
          <p className="muted">
            {tr({
              en: "How to measure: stand outside the main door (or at the front of the building; for a flat, use the building's main face or your balcony side, as your teacher prefers) and point a compass straight out, away from the house. Take a few readings away from cars and metal. The facing is the side with the most light, view or activity, usually the main door side. The period is when the home was built, or when you moved in; some teachers also reset it after a major renovation. Years change at 立春, about 4 February.",
              th: 'วิธีวัด: ยืนนอกประตูหลัก (หรือหน้าอาคาร ถ้าเป็นคอนโดให้ใช้ด้านหน้าหลักของอาคารหรือด้านระเบียง ตามที่อาจารย์ของคุณแนะนำ) แล้วถือเข็มทิศชี้ตรงออกไปจากบ้าน วัดหลาย ๆ ครั้งให้ห่างจากรถและโลหะ ทิศหน้าบ้านคือด้านที่มีแสง วิว หรือความเคลื่อนไหวมากที่สุด มักเป็นด้านประตูหลัก ยุคนับจากปีที่สร้างบ้านหรือปีที่ย้ายเข้า บางอาจารย์นับใหม่หลังรีโนเวตใหญ่ ปีเปลี่ยนที่ 立春 ราว 4 กุมภาพันธ์',
            })}
          </p>
        </div>
      </div>
      <div className="fs-form-buttons">
        <button className="btn" onClick={() => onSave({ ...h, name: h.name.trim() || tr({ en: 'Home', th: 'บ้าน' }), facing })}>{tr({ en: 'Save', th: 'บันทึก' })}</button>{' '}
        <button className="btn secondary" onClick={onCancel}>{tr({ en: 'Cancel', th: 'ยกเลิก' })}</button>
      </div>
    </div>
  )
}

function HomeChart({ home, kua, today, onEdit, onDelete }: { home: Home; kua: KuaProfile; today: Date; onEdit: () => void; onDelete: () => void }) {
  const [lang] = useLang()
  const w = pick(FLYINGSTARS_WORDS, lang)
  const th = lang === 'th'
  const c = useMemo(() => homeChart(home), [home])
  const sectors = useMemo(() => readSectors(c, lang), [c, lang])
  const now = solarYearMonth(today.getTime())
  const yo = yearOverlay(now.year)
  const mo = monthOverlay(now.year, now.month)
  const [showYear, setShowYear] = useState(true)
  const [showMonth, setShowMonth] = useState(false)
  const [sel, setSel] = useState<Palace>(c.facing.palace)
  const s = sectors.find((x) => x.palace === sel)!
  const mansion = Object.entries(kua.dirs).find(([, v]) => v === sel)?.[0] as MansionStar | undefined
  const said = (st: Star, state: Sector['mountainState']) => (timely(state) ? w.starFs[st].timely : w.starFs[st].untimely)
  const visits = (b: Star, a: typeof yo.afflictions, kind: 'year' | 'month') => visitNote(c, sel, b, a, kind, lang).map((n) => (th ? ` · ${n}` : `; ${n}`)).join('')
  const dot = th ? '' : '.'
  return (
    <div className="fs-home">
      <p>
        <b>{chartSummary(c, lang)}</b>{' '}
        <button className="link" onClick={onEdit}>{tr({ en: 'edit', th: 'แก้ไข' })}</button> · <button className="link" onClick={onDelete}>{tr({ en: 'remove', th: 'ลบ' })}</button>
      </p>
      {c.formations.length > 0 && (
        <p className="fs-forms">
          {c.formations.map((f) => (
            <span key={f} className={`fs-form-tag ${w.formation[f].good === false ? 'bad' : 'good'}`} title={w.formation[f].text}>
              {w.formation[f].zh} {w.formation[f].en}
            </span>
          ))}
        </p>
      )}
      <div className="fs-home-body">
        <div>
          <NatalGrid chart={c} sectors={sectors} year={showYear ? yo.board : undefined} month={showMonth ? mo.board : undefined} selected={sel} onPick={setSel} />
          <p className="small">
            <label><input type="checkbox" checked={showYear} onChange={(e) => setShowYear(e.target.checked)} /> {th ? `ปี ${now.year} (ป)` : `year ${now.year} (Y)`}</label>{' '}
            <label><input type="checkbox" checked={showMonth} onChange={(e) => setShowMonth(e.target.checked)} /> {th ? `เดือน ${mo.afflictions.branch} (ด)` : `month ${mo.afflictions.branch} (M)`}</label>
          </p>
        </div>
        <div className="fs-sector small">
          <h4>
            {sel === 'C' ? tr({ en: 'Centre', th: 'ตรงกลาง' }) : w.palace[sel]} <span className="cn">{PALACE_ZH[sel]}</span>
            {sel === c.facing.palace ? tr({ en: ' · front (facing)', th: ' · หน้าบ้าน' }) : sel === c.sitting.palace ? tr({ en: ' · back (sitting)', th: ' · หลังบ้าน' }) : ''}
          </h4>
          <p>
            {tr({ en: 'Mountain star', th: 'ดาวภูเขา' })} <b>{s.mountain}</b> ({w.starFs[s.mountain].zh}, {w.timeliness[s.mountainState].zh} {w.timeliness[s.mountainState].en}) · {tr({ en: 'facing star', th: 'ดาวหน้าบ้าน' })} <b>{s.facing}</b> ({w.starFs[s.facing].zh}, {w.timeliness[s.facingState].zh} {w.timeliness[s.facingState].en}) · {tr({ en: 'base', th: 'ดาวยุค' })} {s.base}
          </p>
          <p>{s.pair}{dot}</p>
          <p>{tr({ en: 'People and health', th: 'คนและสุขภาพ' })}: {said(s.mountain, s.mountainState)}{dot}</p>
          <p>{tr({ en: 'Money and activity', th: 'เงินและความเคลื่อนไหว' })}: {said(s.facing, s.facingState)}{dot}</p>
          {s.suits.length > 0 && <p><b>{tr({ en: 'Suits:', th: 'เหมาะกับ:' })}</b> {th ? w.list(s.suits) : `${s.suits.join('; ')}.`}</p>}
          {s.cures.map((x) => <p key={x}><b>{tr({ en: 'Balance:', th: 'ปรับสมดุล:' })}</b> {x}</p>)}
          {mansion && (
            <p>
              <b>{tr({ en: 'For you (八宅):', th: 'สำหรับคุณ (八宅):' })}</b>{' '}
              {th ? `ทิศนี้คือทิศ ${w.mansion[mansion].zh} ${w.mansion[mansion].en} ของคุณ ${w.mansion[mansion].text}` : `this is your ${w.mansion[mansion].zh} ${w.mansion[mansion].en} direction, ${w.mansion[mansion].text}.`}
            </p>
          )}
          {sel !== 'C' && (
            <p>
              <b>{tr({ en: 'This year:', th: 'ปีนี้:' })}</b> {tr({ en: 'star', th: 'ดาว' })} {yo.board[sel]}{visits(yo.board[sel], yo.afflictions, 'year')}{dot} <b>{tr({ en: 'This month:', th: 'เดือนนี้:' })}</b> {tr({ en: 'star', th: 'ดาว' })} {mo.board[sel]}{visits(mo.board[sel], mo.afflictions, 'month')}{dot}
            </p>
          )}
        </div>
      </div>
      <p className="small muted">
        {tr({
          en: 'South is at the top, as on Chinese charts and the Nine Star boards. In each square the mountain star (山星, people and health) is top left, the facing star (向星, money) top right and the base star (運星) below. Click a square for its reading. Green squares are the strongest, red the weakest.',
          th: 'ทิศใต้อยู่ด้านบน เหมือนผังจีนและผังดาวเก้าดวง ในแต่ละช่อง ดาวภูเขา (山星 คนและสุขภาพ) อยู่มุมซ้ายบน ดาวหน้าบ้าน (向星 เงิน) อยู่มุมขวาบน และดาวยุค (運星) อยู่ด้านล่าง กดที่ช่องเพื่ออ่านคำทำนาย ช่องสีเขียวแข็งที่สุด ช่องสีแดงอ่อนที่สุด',
        })}
      </p>
    </div>
  )
}
