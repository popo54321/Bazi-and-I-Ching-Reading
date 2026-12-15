// Plain-English mode for the Vedic reading: everyday words for someone who has
// never heard of Indian astrology. Built from the same chart values as the
// detailed text, so the verdicts agree. No Sanskrit terms, no art jargon.
import { GRAHAS, SIGN_EN, aspects, SIGN_LORD, WEEKDAY_EN, g, houseFrom, karanaName, lordOfHouse, type Graha, type VedicChart } from './vedic'
import type { VedicExtras } from './reading'
import { GRAHA_TEXT, PARTNER_STYLE, VARA_TEXT } from './texts'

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

const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
const NUM = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten']
const num = (n: number) => NUM[n] ?? String(n)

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

const BODY = ['the head and energy levels', 'the throat and neck', 'the lungs, arms and nerves', 'the chest and digestion', 'the heart and back', 'the gut and digestion', 'the kidneys and lower back', 'the reproductive and eliminative organs', 'the hips and liver', 'the knees, bones and joints', 'the ankles and circulation', 'the feet, sleep and immunity']

const MAHAPURUSHA_PLAIN: Partial<Record<Graha, string>> = {
  Mars: 'courage and leadership',
  Mercury: 'a way with words',
  Jupiter: 'wisdom and good fortune',
  Venus: 'charm and good taste',
  Saturn: 'hard-won authority',
}

function yogaPlain(id: string): string {
  if (id === 'gajakesari') return 'a good name that protects you'
  if (id === 'budhaditya') return 'a sharp mind'
  if (id.startsWith('mahapurusha-')) return MAHAPURUSHA_PLAIN[id.slice(12) as Graha] ?? 'a gift that stands out'
  if (id.startsWith('yogakaraka-') || id.startsWith('raja-')) return 'rising in status'
  if (id.startsWith('dhana-')) return 'building wealth'
  if (id.startsWith('neecha-')) return 'turning weakness into strength'
  return 'a special gift'
}

const DOSHA_PLAIN: Record<string, string> = {
  kuja: 'a fiery streak in love',
  kaalsarp: 'a bunching of planets on one side of the sky',
  kemadruma: 'a “lonely Moon”',
}

export function monthYear(ms: number, timeZone: string): string {
  return new Intl.DateTimeFormat('en-GB', { timeZone, month: 'long', year: 'numeric' }).format(new Date(ms))
}

const civilWeekday = (ms: number, timeZone: string) => WEEKDAY_EN.indexOf(new Intl.DateTimeFormat('en-GB', { timeZone, weekday: 'long' }).format(new Date(ms)))

const verdict = (s: Strength, good: string, bad: string, mid: string) => (s === 'strong' ? good : s === 'weak' ? bad : mid)

/** Everyday-English text for every section the Vedic reading can produce, keyed by section id. */
export function vedicPlain(c: VedicChart, ex: VedicExtras, opts: { gender?: 'male' | 'female'; today: Date; strength: StrengthFn }): VedicPlain {
  const { strength } = opts
  const at = opts.today.getTime()
  const tz = c.place?.timeZone ?? 'UTC'
  const my = (ms: number) => monthYear(ms, tz)
  const L = c.lagna.sign
  const lagnaLord = SIGN_LORD[L]
  const moon = g(c, 'Moon')
  const sun = g(c, 'Sun')
  const now = ex.now
  const S: Record<string, PlainPart> = {}
  const curr = ex.phases.find((p) => p.start <= at && p.end > at)

  // Headline
  const heart = `${SIGN_PLAIN[moon.sign].heartShort} heart`
  const lifeNow = now ? `, and right now life is about ${PLANET_PLAIN[now.maha.lord].short}` : ''
  const headline = c.lagnaKnown
    ? `You come across as ${SIGN_PLAIN[L].short}, with a ${heart}${lifeNow}.`
    : `At heart you’re ${SIGN_PLAIN[moon.sign].short}${lifeNow}.`

  // 1. Overview
  S.overview = {
    title: 'Your chart at a glance',
    plain: [
      'This reading comes from Indian astrology, which maps where the Sun, Moon and planets stood against the stars when you were born.',
      c.lagnaKnown
        ? `In short, you come across as ${SIGN_PLAIN[L].short}, and inside you’re ${SIGN_PLAIN[moon.sign].heartShort.replace(', ', ' and ')}.`
        : `Without ${c.timeKnown ? 'a birth place' : 'a birth time'}, this reading starts from your Moon, which shows your feelings. Inside, you’re ${SIGN_PLAIN[moon.sign].heartShort.replace(', ', ' and ')}.`,
      now ? `Indian astrology splits life into long chapters, each with its own focus. You’re in a chapter about ${PLANET_PLAIN[now.maha.lord].period}, which runs until ${my(now.maha.end)}.` : '',
    ].filter(Boolean),
  }

  // 2. How you come across
  const ll = g(c, lagnaLord)
  const inFirst = c.houses[0].occupants
  const jupSign = g(c, 'Jupiter').sign
  const jupiterGlance = jupSign !== L && aspects('Jupiter', jupSign, L)
  S.lagna = {
    title: c.lagnaKnown ? 'How you come across' : 'Who you are inside',
    plain: [
      c.lagnaKnown ? SIGN_PLAIN[L].like : `Without a birth time, your Moon stands in for how you meet the world. ${SIGN_PLAIN[L].like}`,
      `${verdict(strength(c, lagnaLord), 'The planet that steers your life is in good shape, a classic sign of stamina, confidence and the knack of bouncing back.', 'The planet that steers your life is under some strain, so look after your energy and self-belief on purpose. Regular routines help.', 'The planet that steers your life is of middling strength, so steady effort is what brings results.')} It points your life towards ${AREA_PLAIN[ll.house - 1]}.`,
      inFirst.length
        ? `You also carry a touch of ${list(inFirst.map((p) => PLANET_PLAIN[p].touch))} in how you come across.${jupiterGlance ? ' There’s a classic sign of protection here too: life tends to catch you when you fall.' : ''}`
        : jupiterGlance
          ? 'There’s a classic sign of protection here: life tends to catch you when you fall.'
          : '',
    ].filter(Boolean),
  }

  // 3. Feelings
  const moonFirm = moon.dignity === 'exalted' || moon.dignity === 'moolatrikona' || moon.dignity === 'own sign'
  S.moon = {
    title: 'Your feelings and inner world',
    plain: [
      `${SIGN_PLAIN[moon.sign].heart}${moonFirm ? ' Your Moon is in one of its best spots, so your feelings rest on firm ground.' : moon.dignity === 'debilitated' ? ' Your Moon is in its hardest spot, so feelings can turn inward. Talking to someone you trust helps.' : ''}`,
      `When you were born, the Moon sat in a patch of sky that marks you as ${NAK_PLAIN[moon.nak]}`,
      moon.sunDistance >= 72
        ? `The Moon was ${c.panchang.paksha === 'Shukla' ? 'growing' : 'shrinking'} and bright, well away from the Sun. That points to good emotional bounce-back.`
        : `The Moon was ${c.panchang.paksha === 'Shukla' ? 'growing' : 'shrinking'} but still close to the Sun, so your peace of mind needs looking after. Rest, routine and kind company help.`,
    ],
  }

  // 4. Purpose
  const western = sun.deg + c.ayanamsa >= 30 ? (sun.sign + 1) % 12 : sun.sign
  S.sun = {
    title: 'Your sense of purpose',
    plain: [
      `${SIGN_PLAIN[sun.sign].purpose}${sun.dignity === 'exalted' ? ' Your Sun is at its strongest, so confidence and willpower come easily.' : sun.dignity === 'debilitated' ? ' Your Sun is at its weakest here, so confidence is something you build, often with others beside you.' : ''}`,
      c.lagnaKnown ? `You’ll feel most on purpose through ${AREA_PLAIN[sun.house - 1]}.` : '',
      western !== sun.sign
        ? `Star-sign columns would call you ${SIGN_EN[western]}. Indian astrology measures against the stars themselves, which puts your Sun in ${SIGN_EN[sun.sign]}.`
        : `Your Sun is in ${SIGN_EN[sun.sign]} in both Indian astrology and everyday star-sign columns.`,
    ].filter(Boolean),
  }

  // 5. The nine forces
  const by = (s: Strength) => GRAHAS.filter((p) => strength(c, p) === s)
  const strongs = by('strong')
  const weaks = by('weak')
  const mixeds = by('mixed')
  S.planets = {
    title: 'Your strengths and soft spots',
    plain: [
      strongs.length
        ? `Where you’re strongest: ${list(strongs.map((p) => PLANET_PLAIN[p].word))}. You can count on ${PLANET_PLAIN[strongs[0]].strong}.`
        : 'No single force in your chart stands out as especially strong, so your gifts grow through steady practice rather than arriving ready-made.',
      weaks.length
        ? `Where you need more care: ${list(weaks.map((p) => PLANET_PLAIN[p].word))}. Watch for ${PLANET_PLAIN[weaks[0]].weak}.`
        : 'Nothing in your chart is under real strain, which is a quietly good sign.',
      mixeds.length ? `${cap(list(mixeds.map((p) => PLANET_PLAIN[p].word)))} ${mixeds.length > 1 ? 'sit' : 'sits'} in the middle, with good days and harder ones.` : '',
    ].filter(Boolean),
  }

  // 6. Areas of life
  const val = (p: Graha) => ({ strong: 1, weak: -1, mixed: 0 })[strength(c, p)]
  const scored = c.houses.map((h) => ({ h: h.house, s: val(lordOfHouse(c, h.house)) + h.occupants.reduce((a, p) => a + val(p), 0) }))
  const best = scored.filter((x) => x.s >= 1).sort((a, b) => b.s - a.s || a.h - b.h).slice(0, 3)
  const hard = scored.filter((x) => x.s <= -1).sort((a, b) => a.s - b.s || a.h - b.h).slice(0, 2)
  S.houses = {
    title: 'The areas of your life',
    plain: [
      `Your chart splits life into twelve areas${c.lagnaKnown ? '' : ', counted here from your Moon'}.`,
      best.length ? `Life feels most supported around ${list(best.map((x) => AREA_SHORT[x.h - 1]))}. Put your energy there first.` : 'No area stands far above the rest, so life is fairly evenly balanced.',
      hard.length ? `${cap(list(hard.map((x) => AREA_SHORT[x.h - 1])))} ${hard.length > 1 ? 'ask' : 'asks'} more effort. That effort builds real strength, so don’t give up on them.` : 'No area of life stands out as a struggle.',
    ],
  }

  // 7. Work and money
  const tenthLord = lordOfHouse(c, 10)
  const d10Lord = SIGN_LORD[c.lagna.d10]
  const careerPlanets = c.lagnaKnown ? [...new Set<Graha>([...c.houses[9].occupants, tenthLord, d10Lord])] : [tenthLord]
  const fields = [...new Set(careerPlanets.flatMap((p) => CAREER_FIELDS[p]))].slice(0, 6)
  const dhana = ex.yogas.filter((y) => y.kind === 'dhana')
  const eleventh = lordOfHouse(c, 11)
  S.work = {
    title: 'Work and money',
    plain: [
      `Work that tends to suit you includes ${list(fields)}. ${verdict(strength(c, tenthLord), 'Your career signs are well placed, so steady work tends to get noticed and rewarded.', 'Your career signs are under some strain, so progress comes through persistence. Pick a path and stick with it.', 'Your career signs are mixed, so progress comes through steady, patient effort.')}`,
      dhana.length
        ? `Your chart has ${num(dhana.length)} classic sign${dhana.length > 1 ? 's' : ''} of building wealth. ${dhana.length > 1 ? 'They tend' : 'It tends'} to pay off in certain chapters of life rather than all at once.`
        : 'There’s no classic sign of sudden wealth, so money tends to come from steady work rather than windfalls.',
      strength(c, eleventh) === 'weak' ? 'Income can feel uneven at times, so a simple budget and a cushion of savings help.' : strength(c, eleventh) === 'strong' ? 'Income and helpful contacts are well supported, so keep your network warm.' : 'A steady saving habit suits you better than big gambles.',
    ],
  }

  // 8. Love
  const seventhLord = lordOfHouse(c, 7)
  const ven = g(c, 'Venus')
  S.love = {
    title: 'Love and partnership',
    plain: [
      `You’re drawn to someone ${PARTNER_STYLE[c.houses[6].sign]}. ${verdict(strength(c, seventhLord), 'Partnership is well supported in your chart.', 'Close partnership asks for patience and clear talking from both sides.', 'Partnership grows with care and honest talk.')}`,
      `${verdict(strength(c, 'Venus'), 'Love and affection are a strong point for you.', 'Love asks for a little more care, so watch for overspending or taking people for granted.', 'Love and affection are steady, with ups and downs like anyone’s.')}${ven.combust ? ' You may feel affection more than you show it, so say it out loud now and then.' : ''}${opts.gender === 'female' ? ` Traditional texts also read a woman’s partner from Jupiter, which is ${verdict(strength(c, 'Jupiter'), 'well placed', 'under some strain', 'of middling strength')} in your chart.` : ''}`,
      ex.kuja.status === 'present'
        ? 'Traditional matchmakers would flag a fiery streak for marriage. It’s usually matched with a partner who has the same streak, and many say it softens after your late twenties.'
        : ex.kuja.status === 'cancelled'
          ? 'The fiery streak that traditional matchmakers check for is there, but cancelled out, so it’s no concern.'
          : 'The fiery streak that traditional matchmakers check for is not in your chart.',
    ],
  }

  // 9. Health
  const trio = [strength(c, lagnaLord), strength(c, 'Sun'), strength(c, 'Moon')]
  const nStrong = trio.filter((x) => x === 'strong').length
  const nWeak = trio.filter((x) => x === 'weak').length
  const in68 = [...c.houses[5].occupants, ...c.houses[7].occupants]
  S.health = {
    title: 'Health and energy',
    plain: [
      `${nWeak >= 2 ? 'Your energy needs looking after on purpose: good sleep, regular meals and movement.' : nStrong >= 2 ? 'Your chart points to good basic stamina and the ability to recover.' : 'Your energy looks steady overall, and good habits keep it that way.'} Traditionally your chart links you with ${BODY[L]}, so treat that as a nudge towards good habits, not a diagnosis.`,
      in68.length ? `Some signs ask for regular rest, especially during life chapters about ${list([...new Set(in68)].map((p) => PLANET_PLAIN[p].short))}.` : 'Nothing in your chart points to special strain, which is a calm sign.',
      'For any health worry, see a doctor. This reading is for reflection only.',
    ],
  }

  // 10. Special strengths
  const ys = ex.yogas
  const meanings = [...new Set(ys.map((y) => yogaPlain(y.id)))]
  const weakYs = ys.filter((y) => !y.strong).length
  S.yogas = {
    title: 'Special strengths in your chart',
    plain: ys.length
      ? [
          `Your chart has ${num(ys.length)} special pattern${ys.length > 1 ? 's' : ''}. ${ys.length > 1 ? 'Together they point' : 'It points'} to ${list(meanings)}.`,
          weakYs === ys.length
            ? 'Other factors weaken them, so expect them to show gently rather than dramatically.'
            : weakYs
              ? 'Some are weakened by other factors, so those show more gently.'
              : 'They are fully formed, so they’re a real asset.',
          `They tend to show most during the chapters of life linked to the planets behind them.${c.lagnaKnown ? '' : ' A few patterns need a birth time, so they weren’t checked.'}`,
        ]
      : [
          'None of the big special patterns is fully formed in your chart. That’s common and nothing to worry about.',
          `The rest of the chart carries the story.${c.lagnaKnown ? '' : ' A few patterns need a birth time, so they weren’t checked.'}`,
        ],
  }

  // 11. Warning signs
  const present = ex.doshas.filter((d) => d.status === 'present')
  const cancelled = ex.doshas.filter((d) => d.status === 'cancelled' || d.status === 'partial')
  const presentTips = present.map((d) => (d.id === 'kuja' ? 'Matchmakers usually pair a fiery streak with a partner who has the same.' : d.id === 'kaalsarp' ? 'The bunched-planets idea is modern, and many astrologers give it little weight.' : 'A lonely Moon means feelings can feel unsupported, so keep good company and talk things through.'))
  S.doshas = {
    title: 'Warning signs, checked calmly',
    plain: [
      present.length
        ? `Of the three warning signs astrologers check for, your chart shows ${list(present.map((d) => DOSHA_PLAIN[d.id]))}. ${presentTips.join(' ')}`
        : 'None of the three warning signs astrologers check for is active in your chart.',
      cancelled.length
        ? `${cap(list(cancelled.map((d) => DOSHA_PLAIN[d.id])))} ${cancelled.length > 1 ? 'are' : 'is'} only there in part or cancelled out, so ${cancelled.length > 1 ? 'they don’t count' : 'it doesn’t count'}.`
        : '',
      'None of these decides a life. They’re simply things to be aware of.',
    ].filter(Boolean),
  }

  // 12. Life chapters
  if (now) {
    const { maha, antar } = now
    const mi = c.dasha.mahas.indexOf(maha)
    const nextMaha = c.dasha.mahas[mi + 1]
    const h = houseFrom(g(c, maha.lord).sign, g(c, antar.lord).sign)
    const angle = maha.lord === antar.lord ? '' : [6, 8, 12].includes(h) ? ' The two pull in slightly different directions, so expect some friction.' : [1, 5, 9, 4, 7, 10, 11].includes(h) ? ' The two work well together.' : ''
    S.dasha = {
      title: 'This chapter of your life',
      plain: [
        `Indian astrology divides life into long chapters. From ${my(maha.start)} to ${my(maha.end)} yours is about ${PLANET_PLAIN[maha.lord].period}. ${verdict(strength(c, maha.lord), 'The planet behind it is strong in your chart, so it’s one of your better chapters.', 'The planet behind it is under strain in your chart, so results come with effort.', 'The planet behind it is of middling strength, so steady effort pays.')}`,
        maha.lord === antar.lord
          ? `Until ${my(antar.end)} you’re in its opening part, where these themes are at their purest. ${PLANET_PLAIN[maha.lord].tip}`
          : `Until ${my(antar.end)} the focus within it is ${PLANET_PLAIN[antar.lord].period}.${angle} ${PLANET_PLAIN[antar.lord].tip}`,
        nextMaha ? `From ${my(nextMaha.start)}, a new chapter about ${PLANET_PLAIN[nextMaha.lord].period} begins.` : '',
      ].filter(Boolean),
    }
  }

  // 13. Saturn's testing years
  const nextSS = ex.phases.find((p) => p.kind === 'sade-sati' && p.start > at)
  const part = curr?.parts.find((x) => x.start <= at && x.end > at)
  const phaseTip = part?.house === 12 ? ' It’s in the build-up phase now, so clear clutter and prepare.' : part?.house === 1 ? ' You’re at its peak, so be patient with yourself and look after your health.' : part?.house === 2 ? ' It’s winding down, and money and family get tested, but earlier effort starts to pay off.' : ''
  S.sadesati = {
    title: curr?.kind === 'sade-sati' ? 'Saturn’s testing years: happening now' : 'Saturn’s testing years',
    plain: [
      curr?.kind === 'sade-sati'
        ? `About every thirty years, Saturn brings a stretch of pressure lasting seven and a half years. Yours runs until ${my(curr.end)}, and it builds maturity.${phaseTip}`
        : curr?.kind === 'ashtama'
          ? `Saturn is in a testing spot for you until ${my(curr.end)}. Go carefully with health and big plans.`
          : curr?.kind === 'kantaka'
            ? `Until ${my(curr.end)}, Saturn puts pressure on home and peace of mind, so give both extra care.`
            : 'You’re not in one of Saturn’s testing stretches right now.',
      nextSS ? `Your next seven-and-a-half-year testing stretch begins in ${my(nextSS.start)}.` : '',
      'Saturn rewards honest work, patience and helping others, so lean on those when things feel heavy.',
    ].filter(Boolean),
  }

  // 14. The day you were born
  const pc = c.panchang
  const tg = ((pc.tithi - 1) % 15) % 5
  const civil = civilWeekday(c.utcMillis, tz)
  const kn = karanaName(pc.karana)
  S.panchang = {
    title: 'The day you were born',
    plain: [
      civil >= 0 && civil !== pc.vara
        ? `You were born before sunrise, so the Indian calendar counts your birth as ${WEEKDAY_EN[pc.vara]}, traditionally ${VARA_TEXT[pc.vara]}.`
        : `You were born on a ${WEEKDAY_EN[pc.vara]}, traditionally ${VARA_TEXT[pc.vara]}.`,
      `The Moon was ${pc.paksha === 'Shukla' ? 'growing' : 'shrinking'}, on a day ${TITHI_PLAIN[tg]}. ${kn === 'Vishti' ? 'The smaller time slot you were born in is traditionally avoided for new starts, so you may do best finishing things.' : `The smaller time slot you were born in is traditionally ${KARANA_PLAIN[kn] ?? 'a neutral one'}.`}`,
    ],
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
  const first = picks[0]
  S.remedies = {
    title: 'Simple things that may help',
    plain: [
      `Traditional remedies are simple: a short prayer, a weekly day, a colour and giving to others. Yours are picked to support ${list(picks.map((p) => PLANET_PLAIN[p].word))}.`,
      `For example, on ${GRAHA_TEXT[first].day}s you could wear ${GRAHA_TEXT[first].colour.replace(' and ', ' or ')}, and give ${PLANET_PLAIN[first].charity}.`,
      'This app doesn’t recommend buying gemstones. Kindness, steady habits and giving come first.',
    ],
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

const TITHI_PLAIN = [
  'good for celebrations, art and happy beginnings',
  'good for health, buying and steady work',
  'good for bold action and beating rivals',
  'traditionally avoided for new beginnings, but good for clearing and finishing',
  'seen as complete and lucky, good for most things',
]

const KARANA_PLAIN: Record<string, string> = {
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
