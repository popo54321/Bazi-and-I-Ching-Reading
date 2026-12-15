import type { Reading, ReadingSection } from '../../reading/types'
import {
  BODY_EN,
  DAY_PLANET_BODY,
  DAY_PLANET_EN,
  DAY_PLANET_TH,
  S,
  SIGN_EN,
  THAI_DIGIT,
  fmtThaiDeg,
  lunarEn,
  upcomingTransits,
  type Body,
  type DayPlanet,
  type ThaiChart,
  type ThaiPlanet,
  type YMD,
} from './thai'
import { ASPECT_TEXT, DIGNITY_TEXT, DIRECTION_EN, HOUSE_TEXT, LETTERS, MAHA_TEXT, PAIR_TEXT, PLANET_TEXT, REUK_TEXT, SIGN_TEXT, TAKSA_TEXT, WEEKDAY_TEXT } from './texts'

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const fmtDate = (d: YMD) => `${d.day} ${MONTHS[d.month - 1]} ${d.year}`
const ordinal = (n: number) => `${n}${n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th'}`
const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const semi = (xs: string[]) => xs.join('; ')
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)

export const bodyName = (b: Body) => `${BODY_EN[b]} (${THAI_DIGIT[S.BODY_NUMBER[b]]} ${S.BODY_TH[b]})`
export const dayPlanetName = (p: DayPlanet) => `${DAY_PLANET_EN[p]} (${THAI_DIGIT[p]} ${DAY_PLANET_TH[p]})`
const houseName = (h: number) => `${ordinal(h)} house, ${HOUSE_TEXT[h - 1].en} (${S.HOUSE_TH[h - 1]})`

export function dignityScore(p: ThaiPlanet): number {
  return p.dignities.reduce((s, d) => s + DIGNITY_TEXT[d].strength, 0)
}

function planetPara(c: ThaiChart, p: ThaiPlanet): string {
  const t = PLANET_TEXT[p.key]
  const parts = [`${bodyName(p.key)} in ${SIGN_EN[p.sign]} (${S.SIGN_TH[p.sign]}), ${p.degree}°: it rules ${t.rules}.`]
  if (p.house) parts.push(`In the ${houseName(p.house)}, it works through ${HOUSE_TEXT[p.house - 1].about}.`)
  for (const d of p.dignities) parts.push(DIGNITY_TEXT[d].text)
  const score = dignityScore(p)
  if (score > 0) parts.push(`Expect its good side: ${t.gift}.`)
  else if (score < 0) parts.push(`Watch its weak side: ${t.risk}.`)
  else parts.push(`It can give ${t.gift}, or ${t.risk}, depending on the planets around it.`)
  if (p.retrograde) parts.push('It was moving backwards (พักร์) at your birth, which Thai astrologers read as power that arrives late or in an unusual way.')
  if (c.houses && p.house) {
    const ruled = c.houses.filter((h) => DAY_PLANET_BODY[h.lord] === p.key).map((h) => h.house)
    if (ruled.length) parts.push(`As lord of the ${list(ruled.map(ordinal))} house${ruled.length > 1 ? 's' : ''}, it carries ${list(ruled.map((h) => HOUSE_TEXT[h - 1].en.toLowerCase()))} into this house.`)
  }
  return parts.join(' ')
}

export function thaiReading(c: ThaiChart): Reading {
  const sections: ReadingSection[] = []
  const wd = WEEKDAY_TEXT[c.weekday.planet]
  const lagnaSign = c.lagna?.sign
  const moon = c.planets.find((p) => p.key === 'moon')!

  // 1. Birth day and rising sign
  const core: string[] = [
    `You were born on a ${wd.day} (${c.weekday.dayTh}), on the ${lunarEn(c.lunar)} of the Thai calendar (${c.lunar.label}), in the year of the ${c.animalEn} (ปี${c.animal}), Buddhist Era ${c.be}. ${wd.profile} Strengths: ${wd.strengths}. Cautions: ${wd.cautions}.`,
  ]
  if (c.weekday.previousDay) core.push('You were born before 06:00, so by Thai custom your birth day is the day before the calendar date.')
  if (lagnaSign != null) {
    core.push(
      `Your rising sign (ลัคนา) is ${SIGN_EN[lagnaSign]} (${S.SIGN_TH[lagnaSign]}), ${SIGN_TEXT[lagnaSign].element === 'earth' || SIGN_TEXT[lagnaSign].element === 'air' ? 'an' : 'a'} ${SIGN_TEXT[lagnaSign].element} sign of the ${SIGN_TEXT[lagnaSign].quality} kind. ${SIGN_TEXT[lagnaSign].lagna}`,
    )
    core.push(`The rising degree sits in the lunar mansion ${c.lagna!.nakshatra.th}, ${REUK_TEXT[c.lagna!.nakshatra.reuk]}.`)
  } else {
    core.push(c.timeKnown ? 'The rising sign needs a birth place with latitude, so it is left out.' : 'Without a birth time the rising sign and the houses are left out; the planets by sign still hold.')
  }
  sections.push({ id: 'core', title: 'Birth day and rising sign', native: 'วันเกิดและลัคนา', paragraphs: core })

  // 2. Lord of the rising sign
  if (c.houses) {
    const lord = c.houses[0].lord
    const lp = c.planets.find((p) => p.key === DAY_PLANET_BODY[lord])!
    const score = dignityScore(lp)
    sections.push({
      id: 'lord',
      title: 'Lord of the rising sign',
      native: 'เจ้าเรือนลัคนา',
      paragraphs: [
        `${dayPlanetName(lord)} rules your rising sign, so it acts as the steward of your whole life. It sits in ${SIGN_EN[lp.sign]} in the ${houseName(lp.house!)}: your energy flows towards ${HOUSE_TEXT[lp.house! - 1].about}.`,
        score > 0
          ? `It is strong where it stands (${lp.dignities.map((d) => DIGNITY_TEXT[d].en).join(', ')}), which Thai textbooks read as a life that stands on firm ground.`
          : score < 0
            ? `It is weak where it stands (${lp.dignities.map((d) => DIGNITY_TEXT[d].en).join(', ')}), so you gain most by building patiently and choosing your company with care.`
            : 'It holds no special strength or weakness in that sign, so the planets that touch it decide much of its tone.',
      ],
      tone: score > 0 ? 'favourable' : score < 0 ? 'challenging' : 'mixed',
    })
  }

  // 3. The planets
  sections.push({
    id: 'planets',
    title: 'The planets in your chart',
    native: 'ดาวในดวง',
    paragraphs: ['Thai astrology uses the star-fixed zodiac, so signs here sit about 24° behind Western ones. Planets are numbered 1 to 9, with 0 for Uranus.'],
    bullets: c.planets.map((p) => planetPara(c, p)),
  })

  // 4. Strong and weak planets
  const scored = c.planets.filter((p) => p.dignities.length).sort((a, b) => dignityScore(b) - dignityScore(a))
  const strong = scored.filter((p) => dignityScore(p) > 0)
  const weak = scored.filter((p) => dignityScore(p) < 0)
  const kendra = c.houses ? c.planets.filter((p) => p.house && [1, 4, 7, 10].includes(p.house)) : []
  const bal: string[] = []
  if (strong.length) bal.push(`Your strongest planets are ${list(strong.map((p) => `${BODY_EN[p.key]} (${p.dignities.map((d) => DIGNITY_TEXT[d].en).join(', ')})`))}. Lean on what they rule: ${semi(strong.slice(0, 3).map((p) => PLANET_TEXT[p.key].gift))}.`)
  if (weak.length) bal.push(`Your weaker planets are ${list(weak.map((p) => `${BODY_EN[p.key]} (${p.dignities.map((d) => DIGNITY_TEXT[d].en).join(', ')})`))}. Take extra care with ${semi(weak.map((p) => PLANET_TEXT[p.key].risk))}.`)
  if (kendra.length) {
    const ben = kendra.filter((p) => (S.BENEFICS as readonly number[]).includes(p.num))
    bal.push(
      `In the four pillar houses (1st, 4th, 7th and 10th, called เกณฑ์) you have ${list(kendra.map((p) => BODY_EN[p.key]))}. ${ben.length ? `Gentle planets there (${list(ben.map((p) => BODY_EN[p.key]))}) give a protected life.` : 'With no gentle planet there, you earn your security by effort.'}`,
    )
  }
  if (bal.length) sections.push({ id: 'strength', title: 'Strengths and weak points', native: 'กำลังดาว', paragraphs: bal })

  // 5. Relations between planets
  if (c.aspects) {
    const seen = new Set<string>()
    const bullets: string[] = []
    for (const a of c.aspects) {
      if (a.strength < 100) continue
      const key = [a.from, a.to].sort().join('-')
      if (seen.has(key)) continue
      seen.add(key)
      const from = a.from === 'ascendant' ? 'your rising sign' : BODY_EN[a.from]
      const to = a.to === 'ascendant' ? 'your rising sign' : BODY_EN[a.to]
      let pair = ''
      if (a.from !== 'ascendant' && a.to !== 'ascendant') {
        const pa = S.dignityPlanet(a.from)
        const pb = S.dignityPlanet(a.to)
        if (pa && pb) {
          const kinds = S.planetPair(pa, pb)
          if (kinds.length) pair = ` They are ${list(kinds.map((k) => PAIR_TEXT[k]))}.`
        }
      }
      bullets.push(`${cap(from)} and ${to}: ${ASPECT_TEXT[a.kind]}.${pair}`)
    }
    if (bullets.length)
      sections.push({
        id: 'relations',
        title: 'How the planets meet',
        native: 'กุม เล็ง และกระแสพิเศษ',
        paragraphs: ['Thai astrology reads planets that share a sign (กุม) or face each other (เล็ง) as the strongest links in a chart.'],
        bullets,
      })
  }

  // 6. The twelve houses
  if (c.houses) {
    sections.push({
      id: 'houses',
      title: 'The twelve houses',
      native: 'ภพทั้ง ๑๒',
      paragraphs: ['Each house is a whole sign counted from the rising sign. A house is coloured by the planets inside it and by where its lord stands.'],
      bullets: c.houses.map((h) => {
        const inside = h.bodies.length ? ` Inside: ${list(h.bodies.map((b) => BODY_EN[b]))}.` : ''
        const lp = c.planets.find((p) => p.key === DAY_PLANET_BODY[h.lord])!
        const sc = dignityScore(lp)
        return `${ordinal(h.house)} ${HOUSE_TEXT[h.house - 1].en} (${S.HOUSE_TH[h.house - 1]}), ${SIGN_EN[h.sign]}: ${HOUSE_TEXT[h.house - 1].about}. Its lord ${DAY_PLANET_EN[h.lord]} sits in the ${ordinal(h.lordHouse)} house${sc > 0 ? ' and is strong' : sc < 0 ? ' and is weak' : ''}, linking it to ${HOUSE_TEXT[h.lordHouse - 1].en.toLowerCase()}.${inside}`
      }),
    })
  }

  // 7. Tanusesh
  if (c.tanusesh) {
    const tp = c.planets.find((p) => p.key === DAY_PLANET_BODY[c.tanusesh!])!
    sections.push({
      id: 'tanusesh',
      title: 'The body remainder',
      native: 'ตนุเศษ',
      paragraphs: [
        `Your ตนุเศษ is ${dayPlanetName(c.tanusesh)}. Thai textbooks treat it as a second marker of the self, showing how your body and luck respond. It sits in ${SIGN_EN[tp.sign]}${tp.house ? ` in the ${houseName(tp.house)}` : ''}, so ${HOUSE_TEXT[(tp.house ?? 1) - 1].about} matter more to your wellbeing than they first seem.`,
      ],
    })
  }

  // 8. The Moon's mansion
  sections.push({
    id: 'moon',
    title: 'Your birth star',
    native: 'ฤกษ์ประจำตัว',
    paragraphs: [
      `At your birth the Moon stood in ${moon.nakshatra.th} (lunar mansion ${moon.nakshatra.index + 1} of 27, quarter ${moon.nakshatra.quarter}). It belongs to ${S.REUK_TH[moon.nakshatra.reuk]}, ${REUK_TEXT[moon.nakshatra.reuk]}. This colours your instincts and the kind of luck you attract.`,
    ],
  })

  // 9. Taksa
  const places = Object.entries(c.taksa) as [keyof typeof TAKSA_TEXT, DayPlanet][]
  const good = (['ศรี', 'เดช', 'มนตรี'] as const).map((k) => c.taksa[k])
  const bad = c.taksa['กาลกิณี']
  sections.push({
    id: 'taksa',
    title: 'Your eight-planet wheel',
    native: 'ทักษา',
    paragraphs: [
      `ทักษา places the eight weekday planets around you, starting from your birth planet ${dayPlanetName(c.weekday.planet)}. Thais use it to choose names, colours and lucky days.`,
      `For names, letters of Fortune, Power and Support help: ${semi(good.map((p) => `${DAY_PLANET_EN[p]} ${LETTERS[p]}`))}. Avoid the Misfortune letters of ${DAY_PLANET_EN[bad]}: ${LETTERS[bad]}.`,
      `For colours, ${WEEKDAY_TEXT[c.taksa['ศรี']].colour} (Fortune), ${WEEKDAY_TEXT[c.taksa['เดช']].colour} (Power) and ${WEEKDAY_TEXT[c.taksa['มนตรี']].colour} (Support) suit you; Thai custom avoids ${WEEKDAY_TEXT[bad].colour}, your Misfortune colour.`,
    ],
    bullets: places.map(([k, p]) => `${TAKSA_TEXT[k].en} (${k}): ${dayPlanetName(p)}, ${TAKSA_TEXT[k].text}.`),
  })

  // 10. Life periods
  const m = c.maha
  sections.push({
    id: 'periods',
    title: 'Life periods',
    native: 'มหาทักษา',
    paragraphs: [
      `Thai astrology divides a 108-year life into eight periods, each ruled by one planet, starting from your birth planet. You are now in the period of ${dayPlanetName(m.lord.planet)}, ${fmtDate(m.lord.start)} to ${fmtDate(m.lord.end)}: ${MAHA_TEXT[m.lord.planet]}.`,
      `Within it, the sub-period of ${dayPlanetName(m.sub.planet)} runs from ${fmtDate(m.sub.start)} to ${fmtDate(m.sub.end)}, adding ${MAHA_TEXT[m.sub.planet]}.`,
      `This year (running age ${c.age}), the yearly wheel (ทักษาจร) lands on ${dayPlanetName(c.taksaYear.landed === 9 ? 8 : c.taksaYear.landed)}: expect ${MAHA_TEXT[(c.taksaYear.landed === 9 ? 8 : c.taksaYear.landed) as DayPlanet]}.`,
    ],
    bullets: c.mahaRound.map((r) => `${dayPlanetName(r.lord)}: age ${r.startAge} (${fmtDate(r.start)} to ${fmtDate(r.end)}), ${MAHA_TEXT[r.lord]}.`),
  })

  // 11. Coming months
  const tr = upcomingTransits(c, 6)
  if (tr.length) {
    sections.push({
      id: 'transits',
      title: 'The coming six months',
      native: 'ดาวจร',
      paragraphs: ['Thai astrologers watch the slow planets as they move into a new sign or as the Sun lights them up, and check which of your birth planets they meet.'],
      bullets: tr.slice(0, 10).map((h) => {
        const hits = h.hits.map((x) => `${x.aspect === 'kum' ? 'joins' : 'faces'} your ${x.point === 'ascendant' ? 'rising sign' : BODY_EN[x.point as Body]}`)
        const houses = [...new Set(h.hits.flatMap((x) => x.effectHouses.map((e) => e.house)))]
        return `${fmtDate(h.window.from)} to ${fmtDate(h.window.to)}: ${BODY_EN[h.body]} in ${SIGN_EN[h.sign]} ${list(hits)}, touching ${list(houses.map((x) => HOUSE_TEXT[x - 1].en.toLowerCase()))}.`
      }),
    })
  }

  // 12. Practical advice
  const adv: string[] = []
  if (c.houses) {
    const dirOf = (h: number) => DIRECTION_EN[c.houses![h - 1].direction]
    adv.push(`Directions by the houses of your chart: money (2nd) ${dirOf(2)}, career (10th) ${dirOf(10)}, gains (11th) ${dirOf(11)}, home (4th) ${dirOf(4)}. Thai custom uses these when placing a desk, a door or a shop.`)
  }
  adv.push(`Your birth colour is ${wd.colour}. Your Fortune planet is ${DAY_PLANET_EN[c.taksa['ศรี']]}, so its day (${WEEKDAY_TEXT[c.taksa['ศรี']].day}) favours asking for money or luck; your Power planet ${DAY_PLANET_EN[c.taksa['เดช']]} rules ${WEEKDAY_TEXT[c.taksa['เดช']].day}, a good day to negotiate.`)
  const lagnaLord = c.houses ? c.houses[0].lord : null
  if (lagnaLord) adv.push(`Strengthen your rising-sign lord ${DAY_PLANET_EN[lagnaLord]}: ${PLANET_TEXT[DAY_PLANET_BODY[lagnaLord]].gift} are the qualities to grow.`)
  sections.push({ id: 'advice', title: 'Practical advice', native: 'คำแนะนำ', paragraphs: adv })

  const headline = `${wd.day}-born${lagnaSign != null ? `, ${SIGN_EN[lagnaSign]} rising (ลัคนา${S.SIGN_TH[lagnaSign]})` : ''}, now in the ${DAY_PLANET_EN[m.lord.planet]} period`
  return { system: 'thai', headline, sections }
}

export function thaiText(c: ThaiChart, name?: string): string {
  const lines = [`Thai astrology chart (สุริยยาตร์, sidereal)${name ? ` for ${name}` : ''}`]
  lines.push(`Born ${fmtDate(c.birth)}, ${c.weekday.dayTh} (${WEEKDAY_TEXT[c.weekday.planet].day}), ${c.lunar.label}, ปี${c.animal}, BE ${c.be}, CS ${c.cs}`)
  if (c.lagna) lines.push(`ลัคนา (rising): ${fmtThaiDeg(c.lagna)}, ${c.lagna.nakshatra.th}`)
  for (const p of c.planets)
    lines.push(
      `${p.num} ${p.th} (${p.en}): ${fmtThaiDeg(p)}${p.house ? `, house ${p.house} ${S.HOUSE_TH[p.house - 1]}` : ''}${p.dignities.length ? `, ${p.dignities.map((d) => S.DIGNITY_TH[d]).join('/')}` : ''}${p.retrograde ? ', พักร์' : ''}, ${p.nakshatra.th}`,
    )
  if (c.tanusesh) lines.push(`ตนุเศษ: ${c.tanusesh} ${DAY_PLANET_TH[c.tanusesh]}`)
  lines.push('ทักษา: ' + Object.entries(c.taksa).map(([k, v]) => `${k} ${DAY_PLANET_TH[v]}`).join(', '))
  lines.push(`มหาทักษา now: ${DAY_PLANET_TH[c.maha.lord.planet]} (${fmtDate(c.maha.lord.start)} to ${fmtDate(c.maha.lord.end)}), sub ${DAY_PLANET_TH[c.maha.sub.planet]} (${fmtDate(c.maha.sub.start)} to ${fmtDate(c.maha.sub.end)})`)
  return lines.join('\n')
}
