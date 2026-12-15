import { useMemo, useState } from 'react'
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
  yearOverlay,
  type KuaProfile,
  type MansionStar,
  type Palace,
  type Star,
} from './flyingstars'
import { MountainRing, NatalGrid } from './FsGrid'
import { homeChart, loadHomes, newHomeId, readSectors, saveHomes, visitNote, type Home } from './home'
import { chartSummary, flyingStarsReading, flyingStarsText } from './reading'
import { FORMATION_TEXT, KUA_TEXT, MANSION_TEXT, PALACE_EN, PALACE_ZH, STAR_FS, TIMELINESS_TEXT } from './texts'
import './flyingstars.css'

const GENDER_KEY = 'bazi.flyingstars.gender.v1'
const PERIODS = [1, 2, 3, 4, 5, 6, 7, 8, 9] as Star[]

function useGenderChoice(personId: string, fixed: 'male' | 'female' | null): ['male' | 'female' | null, (g: 'male' | 'female') => void] {
  const [map, setMap] = useState<Record<string, 'male' | 'female'>>(() => {
    try {
      return JSON.parse(localStorage.getItem(GENDER_KEY) ?? '{}')
    } catch {
      return {}
    }
  })
  const set = (g: 'male' | 'female') => {
    const n = { ...map, [personId]: g }
    setMap(n)
    localStorage.setItem(GENDER_KEY, JSON.stringify(n))
  }
  return [fixed ?? map[personId] ?? null, set]
}

export default function FlyingStarsView({ chart: base, name }: { chart: ChartResult; name?: string }) {
  const people = usePeople()
  const personId = activePerson(people).id
  const [today] = useState(() => new Date())
  const solarYear = useMemo(() => solarYearMonth(base.utcMillis).year, [base])
  const fixed = base.input.gender === 'male' || base.input.gender === 'female' ? base.input.gender : null
  const [gender, setGender] = useGenderChoice(personId, fixed)
  const kua = useMemo(() => (gender ? kuaProfile(solarYear, gender) : null), [solarYear, gender])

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

  const reading = useMemo(() => flyingStarsReading({ kua, homes, today }), [kua, homes, today])
  const text = useMemo(() => flyingStarsText({ kua, homes, today }, name), [kua, homes, today, name])

  return (
    <>
      <section className="card fs-chart">
        <h2>玄空飛星 · Feng shui Flying Stars</h2>
        <p className="small muted">
          Two classical schools work together here. Eight Mansions (八宅) gives your personal Gua number (命卦) and your good and bad directions from your birth year. Flying Stars (玄空飛星, Xuan Kong) reads your home from the way it faces and when it was built or moved into, and shows how each year and month changes it.
        </p>
        <KuaCard kua={kua} fixed={!!fixed} onGender={setGender} solarYear={solarYear} />
      </section>

      <section className="card fs-homes">
        <h3>Your homes 宅</h3>
        <p className="small muted">Save the places you spend time in, such as home and office. They are kept in this browser for this person only.</p>
        <div className="fs-home-tabs">
          {homes.map((h) => (
            <button key={h.id} className={`person-chip${open?.id === h.id ? ' active' : ''}`} onClick={() => setOpenId(h.id)}>
              {h.name}
            </button>
          ))}
          <button className="person-chip" onClick={() => setEditing({ id: newHomeId(), name: homes.length ? 'Office' : 'Home', facing: 180, period: periodOfYear(solarYearMonth(today.getTime()).year) })}>
            + Add a home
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
              if (!confirm(`Remove ${open.name}?`)) return
              setHomes(homes.filter((h) => h.id !== open.id))
              setOpenId(null)
            }}
          />
        )}
      </section>

      <ReadingView reading={reading} title="Profile reading" />
      <CopyText text={text} label="Copy chart data" />
    </>
  )
}

function KuaCard({ kua, fixed, onGender, solarYear }: { kua: KuaProfile | null; fixed: boolean; onGender: (g: 'male' | 'female') => void; solarYear: number }) {
  if (!kua || !fixed) {
    return (
      <div className="fs-kua">
        <p>
          The Gua number counts differently for men and women. Use the{' '}
          <select value={kua?.gender ?? ''} onChange={(e) => onGender(e.target.value as 'male' | 'female')}>
            <option value="" disabled>choose</option>
            <option value="male">male</option>
            <option value="female">female</option>
          </select>{' '}
          count (solar birth year {solarYear}).
        </p>
        {kua && <KuaBody kua={kua} />}
      </div>
    )
  }
  return (
    <div className="fs-kua">
      <KuaBody kua={kua} />
    </div>
  )
}

function KuaBody({ kua }: { kua: KuaProfile }) {
  const at = (p: Palace): MansionStar | undefined => (Object.entries(kua.dirs).find(([, v]) => v === p)?.[0] as MansionStar | undefined)
  return (
    <div className="fs-kua-body">
      <div>
        <p className="fs-big">
          Gua <b>{kua.kua}</b> <span className="cn">{KUA_TEXT[kua.kua].trigram}</span> · {kua.group} group
        </p>
        <p className="small">
          Solar year {kua.solarYear}, {kua.gender} count{kua.raw === 5 ? ` (5 becomes ${kua.kua} for ${kua.gender === 'male' ? 'men' : 'women'}, the usual rule; some schools differ)` : ''}.
        </p>
        <ul className="small fs-mansions">
          {GOOD_MANSIONS.map((m) => (
            <li key={m} className="good-text">
              <b className="cn">{MANSION_TEXT[m].zh}</b> {MANSION_TEXT[m].en}: {PALACE_EN[kua.dirs[m]]}
            </li>
          ))}
          {BAD_MANSIONS.map((m) => (
            <li key={m} className="bad-text">
              <b className="cn">{MANSION_TEXT[m].zh}</b> {MANSION_TEXT[m].en}: {PALACE_EN[kua.dirs[m]]}
            </li>
          ))}
        </ul>
      </div>
      <div className="fs-sgrid fs-kgrid" aria-label="Your directions, south at the top">
        {ROWS.flat().map((p) => {
          const m = at(p)
          const good = m && GOOD_MANSIONS.includes(m)
          return (
            <div key={p} className={`fs-scell${m ? (good ? ' good' : ' bad') : ''}`}>
              <span className="fs-dir">{p === 'C' ? '' : PALACE_EN[p]}</span>
              {m ? <b className="cn">{MANSION_TEXT[m].zh}</b> : <b>{kua.kua}</b>}
            </div>
          )
        })}
      </div>
    </div>
  )
}

function HomeForm({ home, onSave, onCancel }: { home: Home; onSave: (h: Home) => void; onCancel: () => void }) {
  const [h, setH] = useState<Home>(home)
  const [yearText, setYearText] = useState(home.year ? String(home.year) : '')
  const facing = norm(Number.isFinite(h.facing) ? h.facing : 0)
  const c = natalChart(h.period, facing)
  const fm = mountainAt(facing)
  return (
    <div className="fs-form">
      <div className="controls">
        <label>
          Name
          <input value={h.name} onChange={(e) => setH({ ...h, name: e.target.value })} />
        </label>
        <label>
          Facing (compass degrees)
          <input type="number" min={0} max={359.9} step={0.5} value={h.facing} onChange={(e) => setH({ ...h, facing: Number(e.target.value) })} />
        </label>
        <label className="wide">
          &nbsp;
          <input type="range" min={0} max={359.5} step={0.5} value={facing} onChange={(e) => setH({ ...h, facing: Number(e.target.value) })} aria-label="Facing degrees" />
        </label>
        <label>
          Year built or moved in
          <input
            type="number"
            placeholder="e.g. 2019"
            value={yearText}
            onChange={(e) => {
              setYearText(e.target.value)
              const y = Number(e.target.value)
              if (y > 1000 && y < 3000) setH({ ...h, year: y, period: periodOfYear(y) })
            }}
          />
        </label>
        <label>
          Period 元運
          <select value={h.period} onChange={(e) => setH({ ...h, period: Number(e.target.value) as Star })}>
            {PERIODS.map((p) => {
              const s = periodStart(p, h.year ?? 2030)
              return (
                <option key={p} value={p}>
                  Period {p}: {s} to {s + 19}
                </option>
              )
            })}
          </select>
        </label>
      </div>
      <div className="fs-form-body">
        <MountainRing facing={facing} />
        <div className="small">
          <p>
            Facing <b>{Math.round(facing * 10) / 10}°</b> is in <b className="cn">{fm.zh}</b> ({fm.pinyin}, {mountainLabel(fm)}, {PALACE_EN[fm.palace]}). The back sits in <b className="cn">{c.sitting.zh}</b> ({c.sitting.pinyin}, {mountainLabel(c.sitting)}): <b className="cn">{c.sitting.zh}山{c.facing.zh}向</b>.
          </p>
          <p>
            {c.method === 'replacement' ? `${Math.abs(Math.round(c.offset * 10) / 10)}° from the middle of ${fm.zh}, leaning to ${c.leansTo.zh}: the replacement chart (替卦) is used.` : `${Math.abs(Math.round(c.offset * 10) / 10)}° from the middle of ${fm.zh}: the normal chart (下卦) is used.`}
            {c.voidLine && ` This is on the line between mountains (${c.voidLine === 'major' ? '大空亡' : '小空亡'}): measure again.`}
          </p>
          <p className="muted">
            How to measure: stand outside the main door (or at the front of the building, for a flat use the building's main face or your balcony side, as your teacher prefers) and point a compass straight out, away from the house. Take a few readings away from cars and metal. The facing is the side with the most light, view or activity, usually the main door side. The period is when the home was built, or when you moved in; some teachers also reset it after a major renovation. Years change at 立春, about 4 February.
          </p>
        </div>
      </div>
      <div className="fs-form-buttons">
        <button className="btn" onClick={() => onSave({ ...h, name: h.name.trim() || 'Home', facing })}>Save</button>{' '}
        <button className="btn secondary" onClick={onCancel}>Cancel</button>
      </div>
    </div>
  )
}

function HomeChart({ home, kua, today, onEdit, onDelete }: { home: Home; kua: KuaProfile | null; today: Date; onEdit: () => void; onDelete: () => void }) {
  const c = useMemo(() => homeChart(home), [home])
  const sectors = useMemo(() => readSectors(c), [c])
  const now = solarYearMonth(today.getTime())
  const yo = yearOverlay(now.year)
  const mo = monthOverlay(now.year, now.month)
  const [showYear, setShowYear] = useState(true)
  const [showMonth, setShowMonth] = useState(false)
  const [pick, setPick] = useState<Palace>(c.facing.palace)
  const s = sectors.find((x) => x.palace === pick)!
  const mansion = kua ? (Object.entries(kua.dirs).find(([, v]) => v === pick)?.[0] as MansionStar | undefined) : undefined
  return (
    <div className="fs-home">
      <p>
        <b>{chartSummary(c)}</b>{' '}
        <button className="link" onClick={onEdit}>edit</button> · <button className="link" onClick={onDelete}>remove</button>
      </p>
      {c.formations.length > 0 && (
        <p className="fs-forms">
          {c.formations.map((f) => (
            <span key={f} className={`fs-form-tag ${FORMATION_TEXT[f].good === false ? 'bad' : 'good'}`} title={FORMATION_TEXT[f].text}>
              {FORMATION_TEXT[f].zh} {FORMATION_TEXT[f].en}
            </span>
          ))}
        </p>
      )}
      <div className="fs-home-body">
        <div>
          <NatalGrid chart={c} sectors={sectors} year={showYear ? yo.board : undefined} month={showMonth ? mo.board : undefined} selected={pick} onPick={setPick} />
          <p className="small">
            <label><input type="checkbox" checked={showYear} onChange={(e) => setShowYear(e.target.checked)} /> year {now.year} (Y)</label>{' '}
            <label><input type="checkbox" checked={showMonth} onChange={(e) => setShowMonth(e.target.checked)} /> month {mo.afflictions.branch} (M)</label>
          </p>
        </div>
        <div className="fs-sector small">
          <h4>
            {pick === 'C' ? 'Centre' : PALACE_EN[pick]} <span className="cn">{PALACE_ZH[pick]}</span>
            {pick === c.facing.palace ? ' · front (facing)' : pick === c.sitting.palace ? ' · back (sitting)' : ''}
          </h4>
          <p>
            Mountain star <b>{s.mountain}</b> ({STAR_FS[s.mountain].zh}, {TIMELINESS_TEXT[s.mountainState].zh} {TIMELINESS_TEXT[s.mountainState].en}) · facing star <b>{s.facing}</b> ({STAR_FS[s.facing].zh}, {TIMELINESS_TEXT[s.facingState].zh} {TIMELINESS_TEXT[s.facingState].en}) · base {s.base}
          </p>
          <p>{s.pair}.</p>
          <p>People and health: {s.mountainState === 'prosperous' || s.mountainState === 'growing' ? STAR_FS[s.mountain].timely : STAR_FS[s.mountain].untimely}.</p>
          <p>Money and activity: {s.facingState === 'prosperous' || s.facingState === 'growing' ? STAR_FS[s.facing].timely : STAR_FS[s.facing].untimely}.</p>
          {s.suits.length > 0 && <p><b>Suits:</b> {s.suits.join('; ')}.</p>}
          {s.cures.map((x) => <p key={x}><b>Balance:</b> {x}</p>)}
          {mansion && <p><b>For you (八宅):</b> this is your {MANSION_TEXT[mansion].zh} {MANSION_TEXT[mansion].en} direction, {MANSION_TEXT[mansion].text}.</p>}
          {pick !== 'C' && (
            <p>
              <b>This year:</b> star {yo.board[pick]}{visitNote(c, pick, yo.board[pick], yo.afflictions).map((n) => `; ${n}`).join('')}. <b>This month:</b> star {mo.board[pick]}{visitNote(c, pick, mo.board[pick], mo.afflictions, 'month').map((n) => `; ${n}`).join('')}.
            </p>
          )}
        </div>
      </div>
      <p className="small muted">
        South is at the top, as on Chinese charts and the Nine Star boards. In each square the mountain star (山星, people and health) is top left, the facing star (向星, money) top right and the base star (運星) below. Click a square for its reading. Green squares are the strongest, red the weakest.
      </p>
    </div>
  )
}
