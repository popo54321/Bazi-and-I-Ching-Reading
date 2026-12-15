import type { Reading, ReadingSection } from '../../reading/types'
import {
  FLIGHT,
  PALACE_EN,
  PALACE_JA,
  SOLAR_MONTH_START,
  STARS,
  monthPeriod,
  relation,
  solarYearMonth,
  yearPeriod,
  type DirectionInfo,
  type NineStarChart,
  type Period,
  type Star,
} from './ninestar'
import { ELEMENT_EN, KEISHA_TEXT, PALACE_THEME, RELATION_TEXT, STAR_TEXT } from './texts'

const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
export const starName = (s: Star) => `${STARS[s].ja} (${STARS[s].en})`

function dirSummary(dirs: DirectionInfo[]) {
  const best = dirs.filter((d) => d.status === 'best').map((d) => PALACE_EN[d.palace])
  const good = dirs.filter((d) => d.status === 'good').map((d) => PALACE_EN[d.palace])
  const bad = dirs.filter((d) => d.status === 'bad').map((d) => `${PALACE_EN[d.palace]} (${d.reasons.map((r) => r.split(' ')[0]).join(', ')})`)
  return { best, good, bad }
}

function periodLine(p: Period) {
  const t = PALACE_THEME[p.mine]
  return `your star sits in the ${t.name}: ${t.text}.`
}

export function nineStarReading(c: NineStarChart, today: Date = new Date()): Reading {
  const sections: ReadingSection[] = []
  const h = STARS[c.honmei]
  const ht = STAR_TEXT[c.honmei]
  const g = STARS[c.getsumei]

  sections.push({
    id: 'core',
    title: 'Your stars',
    native: '本命星 · 月命星',
    paragraphs: [
      `Your main star (本命星, from your birth year ${c.solarYear}) is ${starName(c.honmei)}, a ${ELEMENT_EN[h.element]} star linked to the trigram ${h.trigram} and the ${PALACE_EN[h.home]}. Its image is ${ht.image}.`,
      `Your month star (月命星) is ${starName(c.getsumei)}, a ${ELEMENT_EN[g.element]} star. The main star shows how you meet the world as an adult; the month star shows your inner temperament and how you were as a child.`,
      `Your day star (日命星) is ${starName(c.nichimei)}. Some Japanese schools use it for finer detail about daily habits.`,
    ],
    tone: 'favourable',
  })

  sections.push({
    id: 'character',
    title: 'Character',
    native: '性格',
    paragraphs: [
      `As ${h.ja}, you are ${ht.nature}.`,
      `Strengths: ${ht.strengths}.`,
      `Watch out for ${ht.watch}.`,
      `Underneath, your month star ${g.ja} gives an inner side that is ${STAR_TEXT[c.getsumei].nature.split('.')[0]}.`,
      ...(c.keisha ? [`Your tilt palace (傾斜宮), where your main star lands on your month-star board, is the ${PALACE_EN[c.keisha]} (${PALACE_JA[c.keisha]}). ${cap(KEISHA_TEXT[c.keisha])}.`] : ['Your main star is 五黄 and also your month star, so schools disagree about the tilt palace; it is left out here.']),
    ],
  })

  sections.push({
    id: 'life',
    title: 'Work, love and wellbeing',
    native: '仕事 · 恋愛 · 健康',
    paragraphs: [`Work: ${ht.work}.`, `Love: ${ht.love}.`, `Wellbeing: Nine Star Ki links ${h.ja} to the ${ht.body}.`],
  })

  const rel = ([1, 2, 3, 4, 5, 6, 7, 8, 9] as Star[]).map((s) => ({ s, r: relation(c.honmei, s) }))
  const by = (k: string) => rel.filter((x) => x.r === k).map((x) => STARS[x.s].ja)
  sections.push({
    id: 'compat',
    title: 'Compatibility',
    native: '相性',
    paragraphs: [
      `Compare your main star with another person's main star. Stars whose element feeds yours (${list(by('supports-you'))}) are the classic best match (相生). Stars of the same element (${list(by('same'))}) feel easy and familiar.`,
      `Stars you feed (${list(by('you-support'))}) are good too, though you give more. Stars in a controlling relationship (${list([...by('you-control'), ...by('controls-you')])}) bring friction or lessons; that does not rule a relationship out, but it takes more care.`,
    ],
    bullets: rel.map((x) => `${starName(x.s)}: ${RELATION_TEXT[x.r]}.`),
  })

  const now = solarYearMonth(today.getTime())
  for (const y of [now.year, now.year + 1]) {
    const p = yearPeriod(c, y)
    const d = dirSummary(p.dirs)
    sections.push({
      id: y === now.year ? 'year' : 'nextyear',
      title: `${y === now.year ? 'This year' : 'Next year'}: ${y} to ${y + 1}`,
      native: `${y}年 · ${STARS[p.center].ja}年`,
      tone: PALACE_THEME[p.mine].tone,
      paragraphs: [
        `The Nine Star Ki year runs from 4 February ${y} to 3 February ${y + 1}, with ${starName(p.center)} in the centre. This year ${periodLine(p)}`,
        d.best.length
          ? `Best directions to move, travel or face: ${list(d.best)}${d.good.length ? `; also good: ${list(d.good)}` : ''}. Avoid moving or long trips towards ${list(d.bad)}.`
          : d.good.length
            ? `Good directions to move, travel or face: ${list(d.good)}. Avoid moving or long trips towards ${list(d.bad)}.`
            : `No direction is fully lucky for you this year, so keep moves small. Avoid ${list(d.bad)} most of all.`,
      ],
    })
  }

  const months: string[] = []
  for (let i = 0; i < 12; i++) {
    const m = ((now.month - 1 + i) % 12) + 1
    const y = now.year + Math.floor((now.month - 1 + i) / 12)
    const p = monthPeriod(c, y, m)
    const d = dirSummary(p.dirs)
    const gy = m === 12 ? y + 1 : y
    months.push(`From ${SOLAR_MONTH_START[m - 1]} ${gy} (${p.branch} month, ${STARS[p.center].ja} centre): ${PALACE_THEME[p.mine].name.split(' (')[0].toLowerCase()} palace, ${PALACE_THEME[p.mine].text.split('.')[0]}. ${d.best.length ? `Best: ${list(d.best)}.` : d.good.length ? `Good: ${list(d.good)}.` : 'No lucky direction, so keep trips short.'}`)
  }
  sections.push({
    id: 'months',
    title: 'The next twelve months',
    native: '月運',
    paragraphs: ['Each solar month starts on a fixed solar term (about the 4th to 8th of the Western month). The palace your star visits sets the mood of the month, and the best directions are where to go for trips, meetings or a move.'],
    bullets: months,
  })

  const yp = yearPeriod(c, now.year)
  const bestDir = yp.dirs.find((d) => d.status === 'best') ?? yp.dirs.find((d) => d.status === 'good')
  sections.push({
    id: 'advice',
    title: 'Practical advice',
    native: '開運',
    paragraphs: [
      `Your star colour is ${h.colour}; wearing or placing it in your home palace, the ${PALACE_EN[h.home]}, is the traditional way to strengthen your luck.`,
      bestDir ? `For a lucky trip this year (吉方位旅行), go ${PALACE_EN[bestDir.palace]} and stay at least one night; the further and longer, the stronger the effect, according to the tradition.` : 'This year has no fully lucky direction for you, so keep trips short and avoid moving house if you can.',
      'Before moving house, check both the year and the month directions on the calendar. A move against the year direction is said to last for years, against the month direction for months.',
      'Nine Star Ki directions are measured from where you sleep: 30° each for north, south, east and west, and 60° each for the four corners.',
    ],
  })

  const headline = `${h.ja} ${h.en}, month star ${g.ja}${c.keisha ? `, ${PALACE_JA[c.keisha]}傾斜` : ''}; this year ${PALACE_THEME[yp.mine].name.split(' (')[0].toLowerCase()} palace`
  return { system: 'ninestar', headline, sections }
}

export function nineStarText(c: NineStarChart, name?: string, today: Date = new Date()): string {
  const now = solarYearMonth(today.getTime())
  const lines = [`Nine Star Ki (九星気学) profile${name ? ` for ${name}` : ''}`]
  lines.push(`Main star 本命星: ${starName(c.honmei)} (birth solar year ${c.solarYear})`)
  lines.push(`Month star 月命星: ${starName(c.getsumei)}`)
  lines.push(`Day star 日命星: ${starName(c.nichimei)}`)
  if (c.keisha) lines.push(`Tilt palace 傾斜宮: ${PALACE_JA[c.keisha]} (${PALACE_EN[c.keisha]})`)
  lines.push(`Birth month board: ${FLIGHT.map((p) => `${p} ${c.monthBoard[p]}`).join(', ')}`)
  for (const y of [now.year, now.year + 1]) {
    const p = yearPeriod(c, y)
    const d = dirSummary(p.dirs)
    lines.push(`Year from 4 Feb ${y}: centre ${STARS[p.center].ja}, my star in ${PALACE_EN[p.mine]}; best ${list(d.best) || 'none'}; good ${list(d.good) || 'none'}; avoid ${list(d.bad)}`)
  }
  for (let i = 0; i < 6; i++) {
    const m = ((now.month - 1 + i) % 12) + 1
    const y = now.year + Math.floor((now.month - 1 + i) / 12)
    const p = monthPeriod(c, y, m)
    const d = dirSummary(p.dirs)
    lines.push(`Month ${p.branch} (from ${SOLAR_MONTH_START[m - 1]}): centre ${STARS[p.center].ja}, my star in ${PALACE_EN[p.mine]}; best ${list(d.best) || 'none'}; avoid ${list(d.bad)}`)
  }
  return lines.join('\n')
}
