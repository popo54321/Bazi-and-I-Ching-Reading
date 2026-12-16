// Plain-English mode for the Vedic reading: everyday words for someone who has
// never heard of Indian astrology. Built from the same chart values as the
// detailed text, so the verdicts agree. No Sanskrit terms, no art jargon.
import { GRAHAS, aspects, SIGN_LORD, WEEKDAY_EN, g, houseFrom, karanaName, lordOfHouse, type Graha, type VedicChart } from './vedic.ts'
import type { VedicExtras } from './reading.types.ts'
import type { VedicWords } from './words.types.ts'

type Strength = 'strong' | 'weak' | 'mixed'
type StrengthFn = (c: VedicChart, p: Graha) => Strength

export interface PlainPart {
  title: string
  plain: string[]
}

export interface VedicPlain {
  headline: string
  sections: Record<string, PlainPart>
}


/** The rising sign, the Moon sign and the Sun sign in everyday words. */
export const SIGN_PLAIN: { like: string; heart: string; purpose: string; short: string; heartShort: string }[] = [
  { like: 'You’re like a struck match: quick to act, direct and happiest leading from the front. You bounce back fast and hate waiting.', heart: 'Your feelings flare up, get said out loud and then pass. You need independence and a challenge to feel alive.', purpose: 'You’re driven to start things and to be first.', short: 'bold and direct', heartShort: 'quick, honest' },
  { like: 'You’re like steady earth: reliable, patient and slow to change. You build slowly and keep what you build.', heart: 'Your feelings are steady, loyal and generous. Comfort, good food and a sense of security keep you happy.', purpose: 'You want to build things of lasting value and beauty, and steady effort brings you recognition.', short: 'steady and patient', heartShort: 'calm, loyal' },
  { like: 'You’re like a breeze that never stops moving: curious, chatty and adaptable. You learn by connecting people and ideas.', heart: 'Your mind is restless and witty. You need conversation and variety, and talking things through calms you.', purpose: 'You shine through skill, words, trade and clever ideas.', short: 'curious and quick-witted', heartShort: 'restless, witty' },
  { like: 'You’re like the tide: caring, protective and sometimes moody, with strong ties to home and family.', heart: 'You feel deeply and remember for a long time. Home is your safe place, and looking after others comes naturally.', purpose: 'You lead best through care, and you may feel surer of yourself at home than in public.', short: 'caring and protective', heartShort: 'deep-feeling, nurturing' },
  { like: 'You’re like a warm fire in the hearth: generous, dignified and naturally in charge. You want respect and give loyalty back.', heart: 'You’re proud and warm-hearted, and you need to feel appreciated by the people you love.', purpose: 'You’re made to lead, and self-belief comes fairly naturally to you.', short: 'warm and dignified', heartShort: 'proud, warm' },
  { like: 'You’re like a well-kept garden: careful, modest and good with detail. You improve whatever you touch.', heart: 'Your mind is precise and can worry. Order, routine and being useful calm you down.', purpose: 'You shine through skill, careful thinking and helping others.', short: 'careful and helpful', heartShort: 'precise, thoughtful' },
  { like: 'You’re like a well-balanced scale: charming, fair-minded and sociable, with good taste. You do your best work with a partner.', heart: 'You need harmony and good company. Conflict unsettles you, and beauty puts you right again.', purpose: 'Your confidence grows through partnership rather than going it alone.', short: 'charming and fair-minded', heartShort: 'gentle, harmony-loving' },
  { like: 'You’re like deep water: intense, private and determined, with great staying power. You see beneath the surface.', heart: 'Your feelings run deep and you guard them. Trust takes time, but once you give it, it’s total.', purpose: 'You’re drawn to research, healing and finding out what’s hidden.', short: 'intense and determined', heartShort: 'deep, private' },
  { like: 'You’re like an arrow in flight: hopeful, frank and freedom-loving. You need a purpose bigger than yourself.', heart: 'Your mind is hopeful and searching. You need space, honesty and something to believe in.', purpose: 'You look for the truth and like to pass it on, and principles guide you.', short: 'hopeful and frank', heartShort: 'hopeful, searching' },
  { like: 'You’re like a mountain goat: ambitious, practical and dutiful, climbing steadily. Life often feels lighter as you get older.', heart: 'You’re reserved and responsible. You show love by doing things, and you feel safest with a plan.', purpose: 'You earn your place through hard work and discipline.', short: 'ambitious and practical', heartShort: 'reserved, responsible' },
  { like: 'You’re like fresh open air: independent, idealistic and thinking about the future. You go your own way.', heart: 'You care about people in general and need freedom in your close ties.', purpose: 'You work best for a cause, and recognition comes through groups and networks.', short: 'independent and idealistic', heartShort: 'cool-headed, kind' },
  { like: 'You’re like the open sea: gentle, imaginative and kind, and you soak up the moods around you.', heart: 'Your heart is dreamy and sensitive. Music, quiet and time alone restore you.', purpose: 'You’re drawn to helping others, to art and to the inner life.', short: 'gentle and imaginative', heartShort: 'dreamy, sensitive' },
]

/** What the Moon's patch of sky at birth says, in everyday words (same order as the 27 lunar mansions). */
export const NAK_PLAIN: string[] = [
  'quick, eager and helpful, with a healer’s touch. You love starting things, so practise finishing them too.',
  'strong-willed and able to carry heavy loads. You feel life intensely, so moderation is your lesson.',
  'sharp, honest and protective, with a mind that cuts to the truth. Add warmth so your bluntness lands kindly.',
  'attractive, artistic and fond of comfort. People and good things are drawn to you, so just watch possessiveness.',
  'gentle, curious and always looking for the next idea or place. You’re good at research and conversation, but can get restless.',
  'a deep thinker who learns through upheaval. You can be brilliant with technical or emotional problems.',
  'kind, hopeful and resilient. You bounce back and come home again, and simple living suits you.',
  'nourishing, dutiful and wise. You look after others and keep good traditions alive.',
  'perceptive and persuasive, with a guarded inner world. You read people well, so use that insight kindly.',
  'dignified and proud of your roots. You respect tradition and want your work to last.',
  'warm, creative and fond of pleasure and romance. Rest and enjoyment are part of your strength.',
  'reliable, generous and good at partnerships. People trust your word.',
  'clever with your hands, practical and quietly funny. You make things happen.',
  'stylish and inventive, with a talent for design and making. You want what you build to be beautiful.',
  'independent, flexible and diplomatic, with a gift for trade. You grow best at your own pace.',
  'goal-driven and determined. Once you pick a target you chase it for years, and patience turns that into achievement.',
  'loyal, devoted and good at teamwork, often doing well far from home. Friendship is your wealth.',
  'capable and protective, the one who takes charge in a crisis. Try not to carry everything alone.',
  'someone who digs for root causes and can start over from nothing. Endings tend to clear the ground for you.',
  'confident, persuasive and hard to defeat. You inspire others to keep going.',
  'principled and steady. Your wins may come later in life, but they last.',
  'a good listener and learner who stays well informed. You gain through study, advice and a good name.',
  'generous and ambitious, with a feel for rhythm, music and teamwork.',
  'independent and private, a natural healer or researcher. You need time alone to recharge.',
  'idealistic and intense, able to give everything to a cause. Balance that passion with rest.',
  'calm, wise and self-controlled, with deep reserves. Others come to lean on you.',
  'kind, protective and imaginative, a guide for people who feel lost. Keep healthy boundaries.',
]

/** Each planet as an everyday force. Rahu and Ketu are never named in plain text. */
export const PLANET_PLAIN: Record<Graha, { touch: string; word: string; strong: string; weak: string; period: string; short: string; tip: string; charity: string }> = {
  Sun: { touch: 'quiet confidence', word: 'confidence', strong: 'confidence, leadership and a good name', weak: 'doubts about your worth or friction with people in charge', period: 'status, recognition and responsibility', short: 'stepping up and being seen', tip: 'Step up when you’re asked to lead, and keep a steady health routine.', charity: 'wheat, or a helping hand to older people' },
  Moon: { touch: 'softness and feeling', word: 'feelings', strong: 'a calm mind and warm support from others', weak: 'mood swings and worry', period: 'home, family, feelings and dealing with the public', short: 'home and feelings', tip: 'Make your home a calm base, and look after your mood.', charity: 'rice, milk or water to people in need' },
  Mars: { touch: 'fire', word: 'drive', strong: 'drive, courage and the will to win', weak: 'flashes of anger or accidents from rushing', period: 'energy, bold moves, property and hands-on work', short: 'energy and bold moves', tip: 'Use the energy, but slow down before you snap or speed.', charity: 'red lentils, or help to soldiers and labourers' },
  Mercury: { touch: 'quick wit', word: 'thinking', strong: 'quick learning, wit and business sense', weak: 'nervous strain, scattered thinking or muddled paperwork', period: 'learning, writing, trade and networking', short: 'learning and connecting', tip: 'Take a course, write things down and read contracts twice.', charity: 'books or school supplies for students' },
  Jupiter: { touch: 'wisdom', word: 'wisdom', strong: 'good judgement, faith and a sense of being looked after', weak: 'poor advice or overconfidence', period: 'growth, learning, teaching, children and faith', short: 'growth and learning', tip: 'Find a good mentor, and be one for someone else.', charity: 'yellow foods such as chickpeas, or support for teachers' },
  Venus: { touch: 'charm', word: 'love', strong: 'charm, love and a good life', weak: 'overindulgence, overspending or strain in relationships', period: 'love, art, comfort and money', short: 'love and enjoying life', tip: 'Enjoy it, but keep an eye on spending.', charity: 'white sweets, rice or clothes to people in need' },
  Saturn: { touch: 'seriousness', word: 'patience', strong: 'patience, steadiness and results that last', weak: 'delays, heavy loads or tiredness', period: 'hard work and slow, solid results', short: 'hard work that lasts', tip: 'Choose long projects and keep showing up.', charity: 'sesame, oil or blankets to poor and elderly people' },
  Rahu: { touch: 'restless ambition', word: 'ambition', strong: 'bold ambition and success in new or foreign fields', weak: 'confusion, obsession or restlessness', period: 'big ambitions, sudden changes, foreign links and new technology', short: 'big ambitions and change', tip: 'Chase the new, but keep your values clear.', charity: 'food or care for stray animals and people on the margins' },
  Ketu: { touch: 'otherworldly calm', word: 'letting go', strong: 'insight, spiritual depth and hidden talent', weak: 'feeling lost or cut off', period: 'letting go, turning inward and simplifying', short: 'letting go and looking inward', tip: 'Simplify, study deeply and make time for quiet.', charity: 'blankets, or food for dogs and people in need' },
}

/** The twelve areas of life, in everyday words. */
export const AREA_PLAIN = [
  'your health and sense of self',
  'money, family and how you speak',
  'siblings, effort and skills',
  'home, family roots and peace of mind',
  'children, creativity and study',
  'daily work, health habits and rivals',
  'partners and close relationships',
  'sudden changes, research and shared money',
  'luck, teachers, faith and long journeys',
  'career and reputation',
  'income, friends and hopes',
  'spending, sleep, travel abroad and quiet time',
]

/** One-idea labels for the twelve areas, for use in lists. */
export const AREA_SHORT = ['your sense of self', 'your savings', 'your skills', 'your home', 'creative projects', 'daily work', 'partnership', 'big life changes', 'learning and luck', 'your career', 'your income', 'rest and time away']

export const BODY_PLAIN = ['the head and energy levels', 'the throat and neck', 'the lungs, arms and nerves', 'the chest and digestion', 'the heart and back', 'the gut and digestion', 'the kidneys and lower back', 'the reproductive and eliminative organs', 'the hips and liver', 'the knees, bones and joints', 'the ankles and circulation', 'the feet, sleep and immunity']

export const MAHAPURUSHA_PLAIN: Partial<Record<Graha, string>> = {
  Mars: 'courage and leadership',
  Mercury: 'a way with words',
  Jupiter: 'wisdom and good fortune',
  Venus: 'charm and good taste',
  Saturn: 'hard-won authority',
}

export const DOSHA_PLAIN: Record<string, string> = {
  kuja: 'a fiery streak in love',
  kaalsarp: 'a bunching of planets on one side of the sky',
  kemadruma: 'a “lonely Moon”',
}

export function monthYear(ms: number, timeZone: string): string {
  return new Intl.DateTimeFormat('en-GB', { timeZone, month: 'long', year: 'numeric' }).format(new Date(ms))
}

const civilWeekday = (ms: number, timeZone: string) => WEEKDAY_EN.indexOf(new Intl.DateTimeFormat('en-GB', { timeZone, weekday: 'long' }).format(new Date(ms)))

/** Everyday text for every section the Vedic reading can produce, keyed by section id, in the language of the word set. */
export function vedicPlain(c: VedicChart, ex: VedicExtras, opts: { gender?: 'male' | 'female'; today: Date; strength: StrengthFn }, w: VedicWords): VedicPlain {
  const { strength } = opts
  const P = w.plain
  const at = opts.today.getTime()
  const tz = c.place?.timeZone ?? 'UTC'
  const L = c.lagna.sign
  const lagnaLord = SIGN_LORD[L]
  const moon = g(c, 'Moon')
  const sun = g(c, 'Sun')
  const now = ex.now
  const S: Record<string, PlainPart> = {}
  const curr = ex.phases.find((p) => p.start <= at && p.end > at)

  // Headline
  const headline = P.headline({ known: c.lagnaKnown, lagna: L, moonSign: moon.sign, now: now ? now.maha.lord : null })

  // 1. Overview
  S.overview = {
    title: P.overview.title,
    plain: [
      P.overview.intro,
      c.lagnaKnown ? P.overview.known({ lagna: L, moonSign: moon.sign }) : P.overview.unknown({ timeKnown: c.timeKnown, moonSign: moon.sign }),
      now ? P.overview.chapter(now.maha.lord, now.maha.end, tz) : '',
    ].filter(Boolean),
  }

  // 2. How you come across
  const ll = g(c, lagnaLord)
  const inFirst = c.houses[0].occupants
  const jupSign = g(c, 'Jupiter').sign
  const jupiterGlance = jupSign !== L && aspects('Jupiter', jupSign, L)
  S.lagna = {
    title: P.lagna.title(c.lagnaKnown),
    plain: [
      c.lagnaKnown ? w.signPlain[L].like : P.lagna.unknown(L),
      P.lagna.lord(strength(c, lagnaLord), ll.house),
      inFirst.length ? P.lagna.touch(inFirst, jupiterGlance) : jupiterGlance ? P.lagna.protection : '',
    ].filter(Boolean),
  }

  // 3. Feelings
  const moonFirm = moon.dignity === 'exalted' || moon.dignity === 'moolatrikona' || moon.dignity === 'own sign'
  const growing = c.panchang.paksha === 'Shukla'
  S.moon = {
    title: P.moon.title,
    plain: [P.moon.heart({ sign: moon.sign, firm: moonFirm, debilitated: moon.dignity === 'debilitated' }), P.moon.star(moon.nak), P.moon.phase({ growing, far: moon.sunDistance >= 72 })],
  }

  // 4. Purpose
  const western = sun.deg + c.ayanamsa >= 30 ? (sun.sign + 1) % 12 : sun.sign
  S.sun = {
    title: P.sun.title,
    plain: [P.sun.purpose({ sign: sun.sign, dignity: sun.dignity }), c.lagnaKnown ? P.sun.area(sun.house) : '', P.sun.western({ sign: sun.sign, western })].filter(Boolean),
  }

  // 5. The nine forces
  const by = (s: Strength) => GRAHAS.filter((p) => strength(c, p) === s)
  const strongs = by('strong')
  const weaks = by('weak')
  const mixeds = by('mixed')
  S.planets = {
    title: P.planets.title,
    plain: [strongs.length ? P.planets.strong(strongs) : P.planets.noStrong, weaks.length ? P.planets.weak(weaks) : P.planets.noWeak, mixeds.length ? P.planets.mixed(mixeds) : ''].filter(Boolean),
  }

  // 6. Areas of life
  const val = (p: Graha) => ({ strong: 1, weak: -1, mixed: 0 })[strength(c, p)]
  const scored = c.houses.map((h) => ({ h: h.house, s: val(lordOfHouse(c, h.house)) + h.occupants.reduce((a, p) => a + val(p), 0) }))
  const best = scored.filter((x) => x.s >= 1).sort((a, b) => b.s - a.s || a.h - b.h).slice(0, 3)
  const hard = scored.filter((x) => x.s <= -1).sort((a, b) => a.s - b.s || a.h - b.h).slice(0, 2)
  S.houses = {
    title: P.houses.title,
    plain: [P.houses.intro(c.lagnaKnown), best.length ? P.houses.best(best.map((x) => x.h)) : P.houses.noBest, hard.length ? P.houses.hard(hard.map((x) => x.h)) : P.houses.noHard],
  }

  // 7. Work and money
  const tenthLord = lordOfHouse(c, 10)
  const d10Lord = SIGN_LORD[c.lagna.d10]
  const careerPlanets = c.lagnaKnown ? [...new Set<Graha>([...c.houses[9].occupants, tenthLord, d10Lord])] : [tenthLord]
  const fields = [...new Set(careerPlanets.flatMap((p) => w.careerFields[p]))].slice(0, 6)
  const dhana = ex.yogas.filter((y) => y.kind === 'dhana')
  const eleventh = lordOfHouse(c, 11)
  S.work = {
    title: P.work.title,
    plain: [P.work.fields(fields, strength(c, tenthLord)), dhana.length ? P.work.dhana(dhana.length) : P.work.noDhana, P.work.income(strength(c, eleventh))],
  }

  // 8. Love
  const seventhLord = lordOfHouse(c, 7)
  const ven = g(c, 'Venus')
  S.love = {
    title: P.love.title,
    plain: [
      P.love.partner(c.houses[6].sign, strength(c, seventhLord)),
      P.love.venus({ venus: strength(c, 'Venus'), combust: ven.combust, jupiter: opts.gender === 'female' ? strength(c, 'Jupiter') : null }),
      P.love.kuja(ex.kuja.status),
    ],
  }

  // 9. Health
  const trio = [strength(c, lagnaLord), strength(c, 'Sun'), strength(c, 'Moon')]
  const nStrong = trio.filter((x) => x === 'strong').length
  const nWeak = trio.filter((x) => x === 'weak').length
  const in68 = [...c.houses[5].occupants, ...c.houses[7].occupants]
  S.health = {
    title: P.health.title,
    plain: [P.health.energy({ nWeak, nStrong, sign: L }), in68.length ? P.health.rest([...new Set(in68)]) : P.health.calm, P.health.doctor],
  }

  // 10. Special strengths
  const ys = ex.yogas
  const meanings = [...new Set(ys.map((y) => P.yogas.meaning(y.id)))]
  const weakYs = ys.filter((y) => !y.strong).length
  S.yogas = {
    title: P.yogas.title,
    plain: ys.length
      ? [P.yogas.count(ys.length, meanings), weakYs === ys.length ? P.yogas.allWeak : weakYs ? P.yogas.someWeak : P.yogas.full, P.yogas.when(c.lagnaKnown)]
      : [P.yogas.none, P.yogas.rest(c.lagnaKnown)],
  }

  // 11. Warning signs
  const present = ex.doshas.filter((d) => d.status === 'present')
  const cancelled = ex.doshas.filter((d) => d.status === 'cancelled' || d.status === 'partial')
  S.doshas = {
    title: P.doshas.title,
    plain: [present.length ? P.doshas.present(present.map((d) => d.id)) : P.doshas.none, cancelled.length ? P.doshas.cancelled(cancelled.map((d) => d.id)) : '', P.doshas.calm].filter(Boolean),
  }

  // 12. Life chapters
  if (now) {
    const { maha, antar } = now
    const mi = c.dasha.mahas.indexOf(maha)
    const nextMaha = c.dasha.mahas[mi + 1]
    const h = houseFrom(g(c, maha.lord).sign, g(c, antar.lord).sign)
    const tense = maha.lord === antar.lord ? null : [6, 8, 12].includes(h) ? true : [1, 5, 9, 4, 7, 10, 11].includes(h) ? false : null
    S.dasha = {
      title: P.dasha.title,
      plain: [
        P.dasha.chapter({ lord: maha.lord, start: maha.start, end: maha.end, tz, strength: strength(c, maha.lord) }),
        maha.lord === antar.lord ? P.dasha.opening(maha.lord, antar.end, tz) : P.dasha.within({ lord: antar.lord, end: antar.end, tz, tense }),
        nextMaha ? P.dasha.next(nextMaha.lord, nextMaha.start, tz) : '',
      ].filter(Boolean),
    }
  }

  // 13. Saturn's testing years
  const nextSS = ex.phases.find((p) => p.kind === 'sade-sati' && p.start > at)
  const part = curr?.parts.find((x) => x.start <= at && x.end > at)
  S.sadesati = {
    title: P.sadesati.title(curr?.kind === 'sade-sati'),
    plain: [P.sadesati.now({ kind: curr?.kind ?? null, end: curr?.end ?? 0, part: part?.house ?? null, tz }), nextSS ? P.sadesati.next(nextSS.start, tz) : '', P.sadesati.help].filter(Boolean),
  }

  // 14. The day you were born
  const pc = c.panchang
  const tg = ((pc.tithi - 1) % 15) % 5
  const civil = civilWeekday(c.utcMillis, tz)
  S.panchang = {
    title: P.panchang.title,
    plain: [P.panchang.day({ vara: pc.vara, beforeSunrise: civil >= 0 && civil !== pc.vara }), P.panchang.moon({ growing: pc.paksha === 'Shukla', group: tg, karana: karanaName(pc.karana) })],
  }

  // 15. Remedies
  const picks: Graha[] = []
  const add = (p: Graha) => {
    if (!picks.includes(p) && picks.length < 4) picks.push(p)
  }
  if (now) {
    add(now.maha.lord)
    add(now.antar.lord)
  }
  add(lagnaLord)
  for (const p of GRAHAS) if (strength(c, p) === 'weak') add(p)
  S.remedies = {
    title: P.remedies.title,
    plain: [P.remedies.intro(picks), P.remedies.example(picks[0]), P.remedies.gems],
  }

  return { headline, sections: S }
}

/** Short everyday career fields per planet (the first ones from the detailed list). */
export const CAREER_FIELDS: Record<Graha, string[]> = {
  Sun: ['management', 'public service', 'medicine'],
  Moon: ['caring work', 'hospitality', 'food'],
  Mars: ['engineering', 'sport', 'property'],
  Mercury: ['writing', 'media', 'IT'],
  Jupiter: ['teaching', 'law', 'advising'],
  Venus: ['the arts', 'design', 'fashion'],
  Saturn: ['administration', 'manufacturing', 'long-term projects'],
  Rahu: ['technology', 'foreign trade', 'aviation'],
  Ketu: ['research', 'programming', 'alternative healing'],
}

export const TITHI_PLAIN = [
  'good for celebrations, art and happy beginnings',
  'good for health, buying and steady work',
  'good for bold action and beating rivals',
  'traditionally avoided for new beginnings, but good for clearing and finishing',
  'seen as complete and lucky, good for most things',
]

export const KARANA_PLAIN: Record<string, string> = {
  Bava: 'good for steady, lasting work',
  Balava: 'good for learning and giving',
  Kaulava: 'good for friendship and social ties',
  Taitila: 'good for home and property',
  Garaja: 'good for growing and building',
  Vanija: 'good for trade and deals',
  Shakuni: 'good for medicine and strategy',
  Chatushpada: 'good for work with animals and land',
  Naga: 'firm and tough, suited to hard tasks',
  Kimstughna: 'good for kind and generous acts',
}
