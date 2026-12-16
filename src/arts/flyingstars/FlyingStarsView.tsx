import { useMemo, useState } from 'react'
import NumberInput from '../../shared/NumberInput'
import type { ChartResult } from '../../chart/engine/chart'
import { activePerson, usePeople } from '../../people/people'
import ReadingView from '../../reading/ReadingView'
import CopyText from '../../systems/CopyText'
import { solarYearMonth } from '../../core/luoshu'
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
import { homeChart, loadHomes, newHomeId, readSectors, saveHomes, visitKinds, type Home, type Sector } from './home'
import { chartSummary, flyingStarsReading, flyingStarsText } from './reading'
import { PALACE_ZH } from './texts'
import { FLYINGSTARS_WORDS } from './words'
import { PLAIN_FS_VIEW, cellKind } from './plainView'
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
        <h2>
          {tr({ en: 'Feng shui Flying Stars', th: 'ฮวงจุ้ยดาวเหิน' })} <span className="cn small muted">玄空飛星</span>
        </h2>
        <p className="small">{PLAIN_FS_VIEW[lang].intro}</p>
        <div className="fs-kua">
          <KuaBody kua={kua} />
        </div>
      </section>

      <section className="card fs-homes">
        <h3>{tr({ en: 'Your homes', th: 'บ้านของคุณ' })}</h3>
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
  const pv = PLAIN_FS_VIEW[lang]
  const th = lang === 'th'
  const at = (p: Palace): MansionStar | undefined => (Object.entries(kua.dirs).find(([, v]) => v === p)?.[0] as MansionStar | undefined)
  const item = (m: MansionStar, cls: string) => (
    <li key={m} className={cls}>
      <b>{w.palace[kua.dirs[m]]}</b>: {pv.mansion[m]}{' '}
      <span className="muted">
        <span className="cn">{w.mansion[m].zh}</span> {w.mansion[m].en}
      </span>
    </li>
  )
  return (
    <div className="fs-kua-body">
      <div>
        <p className="fs-big">
          {pv.number[0]} <b>{kua.kua}</b>
          <span className="fs-term">
            {pv.number[1]} · <span className="cn">{w.kua[kua.kua].trigram}</span> · {th ? `กลุ่ม${w.group[kua.group]}` : `${kua.group} group`} {kua.group === 'East' ? '東四命' : '西四命'}
          </span>
        </p>
        <p className="small">
          {pv.how({ year: kua.solarYear, male: kua.gender === 'male', tie: kua.raw === 5 })} {pv.group(kua.group === 'East')}
        </p>
        <ul className="small fs-mansions">
          {GOOD_MANSIONS.map((m) => item(m, 'good-text'))}
          {BAD_MANSIONS.map((m) => item(m, 'bad-text'))}
        </ul>
      </div>
      <div className="fs-sgrid fs-kgrid" aria-label={tr({ en: 'Your directions, south at the top', th: 'ทิศของคุณ ทิศใต้อยู่ด้านบน' })}>
        {ROWS.flat().map((p) => {
          const m = at(p)
          const good = m && GOOD_MANSIONS.includes(m)
          return (
            <div key={p} className={`fs-scell${m ? (good ? ' good' : ' bad') : ''}`} title={m ? `${w.palace[p]}: ${pv.mansion[m]}` : undefined}>
              <span className="fs-dir">{p === 'C' ? '' : w.palace[p]}</span>
              {m ? (
                <>
                  <b className="fs-kword">{pv.mansionShort[m]}</b>
                  <span className="cn fs-kzh">{w.mansion[m].zh}</span>
                </>
              ) : (
                <>
                  <b>{kua.kua}</b>
                  <span className="fs-kzh">{pv.yourNumber}</span>
                </>
              )}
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
  const pv = PLAIN_FS_VIEW[lang]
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
          {pv.facingLabel}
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
          {pv.periodLabel} <span className="cn muted">元運</span>
          <select value={h.period} onChange={(e) => setH({ ...h, period: Number(e.target.value) as Star })}>
            {PERIODS.map((p) => {
              const s = periodStart(p, h.year ?? 2030)
              return (
                <option key={p} value={p}>
                  {pv.periodOption(s, s + 19, p)}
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
            <b>{pv.faces(w.palace[fm.palace], `${Math.round(facing * 10) / 10}°`)}</b>{' '}
            {c.method === 'replacement' ? pv.adjusted(off) : pv.usual}
            {c.voidLine && ` ${pv.onLine}`}
          </p>
          <p className="muted">
            {th ? (
              <>
                ทิศย่อย <span className="cn">{fm.zh}</span> ({label(fm)}) หลังบ้านอยู่ที่ <span className="cn">{c.sitting.zh}</span> ({label(c.sitting)}) คือ <span className="cn">{c.sitting.zh}山{c.facing.zh}向</span>{' '}
                {c.method === 'replacement' ? `เอียงไปทาง ${c.leansTo.zh} ใช้ผังแทนดาว (替卦)` : 'ใช้ผังปกติ (下卦)'}
                {c.voidLine && ` (${c.voidLine === 'major' ? '大空亡' : '小空亡'})`}
              </>
            ) : (
              <>
                Mountain <span className="cn">{fm.zh}</span> ({label(fm)}); the back sits in <span className="cn">{c.sitting.zh}</span> ({label(c.sitting)}): <span className="cn">{c.sitting.zh}山{c.facing.zh}向</span>,{' '}
                {c.method === 'replacement' ? `leaning to ${c.leansTo.zh}, replacement chart 替卦` : 'normal chart 下卦'}
                {c.voidLine && ` (${c.voidLine === 'major' ? '大空亡' : '小空亡'})`}.
              </>
            )}
          </p>
          <p className="muted">{pv.measure}</p>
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
  const pv = PLAIN_FS_VIEW[lang]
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
  const visits = (b: Star, a: typeof yo.afflictions, kind: 'year' | 'month') => {
    const notes = visitKinds(c, sel, b, a, kind).map((k) => pv.visit[k](kind))
    return notes.length ? (th ? notes.join(' · ') : notes.join('; ')) : pv.nothing
  }
  const dot = th ? '' : '.'
  const cell = pv.cellSentence[cellKind(s, sel)]
  const start = periodStart(c.period, home.year ?? today.getFullYear())
  return (
    <div className="fs-home">
      <p>
        <b>{pv.summary({ back: w.palace[c.sitting.palace], front: w.palace[c.facing.palace], from: start, to: start + 19 })}</b>{' '}
        <button className="link" onClick={onEdit}>{tr({ en: 'edit', th: 'แก้ไข' })}</button> · <button className="link" onClick={onDelete}>{tr({ en: 'remove', th: 'ลบ' })}</button>
        <span className="fs-term">{chartSummary(c, lang)}</span>
      </p>
      {c.formations.length > 0 && (
        <p className="fs-forms">
          {c.formations.map((f) => (
            <span key={f} className={`fs-form-tag ${w.formation[f].good === false ? 'bad' : 'good'}`} title={w.plainFormation[f]}>
              {pv.formation[f]} <span className="cn fs-tag-zh">{w.formation[f].zh}</span>
            </span>
          ))}
        </p>
      )}
      <div className="fs-home-body">
        <div>
          <NatalGrid chart={c} sectors={sectors} year={showYear ? yo.board : undefined} month={showMonth ? mo.board : undefined} selected={sel} onPick={setSel} />
          <p className="small">
            <label><input type="checkbox" checked={showYear} onChange={(e) => setShowYear(e.target.checked)} /> {pv.showYear(now.year)}</label>{' '}
            <label><input type="checkbox" checked={showMonth} onChange={(e) => setShowMonth(e.target.checked)} /> {pv.showMonth}</label>
          </p>
        </div>
        <div className="fs-sector small">
          <h4>
            {sel === 'C' ? pv.centre : w.palace[sel]}
            {sel === c.facing.palace ? ` · ${pv.front}` : sel === c.sitting.palace ? ` · ${pv.back}` : ''} <span className="cn muted">{PALACE_ZH[sel]}</span>
          </h4>
          <p>
            <b>{cell}</b>
          </p>
          <p>{tr({ en: 'People and health', th: 'คนและสุขภาพ' })}: {said(s.mountain, s.mountainState)}{dot}</p>
          <p>{tr({ en: 'Money and activity', th: 'เงินและความเคลื่อนไหว' })}: {said(s.facing, s.facingState)}{dot}</p>
          {s.suits.length > 0 && <p><b>{tr({ en: 'Suits:', th: 'เหมาะกับ:' })}</b> {th ? w.list(s.suits) : `${s.suits.join('; ')}.`}</p>}
          {s.cures.map((x) => <p key={x}><b>{pv.balance}:</b> {x}</p>)}
          {mansion && (
            <p>
              <b>{pv.forYou}:</b> {w.mansion[mansion].text}{dot}{' '}
              <span className="muted">
                (<span className="cn">八宅 {w.mansion[mansion].zh}</span> {w.mansion[mansion].en})
              </span>
            </p>
          )}
          {sel !== 'C' && (
            <>
              <p>
                <b>{pv.thisYear}:</b> {visits(yo.board[sel], yo.afflictions, 'year')}{dot} <span className="muted">({pv.yearStar(yo.board[sel])})</span>
              </p>
              <p>
                <b>{pv.thisMonth}:</b> {visits(mo.board[sel], mo.afflictions, 'month')}{dot} <span className="muted">({pv.monthStar(mo.board[sel])})</span>
              </p>
            </>
          )}
          <details className="fs-tech">
            <summary>{pv.details}</summary>
            <p>
              {pv.stars({ m: `${s.mountain} (${w.starFs[s.mountain].zh}, ${w.timeliness[s.mountainState].zh} ${w.timeliness[s.mountainState].en})`, f: `${s.facing} (${w.starFs[s.facing].zh}, ${w.timeliness[s.facingState].zh} ${w.timeliness[s.facingState].en})`, base: s.base })}
            </p>
            <p>{s.pair}{dot}</p>
          </details>
        </div>
      </div>
      <p className="small muted">{pv.gridNote}</p>
    </div>
  )
}
