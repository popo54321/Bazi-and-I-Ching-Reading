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
import { numerologyPlain } from './plainTexts'
import { kalakini, thaiName, type Kalakini, type ThaiName } from './thaiNumbers'
import { THAI_TOTAL, VERDICT_EN } from './thaiTexts'
import {
  BRIDGE_TEXT,
  CHALLENGE_TEXT,
  CHEIRO_SINGLE,
  KARMIC_DEBT_TEXT,
  LESSON_TEXT,
  MASTER_YEAR,
  NUMBER,
  PERSONAL_MONTH,
  PERSONAL_YEAR,
  PINNACLE_TEXT,
  THEME,
  cheiroCompound,
} from './texts'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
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

const num = (r: Reduced) => NUMBER[r.value] ?? NUMBER[single(r.value)]
const short = (r: Reduced) => num(r).name.replace(/ \(master number\)/, '').replace(/^The /, 'the ')
const nm = (r: Reduced) => `${label(r)} (${num(r).name.replace(' (master number)', ', master number')})`

function karmicDebts(c: NumerologyChart): { where: string; n: number }[] {
  const out: { where: string; n: number }[] = []
  const add = (where: string, r: Reduced | undefined) => r?.karmic && out.push({ where, n: r.karmic })
  add('Life Path', c.date.lifePath)
  if ([13, 14, 16, 19].includes(c.birth.day)) out.push({ where: 'Birthday', n: c.birth.day })
  if (c.full) {
    add('Expression', c.full.expression)
    add('Soul Urge', c.full.soul)
    add('Personality', c.full.personality)
  }
  return out
}

function interplay(c: NumerologyChart): string[] {
  const lp = c.date.lifePath
  const out: string[] = []
  const f = c.full
  if (f) {
    const ex = f.expression
    const gap = Math.abs(single(lp.value) - single(ex.value))
    out.push(
      `Life Path ${label(lp)} is the road; Expression ${label(ex)} is the equipment you bring to it. ${
        gap === 0 ? 'They are the same number, so your talents fit your road exactly and the theme of ' + THEME[single(lp.value)] + ' runs through your whole life.' : inFamily(lp.value, ex.value) ? `They belong to the same number family (${FAMILY[single(lp.value)].join('-')}), so your natural talents suit your road well.` : `They come from different number families, so your talents and your road pull in different directions at times; the gap between them is ${gap}, and what bridges it is ${BRIDGE_TEXT[gap].replace(/^bridge with \d: /, '')}.`
      }`,
    )
    const so = f.soul
    const pe = f.personality
    const g2 = Math.abs(single(so.value) - single(pe.value))
    out.push(
      `Inside and outside: your Soul Urge ${label(so)} is what you want, your Personality ${label(pe)} is what people see. ${
        g2 === 0 ? 'They match, so people meet the real you straight away.' : `People first meet ${short(pe)}, while inside lives ${short(so)}. Those close to you see a side that strangers miss. The bridge between them is ${g2}: ${BRIDGE_TEXT[g2].replace(/^bridge with \d: /, '')}.`
      }`,
    )
    const core = [lp, ex, so, pe, c.date.birthday].map((r) => single(r.value))
    const counts = new Map<number, number>()
    core.forEach((n) => counts.set(n, (counts.get(n) ?? 0) + 1))
    const repeated = [...counts].filter(([, k]) => k >= 2).map(([n]) => n)
    const times = (k: number) => (k === 2 ? 'twice' : `${k} times`)
    if (repeated.length)
      out.push(
        `Repeated numbers count for more. Among your Life Path, Expression, Soul Urge, Personality and Birthday, ${list(repeated.map((n) => `${n} appears ${times(counts.get(n)!)}`))}. ${repeated.length > 1 ? `These themes (${list(repeated.map((n) => THEME[n]))}) are` : `This theme (${THEME[repeated[0]]}) is`} loud in your life, and both the strengths and the shadows show strongly.`,
      )
    const families = new Set(core.map((n) => FAMILY[n].join('-')))
    if (families.size === 1) out.push(`All your core numbers sit in the ${[...families][0]} family: a very focused, single-minded chart.`)
    if (c.maturity) out.push(`Maturity ${label(c.maturity)}: Life Path plus Expression gives the goal you grow into, felt more strongly from about age 35 to 40. Later life turns towards ${THEME[c.maturity.value] ?? THEME[single(c.maturity.value)]}.`)
  } else {
    out.push(`Your Life Path ${label(lp)} and Birthday ${label(c.date.birthday)} ${inFamily(lp.value, c.date.birthday.value) ? 'belong to the same number family, so your natural gift serves your road' : 'come from different number families, so your natural gift adds a different colour to your road'}.`)
  }
  const masters = [
    ['Life Path', lp],
    ['Expression', f?.expression],
    ['Soul Urge', f?.soul],
    ['Personality', f?.personality],
    ['Birthday', c.date.birthday],
  ].filter(([, r]) => (r as Reduced | undefined)?.master) as [string, Reduced][]
  if (masters.length) out.push(`Master number${masters.length > 1 ? 's' : ''} ${list(masters.map(([w, r]) => `${r.value} (${w})`))}${masters.length > 1 ? ': each is' : ' is'} a higher octave of its base number and asks more of you. Master numbers often feel like their base number (${list(masters.map(([, r]) => `${r.value} as ${single(r.value)}`))}) until you grow into them, usually in your thirties or later.`)
  return out
}

export function numerologyReading(c: NumerologyChart): Reading {
  const S: ReadingSection[] = []
  const lp = c.date.lifePath
  const L = num(lp)
  const f = c.full

  // 1. Core numbers
  const coreBullets = [
    `Life Path ${nm(lp)}: your road and purpose, from the full birth date.`,
    ...(f
      ? [
          `Expression (Destiny) ${nm(f.expression)}: your talents, from every letter of your birth name.`,
          `Soul Urge (Heart's Desire) ${nm(f.soul)}: what you want deep down, from the vowels.`,
          `Personality ${nm(f.personality)}: how others first see you, from the consonants.`,
          `Maturity ${nm(c.maturity!)}: the goal of later life.`,
        ]
      : []),
    `Birthday ${label(c.date.birthday)}: a special gift, from your day of birth (${c.birth.day}).`,
    `Attitude ${label(c.date.attitude)}: the first impression you give, from month plus day.`,
  ]
  S.push({
    id: 'core',
    title: 'Your core numbers',
    native: 'Pythagorean',
    paragraphs: [
      `Numerology turns your birth date and the letters of your birth name into numbers from 1 to 9, plus the master numbers 11, 22 and 33, which are kept unreduced. Each number is a theme rather than a fixed fate. This chart uses the Pythagorean system (A=1 … I=9, J=1 … and so on), the method most numerologists use today, with the calculation rules taught by Hans Decoz.`,
      f
        ? `The name used is your full name at birth, ${f.parts.map((p) => cap(p.part.toLowerCase())).join(' ')}. Numerologists use the birth name because it is the "original blueprint"; a name you use now changes the surface, not the core.`
        : `No full birth name is entered yet, so only the date-based numbers are shown. Add your full name at birth above to see your Expression, Soul Urge, Personality and more.`,
    ],
    bullets: coreBullets,
    tone: 'favourable',
  })

  if (!f)
    S.push({
      id: 'name-needed',
      title: 'Add your full name at birth',
      paragraphs: ['Half of numerology comes from the name. Enter the full name on your birth certificate, every given name and the family name, spelled as it was then. If you were born with a Thai name, use its usual romanised spelling for the Pythagorean numbers and add the Thai script separately for Thai เลขศาสตร์.'],
    })

  // 2. Life Path
  const comp = `month ${c.birth.month} gives ${label(c.date.month)}, day ${c.birth.day} gives ${label(c.date.day)}, year ${c.birth.year} gives ${label(c.date.year)}; together ${c.date.month.value} + ${c.date.day.value} + ${c.date.year.value} = ${lp.compound}${lp.chain.length > 1 ? `, which reduces to ${lp.value}` : ''}`
  S.push({
    id: 'lifepath',
    title: `Life Path ${label(lp)}: ${L.name}`,
    native: 'the road',
    paragraphs: [
      `How it is found: ${comp}. Month, day and year are reduced separately first, as Decoz teaches, because adding all the digits at once can hide a master number or a karmic debt.`,
      L.path,
      L.core,
      `Strengths to build on: ${list(L.strengths)}. Shadows to watch: ${list(L.shadows)}.`,
      ...(lp.master ? [`As a master number, ${lp.value} also carries the lessons of ${single(lp.value)}: ${NUMBER[single(lp.value)].path}`] : []),
      ...(lp.karmic ? [KARMIC_DEBT_TEXT[lp.karmic]] : []),
    ],
    tone: 'favourable',
  })

  if (f) {
    const ex = f.expression
    const parts = f.parts.map((p) => `${cap(p.part.toLowerCase())} ${p.all}${p.allR.value !== p.all ? ` → ${p.allR.value}` : ''}`)
    const mastersIn = f.parts.filter((p) => p.allR.master)
    S.push({
      id: 'expression',
      title: `Expression ${label(ex)}: ${num(ex).name}`,
      native: 'talents',
      paragraphs: [
        `How it is found: each name is added up and reduced on its own (${parts.join('; ')}), then the results are added: ${f.parts.map((p) => p.allR.value).join(' + ')} = ${ex.compound}${ex.chain.length > 1 ? ` → ${ex.value}` : ''}.`,
        num(ex).talent,
        num(ex).core,
        ...(mastersIn.length ? [`${list(mastersIn.map((p) => cap(p.part.toLowerCase())))} reduce${mastersIn.length > 1 ? '' : 's'} to the master number ${list(mastersIn.map((p) => String(p.allR.value)))}, which adds ${list(mastersIn.map((p) => THEME[p.allR.value]))} to the way you work.`] : []),
        ...(ex.karmic ? [KARMIC_DEBT_TEXT[ex.karmic]] : []),
      ],
    })
    const yLine = f.ys.length
      ? c.y === 'auto'
        ? `Your name has a Y. By the common rule, Y is a vowel when it carries the vowel sound of its syllable (Lynn, Mary, Bryan) and a consonant when a vowel comes just before it (Murray) or it opens the name before a vowel (Yolanda). Here: ${f.ys.map((y) => `${cap(y.part.toLowerCase())}: ${y.vowel ? 'vowel' : 'consonant'}`).join('; ')}. If it sounds otherwise in your name, change the Y setting above.`
        : `Your name has a Y, counted as a ${c.y} by your choice above.`
      : ''
    S.push({
      id: 'soul',
      title: `Soul Urge ${label(f.soul)}: ${num(f.soul).name}`,
      native: "heart's desire",
      paragraphs: [
        `From the vowels of each name (${f.parts.map((p) => `${cap(p.part.toLowerCase())} ${p.vowels}`).join('; ')}).${yLine ? ' ' + yLine : ''}`,
        num(f.soul).heart,
        `What feeds you: ${THEME[f.soul.value] ?? THEME[single(f.soul.value)]}. When life lacks this, you feel restless or empty even when everything looks fine from outside.`,
        ...(f.soul.karmic ? [KARMIC_DEBT_TEXT[f.soul.karmic]] : []),
      ],
    })
    S.push({
      id: 'personality',
      title: `Personality ${label(f.personality)}: ${num(f.personality).name}`,
      native: 'first impression',
      paragraphs: [
        `From the consonants (${f.parts.map((p) => `${cap(p.part.toLowerCase())} ${p.consonants}`).join('; ')}). The Personality is the front door: what you let people see first, and what draws certain people and situations to you.`,
        num(f.personality).outer,
        ...(f.personality.karmic ? [KARMIC_DEBT_TEXT[f.personality.karmic]] : []),
      ],
    })
  }

  S.push({ id: 'interplay', title: 'How your numbers work together', paragraphs: interplay(c) })

  // Karmic debts and lessons
  const debts = karmicDebts(c)
  const karmicParas: string[] = []
  if (debts.length) {
    karmicParas.push(`Karmic debt numbers (13, 14, 16 and 19) are double numbers that appear on the way down to a core number. Numerologists read them as lessons carried in: habits to correct rather than punishments. Yours: ${list(debts.map((d) => `${d.n} in the ${d.where}`))}.`)
    for (const n of [...new Set(debts.map((d) => d.n))]) karmicParas.push(KARMIC_DEBT_TEXT[n])
  } else karmicParas.push('None of your core numbers passes through a karmic debt number (13, 14, 16 or 19). Your lessons come through the cycles and challenges below rather than an inherited debt.')
  const kBullets: string[] = []
  if (f) {
    if (f.karmicLessons.length) karmicParas.push(`Karmic Lessons are numbers missing from your birth name. You have ${f.karmicLessons.length}: ${list(f.karmicLessons.map(String))}. They point to skills you did not bring with you and will meet again until you learn them.`)
    else karmicParas.push('Your birth name contains every number from 1 to 9, so you have no Karmic Lessons: a well-rounded set of tools.')
    kBullets.push(...f.karmicLessons.map((n) => cap(LESSON_TEXT[n])))
    const hp = f.hiddenPassion
    karmicParas.push(
      hp.length === 1
        ? `Hidden Passion ${hp[0]}: the number repeated most often in your name (${f.counts[hp[0]]} times), a talent that pushes to be used: ${THEME[hp[0]]}.`
        : `Hidden Passion ${list(hp.map(String))}: these numbers tie as the most repeated in your name (${f.counts[hp[0]]} times each), talents that push to be used: ${hp.map((n) => THEME[n]).join('; ')}.`,
    )
    karmicParas.push(`Subconscious Self ${f.subconscious}: nine minus the number of Karmic Lessons. It shows how you react in a crisis. ${f.subconscious >= 8 ? 'You have many resources to draw on, and tend to stay calm and capable under pressure.' : f.subconscious >= 6 ? 'You cope well but can scatter your energy when surprised; a pause before reacting helps.' : 'Surprises can rattle you; routines and trusted advisers steady you.'}`)
  }
  S.push({ id: 'karmic', title: 'Karmic debts, lessons and passions', native: 'karma', paragraphs: karmicParas, bullets: kBullets, tone: debts.length ? 'mixed' : undefined })

  if (f) {
    const fv = f.firstVowel
    S.push({
      id: 'details',
      title: 'Smaller numbers that add detail',
      paragraphs: [
        `Balance ${label(f.balance)} (from your initials) shows how you handle trouble: ${balanceText(f.balance.value)}.`,
        `Cornerstone ${f.cornerstone.letter} (${f.cornerstone.value}), the first letter of your first name, shows how you approach new things: with the energy of ${THEME[f.cornerstone.value]}. Capstone ${f.capstone.letter} (${f.capstone.value}), its last letter, shows how you finish: through ${THEME[f.capstone.value]}.${fv ? ` First vowel ${fv.letter} (${fv.value}) is your quickest, most instinctive reaction: ${THEME[fv.value]}.` : ''}`,
        `Birthday ${label(c.date.birthday)}: ${NUMBER[c.date.birthday.value]?.gift ?? NUMBER[single(c.date.birthday.value)].gift}`,
      ],
    })
  }

  // Life areas
  const ex = f?.expression
  const talentsFrom = ex && single(ex.value) !== single(lp.value) ? ` Your Expression ${label(ex)} adds: ${num(ex).work}` : ''
  S.push({
    id: 'work',
    title: 'Work and money',
    paragraphs: [
      `Life Path ${lp.value}: ${L.work}${talentsFrom}`,
      `Money: ${L.money}${ex && single(ex.value) !== single(lp.value) ? ` With Expression ${ex.value}: ${num(ex).money}` : ''}`,
      ...(f && f.counts[8] === 0 ? ['There is no 8 in your birth name, so money and authority are skills you build consciously rather than ones you are born with: simple systems and good advisers matter.'] : []),
      ...(f && f.counts[8] >= 3 ? [`Your name holds ${f.counts[8]} eights, a strong natural feel for business, money and management.`] : []),
    ],
  })
  S.push({
    id: 'love',
    title: 'Love and relationships',
    paragraphs: [
      L.love,
      ...(f
        ? [
            single(f.soul.value) === single(lp.value)
              ? `Your Soul Urge is also ${f.soul.value}, so what you want in love matches the road you walk.`
              : `Your Soul Urge ${f.soul.value} adds what you need underneath: ${num(f.soul).love}`,
            `Your Personality ${f.personality.value} is what attracts people at first; a match lasts when a partner also meets the Soul Urge.`,
          ]
        : []),
      `Numbers in the same family as your Life Path (${FAMILY[single(lp.value)].join(', ')}) understand you most easily; numbers from other families bring growth through difference. Compare Life Paths for a quick check of compatibility.`,
    ],
  })
  S.push({ id: 'wellbeing', title: 'Wellbeing', paragraphs: [`${L.wellbeing} This is a reflection on temperament, not health advice.`] })

  // Timing
  const [y0, y1, y2] = c.years
  const yearPara = (y: { year: number; py: CycleNumber }, first: boolean) => {
    const t = PERSONAL_YEAR[y.py.value]
    return `${first ? 'This year' : y.year}: Personal Year ${cycleLabel(y.py)}, ${t.theme.toLowerCase()}. ${first ? t.text : t.text.split('. ').slice(0, 2).join('. ') + '.'} Good for: ${t.do}. Avoid: ${t.avoid}.${y.py.master ? ' ' + MASTER_YEAR[y.py.master] : ''}`
  }
  S.push({
    id: 'timing',
    title: `Now and the next two years`,
    native: 'Personal Year',
    paragraphs: [
      `Your Personal Year is your birth month plus birth day plus the year's own number, each reduced. It runs from 1 January to 31 December, the method most numerologists use (a few start it at the birthday). Personal Years move through a nine-year cycle from 1 (seeding) to 9 (completion).`,
      `${y0.year} is a Universal Year ${cycleLabel(c.uy)} for everyone. ${yearPara(y0, true)}`,
      `This month (${MONTHS[c.today.month - 1]}) is your Personal Month ${cycleLabel(c.pm)}: ${PERSONAL_MONTH[c.pm.value]}.`,
      yearPara(y1, false),
      yearPara(y2, false),
    ],
    tone: 'favourable',
  })

  // Pinnacles and challenges
  const pi = c.pinnacle
  const p = c.date.pinnacles[pi]
  const ch = c.date.challenges[pi]
  S.push({
    id: 'pinnacles',
    title: 'Pinnacles and challenges',
    native: 'life chapters',
    paragraphs: [
      `Your life falls into four chapters. Each has a Pinnacle (its opportunity) and a Challenge (its lesson). The first chapter ends at age 36 minus your Life Path (${36 - single(lp.value)}); the next two last nine years each; the last runs for the rest of life. The change is felt over the year of the birthday it falls on.`,
      `Now (age ${c.age}) you are in chapter ${pi + 1}, ${ageRange(p.from, p.to)}. Pinnacle ${label(p.number)}: ${PINNACLE_TEXT[p.number.value]}. Challenge ${ch.number.value}: ${CHALLENGE_TEXT[ch.number.value]}.`,
      ...(pi < 3 ? [`Next, ${ageRange(c.date.pinnacles[pi + 1].from, c.date.pinnacles[pi + 1].to)}: Pinnacle ${label(c.date.pinnacles[pi + 1].number)}, ${PINNACLE_TEXT[c.date.pinnacles[pi + 1].number.value]}.`] : []),
      `Your third Challenge, ${c.date.challenges[2].number.value}, is often called the main challenge, because it runs underneath your whole life: ${CHALLENGE_TEXT[c.date.challenges[2].number.value]}.`,
    ],
    bullets: c.date.pinnacles.map((q, i) => `Chapter ${i + 1}, ${ageRange(q.from, q.to)}: Pinnacle ${label(q.number)} (${THEME[q.number.value]}); Challenge ${c.date.challenges[i].number.value}.`),
  })

  if (c.essence.length) {
    const e = c.essence[0]
    S.push({
      id: 'essence',
      title: 'Letter transits and Essence',
      native: 'transits',
      paragraphs: [
        `Each letter of your birth name rules a stretch of years equal to its value (A for 1 year, B for 2 … I for 9, J for 1 again). The first name gives the Physical transit, the middle name(s) the Mental and the last name the Spiritual${f && f.parts.length < 3 ? ' (with no middle name, the last name gives both the Mental and the Spiritual, as Decoz teaches)' : ''}. Their sum is the Essence: the lesson of that year of life, from birthday to birthday.`,
        `At age ${e.age}: Physical ${e.physical.letter} (${e.physical.value}, ages ${e.physical.from} to ${e.physical.to - 1}), Mental ${e.mental.letter} (${e.mental.value}, ages ${e.mental.from} to ${e.mental.to - 1}), Spiritual ${e.spiritual.letter} (${e.spiritual.value}, ages ${e.spiritual.from} to ${e.spiritual.to - 1}). Essence ${label(e.essence)}: ${THEME[e.essence.value] ?? THEME[single(e.essence.value)]}.${e.essence.karmic ? ` The sum passes through karmic debt ${e.essence.karmic}, so that lesson is active this year.` : ''}`,
      ],
      bullets: essenceRuns(c.essence.slice(1)).map((r) => `${r.from === r.to ? `Age ${r.from}` : `Ages ${r.from} to ${r.to}`}: ${r.e.physical.letter} ${r.e.mental.letter} ${r.e.spiritual.letter}, Essence ${label(r.e.essence)}, ${THEME[r.e.essence.value] ?? THEME[single(r.e.essence.value)]}.`),
    })
  }

  if (c.minor && f) {
    const mi = c.minor
    S.push({
      id: 'minor',
      title: 'The name you use now',
      paragraphs: [
        `${mi.parts.map((p) => cap(p.part.toLowerCase())).join(' ')} gives a Minor Expression ${label(mi.expression)}, Minor Soul Urge ${label(mi.soul)} and Minor Personality ${label(mi.personality)}. A name used every day adds a layer on top of the birth name: it does not replace your core numbers, but it shapes how you come across and which talents get used.`,
        single(mi.expression.value) === single(f.expression.value)
          ? 'Its Expression matches your birth name, so it reinforces your natural talents.'
          : `It adds ${THEME[mi.expression.value] ?? THEME[single(mi.expression.value)]} to your birth Expression of ${THEME[f.expression.value] ?? THEME[single(f.expression.value)]}.`,
      ],
    })
  }

  // Chaldean
  const cb = c.chaldean.birth
  const cn = c.chaldean.name
  const chParas = [
    `Chaldean numerology is the older Babylonian-style system that Cheiro made famous. Letters take values 1 to 8 by sound (9 is held sacred and not used), and it reads the name you are known by. Compound numbers from 10 to 52 carry their own meanings.`,
    `Birth number (your day of birth, ${c.birth.day}): ${cb.birthNumber}, ${CHEIRO_SINGLE[cb.birthNumber]}. Whole birth date: ${cb.destinyCompound} → ${cb.destiny}, ${CHEIRO_SINGLE[cb.destiny]}.`,
  ]
  if (cn) {
    const cc = cn.compound >= 10 ? cheiroCompound(cn.compound) : null
    chParas.push(`Name ${titleCase(cn.name)} (${c.currentName ? 'the name you use now' : 'your birth name'}): total ${cn.total}${cn.compound !== cn.total ? `, read as ${cn.compound}` : ''}, single ${cn.single}, ${CHEIRO_SINGLE[cn.single]}.${cc ? ` Compound ${cn.compound}${cc.symbol ? `, ${cc.symbol}` : ''}: ${cc.text}.` : ''}`)
    chParas.push(cn.single === cb.birthNumber || inFamily(cn.single, cb.birthNumber) ? 'Cheiro held that a name in harmony with the birth number brings luck; yours is in tune with it.' : `Cheiro held that a name should harmonise with the birth number (${cb.birthNumber}); yours (${cn.single}) is in a different family, which is why some people adjust the spelling of the name they use.`)
  } else chParas.push('Enter your name above to see the Chaldean name number.')
  S.push({ id: 'chaldean', title: 'Chaldean numbers (Cheiro)', native: 'Chaldean', paragraphs: chParas })

  // Thai
  if (c.thai) {
    const t = c.thai
    const words = t.name.words
    const totals = words.map((w) => `${w.word} ${w.total}`)
    const mean = (n: number) => (THAI_TOTAL[n] ? `${n}, ${THAI_TOTAL[n].title} (${VERDICT_EN[THAI_TOTAL[n].v]}): ${THAI_TOTAL[n].text}` : `${n}: beyond the 1 to 100 table`)
    const k = t.kalakini
    S.push({
      id: 'thai',
      title: 'Thai name number',
      native: 'เลขศาสตร์',
      paragraphs: [
        `Thai เลขศาสตร์ (popular Thai number lore, used when choosing names, phone numbers and car plates) gives every Thai consonant, vowel and tone mark a value from 1 to 9 and adds them up. This is Thai popular practice, separate from the Pythagorean system above.`,
        `${totals.join(', ')}${words.length > 1 ? `; total ${t.name.total}` : ''}.`,
        ...words.map((w) => `${w.word}: ${mean(w.total)}.`),
        ...(words.length > 1 ? [`Whole name: ${mean(t.name.total)}.`] : []),
        `กาลกิณี (Misfortune) letters for a ${dayEn(k.dayTh)} birth are ${[...k.letters].join(' ')}. ${k.found.length ? `Your Thai name contains ${k.found.join(' ')}; Thai custom avoids these in names, though many people keep a family name as it is.` : 'Your Thai name has none of them, which Thai custom counts as good.'}`,
        ...(t.name.skipped.length ? [`Not counted (no agreed value): ${t.name.skipped.join(' ')}.`] : []),
        'Thai teachers grade some totals differently; the meanings here follow one widely read list.',
      ],
    })
  }

  // Advice
  const adv = [L.advice]
  if (f && num(f.soul).advice !== L.advice) adv.push(`For your inner self (Soul Urge ${f.soul.value}): ${num(f.soul).advice}`)
  adv.push(`For ${y0.year}: ${PERSONAL_YEAR[y0.py.value].do}.`)
  adv.push(`For this chapter of life: lean into ${THEME[p.number.value]}, and work on the challenge of ${CHALLENGE_TEXT[ch.number.value].split(':')[0].replace('the challenge of ', '')}.`)
  if (f?.karmicLessons.length) adv.push(`Practise what your name lacks (${f.karmicLessons.join(', ')}): ${f.karmicLessons.map((n) => LESSON_TEXT[n].replace(/^no \d+s: learning /, '')).join('; ')}.`)
  S.push({ id: 'advice', title: 'Practical advice', paragraphs: adv, tone: 'favourable' })

  const headline = `Life Path ${label(lp)}, ${L.name}${f ? `, with Expression ${label(f.expression)} and Soul Urge ${label(f.soul)}` : ''}. ${y0.year} is your Personal Year ${cycleLabel(y0.py)}: ${PERSONAL_YEAR[y0.py.value].theme.toLowerCase()}.`
  const plain = numerologyPlain(c, debts)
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
const DAY_EN: Record<string, string> = { อาทิตย์: 'Sunday', จันทร์: 'Monday', อังคาร: 'Tuesday', พุธ: 'Wednesday', พุธกลางคืน: 'Wednesday night', พฤหัสบดี: 'Thursday', ศุกร์: 'Friday', เสาร์: 'Saturday' }
export const dayEn = (th: string) => (DAY_EN[th] ? `${DAY_EN[th]} (${th})` : th)

function balanceText(n: number): string {
  const t: Record<number, string> = {
    1: 'face trouble head-on with your own strength, but do not shut people out',
    2: 'seek peace and co-operation, but do not give in just to avoid conflict',
    3: 'lift the mood with humour and talk it through, without making light of what matters',
    4: 'get organised and deal with it step by step',
    5: 'stay flexible and look for a new angle, but avoid escaping into distraction',
    6: 'turn to the people who love you, and accept help as well as giving it',
    7: 'step back, think it through and trust your inner knowing',
    8: 'take charge calmly and use good judgement, without trying to control everything',
    9: 'take the wider view, be compassionate and let go of what cannot be changed',
    11: 'trust your intuition and stay calm; your sensitivity is an early-warning system',
    22: 'turn the problem into a practical plan',
  }
  return t[n] ?? t[single(n)]
}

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
  L.push(`Karmic debts: ${debts.length ? debts.map((d) => `${d.n} (${d.where})`).join(', ') : 'none'}`)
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
