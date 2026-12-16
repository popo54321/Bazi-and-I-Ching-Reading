import type { ChartResult } from '../../chart/engine/chart'
import type { Reading, ReadingSection } from '../../reading/types'
import type { NameEntry } from './names'
import {
  FAMILY,
  ageOn,
  chaldeanBirth,
  chaldeanName,
  cycleAt,
  cycleLabel,
  dateNumbers,
  essenceAt,
  hasLatin,
  hasThai,
  inFamily,
  label,
  nameNumbers,
  personalMonth,
  personalYear,
  reduce,
  single,
  universalYear,
  type ChaldeanName,
  type CycleNumber,
  type DateNumbers,
  type Essence,
  type NameNumbers,
  type Reduced,
  type YMD,
  type YRule,
} from './numerology'
import { pick, type Lang } from '../../i18n/lang'
import { numerologyPlain } from './plainTexts'
import { kalakini, thaiName, type Kalakini, type ThaiName } from './thaiNumbers'
import { EN, NUMEROLOGY_WORDS, type NumerologyWords, type Pos } from './words'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const fmtDate = (d: YMD) => `${d.day} ${MONTHS[d.month - 1]} ${d.year}`
const ageRange = (from: number, to: number | null) => (to === null ? `from age ${from}` : from === 0 ? `birth to age ${to}` : `age ${from} to ${to}`)

export interface NumerologyChart {
  birth: YMD
  time: { hour: number; minute: number } | null
  today: YMD
  age: number
  date: DateNumbers
  birthName?: string
  currentName?: string
  y: YRule
  full: NameNumbers | null
  /** Numbers of the name in use now (the "minor" numbers). */
  minor: NameNumbers | null
  maturity: Reduced | null
  years: { year: number; py: CycleNumber }[]
  pm: CycleNumber
  uy: CycleNumber
  pinnacle: number
  essence: Essence[]
  chaldean: { birth: ReturnType<typeof chaldeanBirth>; name: ChaldeanName | null; nameUsed?: string }
  thai: { name: ThaiName; text: string; kalakini: Kalakini } | null
}

export function numerologyChart(base: ChartResult, names: NameEntry, today: Date = new Date()): NumerologyChart {
  const birth = base.input.date
  const t: YMD = { year: today.getFullYear(), month: today.getMonth() + 1, day: today.getDate() }
  const y = names.y ?? 'auto'
  const birthName = names.birth?.trim() && hasLatin(names.birth) ? names.birth.trim() : undefined
  const currentName = names.current?.trim() && hasLatin(names.current) ? names.current.trim() : undefined
  const full = birthName ? nameNumbers(birthName, y) : null
  const minor = currentName ? nameNumbers(currentName, y) : null
  const date = dateNumbers(birth)
  const age = ageOn(birth, t)
  const essence: Essence[] = []
  if (full) for (let a = Math.max(0, age); a < Math.max(0, age) + 10; a++) essence.push(essenceAt(full.parts.map((p) => p.part), a)!)
  const thaiSrc = [names.thai, names.birth].find((s) => s && hasThai(s))
  const tn = thaiSrc ? thaiName(thaiSrc) : null
  const chName = currentName ?? birthName
  return {
    birth,
    time: base.input.time,
    today: t,
    age,
    date,
    birthName,
    currentName,
    y,
    full,
    minor,
    maturity: full ? reduce(date.lifePath.value + full.expression.value) : null,
    years: [0, 1, 2].map((k) => ({ year: t.year + k, py: personalYear(birth, t.year + k) })),
    pm: personalMonth(birth, t.year, t.month),
    uy: universalYear(t.year),
    pinnacle: cycleAt(date.pinnacles, age),
    essence,
    chaldean: { birth: chaldeanBirth(birth), name: chName ? chaldeanName(chName) : null, nameUsed: chName },
    thai: tn && thaiSrc ? { name: tn, text: thaiSrc.trim(), kalakini: kalakini(thaiSrc, birth, base.input.time) } : null,
  }
}

const num = (w: NumerologyWords, r: Reduced) => w.number[r.value] ?? w.number[single(r.value)]
const themeOf = (w: NumerologyWords, n: number) => w.theme[n] ?? w.theme[single(n)]

function karmicDebts(c: NumerologyChart): { where: Pos; n: number }[] {
  const out: { where: Pos; n: number }[] = []
  const add = (where: Pos, r: Reduced | undefined) => r?.karmic && out.push({ where, n: r.karmic })
  add('lifePath', c.date.lifePath)
  if ([13, 14, 16, 19].includes(c.birth.day)) out.push({ where: 'birthday', n: c.birth.day })
  if (c.full) {
    add('expression', c.full.expression)
    add('soul', c.full.soul)
    add('personality', c.full.personality)
  }
  return out
}

function interplay(c: NumerologyChart, w: NumerologyWords): string[] {
  const W = w.interplay
  const lp = c.date.lifePath
  const out: string[] = []
  const f = c.full
  if (f) {
    const ex = f.expression
    const gap = Math.abs(single(lp.value) - single(ex.value))
    out.push(
      W.road({
        lp: label(lp),
        ex: label(ex),
        kind: gap === 0 ? 'same' : inFamily(lp.value, ex.value) ? 'family' : 'apart',
        theme: w.theme[single(lp.value)],
        family: FAMILY[single(lp.value)].join('-'),
        gap,
        bridge: w.bridgeBrief(gap),
      }),
    )
    const so = f.soul
    const pe = f.personality
    const g2 = Math.abs(single(so.value) - single(pe.value))
    out.push(W.inside({ so: label(so), pe: label(pe), same: g2 === 0, soShort: w.short(so.value), peShort: w.short(pe.value), gap: g2, bridge: w.bridgeBrief(g2) }))
    const core = [lp, ex, so, pe, c.date.birthday].map((r) => single(r.value))
    const counts = new Map<number, number>()
    core.forEach((n) => counts.set(n, (counts.get(n) ?? 0) + 1))
    const repeated = [...counts].filter(([, k]) => k >= 2).map(([n]) => n)
    if (repeated.length)
      out.push(
        W.repeated(
          repeated.map((n) => ({ n, times: counts.get(n)! })),
          repeated.map((n) => w.theme[n]),
        ),
      )
    const families = new Set(core.map((n) => FAMILY[n].join('-')))
    if (families.size === 1) out.push(W.oneFamily([...families][0]))
    if (c.maturity) out.push(W.maturity(label(c.maturity), themeOf(w, c.maturity.value)))
  } else {
    out.push(W.noName(label(lp), label(c.date.birthday), inFamily(lp.value, c.date.birthday.value)))
  }
  const masters = (
    [
      ['lifePath', lp],
      ['expression', f?.expression],
      ['soul', f?.soul],
      ['personality', f?.personality],
      ['birthday', c.date.birthday],
    ] as [Pos, Reduced | undefined][]
  ).filter(([, r]) => r?.master) as [Pos, Reduced][]
  if (masters.length) out.push(W.masters(masters.map(([where, r]) => ({ where, value: r.value }))))
  return out
}

export function numerologyReading(c: NumerologyChart, lang: Lang = 'en'): Reading {
  const w = pick(NUMEROLOGY_WORDS, lang)
  const S: ReadingSection[] = []
  const lp = c.date.lifePath
  const L = num(w, lp)
  const f = c.full
  const nm = (r: Reduced) => w.nm(label(r), r.value)
  const partName = (p: { part: string }) => w.namePart(p.part)

  // 1. Core numbers
  const coreBullets = [
    w.core.lifePath(nm(lp)),
    ...(f ? [w.core.expression(nm(f.expression)), w.core.soul(nm(f.soul)), w.core.personality(nm(f.personality)), w.core.maturity(nm(c.maturity!))] : []),
    w.core.birthday(label(c.date.birthday), c.birth.day),
    w.core.attitude(label(c.date.attitude)),
  ]
  S.push({
    id: 'core',
    title: w.core.title,
    native: w.core.native,
    paragraphs: [w.core.p1, f ? w.core.nameUsed(f.parts.map(partName).join(' ')) : w.core.noName],
    bullets: coreBullets,
    tone: 'favourable',
  })

  if (!f) S.push({ id: 'name-needed', title: w.nameNeeded.title, paragraphs: [w.nameNeeded.text] })

  // 2. Life Path
  const comp = w.lifepath.comp({
    month: c.birth.month,
    monthL: label(c.date.month),
    day: c.birth.day,
    dayL: label(c.date.day),
    year: c.birth.year,
    yearL: label(c.date.year),
    m: c.date.month.value,
    d: c.date.day.value,
    y: c.date.year.value,
    compound: lp.compound,
    value: lp.chain.length > 1 ? lp.value : undefined,
  })
  S.push({
    id: 'lifepath',
    title: w.lifepath.title(label(lp), L.name),
    native: w.lifepath.native,
    paragraphs: [
      w.lifepath.how(comp),
      L.path,
      L.core,
      w.lifepath.strengths(L.strengths, L.shadows),
      ...(lp.master ? [w.lifepath.master(lp.value, single(lp.value), w.number[single(lp.value)].path)] : []),
      ...(lp.karmic ? [w.karmicDebt[lp.karmic]] : []),
    ],
    tone: 'favourable',
  })

  if (f) {
    const ex = f.expression
    const parts = f.parts.map((p) => w.expression.part(partName(p), p.all, p.allR.value !== p.all ? p.allR.value : undefined))
    const mastersIn = f.parts.filter((p) => p.allR.master)
    S.push({
      id: 'expression',
      title: w.expression.title(label(ex), num(w, ex).name),
      native: w.expression.native,
      paragraphs: [
        w.expression.how(
          parts,
          f.parts.map((p) => p.allR.value),
          ex.compound,
          ex.chain.length > 1 ? ex.value : undefined,
        ),
        num(w, ex).talent,
        num(w, ex).core,
        ...(mastersIn.length
          ? [
              w.expression.masters(
                mastersIn.map(partName),
                mastersIn.map((p) => p.allR.value),
                mastersIn.map((p) => w.theme[p.allR.value]),
              ),
            ]
          : []),
        ...(ex.karmic ? [w.karmicDebt[ex.karmic]] : []),
      ],
    })
    const yLine = f.ys.length ? (c.y === 'auto' ? w.soul.yAuto(f.ys.map((y) => ({ name: partName(y), vowel: y.vowel }))) : w.soul.yFixed(c.y)) : ''
    S.push({
      id: 'soul',
      title: w.soul.title(label(f.soul), num(w, f.soul).name),
      native: w.soul.native,
      paragraphs: [
        w.soul.from(
          f.parts.map((p) => `${partName(p)} ${p.vowels}`),
          yLine,
        ),
        num(w, f.soul).heart,
        w.soul.feeds(themeOf(w, f.soul.value)),
        ...(f.soul.karmic ? [w.karmicDebt[f.soul.karmic]] : []),
      ],
    })
    S.push({
      id: 'personality',
      title: w.personality.title(label(f.personality), num(w, f.personality).name),
      native: w.personality.native,
      paragraphs: [w.personality.from(f.parts.map((p) => `${partName(p)} ${p.consonants}`)), num(w, f.personality).outer, ...(f.personality.karmic ? [w.karmicDebt[f.personality.karmic]] : [])],
    })
  }

  S.push({ id: 'interplay', title: w.interplay.title, paragraphs: interplay(c, w) })

  // Karmic debts and lessons
  const K = w.karmic
  const debts = karmicDebts(c)
  const karmicParas: string[] = []
  if (debts.length) {
    karmicParas.push(K.debts(debts))
    for (const n of [...new Set(debts.map((d) => d.n))]) karmicParas.push(w.karmicDebt[n])
  } else karmicParas.push(K.noDebts)
  const kBullets: string[] = []
  if (f) {
    karmicParas.push(f.karmicLessons.length ? K.lessons(f.karmicLessons) : K.noLessons)
    kBullets.push(...f.karmicLessons.map((n) => w.lessonBullet(n)))
    const hp = f.hiddenPassion
    karmicParas.push(
      hp.length === 1
        ? K.passionOne(hp[0], f.counts[hp[0]], w.theme[hp[0]])
        : K.passionMany(
            hp,
            f.counts[hp[0]],
            hp.map((n) => w.theme[n]),
          ),
    )
    karmicParas.push(K.subconscious(f.subconscious, f.subconscious >= 8 ? 'high' : f.subconscious >= 6 ? 'mid' : 'low'))
  }
  S.push({ id: 'karmic', title: K.title, native: K.native, paragraphs: karmicParas, bullets: kBullets, tone: debts.length ? 'mixed' : undefined })

  if (f) {
    const fv = f.firstVowel
    S.push({
      id: 'details',
      title: w.details.title,
      paragraphs: [
        w.details.balance(label(f.balance), w.balance(f.balance.value)),
        w.details.corners({
          cl: f.cornerstone.letter,
          cv: f.cornerstone.value,
          ct: w.theme[f.cornerstone.value],
          kl: f.capstone.letter,
          kv: f.capstone.value,
          kt: w.theme[f.capstone.value],
          fv: fv ? { l: fv.letter, v: fv.value, t: w.theme[fv.value] } : undefined,
        }),
        w.details.birthday(label(c.date.birthday), (w.number[c.date.birthday.value] ?? w.number[single(c.date.birthday.value)]).gift),
      ],
    })
  }

  // Life areas
  const ex = f?.expression
  const exOther = ex && single(ex.value) !== single(lp.value) ? ex : undefined
  S.push({
    id: 'work',
    title: w.work.title,
    paragraphs: [
      w.work.lp(lp.value, L.work, exOther ? { label: label(exOther), work: num(w, exOther).work } : undefined),
      w.work.money(L.money, exOther ? { n: exOther.value, money: num(w, exOther).money } : undefined),
      ...(f && f.counts[8] === 0 ? [w.work.no8] : []),
      ...(f && f.counts[8] >= 3 ? [w.work.many8(f.counts[8])] : []),
    ],
  })
  S.push({
    id: 'love',
    title: w.love.title,
    paragraphs: [
      L.love,
      ...(f ? [single(f.soul.value) === single(lp.value) ? w.love.soulSame(f.soul.value) : w.love.soulAdds(f.soul.value, num(w, f.soul).love), w.love.personality(f.personality.value)] : []),
      w.love.family(FAMILY[single(lp.value)]),
    ],
  })
  S.push({ id: 'wellbeing', title: w.wellbeing.title, paragraphs: [w.wellbeing.text(L.wellbeing)] })

  // Timing
  const [y0, y1, y2] = c.years
  const yearPara = (y: { year: number; py: CycleNumber }, first: boolean) => w.timing.year({ first, year: y.year, label: cycleLabel(y.py), n: y.py.value, master: y.py.master })
  S.push({
    id: 'timing',
    title: w.timing.title,
    native: w.timing.native,
    paragraphs: [w.timing.intro, w.timing.universal(y0.year, cycleLabel(c.uy), yearPara(y0, true)), w.timing.month(c.today.month, cycleLabel(c.pm), w.personalMonth[c.pm.value]), yearPara(y1, false), yearPara(y2, false)],
    tone: 'favourable',
  })

  // Pinnacles and challenges
  const pi = c.pinnacle
  const p = c.date.pinnacles[pi]
  const ch = c.date.challenges[pi]
  const nx = pi < 3 ? c.date.pinnacles[pi + 1] : null
  S.push({
    id: 'pinnacles',
    title: w.pinnacles.title,
    native: w.pinnacles.native,
    paragraphs: [
      w.pinnacles.intro(36 - single(lp.value)),
      w.pinnacles.now({ age: c.age, chapter: pi + 1, ages: w.ageRange(p.from, p.to), pL: label(p.number), pText: w.pinnacle[p.number.value], ch: ch.number.value, chText: w.challenge[ch.number.value] }),
      ...(nx ? [w.pinnacles.next(w.ageRange(nx.from, nx.to), label(nx.number), w.pinnacle[nx.number.value])] : []),
      w.pinnacles.main(c.date.challenges[2].number.value, w.challenge[c.date.challenges[2].number.value]),
    ],
    bullets: c.date.pinnacles.map((q, i) => w.pinnacles.bullet(i + 1, w.ageRange(q.from, q.to), label(q.number), w.theme[q.number.value], c.date.challenges[i].number.value)),
  })

  if (c.essence.length) {
    const e = c.essence[0]
    const t = (x: { letter: string; value: number; from: number; to: number }) => ({ l: x.letter, v: x.value, from: x.from, to: x.to - 1 })
    S.push({
      id: 'essence',
      title: w.essence.title,
      native: w.essence.native,
      paragraphs: [
        w.essence.intro(!!f && f.parts.length < 3),
        w.essence.now({ age: e.age, p: t(e.physical), m: t(e.mental), s: t(e.spiritual), label: label(e.essence), theme: themeOf(w, e.essence.value), karmic: e.essence.karmic }),
      ],
      bullets: essenceRuns(c.essence.slice(1)).map((r) => w.essence.bullet(r.from, r.to, `${r.e.physical.letter} ${r.e.mental.letter} ${r.e.spiritual.letter}`, label(r.e.essence), themeOf(w, r.e.essence.value))),
    })
  }

  if (c.minor && f) {
    const mi = c.minor
    S.push({
      id: 'minor',
      title: w.minor.title,
      paragraphs: [
        w.minor.p1(mi.parts.map(partName).join(' '), label(mi.expression), label(mi.soul), label(mi.personality)),
        single(mi.expression.value) === single(f.expression.value) ? w.minor.same : w.minor.adds(themeOf(w, mi.expression.value), themeOf(w, f.expression.value)),
      ],
    })
  }

  // Chaldean
  const cb = c.chaldean.birth
  const cn = c.chaldean.name
  const chParas = [w.chaldean.intro, w.chaldean.birth({ day: c.birth.day, bn: cb.birthNumber, bnText: w.cheiroSingle[cb.birthNumber], dc: cb.destinyCompound, d: cb.destiny, dText: w.cheiroSingle[cb.destiny] })]
  if (cn) {
    const cc = cn.compound >= 10 ? w.cheiro(cn.compound) : null
    chParas.push(w.chaldean.name({ name: titleCase(cn.name), current: !!c.currentName, total: cn.total, compound: cn.compound, single: cn.single, singleText: w.cheiroSingle[cn.single], cc: cc ?? undefined }))
    chParas.push(cn.single === cb.birthNumber || inFamily(cn.single, cb.birthNumber) ? w.chaldean.harmony : w.chaldean.clash(cb.birthNumber, cn.single))
  } else chParas.push(w.chaldean.none)
  S.push({ id: 'chaldean', title: w.chaldean.title, native: w.chaldean.native, paragraphs: chParas })

  // Thai
  if (c.thai) {
    const t = c.thai
    const words = t.name.words
    const k = t.kalakini
    S.push({
      id: 'thai',
      title: w.thai.title,
      native: w.thai.native,
      paragraphs: [
        w.thai.intro,
        w.thai.totals(
          words.map((x) => `${x.word} ${x.total}`),
          words.length > 1 ? t.name.total : undefined,
        ),
        ...words.map((x) => w.thai.word(x.word, w.thai.mean(x.total))),
        ...(words.length > 1 ? [w.thai.whole(w.thai.mean(t.name.total))] : []),
        w.thai.kalakini(w.day(k.dayTh), [...k.letters], k.found),
        ...(t.name.skipped.length ? [w.thai.skipped(t.name.skipped)] : []),
        w.thai.note,
      ],
    })
  }

  // Advice
  const adv = [L.advice]
  if (f && num(w, f.soul).advice !== L.advice) adv.push(w.advice.soul(f.soul.value, num(w, f.soul).advice))
  adv.push(w.advice.year(y0.year, w.personalYear[y0.py.value].do))
  adv.push(w.advice.chapter(w.theme[p.number.value], w.challengeBrief(ch.number.value)))
  if (f?.karmicLessons.length)
    adv.push(
      w.advice.lessons(
        f.karmicLessons,
        f.karmicLessons.map((n) => w.lessonBrief(n)),
      ),
    )
  S.push({ id: 'advice', title: w.advice.title, paragraphs: adv, tone: 'favourable' })

  const headline = w.headline({ lp: label(lp), name: L.name, ex: f ? label(f.expression) : undefined, so: f ? label(f.soul) : undefined, year: y0.year, py: cycleLabel(y0.py), theme: w.yearThemeLc(y0.py.value) })
  const plain = numerologyPlain(c, debts, w.plain)
  for (const s of S) {
    const pt = plain.sections[s.id]
    if (pt) {
      s.plainTitle = pt.title
      s.plain = pt.plain
    }
  }
  return { system: 'numerology', headline, plainHeadline: plain.headline, sections: S }
}

/** Groups consecutive years with the same three letters. */
export function essenceRuns(es: Essence[]): { from: number; to: number; e: Essence }[] {
  const out: { from: number; to: number; e: Essence }[] = []
  const key = (e: Essence) => e.physical.letter + e.mental.letter + e.spiritual.letter
  for (const e of es) {
    const last = out[out.length - 1]
    if (last && key(last.e) === key(e) && last.to === e.age - 1) last.to = e.age
    else out.push({ from: e.age, to: e.age, e })
  }
  return out
}

const titleCase = (s: string) => s.toLowerCase().replace(/\b[a-z]/g, (c) => c.toUpperCase())

/** Plain text for the Copy chart data button. */
export function numerologyText(c: NumerologyChart, name?: string): string {
  const L: string[] = []
  const f = c.full
  L.push(`Numerology chart${name ? ` for ${name}` : ''}`)
  L.push(`Born ${fmtDate(c.birth)}; today ${fmtDate(c.today)} (age ${c.age})`)
  if (c.birthName) L.push(`Full name at birth: ${c.birthName}`)
  if (c.currentName) L.push(`Name used now: ${c.currentName}`)
  L.push('', 'Pythagorean (Decoz method; masters 11/22/33 kept; month, day, year reduced separately)')
  L.push(`Life Path: ${label(c.date.lifePath)} (month ${label(c.date.month)}, day ${label(c.date.day)}, year ${label(c.date.year)})`)
  L.push(`Birthday: ${label(c.date.birthday)}; Attitude: ${label(c.date.attitude)}`)
  if (f) {
    L.push(`Expression: ${label(f.expression)} (${f.parts.map((p) => `${p.part} ${p.all}/${p.allR.value}`).join(', ')})`)
    L.push(`Soul Urge: ${label(f.soul)}; Personality: ${label(f.personality)}; Maturity: ${label(c.maturity!)}`)
    L.push(`Y counted as: ${f.ys.length ? f.ys.map((y) => `${y.part}:${y.vowel ? 'vowel' : 'consonant'}`).join(', ') : 'no Y'} (rule: ${c.y})`)
    L.push(`Balance: ${label(f.balance)}; Cornerstone ${f.cornerstone.letter}, Capstone ${f.capstone.letter}, First vowel ${f.firstVowel?.letter ?? '-'}`)
    L.push(`Karmic Lessons: ${f.karmicLessons.join(', ') || 'none'}; Hidden Passion: ${f.hiddenPassion.join(', ')}; Subconscious Self: ${f.subconscious}`)
    L.push(`Inclusion (count of 1-9): ${f.counts.slice(1).map((n, i) => `${i + 1}:${n}`).join(' ')}`)
  }
  const debts = karmicDebts(c)
  L.push(`Karmic debts: ${debts.length ? debts.map((d) => `${d.n} (${EN.pos[d.where]})`).join(', ') : 'none'}`)
  L.push('Pinnacles / Challenges:')
  c.date.pinnacles.forEach((p, i) => L.push(`  ${ageRange(p.from, p.to)}: Pinnacle ${label(p.number)}, Challenge ${c.date.challenges[i].number.value}${i === c.pinnacle ? '  <- now' : ''}`))
  L.push(`Universal Year ${c.today.year}: ${cycleLabel(c.uy)}`)
  c.years.forEach((y) => L.push(`Personal Year ${y.year}: ${cycleLabel(y.py)}`))
  L.push(`Personal Month ${MONTHS[c.today.month - 1]} ${c.today.year}: ${cycleLabel(c.pm)}`)
  if (c.essence.length) {
    L.push('Transits (Physical/Mental/Spiritual) and Essence by age:')
    c.essence.slice(0, 6).forEach((e) => L.push(`  age ${e.age}: ${e.physical.letter}${e.mental.letter}${e.spiritual.letter} = ${label(e.essence)}`))
  }
  L.push('', 'Chaldean (Cheiro)')
  L.push(`Birth number ${c.chaldean.birth.birthNumber}; birth date ${c.chaldean.birth.destinyCompound}/${c.chaldean.birth.destiny}`)
  if (c.chaldean.name) L.push(`Name "${c.chaldean.name.name}": ${c.chaldean.name.total}${c.chaldean.name.compound !== c.chaldean.name.total ? ` (read as ${c.chaldean.name.compound})` : ''} / ${c.chaldean.name.single}`)
  if (c.thai) {
    L.push('', 'Thai เลขศาสตร์ (Thai popular practice)')
    L.push(`${c.thai.text}: ${c.thai.name.words.map((w) => `${w.word} ${w.total}`).join(', ')}; total ${c.thai.name.total}`)
    L.push(`กาลกิณี letters (${c.thai.kalakini.dayTh}): ${c.thai.kalakini.letters}; found in name: ${c.thai.kalakini.found.join(' ') || 'none'}`)
  }
  return L.join('\n')
}
