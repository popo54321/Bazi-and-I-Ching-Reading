import { Lunar } from 'lunar-typescript'
import type { Reading, ReadingSection } from '../../reading/types'
import { findPatterns } from './patterns'
import { PLAIN_AREA, PLAIN_BODY, PLAIN_STAR, plainCare, plainGood, plainIn, plainPattern, plainPeriod } from './plainTexts'
import { AUX_TEXT, BRIGHT_TEXT, HUA_TEXT, MAIN_STAR_TEXT, MINOR_TEXT, NOTABLE_MINOR, PAIR_TEXT, PALACE_TEXT } from './texts'
import {
  HUAS,
  MAIN_STARS,
  PALACE_NAMES,
  huaOf,
  lunarOf,
  mod,
  periodFor,
  sanFang,
  type HuaPlace,
  type MainStar,
  type Period,
  type StarPlacement,
  type ZiweiChart,
  type ZiweiPalace,
} from './ziwei'

const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
const isMain = (s: StarPlacement): s is StarPlacement & { name: MainStar } => s.kind === 'main'

export const SCHOOL_NOTE =
  'This chart follows the 三合 (San He) method used by most modern software: the year starts at Chinese New Year, days 1 to 15 of a leap month count as that month and days 16 onward as the next, and the 庚 stem uses the common 陽武陰同 table (some schools put 化科 on 天府 or 天同 instead).'

export const palaceLabel = (p: ZiweiPalace) => `${p.name} ${PALACE_TEXT[p.name].en} palace`
export const starLabel = (s: StarPlacement) => {
  const en = isMain(s) ? MAIN_STAR_TEXT[s.name].en : AUX_TEXT[s.name]?.en
  return `${s.name}${en ? ` (${en})` : ''}`
}

function brightNote(s: StarPlacement): string {
  if (!s.brightness) return ''
  if (s.brightness === '廟' || s.brightness === '旺') return ` It is ${BRIGHT_TEXT[s.brightness]} here, so its good side shows easily.`
  if (s.brightness === '陷' || s.brightness === '不') return ` It is ${BRIGHT_TEXT[s.brightness]} here, so its gifts take more effort to bring out.`
  return ''
}

const mains = (p: ZiweiPalace) => p.stars.filter(isMain)

// ---------- Plain-English helpers ----------

const lc = (x: string) => x.charAt(0).toLowerCase() + x.slice(1)
const area = (p: ZiweiPalace) => PLAIN_AREA[p.name].area
/** The main stars that speak for a palace: its own, or the opposite palace's when it has none. */
const speaking = (c: ZiweiChart, p: ZiweiPalace) => (mains(p).length ? mains(p) : mains(c.palaces[mod(p.pos + 6)]))
const coreOf = (c: ZiweiChart) => speaking(c, c.palaces[c.ming])
/** "a natural leader", or "a mix of a natural leader and a steady, reliable keeper". */
const who = (core: StarPlacement[]) => {
  const likes = core.filter(isMain).map((s) => PLAIN_STAR[s.name].like)
  return likes.length > 1 ? `a mix of ${list(likes)}` : (likes[0] ?? 'someone shaped by circumstance')
}
/** "drive", or "drive, as well as clear thinking": keeps two gift lists apart. */
const gifts = (core: StarPlacement[]) => {
  const g = core.filter(isMain).map((s) => PLAIN_STAR[s.name].gift)
  return g.length > 1 ? `${g.slice(0, -1).join('; ')}, as well as ${g[g.length - 1]}` : (g[0] ?? 'adaptability')
}
const strong = (s?: StarPlacement) => s?.brightness === '廟' || s?.brightness === '旺'
const weak = (s?: StarPlacement) => s?.brightness === '陷' || s?.brightness === '不'
/** One plain sentence on what this person brings to an area of life. */
function areaLine(c: ZiweiChart, p: ZiweiPalace): string {
  const s = speaking(c, p).find(isMain)
  return s ? plainIn(s.name, p.name) : `This area is shaped mostly by what you make of it.`
}
/** A rough score for how easy an area of life is, from the same stars the detailed text lists. */
function areaScore(p: ZiweiPalace): number {
  let n = 0
  for (const s of p.stars) {
    if (s.kind === 'lucky' || s.kind === 'lu' || s.kind === 'horse') n++
    if (s.kind === 'malefic') n--
    if (s.hua === '祿') n += 2
    if (s.hua === '權' || s.hua === '科') n++
    if (s.hua === '忌') n -= 2
  }
  const m = mains(p)[0]
  if (strong(m)) n++
  if (weak(m)) n--
  return n
}
const AUX_PLAIN: Record<string, string> = {
  擎羊: 'There is a sharp edge in you that gives real drive when you steer it well.',
  陀羅: 'You can hesitate or get bogged down at times, and patience is what gets you moving.',
  火星: 'You can be hasty and quick to flare, so count to ten before big decisions.',
  鈴星: 'You can carry hidden tension, so find a regular way to let off steam.',
  地空: 'You have original ideas, but things you grip too tightly can slip away.',
  地劫: 'Money can go out suddenly, so keep a cushion of savings.',
  祿存: 'You are careful with money and good at building steady income.',
  天馬: 'You have a restless streak and do well with travel and change.',
}

function pairKey(ms: MainStar[]): string | undefined {
  if (ms.length !== 2) return undefined
  const order = MAIN_STARS
  const [a, b] = [...ms].sort((x, y) => order.indexOf(x) - order.indexOf(y))
  return PAIR_TEXT[a + b] ? a + b : PAIR_TEXT[b + a] ? b + a : undefined
}

/** One short paragraph for a palace. */
export function palaceParagraph(c: ZiweiChart, p: ZiweiPalace): string {
  const parts: string[] = [`${palaceLabel(p)} (${p.stem}${p.branch}): ${PALACE_TEXT[p.name].theme}.`]
  const ms = mains(p)
  if (ms.length) {
    for (const s of ms) parts.push(`${starLabel(s)}${s.brightness ? `, ${s.brightness}` : ''}: ${MAIN_STAR_TEXT[s.name].in[p.name]}${brightNote(s)}`)
  } else {
    const opp = c.palaces[mod(p.pos + 6)]
    const om = mains(opp)
    parts.push(
      `No main star sits here, so it borrows from the opposite ${opp.name} palace (借星): ${om.map((s) => `${starLabel(s)}: ${MAIN_STAR_TEXT[s.name].in[p.name]}`).join(' ')} Borrowed stars act more softly, so this area is shaped more by the minor stars and by what you make of it.`,
    )
  }
  const lucky = p.stars.filter((s) => s.kind === 'lucky' || s.kind === 'lu' || s.kind === 'horse')
  if (lucky.length) parts.push(`Helpful stars: ${list(lucky.map((s) => `${s.name} (${AUX_TEXT[s.name].en}, ${AUX_TEXT[s.name].text})`))}.`)
  const harsh = p.stars.filter((s) => s.kind === 'malefic')
  if (harsh.length) parts.push(`Testing stars: ${list(harsh.map((s) => `${s.name} (${AUX_TEXT[s.name].en}, ${AUX_TEXT[s.name].text})`))}.`)
  for (const s of p.stars.filter((x) => x.hua)) parts.push(`${s.name} carries 化${s.hua} (${HUA_TEXT[s.hua!].en}): ${PALACE_TEXT[p.name].hua[s.hua!]}.`)
  const minor = p.stars.filter((s) => s.kind === 'minor' && NOTABLE_MINOR.has(s.name))
  if (minor.length) parts.push(`Minor stars: ${list(minor.map((s) => `${s.name} (${MINOR_TEXT[s.name]})`))}.`)
  if (p.isBody) parts.push('Your 身宮 (Body palace) is here too, so this area grows in weight as you get older.')
  return parts.join(' ')
}

function lifeSection(c: ZiweiChart): ReadingSection {
  const p = c.palaces[c.ming]
  const ms = mains(p)
  const paragraphs: string[] = []
  let core = ms
  if (!ms.length) {
    const opp = c.palaces[mod(c.ming + 6)]
    core = mains(opp)
    paragraphs.push(
      `Your 命宮 (Life palace) in ${p.stem}${p.branch} has no main star (命無正曜). The rule is to borrow the stars of the opposite palace, your ${opp.name} ${PALACE_TEXT[opp.name].en} palace in ${opp.branch}: ${list(core.map((s) => starLabel(s)))}. Borrowed stars work more softly, so you are more adaptable than a person with them in the Life palace itself, more shaped by surroundings and the people near you, and often at your best away from home.`,
    )
  } else {
    paragraphs.push(`Your 命宮 (Life palace) is in ${p.stem}${p.branch}, holding ${list(ms.map((s) => `${starLabel(s)}${s.brightness ? ` ${s.brightness}` : ''}`))}.`)
  }
  const pk = pairKey(core.map((s) => s.name))
  if (pk) paragraphs.push(PAIR_TEXT[pk])
  for (const s of core) {
    const t = MAIN_STAR_TEXT[s.name]
    paragraphs.push(`${starLabel(s)}, ${t.gloss}: you are ${t.nature}. Strengths: ${t.strengths}. Watch for ${t.watch}.${brightNote(s)}`)
  }
  const aux = p.stars.filter((s) => s.kind !== 'main' && s.kind !== 'minor')
  if (aux.length) paragraphs.push(`Also in the Life palace: ${list(aux.map((s) => `${s.name} (${AUX_TEXT[s.name].en}), which ${AUX_TEXT[s.name].text}`))}.`)
  const tri = sanFang(c.ming).slice(1)
  const facing = tri.map((pos) => {
    const q = c.palaces[pos]
    const qm = mains(q)
    return `${q.name} (${qm.length ? qm.map((s) => s.name).join(' ') : 'no main star'})`
  })
  paragraphs.push(
    `A palace is read together with its 三方四正 (three sides and four squares): the two trines and the opposite palace. Facing your Life palace are your ${list(facing)}. Together they describe how you act (Career), what you gain (Wealth) and how the world meets you (Travel).`,
  )
  paragraphs.push(`Your 命主 (Life ruler) is ${c.mingZhu} and your 身主 (Body ruler) is ${c.shenZhu}; these are the stars to watch when they are lit up by the years.`)

  const cs = core.map((s) => PLAIN_STAR[s.name])
  const first = core[0]
  const plain = [
    `You are ${who(core)}. ${cs[0]?.nature ?? ''}${ms.length ? '' : ' You are also more adaptable than most, shaped by the people and places around you, and often at your best away from home.'}`.trim(),
    `Your gifts are ${gifts(core)}. Watch out for ${cs[0]?.watch ?? 'drifting'}.${strong(first) ? ' These qualities come out easily for you.' : weak(first) ? ' These gifts take a bit more effort to bring out, so be patient with yourself.' : ''}`,
    [...new Set([cs[0]?.tip ?? '', ...aux.map((s) => AUX_PLAIN[s.name] ?? (s.kind === 'lucky' ? 'Helpful people and good learning tend to come your way.' : ''))])].filter(Boolean).slice(0, 3).join(' '),
  ].filter(Boolean)
  return { id: 'life', title: 'Life palace and character', native: '命宮', paragraphs, plainTitle: 'Your core nature', plain }
}

const BODY_THEME: Record<string, string> = {
  命宮: 'Body and Life share a palace (命身同宮): you are very much yourself all through life, with a strong, single direction.',
  夫妻: 'Your Body palace is in the Spouse palace: partnership becomes central in later life, and your partner shapes you a lot.',
  財帛: 'Your Body palace is in the Wealth palace: earning and managing money become a main concern as you grow older.',
  遷移: 'Your Body palace is in the Travel palace: you are often on the move, and life away from home shapes you.',
  官祿: 'Your Body palace is in the Career palace: work becomes your identity in later life.',
  福德: 'Your Body palace is in the Wellbeing palace: inner peace, interests and enjoyment matter more as you age.',
}

function huaSection(c: ZiweiChart): ReadingSection {
  const placed = HUAS.map((h) => {
    const p = c.palaces.find((x) => x.stars.some((s) => s.hua === h))!
    const s = p.stars.find((x) => x.hua === h)!
    return { h, p, s }
  })
  return {
    id: 'sihua',
    title: 'The four transformations',
    native: '生年四化',
    paragraphs: [
      `Your birth year stem ${c.input.yearStem} turns four stars into carriers of 化祿 (Prosperity), 化權 (Power), 化科 (Fame) and 化忌 (Obstacle). They show where life flows easily and where it asks for work.`,
      ...placed.map(({ h, p, s }) => `化${h} (${HUA_TEXT[h].en}) on ${s.name} in your ${palaceLabel(p)}: ${cap(PALACE_TEXT[p.name].hua[h])}. In general this ${HUA_TEXT[h].text}.`),
      `Read together: your easiest gains come through the ${placed[0].p.name} ${PALACE_TEXT[placed[0].p.name].en.toLowerCase()} area, and your life lesson lies in the ${placed[3].p.name} ${PALACE_TEXT[placed[3].p.name].en.toLowerCase()} area. 化忌 is not bad luck as such; it marks where you care most and so where you can get stuck.`,
    ],
    plainTitle: 'Where life flows, and where it sticks',
    plain: [
      `Your easiest luck lies in ${area(placed[0].p)}. ${cap(plainGood(placed[0].p.name))}.`,
      `You gain influence through ${area(placed[1].p)}, and a good name through ${area(placed[2].p)}.`,
      `Your main life lesson lies in ${area(placed[3].p)}. ${cap(plainCare(placed[3].p.name))}. This is not bad luck; it marks what you care about most, so go gently there.`,
    ],
  }
}

const yearsOf = (c: ZiweiChart, a: number, b: number) => `${c.input.lunarYear + a - 1} to ${c.input.lunarYear + b - 1}`

function decadeText(c: ZiweiChart, pos: number): string[] {
  const p = c.palaces[pos]
  const d = p.decade!
  const ms = mains(p)
  const starTone = ms.length ? `The stars here set its tone: ${list(ms.map((s) => `${s.name}${s.brightness ? ` ${s.brightness}` : ''} (${MAIN_STAR_TEXT[s.name].gloss})`))}.` : `It has no main star, so it borrows from the opposite ${c.palaces[mod(pos + 6)].name} palace and the decade is shaped by circumstances more than by one strong drive.`
  const hua = huaOf(c, p.stem)
  const where = (h: HuaPlace) => (h.pos >= 0 ? `${c.palaces[h.pos].name} palace` : 'outside the chart')
  const lu = hua[0]
  const ji = hua[3]
  return [
    `Nominal ages ${d.start} to ${d.end} (about ${yearsOf(c, d.start, d.end)}): your ten-year period (大限) is in the ${palaceLabel(p)} (${p.stem}${p.branch}). This decade ${PALACE_TEXT[p.name].period}. ${starTone}`,
    `The decade's stem ${p.stem} sends 化祿 to ${lu.star} in your ${where(lu)} (${PALACE_TEXT[c.palaces[lu.pos].name].hua['祿']}) and 化忌 to ${ji.star} in your ${where(ji)} (${PALACE_TEXT[c.palaces[ji.pos].name].hua['忌']}). Lean into the first and handle the second with patience.`,
  ]
}

function decadePlain(c: ZiweiChart, pos: number): string[] {
  const p = c.palaces[pos]
  const d = p.decade!
  const s = mains(p)[0]
  const hua = huaOf(c, p.stem)
  const lu = hua[0].pos >= 0 ? c.palaces[hua[0].pos] : undefined
  const ji = hua[3].pos >= 0 ? c.palaces[hua[3].pos] : undefined
  return [
    `From about ${yearsOf(c, d.start, d.end)}, this ten-year chapter ${plainPeriod(p.name)}. ${s ? `It rewards ${PLAIN_STAR[s.name].gift}.` : 'It is shaped more by circumstances than by one strong drive, so stay flexible.'}`,
    [lu ? `Good things flow through ${area(lu)}, so lean into it.` : '', ji ? `Go gently with ${area(ji)}.` : ''].filter(Boolean).join(' ') || 'Take each year as it comes.',
  ]
}

function yearTone(c: ZiweiChart, per: Period): ReadingSection['tone'] {
  const tri = sanFang(per.year)
  let s = 0
  const lu = per.yearHua[0]
  const ji = per.yearHua[3]
  if (tri.includes(lu.pos)) s++
  if (ji.pos === per.year) s -= 2
  else if (tri.includes(ji.pos)) s--
  if (c.palaces[per.year].stars.some((x) => x.hua === '忌')) s--
  return s > 0 ? 'favourable' : s < 0 ? 'challenging' : 'mixed'
}

function yearSection(c: ZiweiChart, per: Period, id: string, label: string): ReadingSection {
  const p = c.palaces[per.year]
  const start = Lunar.fromYmd(per.lunarYear, 1, 1).getSolar()
  const end = Lunar.fromYmd(per.lunarYear + 1, 1, 1).getSolar().next(-1)
  const fmt = (s: typeof start) => `${s.getDay()} ${['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'][s.getMonth() - 1]} ${s.getYear()}`
  const ms = mains(p)
  const paragraphs = [
    `The ${per.yearStem}${per.yearBranch} year runs from ${fmt(start)} to ${fmt(end)} (Chinese New Year to New Year). You are ${per.age} by Chinese reckoning. The year's palace (流年命宮) is your ${palaceLabel(p)} in ${p.branch}, so this year ${PALACE_TEXT[p.name].period}. ${ms.length ? `Its stars, ${list(ms.map((s) => s.name))}, colour the year: ${MAIN_STAR_TEXT[ms[0].name].in['命宮']}` : 'It has no main star, so the year follows the opposite palace and outside events more than your own push.'}`,
    `The year's four transformations (流年四化) from the stem ${per.yearStem}: ${per.yearHua.map((h) => `化${h.hua} on ${h.star} falls in your ${c.palaces[h.pos].name} palace (${PALACE_TEXT[c.palaces[h.pos].name].hua[h.hua]})`).join('; ')}.`,
  ]
  if (per.minor !== undefined) paragraphs.push(`Your one-year minor period (小限) is in the ${palaceLabel(c.palaces[per.minor])}, which adds a second theme: it ${PALACE_TEXT[c.palaces[per.minor].name].period}.`)
  if (per.decade) paragraphs.push(`This year sits inside your ${per.decade.childhood ? 'childhood period (童限)' : 'ten-year period'} in the ${c.palaces[per.decade.pos].name} palace, which sets the background mood.`)
  const tone = yearTone(c, per)
  const lu = c.palaces[per.yearHua[0].pos]
  const ji = c.palaces[per.yearHua[3].pos]
  const plain = [
    `From ${fmt(start)} to ${fmt(end)}, the year ${plainPeriod(p.name)}. ${tone === 'favourable' ? 'On balance it is a helpful year, so use it to push ahead.' : tone === 'challenging' ? 'It is a year to go steadily and protect what you have.' : 'It is a mixed year, with gains and pressures that roughly balance out.'}`,
    `Good things flow through ${area(lu)} this year. Go carefully with ${area(ji)}. ${cap(plainCare(ji.name))}.`,
  ]
  if (per.minor !== undefined && per.minor !== per.year) plain.push(`A second theme running through the year is ${area(c.palaces[per.minor])}.`)
  return { id, title: `${label}: ${per.yearStem}${per.yearBranch}`, native: `流年 ${per.lunarYear}`, paragraphs, tone, plainTitle: `${label} for you`, plain }
}

export function ziweiReading(c: ZiweiChart, today: Date = new Date()): Reading {
  const sections: ReadingSection[] = []
  const ming = c.palaces[c.ming]
  const body = c.palaces[c.body]
  const now = lunarOf(today.getFullYear(), today.getMonth() + 1, today.getDate())
  const core = coreOf(c)
  const firstDecadeYear = c.input.lunarYear + c.bureau.n - 1
  const later = body.name === '命宮' ? 'You stay true to that all through life.' : `As you get older, life pulls you more and more towards ${area(body)}.`
  sections.push({
    id: 'core',
    title: 'Your chart at a glance',
    native: '命盤',
    paragraphs: [
      `Born ${c.birth?.lunarText ?? ''}${c.birth ? ', ' : ''}${c.input.hourBranch} hour. Your 命宮 (Life palace) is in ${ming.stem}${ming.branch} and your 身宮 (Body palace) in ${body.branch}, in the ${body.name} palace. Your 五行局 (element bureau) is ${c.bureau.name} (${c.bureau.en}), which sets where 紫微 lands (${c.palaces[c.ziwei].branch}) and when your first ten-year period starts (nominal age ${c.bureau.n}).`,
      'The Life palace shows who you are. The Body palace shows where life pulls you more and more after about 30. The other eleven palaces each cover one area of life and are counted round the board from the Life palace.',
      ...c.notes,
      SCHOOL_NOTE,
    ],
    plainTitle: 'Your reading in brief',
    plain: [
      'This reading maps twelve areas of your life, from love and money to health and home, using the date and hour you were born.',
      `At heart you are ${who(core)}. ${later}`,
      `Life moves in ten-year chapters, each with its own focus. Your first chapter ${firstDecadeYear <= now.year ? 'began' : 'begins'} in about ${firstDecadeYear}.${c.notes.length ? ' Your birth date or time sits near a boundary, so the detail explains how it was counted.' : ''}`,
    ],
  })
  sections.push(lifeSection(c))
  const bodyLine = body.name === '命宮' ? 'Your core nature, described above, simply deepens with age.' : areaLine(c, body)
  sections.push({
    id: 'body',
    title: 'Body palace',
    native: '身宮',
    paragraphs: [BODY_THEME[body.name] ?? `Your Body palace is in the ${body.name} palace.`, palaceParagraph(c, body)],
    plainTitle: 'Where life pulls you later on',
    plain: [`${PLAIN_BODY[body.name] ?? `As you get older, ${area(body)} matters more and more.`} This pull grows stronger from around your thirties.`, bodyLine],
  })

  const ranked = c.palaces.filter((p) => p.name !== '命宮').map((p) => ({ p, n: areaScore(p) })).sort((a, b) => b.n - a.n)
  const good = ranked.filter((x) => x.n > 0).slice(0, 2).map((x) => x.p)
  const hard = ranked.filter((x) => x.n < 0).slice(-1).map((x) => x.p)
  const spouse = c.palaces.find((p) => p.name === '夫妻')!
  const career = c.palaces.find((p) => p.name === '官祿')!
  sections.push({
    id: 'palaces',
    title: 'The twelve palaces',
    native: '十二宮',
    paragraphs: PALACE_NAMES.map((n) => palaceParagraph(c, c.palaces.find((p) => p.name === n)!)),
    plainTitle: 'Each area of your life',
    plain: [
      good.length ? `Your strongest area is ${area(good[0])}${good[1] ? `, followed by ${area(good[1])}` : ''}. ${areaLine(c, good[0])}` : 'No single area of your life stands out as especially easy, so steady effort pays everywhere.',
      hard.length ? `The area that asks for most care is ${area(hard[0])}. ${cap(plainCare(hard[0].name))}.` : 'No area of your life is marked as especially hard.',
      `${areaLine(c, spouse)} At work, ${lc(areaLine(c, career))}`,
    ],
  })
  sections.push(huaSection(c))

  const pats = findPatterns(c)
  const harsh = sanFang(c.ming).flatMap((pos) => c.palaces[pos].stars.filter((s) => s.kind === 'malefic' || s.hua === '忌').map((s) => (s.hua === '忌' ? `${s.name}化忌` : s.name)))
  const weakened = pats.some((x) => x.good) && harsh.length > 0
  const patLines = [...new Set([...pats.filter((x) => x.good), ...pats.filter((x) => !x.good)].map(plainPattern))]
  const patPlain = pats.length
    ? [
        [`The old books single out ${pats.length === 1 ? 'one special combination' : `${pats.length} special combinations`} in your birth map.`, ...patLines.slice(0, 2)].join(' '),
        patLines.slice(2, 5).join(' '),
        weakened ? 'Some tougher influences sit close to your core, so these promises tend to come through effort and patience rather than ease.' : patLines.slice(5, 8).join(' '),
      ].filter(Boolean)
    : ['Your birth map does not have any of the famous named combinations. That is common and not a bad sign; the rest of the reading tells your story.']
  sections.push({
    id: 'patterns',
    title: 'Chart patterns',
    native: '格局',
    paragraphs: pats.length
      ? ['Patterns are star combinations the classics name. Only those your chart actually meets are listed. A pattern raises or lowers the level of the chart; it does not decide it alone.']
      : ['Your chart does not meet the conditions of the best-known named patterns. That is common and not a bad sign: the reading then rests on the palaces and transformations above.'],
    bullets: pats.map((x) => `${x.name} (${x.en}): ${x.text}`),
    plainTitle: 'Special combinations',
    plain: patPlain,
  })
  if (weakened) sections[sections.length - 1].paragraphs.push(`Your Life palace and its trines also hold ${list(harsh)}. Classical texts say such stars weaken a good pattern (破格), so its promise tends to come through effort and patience rather than ease.`)

  const per = periodFor(c, now.year)
  if (per.decade && !per.decade.childhood) {
    const next = c.palaces.find((x) => x.decade && x.decade.start === per.decade!.end! + 1)
    sections.push({
      id: 'decade',
      title: 'Your current ten-year period',
      native: '大限',
      paragraphs: [...decadeText(c, per.decade.pos), ...(next ? ['Next:', ...decadeText(c, next.pos)] : [])],
      plainTitle: 'Your current ten-year chapter',
      plain: [...decadePlain(c, per.decade.pos), ...(next ? [`From about ${c.input.lunarYear + next.decade!.start - 1}, the next chapter ${plainPeriod(next.name)}.`] : [])],
    })
  } else if (per.decade?.childhood) {
    sections.push({
      id: 'decade',
      title: 'Childhood period',
      native: '童限',
      paragraphs: [`Before the first ten-year period starts at nominal age ${c.bureau.n}, the childhood rule (童限) uses the ${c.palaces[per.decade.pos].name} palace this year.`],
      plainTitle: 'Your early childhood years',
      plain: [`These are the early childhood years, before the first ten-year chapter begins in about ${firstDecadeYear}. For now the focus this year is ${area(c.palaces[per.decade.pos])}.`],
    })
  }
  sections.push(yearSection(c, per, 'year', 'This year'))
  sections.push(yearSection(c, periodFor(c, now.year + 1), 'nextyear', 'Next year'))

  const lu = c.palaces.find((p) => p.stars.some((s) => s.hua === '祿'))!
  const ji = c.palaces.find((p) => p.stars.some((s) => s.hua === '忌'))!
  const cs = core.map((s) => PLAIN_STAR[s.name])
  sections.push({
    id: 'advice',
    title: 'Practical advice',
    native: '建議',
    paragraphs: [
      `Build on your Life stars: ${list(core.map((s) => `${s.name} gives ${MAIN_STAR_TEXT[s.name].strengths.split(',')[0]}`))}. Choose work and roles where these are used every day.`,
      `Your natural luck runs through the ${lu.name} palace (化祿): ${PALACE_TEXT[lu.name].theme}. Invest time there.`,
      `Your lesson sits in the ${ji.name} palace (化忌): ${PALACE_TEXT[ji.name].theme}. Go slowly, keep things in writing and do not let worry run the show.`,
      'Zi Wei readings are tendencies, not fixed fate. The tradition itself says the chart shows the weather; how you sail is up to you.',
    ],
    plainTitle: 'What to do with all this',
    plain: [
      `Lean on what you do best: ${gifts(core)}. Choose work and roles that use these strengths every day.`,
      `Put time into ${area(lu)}, where luck comes most naturally. With ${area(ji)}, go slowly, keep things in writing and do not let worry run the show.`,
      `${cs[0]?.tip ?? ''} Treat all of this as a weather forecast, not fixed fate: how you sail is up to you.`.trim(),
    ],
  })

  const headline = `${ming.branch} Life palace${mains(ming).length ? ` with ${core.map((s) => s.name).join(' ')}` : ` (empty, borrowing ${core.map((s) => s.name).join(' ')})`}, ${c.bureau.name}, Body palace in ${body.name}`
  const drawn = body.name === '命宮' ? 'true to yourself all through life' : `drawn more to ${PLAIN_AREA[body.name].short.toLowerCase()} with age`
  const plainHeadline = `You are ${mains(ming).length ? 'at heart' : 'adaptable, and at heart'} ${who(core)}, ${drawn}.`
  return { system: 'ziwei', headline, plainHeadline, sections }
}

export function ziweiText(c: ZiweiChart, name?: string, today: Date = new Date()): string {
  const lines = [`Zi Wei Dou Shu (紫微斗數) chart${name ? ` for ${name}` : ''}, 三合 school`]
  if (c.birth) lines.push(`Birth: ${c.birth.solar} ${c.birth.clock}; lunar ${c.birth.lunarText}; hour ${c.input.hourBranch}; ${c.input.gender}`)
  lines.push(`命宮 Life palace: ${c.palaces[c.ming].stem}${c.palaces[c.ming].branch}; 身宮 Body palace: ${c.palaces[c.body].branch} (${c.palaces[c.body].name}); 五行局: ${c.bureau.name}; 命主 ${c.mingZhu}; 身主 ${c.shenZhu}`)
  lines.push(`Birth 四化 (stem ${c.input.yearStem}): ${huaOf(c, c.input.yearStem).map((h) => `${h.star}化${h.hua} in ${c.palaces[h.pos].name}`).join(', ')}`)
  for (const n of PALACE_NAMES) {
    const p = c.palaces.find((x) => x.name === n)!
    const stars = p.stars.map((s) => `${s.name}${s.brightness ?? ''}${s.hua ? `化${s.hua}` : ''}`).join(' ')
    lines.push(`${p.name} ${p.stem}${p.branch}${p.isBody ? ' (身宮)' : ''}${p.decade ? ` 大限 ${p.decade.start}-${p.decade.end}` : ''}${p.changsheng ? ` ${p.changsheng}` : ''}: ${stars}`)
  }
  const pats = findPatterns(c)
  if (pats.length) lines.push(`Patterns 格局: ${pats.map((x) => x.name).join(', ')}`)
  const now = lunarOf(today.getFullYear(), today.getMonth() + 1, today.getDate())
  for (const y of [now.year, now.year + 1]) {
    const per = periodFor(c, y)
    lines.push(
      `Lunar year ${y} ${per.yearStem}${per.yearBranch} (nominal age ${per.age}): 流年 palace ${c.palaces[per.year].name} (${c.palaces[per.year].branch})${per.decade ? `; 大限 in ${c.palaces[per.decade.pos].name}` : ''}${per.minor !== undefined ? `; 小限 in ${c.palaces[per.minor].name}` : ''}; 流年四化 ${per.yearHua.map((h) => `${h.star}化${h.hua}→${c.palaces[h.pos].name}`).join(', ')}`,
    )
  }
  return lines.join('\n')
}
