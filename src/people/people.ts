// Saved people: birth details for one or more people, kept in this browser and
// downloadable as a file. Every reading system works from the active person.
import { useSyncExternalStore } from 'react'
import { normaliseGender } from '../chart/engine/chart'
import { DEFAULT_FORM, type FormState } from '../chart/formState'
import { tr, type Lang } from '../i18n/lang'

export interface Person {
  id: string
  form: FormState
  /** When it was last changed, ISO time. */
  updated: string
  /** Locked people cannot be edited or removed until unlocked. */
  locked?: boolean
}

export interface PeopleState {
  people: Person[]
  activeId: string | null
  /** The person the calendar and good-day finder treat as "me". */
  meId: string | null
}

const KEY = 'bazi.people.v1'
const OLD_FORM_KEY = 'bazi.chartForm.v1'
const listeners = new Set<() => void>()
let cache: PeopleState | null = null

/** Fills in fields added since the data was saved. Old 'unspecified' or missing gender becomes male. */
export function normaliseForm(f: Partial<FormState> | null | undefined): FormState {
  return { ...DEFAULT_FORM, ...f, gender: normaliseGender(f?.gender) }
}

/** Per-person gender choice the Flying Stars tab used to keep for people saved without a gender. No longer used. */
const OLD_FS_GENDER_KEY = 'bazi.flyingstars.gender.v1'

const newId = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4)
const now = () => new Date().toISOString()

function load(): PeopleState {
  if (cache) return cache
  const ls = globalThis.localStorage
  try {
    ls?.removeItem(OLD_FS_GENDER_KEY)
  } catch {
    /* ignore */
  }
  try {
    const raw = ls?.getItem(KEY)
    if (raw) {
      const s = JSON.parse(raw) as PeopleState
      const people = Array.isArray(s?.people) ? s.people.filter((p) => p && typeof p === 'object' && typeof p.id === 'string') : []
      if (people.length) {
        cache = { ...s, people: people.map((p) => ({ ...p, form: normaliseForm(p.form) })) }
        return cache
      }
    }
  } catch {
    /* fall through */
  }
  // First run: carry over the single chart form the app used to keep.
  let form = DEFAULT_FORM
  try {
    const old = ls?.getItem(OLD_FORM_KEY)
    if (old) form = normaliseForm(JSON.parse(old))
  } catch {
    /* ignore */
  }
  const first: Person = { id: newId(), form, updated: now() }
  cache = { people: [first], activeId: first.id, meId: null }
  return cache
}

function save(s: PeopleState) {
  cache = s
  try {
    globalThis.localStorage?.setItem(KEY, JSON.stringify(s))
  } catch {
    /* storage full or blocked */
  }
  listeners.forEach((l) => l())
}

export function getPeople(): PeopleState {
  return load()
}

export function usePeople(): PeopleState {
  return useSyncExternalStore(
    (l) => {
      listeners.add(l)
      return () => listeners.delete(l)
    },
    load,
    load,
  )
}

export function activePerson(s: PeopleState = load()): Person {
  return s.people.find((p) => p.id === s.activeId) ?? s.people[0]
}

/** The person's name, or "Person 2" when none was given. English by default, so the text for an AI chat stays English. */
export function personLabel(p: Person, i?: number, lang: Lang = 'en'): string {
  const n = i !== undefined ? ` ${i + 1}` : ''
  return p.form.name.trim() || (lang === 'th' ? (n ? `คนที่${n}` : 'ไม่มีชื่อ') : `Person${n}`)
}

export function updatePerson(id: string, form: FormState): void {
  const s = load()
  if (s.people.find((p) => p.id === id)?.locked) return
  save({ ...s, people: s.people.map((p) => (p.id === id ? { ...p, form, updated: now() } : p)) })
}

export function addPerson(form: FormState = { ...DEFAULT_FORM, name: '' }): string {
  const s = load()
  const p: Person = { id: newId(), form, updated: now() }
  save({ ...s, people: [...s.people, p], activeId: p.id })
  return p.id
}

export function setLocked(id: string, locked: boolean): void {
  const s = load()
  save({ ...s, people: s.people.map((p) => (p.id === id ? { ...p, locked } : p)) })
}

export function removePerson(id: string): void {
  const s = load()
  if (s.people.find((p) => p.id === id)?.locked) return
  const people = s.people.filter((p) => p.id !== id)
  if (!people.length) people.push({ id: newId(), form: DEFAULT_FORM, updated: now() })
  save({
    people,
    activeId: s.activeId === id ? people[0].id : s.activeId,
    meId: s.meId === id ? null : s.meId,
  })
}

export function setActive(id: string): void {
  save({ ...load(), activeId: id })
}

export function setMe(id: string | null): void {
  save({ ...load(), meId: id })
}

// ---------- Download and load ----------

export const FILE_KIND = 'bazi-iching-people'

export function exportPeople(s: PeopleState = load()): string {
  return JSON.stringify({ kind: FILE_KIND, version: 1, exported: now(), ...s }, null, 2)
}

/** Reads a downloaded file. Returns how many people were added or updated. */
export function importPeople(text: string, mode: 'merge' | 'replace' = 'merge'): number {
  const data = JSON.parse(text)
  if (!data || data.kind !== FILE_KIND || !Array.isArray(data.people)) throw new Error(tr({ en: 'This is not a people file from this app.', th: 'ไฟล์นี้ไม่ใช่ไฟล์รายชื่อจากแอปนี้' }))
  const incoming: Person[] = data.people
    .filter((p: Person) => p && p.form && typeof p.form.date === 'string')
    .map((p: Person) => ({ id: typeof p.id === 'string' ? p.id : newId(), form: normaliseForm(p.form), updated: p.updated ?? now(), ...(p.locked ? { locked: true } : {}) }))
  if (!incoming.length) throw new Error(tr({ en: 'The file has no people in it.', th: 'ในไฟล์ไม่มีรายชื่อใครเลย' }))
  const s = load()
  if (mode === 'replace') {
    save({ people: incoming, activeId: incoming[0].id, meId: incoming.some((p) => p.id === data.meId) ? data.meId : null })
    return incoming.length
  }
  const byId = new Map(s.people.map((p) => [p.id, p]))
  // A locked person in this browser is never overwritten by a file.
  for (const p of incoming) if (!byId.get(p.id)?.locked) byId.set(p.id, p)
  save({ ...s, people: [...byId.values()], meId: s.meId ?? (incoming.some((p) => p.id === data.meId) ? data.meId : null) })
  return incoming.length
}

export function downloadPeople(): void {
  const blob = new Blob([exportPeople()], { type: 'application/json' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = `bazi-people-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1000)
}

/** For tests. */
export function _resetPeopleCache(): void {
  cache = null
}
