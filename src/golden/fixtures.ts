// Shared set-up for the golden-output tests in this folder (step 12, PR 0).
// The golden files under __snapshots__ freeze what the app says today, so the
// rebuild can move code without changing a word. If a change to the words is
// meant, run `npx vitest run src/golden -u` and check the diff in the pull request.
//
// Each test file starts with the same vi.hoisted block (clock fixed at
// 2026-12-15 05:00 UTC, time zone UTC), then imports this file, which puts an
// in-memory localStorage in place before any app code reads it.
import { computeChart, type ChartInput, type ChartResult } from '../chart/engine/chart.ts'
import { gdPerson, type GdPerson } from '../calendar/gooddays/person.ts'
import type { FormState } from '../chart/formState.ts'
import type { Lang } from '../i18n/lang.ts'
import { _resetPeopleCache } from '../people/people.ts'
import type { Reading } from '../reading/types.ts'
import type { RowResult } from '../core/agree/index.ts'

export const TODAY = new Date('2026-12-15T05:00:00Z')

const mem = new Map<string, string>()
globalThis.localStorage = {
  getItem: (k: string) => mem.get(k) ?? null,
  setItem: (k: string, v: string) => void mem.set(k, String(v)),
  removeItem: (k: string) => void mem.delete(k),
  clear: () => mem.clear(),
  key: (i: number) => [...mem.keys()][i] ?? null,
  get length() {
    return mem.size
  },
} as Storage

export const LANGS: Lang[] = ['en', 'th']

/** Runs `f` with the app language set to `lang` (for code that calls getLang()), then puts English back. */
export function inLang<T>(lang: Lang, f: () => T): T {
  localStorage.setItem('bazi.lang.v1', lang)
  try {
    return f()
  } finally {
    localStorage.setItem('bazi.lang.v1', 'en')
  }
}

export interface GoldenPerson {
  id: string
  name: string
  birthName: string
  input: ChartInput
  form: FormState
}

// The same three people as src/reading/snapshot.test.ts.
export const PEOPLE: GoldenPerson[] = [
  {
    id: 'po',
    name: 'Po',
    birthName: 'Somchai Jaidee',
    input: { date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75, gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day' },
    form: { name: 'Po', date: '1994-04-15', time: '09:31', timeUnknown: false, place: { name: 'Bangkok', country: 'Thailand', latitude: 13.75, longitude: 100.5, timeZone: 'Asia/Bangkok' }, manualZone: '', manualLongitude: '', manualLatitude: '', gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day' },
  },
  {
    id: 'london',
    name: 'London 1987',
    birthName: 'Eleanor Mary Whitfield',
    input: { date: { year: 1987, month: 11, day: 3 }, time: { hour: 22, minute: 10 }, timeZone: 'Europe/London', longitude: -0.13, latitude: 51.5, gender: 'female', useTrueSolarTime: false, ziHourRule: 'next-day' },
    form: { name: 'London 1987', date: '1987-11-03', time: '22:10', timeUnknown: false, place: { name: 'London', country: 'United Kingdom', latitude: 51.5, longitude: -0.13, timeZone: 'Europe/London' }, manualZone: '', manualLongitude: '', manualLatitude: '', gender: 'female', useTrueSolarTime: false, ziHourRule: 'next-day' },
  },
  {
    id: 'tokyo',
    name: 'Tokyo 2000, no time',
    birthName: 'Kenji Yamamoto',
    input: { date: { year: 2000, month: 2, day: 29 }, timeZone: 'Asia/Tokyo', longitude: 139.7, latitude: 35.7, gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day' } as ChartInput,
    form: { name: 'Tokyo 2000, no time', date: '2000-02-29', time: '12:00', timeUnknown: true, place: { name: 'Tokyo', country: 'Japan', latitude: 35.7, longitude: 139.7, timeZone: 'Asia/Tokyo' }, manualZone: '', manualLongitude: '', manualLatitude: '', gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day' },
  },
]

const charts = new Map<string, ChartResult>()
export function chartOf(p: GoldenPerson): ChartResult {
  let c = charts.get(p.id)
  if (!c) charts.set(p.id, (c = computeChart(p.input)))
  return c
}
const gds = new Map<string, GdPerson>()
export function gdOf(p: GoldenPerson): GdPerson {
  let g = gds.get(p.id)
  if (!g) gds.set(p.id, (g = gdPerson(chartOf(p), p.name)))
  return g
}

/** Saves the given people in this browser's store, the first one active and "me", as the pages read them. */
export function savePeople(list: GoldenPerson[] = PEOPLE): void {
  const people = list.map((p) => ({ id: p.id, form: p.form, updated: '2026-12-01T00:00:00.000Z' }))
  localStorage.setItem('bazi.people.v1', JSON.stringify({ people, activeId: list[0]?.id ?? null, meId: list[0]?.id ?? null }))
  _resetPeopleCache()
}

/** Numbers with a fraction are cut to 6 decimals, so the last bits of floating point maths do not show. */
const num = (n: number) => (Number.isInteger(n) || !Number.isFinite(n) ? n : Number(n.toFixed(6)))

/** A plain value with sorted keys: Dates as ISO text, Maps and Sets as lists, functions left out. */
function plain(v: unknown, seen: Set<unknown>): unknown {
  if (v === undefined || typeof v === 'function' || typeof v === 'symbol') return undefined
  if (v === null || typeof v === 'string' || typeof v === 'boolean') return v
  if (typeof v === 'number') return num(v)
  if (typeof v === 'bigint') return String(v)
  if (v instanceof Date) return Number.isNaN(v.getTime()) ? 'Invalid Date' : v.toISOString()
  if (seen.has(v)) return '[circular]'
  seen.add(v)
  try {
    if (Array.isArray(v)) return v.map((x) => plain(x, seen) ?? null)
    if (v instanceof Map) return [...v.entries()].map(([k, x]) => [plain(k, seen), plain(x, seen)])
    if (v instanceof Set) return [...v].map((x) => plain(x, seen))
    const out: Record<string, unknown> = {}
    for (const k of Object.keys(v as object).sort()) {
      const x = plain((v as Record<string, unknown>)[k], seen)
      if (x !== undefined) out[k] = x
    }
    return out
  } finally {
    seen.delete(v)
  }
}

/** Stable JSON: sorted keys, two-space indent. */
export const stable = (v: unknown): string => JSON.stringify(plain(v, new Set()), null, 2) ?? 'undefined'

/** A ChartResult is large and is already frozen by the reading snapshot; show it by its pillars only. */
const chartTag = (c: ChartResult) => c.pillars.map((p) => `${p.stem}${p.branch}`).join(' ')

/** Stable JSON with every embedded birth chart (and GdPerson) shown by its pillars, to keep the files readable. */
/** A combined row (core/agree) on one line: the result, its score, how many agree, each tradition's score, the firm rules and who settled a split. */
export function rowText(r: RowResult): string {
  const trads = r.traditions.map((t) => `${t.tradition} ${t.score}${t.weight !== 1 ? `×${t.weight}` : ''}`).join(', ')
  const raw = r.raw !== r.verdict ? ` (was ${r.raw})` : ''
  return `${r.verdict ?? 'no view'}${raw} ${r.score}, ${r.agree}/${r.total} agree [${trads}]${r.firm.length ? ` firm: ${r.firm.map((f) => f.art).join(', ')}` : ''}${r.settledBy ? ` settled by ${r.settledBy}` : ''}`
}

export function stableLite(v: unknown): string {
  const strip = (x: unknown, seen: Set<unknown>): unknown => {
    if (!x || typeof x !== 'object' || x instanceof Date) return x
    if (seen.has(x)) return '[circular]'
    seen.add(x)
    try {
      if ('utcMillis' in x && 'pillars' in x && 'input' in x) return `[chart ${chartTag(x as ChartResult)}]`
      if ('verdict' in x && 'traditions' in x && 'firm' in x) return rowText(x as RowResult)
      if (Array.isArray(x)) return x.map((y) => strip(y, seen))
      if (x instanceof Map || x instanceof Set) return x
      return Object.fromEntries(Object.entries(x).map(([k, y]) => [k, strip(y, seen)]))
    } finally {
      seen.delete(x)
    }
  }
  return stable(strip(v, new Set()))
}

/** A reading as text, the same layout as src/reading/snapshot.test.ts. */
export function readingText(r: Reading): string {
  const out = [`# ${r.system}`, `Headline: ${r.headline}`, `Plain headline: ${r.plainHeadline ?? ''}`]
  for (const s of r.sections) {
    out.push('', `## ${s.title}${s.native ? ` (${s.native})` : ''} [${s.id}${s.tone ? `, ${s.tone}` : ''}]`)
    for (const p of s.paragraphs) out.push(p)
    for (const b of s.bullets ?? []) out.push(`- ${b}`)
    out.push(`Plain: ${s.plainTitle ?? ''}`)
    for (const p of s.plain ?? []) out.push(`  ${p}`)
  }
  return out.join('\n')
}

/** One heading line between parts of a golden file. */
export const head = (t: string) => `\n==================== ${t} ====================\n`

/** HTML with a line break between tags, so a diff shows the changed part. */
export const htmlLines = (html: string) => html.replace(/></g, '>\n<')
