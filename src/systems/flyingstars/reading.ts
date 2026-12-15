import type { Reading, ReadingSection } from '../../reading/types'
import { solarYearMonth } from '../ninestar/ninestar'
import {
  BAD_MANSIONS,
  BRANCH_ANIMAL,
  BRANCHES,
  FLIGHT,
  GOOD_MANSIONS,
  mountainLabel,
  monthOverlay,
  timely,
  periodStart,
  ROWS,
  yearOverlay,
  type KuaProfile,
  type NatalChart,
  type Overlay,
  type Palace,
  type Star,
} from './flyingstars'
import { homeChart, houseFit, readSectors, visitNote, type Home, type Sector } from './home'
import { PLAIN_FORMATION, PLAIN_KUA, PLAIN_NOTES } from './plainTexts'
import { FORMATION_TEXT, KUA_TEXT, MANSION_TEXT, PALACE_EN, PALACE_ZH, SOLAR_MONTH_START, STAR_FS, TIMELINESS_TEXT } from './texts'

const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
export const starName = (s: Star) => `${s} ${STAR_FS[s].zh.slice(0, 2)}`
const deg = (n: number) => `${Math.round(n * 10) / 10}°`
const uniq = <T,>(xs: T[]) => [...new Set(xs)]
/** "the south and the north-west": parts of a home in plain words. */
const spots = (ps: Palace[]) => list(uniq(ps).map((p) => `the ${PALACE_EN[p]}`))
/** What a part of the home is good for, in plain words. */
function goodFor(s: Sector): string {
  const work = timely(s.facingState)
  const rest = timely(s.mountainState)
  return work && rest ? 'work or a busy living area, and also for sleep' : work ? 'work or a busy living area' : rest ? 'sleep or quiet study' : 'everyday living'
}
/** "is the best place" or "are the best places". */
const bestPlace = (ps: Palace[]) => (uniq(ps).length > 1 ? 'are the best places' : 'is the best place')
const MONTH_FULL: Record<string, string> = { Jan: 'January', Feb: 'February', Mar: 'March', Apr: 'April', May: 'May', Jun: 'June', Jul: 'July', Aug: 'August', Sep: 'September', Oct: 'October', Nov: 'November', Dec: 'December' }
const fullDate = (d: string) => d.replace(/[A-Z][a-z]{2}$/, (m) => MONTH_FULL[m] ?? m)

export function kuaSections(k: KuaProfile): ReadingSection[] {
  const t = KUA_TEXT[k.kua]
  const d = k.dirs
  const dirLine = (m: keyof typeof d) => `${MANSION_TEXT[m].zh} ${MANSION_TEXT[m].en}: ${PALACE_EN[d[m]]}`
  const core: ReadingSection = {
    id: 'kua',
    title: 'Your Gua number',
    native: '命卦 · 八宅',
    tone: 'favourable',
    paragraphs: [
      `Your Gua (命卦, life trigram) is ${k.kua}, ${t.trigram}, worked out from your solar birth year ${k.solarYear} (the Chinese solar year starts at 立春, about 4 February) and your sex. ${cap(t.nature)}.`,
      ...(k.raw === 5 ? [`Your number first came out as 5, which has no trigram. By the usual rule a man with 5 takes 2 (坤) and a woman takes 8 (艮); a few schools use 2 for both or 8 for both, so treat this as the common choice, not the only one.`] : []),
      `You belong to the ${k.group} group (${k.group === 'East' ? '東四命: Gua 1, 3, 4 and 9' : '西四命: Gua 2, 6, 7 and 8'}). In the Eight Mansions school (八宅) your four good directions are the four ${k.group === 'East' ? 'east-group directions, north, south, east and south-east' : 'west-group directions, north-west, west, north-east and south-west'}; the other four are your bad directions.`,
    ],
    bullets: [...GOOD_MANSIONS.map((m) => `${dirLine(m)}, ${MANSION_TEXT[m].text}.`), ...BAD_MANSIONS.map((m) => `${dirLine(m)}, ${MANSION_TEXT[m].text}.`)],
    plainTitle: 'Your lucky directions',
    plain: [
      `${PLAIN_KUA[k.kua].image} Worked out from your birth year, your luckiest direction is ${PALACE_EN[d.shengQi]}, for success and money.`,
      `${cap(PALACE_EN[d.tianYi])} helps health and rest, ${PALACE_EN[d.yanNian]} helps relationships, and ${PALACE_EN[d.fuWei]} helps calm focus. Try to avoid ${PALACE_EN[d.jueMing]}, your least lucky direction.`,
      ...(k.raw === 5 ? ['Your birth year needs a tie-break rule that teachers disagree on, so treat these as the most common answer rather than the only one.'] : []),
    ],
  }
  const use: ReadingSection = {
    id: 'kua-use',
    title: 'How to use your directions',
    native: '坐向 · 床頭 · 門',
    paragraphs: [
      `Desk: sit so that you face ${PALACE_EN[d.shengQi]} (生氣) for work and money, or ${PALACE_EN[d.fuWei]} (伏位) for calm study. Facing ${PALACE_EN[d.tianYi]} (天醫) helps when you need support from others.`,
      `Bed: point the head of the bed towards ${PALACE_EN[d.tianYi]} (天醫) for rest and health or ${PALACE_EN[d.yanNian]} (延年) for harmony with a partner. Avoid the head towards ${PALACE_EN[d.jueMing]} (絕命) or ${PALACE_EN[d.wuGui]} (五鬼).`,
      `Front door: a door that faces ${PALACE_EN[d.shengQi]}, ${PALACE_EN[d.tianYi]} or ${PALACE_EN[d.yanNian]} suits you best. If yours faces a bad direction, you do not need to move: use a good direction for the desk and bed, and keep the entrance bright and tidy.`,
      `Meetings and travel: when you can choose where you sit, face ${PALACE_EN[d.shengQi]}. On a long day, a chair facing ${PALACE_EN[d.yanNian]} keeps talks friendly.`,
      'Directions are measured with a compass from where you sit or lie, not from the street. Use the direction your face (or the top of your head in bed) points to.',
      'This is the Eight Mansions part. It is personal and does not change with time. The Flying Star part below is about the home and changes with every year and month; when the two disagree, most teachers let Flying Stars decide which room to use and Eight Mansions decide which way to face inside it.',
    ],
    plainTitle: 'Putting your directions to work',
    plain: [
      `At a desk, sit facing ${PALACE_EN[d.shengQi]} for work and money, or ${PALACE_EN[d.fuWei]} for calm study.`,
      `In bed, point the top of your head towards ${PALACE_EN[d.tianYi]} for rest, or ${PALACE_EN[d.yanNian]} for harmony with a partner. Avoid pointing it towards the ${PALACE_EN[d.jueMing]} or the ${PALACE_EN[d.wuGui]}.`,
      'Check with a phone compass from where you sit or lie. If your front door faces a less lucky way, there is no need to move: the desk and bed matter more.',
    ],
  }
  return [core, use]
}

function sectorLine(s: Sector): string {
  const where = s.palace === 'C' ? 'Centre' : `${cap(PALACE_EN[s.palace])} (${PALACE_ZH[s.palace]})`
  const head = `${where}: mountain ${s.mountain}, facing ${s.facing} (base ${s.base}).`
  const bothIn = timely(s.mountainState) && timely(s.facingState)
  const people = `People star ${s.mountain} is ${TIMELINESS_TEXT[s.mountainState].en}: ${s.mountainState === 'prosperous' || s.mountainState === 'growing' ? STAR_FS[s.mountain].timely : STAR_FS[s.mountain].untimely}.`
  const money = `Money star ${s.facing} is ${TIMELINESS_TEXT[s.facingState].en}: ${s.facingState === 'prosperous' || s.facingState === 'growing' ? STAR_FS[s.facing].timely : STAR_FS[s.facing].untimely}.`
  const suits = s.suits.length ? ` Suits: ${list(s.suits)}.` : ''
  const cure = s.cures.length ? ` ${s.cures.join(' ')}` : ''
  return `${head} ${s.pair}${bothIn && s.mountain !== s.facing ? ' (both stars are in season now, so the good side of the pair shows more than the warning)' : ''}. ${people} ${money}${suits}${cure}`
}

function overlayLines(c: NatalChart, o: Overlay): string[] {
  return FLIGHT.filter((p) => p !== 'C').map((p) => {
    const v = o.board[p]
    const notes = visitNote(c, p, v, o.afflictions, o.solarMonth ? 'month' : 'year')
    return `${cap(PALACE_EN[p])}: visiting star ${starName(v)}${notes.length ? `; ${notes.join('; ')}` : ''}.`
  })
}

function afflictionLine(o: Overlay, what: 'year' | 'month'): string {
  const a = o.afflictions
  const i = BRANCHES.indexOf(a.branch)
  return `${what === 'year' ? `Year of the ${BRANCH_ANIMAL[i]} (${a.branch})` : `${a.branch} month`}: ${starName(o.center)} in the centre. Five Yellow (五黃) is in the ${PALACE_EN[a.five]}, the Sickness Star (二黑) in the ${PALACE_EN[a.two]}. ${what === 'year' ? `Grand Duke 太歲 at ${a.taiSui.zh} (${mountainLabel(a.taiSui)}, ${deg(a.taiSui.centre)}), ` : ''}${what === 'year' ? '歲破 Year Breaker' : '月破 Month Breaker'} at ${a.breaker.zh} (${mountainLabel(a.breaker)}), Three Killings 三煞 in the ${PALACE_EN[a.sanSha.palace]} (${a.sanSha.mountains}).`
}

export function chartSummary(c: NatalChart): string {
  const f = c.facing
  const s = c.sitting
  return `${s.zh}山${f.zh}向 (sitting ${mountainLabel(s)} ${s.pinyin}, facing ${mountainLabel(f)} ${f.pinyin}), Period ${c.period}, ${c.method === 'replacement' ? '替卦 replacement chart' : '下卦 normal chart'}`
}

function sectorsPlain(sectors: Sector[]): string[] {
  const ranked = sectors.filter((s) => s.palace !== 'C').sort((a, b) => b.score - a.score)
  const [b1, b2] = ranked
  const w = ranked[ranked.length - 1]
  const heavy = w.mountain === 5 || w.facing === 5 || w.mountain === 2 || w.facing === 2
  return [
    `The luckiest parts of this home are the ${PALACE_EN[b1.palace]} and the ${PALACE_EN[b2.palace]}. The ${PALACE_EN[b1.palace]} is good for ${goodFor(b1)}.`,
    w.tone === 'challenging'
      ? `The ${PALACE_EN[w.palace]} is the weakest spot, so it suits storage, a bathroom or a room you rarely use. ${heavy ? 'Metal things you already own, like a brass bowl or a metal lamp, help calm it; avoid red, candles and drilling there.' : 'Keep it tidy and calm; the detail gives a simple traditional fix.'}`
      : `The ${PALACE_EN[w.palace]} is the least lucky spot, though nothing there is serious.`,
    'Keep the middle of the home open, tidy and uncluttered.',
  ]
}

function yearPlain(c: NatalChart, o: Overlay, year: number): string[] {
  const a = o.afflictions
  const avoid = uniq([a.sanSha.palace, a.breaker.palace]).filter((p) => p !== a.five)
  const lift = FLIGHT.filter((p) => p !== 'C' && o.board[p] === c.period)
  return [
    `From 4 February ${year}, the ${PALACE_EN[a.five]} of the home carries the year’s heaviest bad luck, so avoid building work or drilling there. The ${PALACE_EN[a.two]} has low energy this year, so keep it bright, airy and calm.`,
    [
      avoid.length ? `Also avoid starting building work in ${spots(avoid)}.` : '',
      `At a desk, sit with your back to the ${PALACE_EN[a.taiSui.palace]} rather than facing it, and face the ${PALACE_EN[a.sanSha.palace]} rather than having it behind you.`,
    ].filter(Boolean).join(' '),
    ...(lift.length ? [`${cap(spots(lift))} gets a lift this year, so it is a good time to use it more.`] : []),
  ]
}

function monthPlain(mo: Overlay, yo: Overlay, from: string): string[] {
  const touchy = [yo.afflictions.five, yo.afflictions.two]
  const overlap = uniq([mo.afflictions.five, mo.afflictions.two]).filter((p) => touchy.includes(p))
  return [
    `From ${fullDate(from)}, this month’s touchiest spot is the ${PALACE_EN[mo.afflictions.five]}, and the ${PALACE_EN[mo.afflictions.two]} is low on energy. Monthly effects are light compared with the year’s.`,
    overlap.length ? `They land on this year’s touchy spots in ${spots(overlap)}, so take extra care to keep things calm there.` : 'They do not land on this year’s touchy spots, so this is an easy month for the home.',
  ]
}

export function homeSections(h: Home, k: KuaProfile, today: Date): ReadingSection[] {
  const c = homeChart(h)
  const sectors = readSectors(c)
  const id = `home-${h.id}`
  const out: ReadingSection[] = []
  const forms = c.formations.map((f) => FORMATION_TEXT[f])
  const start = periodStart(c.period, h.year ?? today.getFullYear())
  const overview: string[] = [
    `${h.name} faces ${deg(c.facingDeg)}, in the mountain ${c.facing.zh} (${c.facing.pinyin}, ${mountainLabel(c.facing)}), so it sits ${c.sitting.zh} (${c.sitting.pinyin}, ${mountainLabel(c.sitting)}) at the back. The chart is for Period ${c.period} (${start} to ${start + 19}), when the home was built or moved into.`,
    c.method === 'replacement'
      ? `The facing is ${deg(Math.abs(c.offset))} from the middle of ${c.facing.zh}, leaning towards ${c.leansTo.zh}, so the replacement chart (替卦) is used: the stars that enter the centre are swapped by the replacement verse.${c.replacementSame ? ' For this facing the swap changes nothing, so it matches the normal chart.' : ` The normal chart would put ${c.mountainFlight.original} and ${c.facingFlight.original} in the centre; the replacement chart uses ${c.mountainFlight.center} and ${c.facingFlight.center}.`}`
      : `The facing is ${deg(Math.abs(c.offset))} from the middle of ${c.facing.zh}, inside the middle 9°, so the normal chart (下卦) applies.`,
    ...(c.voidLine ? [`The facing is on the line between ${c.facing.zh} and ${c.leansTo.zh} (${c.voidLine === 'major' ? '大空亡, between two palaces' : '小空亡, between two mountains of one palace'}). Teachers read this as mixed, unsettled qi. Check the compass again from a few spots; if it really sits on the line, read both charts and favour the quieter one.`] : []),
    forms.length ? `Formations: ${forms.map((f) => `${f.zh} (${f.en})`).join(', ')}.` : 'No special formation, so read the sectors one by one.',
  ]
  const natalTone: ReadingSection['tone'] = forms.some((f) => f.good === false) ? 'challenging' : forms.some((f) => f.good) ? 'favourable' : 'mixed'
  out.push({
    id,
    title: `${h.name}: the natal chart`,
    native: `${c.sitting.zh}山${c.facing.zh}向 · ${c.period}運`,
    paragraphs: [...overview, ...forms.map((f) => `${f.zh}: ${f.text}`)],
    tone: natalTone,
    plainTitle: `${h.name}: the big picture`,
    plain: [
      [
        `${h.name} faces ${PALACE_EN[c.facing.palace]}.`,
        c.voidLine ? 'Its front sits right on a boundary line, so check the compass again from a few spots.' : '',
        natalTone === 'favourable' ? 'Overall it is a supportive home.' : natalTone === 'challenging' ? 'Its layout has some weak spots, but simple changes help.' : 'It is an ordinary, workable home, so the room-by-room notes matter most.',
      ].filter(Boolean).join(' '),
      ...c.formations.slice(0, 2).map((f) => PLAIN_FORMATION[f]),
    ],
  })

  out.push({
    id: `${id}-sectors`,
    title: `${h.name}: room by room`,
    native: '九宮',
    paragraphs: [
      'Each sector carries three stars: the base (運星) shows the period, the mountain star (山星) rules people, health and relationships, and the facing star (向星) rules money and activity. A star in season helps; one out of season shows the risks. Rooms are read from the centre of the home, on a compass grid.',
    ],
    bullets: sectors.map((s) => sectorLine(s)),
    plainTitle: `${h.name}: room by room`,
    plain: sectorsPlain(sectors),
  })

  const best = [...sectors].filter((s) => s.palace !== 'C').sort((a, b) => b.score - a.score)
  const moneyBest = sectors.filter((s) => s.palace !== 'C' && s.facingState === 'prosperous').map((s) => PALACE_EN[s.palace])
  const peopleBest = sectors.filter((s) => s.palace !== 'C' && s.mountainState === 'prosperous').map((s) => PALACE_EN[s.palace])
  const worst = sectors.filter((s) => s.palace !== 'C' && (s.mountain === 5 || s.facing === 5)).map((s) => PALACE_EN[s.palace])
  const layout: string[] = [
    `Money and activity: the period's facing star ${c.period} sits in the ${list(moneyBest) || 'centre'}. ${moneyBest.length ? 'A door, a busy living room, a desk or anything that moves (people walking through, a fan, running water) there wakes it up.' : 'It is locked in the centre, so keep the centre open and use the next best sector.'}`,
    `Health and relationships: the period's mountain star ${c.period} sits in the ${list(peopleBest) || 'centre'}. ${peopleBest.length ? 'A bedroom there, or something solid and still (a tall cupboard, a wall, a bookcase), supports it.' : 'It is locked in the centre, so use the next best sector for sleep.'}`,
    `Keep quiet: ${list(worst) || 'no sector'} ${worst.length > 1 ? 'hold' : 'holds'} the natal Five Yellow. Avoid noisy work there and keep it tidy and calm.`,
    `Overall the strongest sectors are ${list(best.slice(0, 3).map((s) => PALACE_EN[s.palace]))}; the weakest are ${list(best.slice(-2).map((s) => PALACE_EN[s.palace]))}.`,
  ]
  const fit = houseFit(k, c)
  layout.push(
    `Eight Mansions check: the house sits in ${PALACE_EN[c.sitting.palace]}, so it is ${fit.houseGroup === 'East' ? 'an' : 'a'} ${fit.houseGroup} house (宅卦 ${fit.houseGua}). You are ${k.group} group, so it ${fit.fits ? 'suits you' : 'is not your group; it still works, but lean on your good directions inside it'}. Its back is your ${MANSION_TEXT[fit.sittingMansion].zh} ${MANSION_TEXT[fit.sittingMansion].en} side and its front your ${MANSION_TEXT[fit.facingMansion].zh} ${MANSION_TEXT[fit.facingMansion].en} side.`,
  )
  const bedOk = sectors.filter((s) => s.palace !== 'C' && (s.mountainState === 'prosperous' || s.mountainState === 'growing') && GOOD_MANSIONS.some((m) => k.dirs[m] === s.palace)).map((s) => PALACE_EN[s.palace])
  const deskOk = sectors.filter((s) => s.palace !== 'C' && (s.facingState === 'prosperous' || s.facingState === 'growing') && GOOD_MANSIONS.some((m) => k.dirs[m] === s.palace)).map((s) => PALACE_EN[s.palace])
  layout.push(`Rooms that suit both your Gua and the stars: for sleep, ${list(bedOk) || 'none fully, so pick the best mountain star and point the bed head to your 天醫'}; for work, ${list(deskOk) || 'none fully, so pick the best facing star and face your 生氣'}.`)
  const bedOkP = sectors.filter((s) => s.palace !== 'C' && (s.mountainState === 'prosperous' || s.mountainState === 'growing') && GOOD_MANSIONS.some((m) => k.dirs[m] === s.palace)).map((s) => s.palace)
  const deskOkP = sectors.filter((s) => s.palace !== 'C' && (s.facingState === 'prosperous' || s.facingState === 'growing') && GOOD_MANSIONS.some((m) => k.dirs[m] === s.palace)).map((s) => s.palace)
  const moneyP = sectors.filter((s) => s.palace !== 'C' && s.facingState === 'prosperous').map((s) => s.palace)
  const peopleP = sectors.filter((s) => s.palace !== 'C' && s.mountainState === 'prosperous').map((s) => s.palace)
  const worstP = sectors.filter((s) => s.palace !== 'C' && (s.mountain === 5 || s.facing === 5)).map((s) => s.palace)
  out.push({
    id: `${id}-layout`,
    title: `${h.name}: how to use the rooms`,
    native: '佈局',
    paragraphs: layout,
    plainTitle: `${h.name}: how to use the rooms`,
    plain: [
      [
        moneyP.length ? `For money and activity, keep ${spots(moneyP)} busy: a door, a desk or people passing through all help.` : 'The best money luck sits in the middle of the home, so keep the middle open and work in the next best spot.',
        deskOkP.length ? `For you personally, ${spots(deskOkP)} ${bestPlace(deskOkP)} to work.` : '',
      ].filter(Boolean).join(' '),
      [
        peopleP.length ? `For rest and relationships, ${spots(peopleP)} is best for a bedroom, or for something solid and still like a tall bookcase.` : 'The best luck for rest sits in the middle of the home, so sleep in the next best spot.',
        bedOkP.length ? `For you personally, ${spots(bedOkP)} ${bestPlace(bedOkP)} to sleep.` : '',
      ].filter(Boolean).join(' '),
      [
        worstP.length ? `Keep ${spots(worstP)} calm and quiet, with no noisy work there.` : '',
        fit.fits ? 'This home also suits your personal directions.' : 'This home is not a natural match for your personal directions, but it still works if you face your good directions inside it.',
      ].filter(Boolean).join(' '),
    ],
  })

  const now = solarYearMonth(today.getTime())
  const yo = yearOverlay(now.year)
  const mo = monthOverlay(now.year, now.month)
  const ny = yearOverlay(now.year + 1)
  out.push({
    id: `${id}-year`,
    title: `${h.name}: this year (from 4 February ${now.year})`,
    native: `${now.year} 流年`,
    tone: 'mixed',
    paragraphs: [
      afflictionLine(yo, 'year'),
      `The yearly stars visit each sector and change what it brings for the year. Do not start renovation in the sectors of the Five Yellow, the Year Breaker or the Three Killings, and at work do not face the Grand Duke (sit with it behind you) and do not sit with your back to the Three Killings (face them instead).`,
    ],
    bullets: overlayLines(c, yo),
    plainTitle: `${h.name}: this year`,
    plain: yearPlain(c, yo, now.year),
  })
  out.push({
    id: `${id}-month`,
    title: `${h.name}: this month (from ${SOLAR_MONTH_START[now.month - 1]})`,
    native: `${mo.afflictions.branch}月 流月`,
    paragraphs: [afflictionLine(mo, 'month'), 'Monthly stars are lighter than yearly ones. They matter most where they land on top of the yearly Five Yellow or Sickness Star.'],
    bullets: overlayLines(c, mo),
    plainTitle: `${h.name}: this month`,
    plain: monthPlain(mo, yo, SOLAR_MONTH_START[now.month - 1]),
  })
  out.push({
    id: `${id}-next`,
    title: `${h.name}: next year (from 4 February ${now.year + 1})`,
    native: `${now.year + 1} 流年`,
    paragraphs: [afflictionLine(ny, 'year'), `In the home that means the Five Yellow moves to the ${PALACE_EN[ny.afflictions.five]} sector (natal stars ${c.mountainStars[ny.afflictions.five]} and ${c.facingStars[ny.afflictions.five]}) and the Sickness Star to the ${PALACE_EN[ny.afflictions.two]} (natal ${c.mountainStars[ny.afflictions.two]} and ${c.facingStars[ny.afflictions.two]}). Plan any building work for sectors clear of both, and of the ${PALACE_EN[ny.afflictions.sanSha.palace]} (三煞).`],
    plainTitle: `${h.name}: next year`,
    plain: [
      `From 4 February ${now.year + 1}, the heaviest bad luck moves to the ${PALACE_EN[ny.afflictions.five]} of the home, and a low-energy influence to the ${PALACE_EN[ny.afflictions.two]}.`,
      `Plan any building work for other parts of the home${[ny.afflictions.five, ny.afflictions.two].includes(ny.afflictions.sanSha.palace) ? '' : `, and away from the ${PALACE_EN[ny.afflictions.sanSha.palace]} too`}.`,
    ],
  })
  return out
}

export interface FlyingStarsReadingInput {
  kua: KuaProfile
  homes: Home[]
  today?: Date
}

export function flyingStarsReading({ kua, homes, today = new Date() }: FlyingStarsReadingInput): Reading {
  const sections: ReadingSection[] = []
  sections.push(...kuaSections(kua))
  if (!homes.length) {
    sections.push({ id: 'home-none', title: 'Your home', native: '玄空飛星', paragraphs: ['Add a home above (its facing direction and when it was built or moved into) to see its Flying Star chart, what each room suits, and this year\'s and month\'s changes.'], plainTitle: 'Your home', plain: ['Add your home above, with the direction its front faces and when you built it or moved in. You will then see which rooms suit what, and what changes this year.'] })
  }
  for (const h of homes) sections.push(...homeSections(h, kua, today))
  const now = solarYearMonth(today.getTime())
  const yo = yearOverlay(now.year)
  sections.push({
    id: 'notes',
    title: 'How this was worked out',
    native: '說明',
    paragraphs: [
      'Natal charts follow the Shen school (沈氏玄空), the most widely used method today: the period star goes to the centre, the base stars at the sitting and facing go to the centre of their own charts, and the yin or yang of their mountain (same 元龍) decides whether they fly forwards or backwards. Five borrows the period\'s palace.',
      `When the facing is more than 4.5° from the middle of its mountain, the replacement chart (替卦) is used, with the replacement verse 子癸並甲申，貪狼一路行… The replacement star keeps the flight direction of the original mountain, and Five is not replaced. Some schools only use 替卦 past 3° or only across palace lines; this app uses the 9° middle band.`,
      `Yearly stars change at 立春 (about 4 February) and monthly stars at each solar month (about the 4th to 8th). This year ${starName(yo.center)} is in the centre.`,
      'Cures here use the five elements with things most homes already have. Nothing needs to be bought: moving a bed, a desk or a noisy appliance usually does more than any object.',
    ],
    plainTitle: 'How this was worked out',
    plain: PLAIN_NOTES,
  })
  const head = [`Gua ${kua.kua} (${kua.group} group), best direction ${PALACE_EN[kua.dirs.shengQi]}`, ...homes.map((h) => {
    const c = homeChart(h)
    return `${h.name}: ${c.sitting.zh}山${c.facing.zh}向, Period ${c.period}${c.formations.length ? `, ${c.formations.map((f) => FORMATION_TEXT[f].zh).join(' ')}` : ''}`
  })]
  const firstHome = homes[0]
  const bestSpot = firstHome ? readSectors(homeChart(firstHome)).filter((s) => s.palace !== 'C').sort((a, b) => b.score - a.score)[0] : undefined
  const plainHeadline = `You are ${PLAIN_KUA[kua.kua].short}, and your luckiest direction is ${PALACE_EN[kua.dirs.shengQi]}${firstHome && bestSpot ? `; in ${firstHome.name}, the ${PALACE_EN[bestSpot.palace]} is the luckiest spot` : ''}.`
  return { system: 'flyingstars', headline: head.join('; '), plainHeadline, sections }
}

const grid = (b: Record<Palace, Star>) => ROWS.map((r) => r.map((p) => b[p]).join(' ')).join(' / ')

export function flyingStarsText({ kua, homes, today = new Date() }: FlyingStarsReadingInput, name?: string): string {
  const lines = [`Feng shui Flying Stars (玄空飛星) and Eight Mansions (八宅)${name ? ` for ${name}` : ''}`]
  lines.push(`Ming Gua 命卦: ${kua.kua} ${KUA_TEXT[kua.kua].trigram}, ${kua.group} group (solar year ${kua.solarYear}, ${kua.gender})`)
  lines.push(`Good: ${GOOD_MANSIONS.map((m) => `${MANSION_TEXT[m].zh} ${PALACE_EN[kua.dirs[m]]}`).join(', ')}`)
  lines.push(`Bad: ${BAD_MANSIONS.map((m) => `${MANSION_TEXT[m].zh} ${PALACE_EN[kua.dirs[m]]}`).join(', ')}`)
  const now = solarYearMonth(today.getTime())
  const yo = yearOverlay(now.year)
  const mo = monthOverlay(now.year, now.month)
  for (const h of homes) {
    const c = homeChart(h)
    lines.push('')
    lines.push(`Home "${h.name}": facing ${deg(c.facingDeg)}, ${chartSummary(c)}`)
    if (c.voidLine) lines.push(`On a void line (${c.voidLine === 'major' ? '大空亡' : '小空亡'})`)
    lines.push(`Formations: ${c.formations.map((f) => `${FORMATION_TEXT[f].zh} ${FORMATION_TEXT[f].en}`).join(', ') || 'none'}`)
    lines.push('Grid rows (south at top: SE S SW / E C W / NE N NW):')
    lines.push(`  Base 運星: ${grid(c.base)}`)
    lines.push(`  Mountain 山星: ${grid(c.mountainStars)}`)
    lines.push(`  Facing 向星: ${grid(c.facingStars)}`)
    lines.push(`  Year ${now.year} 年星: ${grid(yo.board)}`)
    lines.push(`  Month ${mo.afflictions.branch} 月星: ${grid(mo.board)}`)
  }
  lines.push('')
  lines.push(`Year from 4 Feb ${now.year}: 太歲 ${yo.afflictions.taiSui.zh}, 歲破 ${yo.afflictions.breaker.zh}, 三煞 ${PALACE_EN[yo.afflictions.sanSha.palace]}, 五黃 ${PALACE_EN[yo.afflictions.five]}, 二黑 ${PALACE_EN[yo.afflictions.two]}`)
  lines.push(`Month ${mo.afflictions.branch}: centre ${starName(mo.center)}, 五黃 ${PALACE_EN[mo.afflictions.five]}, 二黑 ${PALACE_EN[mo.afflictions.two]}, 月破 ${mo.afflictions.breaker.zh}, 三煞 ${PALACE_EN[mo.afflictions.sanSha.palace]}`)
  return lines.join('\n')
}
