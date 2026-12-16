// Plain-English mode for the numerology reading: everyday sentences for someone who has never
// heard of numerology. Built from the same chart values as the detailed text, so each person gets
// their own words. No art terms, no percentages, no foreign script, British spelling.
// The tables are English; the Thai ones are in plainTexts.th.ts, and the
// sentences for both languages are in words.ts and words.th.ts.
import type { NumerologyChart } from './reading'
import { inFamily, single, type Reduced } from './numerology'
import { THAI_TOTAL } from './thaiTexts'
import { cheiroCompound } from './texts'
import type { PlainWords } from './words'

export interface PlainNumber {
  /** "a natural leader" */
  like: string
  /** Two or three everyday adjectives. */
  adj: string
  /** Life's main theme, said to "you". */
  who: string
  strengths: string
  watch: string
  tip: string
  /** As talents. */
  talent: string
  /** What you want deep down. */
  want: string
  /** How people first see you. */
  seen: string
  work: string
  money: string
  love: string
  /** What you need in love, as a noun phrase. */
  need: string
  care: string
}

const P: Record<number, PlainNumber> = {
  1: {
    like: 'a natural leader',
    adj: 'independent and driven',
    who: 'You are a self-starter. You like to lead, think for yourself and do things your own way.',
    strengths: 'courage, fresh ideas and the drive to get things moving',
    watch: 'impatience, stubbornness and trying to do everything alone',
    tip: 'Lead, but let people in. Ask for help early and your plans go further.',
    talent: 'You are good at starting things, making quick decisions and setting the direction.',
    want: 'Deep down you want to be your own person and be respected for what you achieve.',
    seen: 'People see you as confident and direct, sometimes tougher than you feel.',
    work: 'You do best with room to lead: your own business, your own project or a role where you set the course.',
    money: 'You earn best when you are paid for ideas, not hours. Sleep on big purchases before you buy.',
    love: 'You are loyal and protective. You need a partner with a life of their own who does not try to manage you.',
    need: 'room to be yourself',
    care: 'When stressed you tend to push too hard. Exercise where you compete with yourself helps you let off steam.',
  },
  2: {
    like: 'a peacemaker',
    adj: 'gentle and caring',
    who: 'You are a people person. You notice what others miss and bring people together quietly.',
    strengths: 'patience, tact and a feel for what people need',
    watch: 'taking things to heart and putting everyone else first until you feel resentful',
    tip: 'Say what you want out loud instead of hoping it will be guessed.',
    talent: 'You are good at teamwork, smoothing things over and handling detail with care.',
    want: 'Deep down you want peace, closeness and to feel loved.',
    seen: 'People see you as easy to be with and approachable, and may underestimate you.',
    work: 'You do well in partnership: mediating, supporting, advising or making a leader look good.',
    money: 'You do well with steady saving. Trust your gut when someone asks you to lend or vouch for them.',
    love: 'Love is central for you. You are devoted, so practise saying what you need.',
    need: 'closeness and calm',
    care: 'You soak up the moods around you. Quiet time and gentle routines help you recharge.',
  },
  3: {
    like: 'a natural communicator',
    adj: 'lively and creative',
    who: 'You are expressive and sociable. You light up a room and love sharing ideas, stories and fun.',
    strengths: 'creativity, humour and a way with words',
    watch: 'scattering your energy and starting more than you finish',
    tip: 'Pick one project at a time and see it through. Your talent shows best when you focus it.',
    talent: 'You are good at talking, writing, entertaining and making ideas sound exciting.',
    want: 'Deep down you want to express yourself and enjoy life with people around you.',
    seen: 'People see you as warm, chatty and fun to be with.',
    work: 'You do best where you can create or communicate: writing, design, teaching, sales or anything with an audience.',
    money: 'Money comes easily and goes easily. A simple budget keeps the fun going.',
    love: 'You are affectionate and playful. You need a partner who enjoys your company and gives you room to shine.',
    need: 'fun and good conversation',
    care: 'Your mood shows in your energy. Creative hobbies and good company keep you well.',
  },
  4: {
    like: 'a steady builder',
    adj: 'steady and practical',
    who: 'You are reliable and practical. You build things to last, one careful step at a time.',
    strengths: 'hard work, loyalty and good organisation',
    watch: 'getting stuck in a rut or being too rigid when plans change',
    tip: 'Keep your routines, but leave a little room for the unexpected.',
    talent: 'You are good at planning, organising and turning ideas into something solid.',
    want: 'Deep down you want security and a life built on firm ground.',
    seen: 'People see you as dependable and down to earth, someone they can count on.',
    work: 'You do best with clear structure: building, managing, planning, finance or any craft that needs care.',
    money: 'You are a natural saver. Slow and steady suits you better than quick bets.',
    love: 'You are faithful and committed. Show your feelings in words too, not only in what you do.',
    need: 'trust and stability',
    care: 'You can carry tension in your body. Regular movement and proper breaks keep you going.',
  },
  5: {
    like: 'a free spirit',
    adj: 'curious and free-spirited',
    who: 'You are curious and adventurous. You love change, travel and trying new things.',
    strengths: 'adaptability, quick thinking and a love of new experiences',
    watch: 'restlessness and doing too much of a good thing',
    tip: 'Enjoy the variety, but think twice before big commitments made on impulse.',
    talent: 'You are good at adapting, selling ideas and thinking on your feet.',
    want: 'Deep down you want freedom and a life full of new experiences.',
    seen: 'People see you as lively, sociable and full of energy.',
    work: 'You do best with variety: travel, sales, media, events or work that changes from day to day.',
    money: 'Money can come and go quickly. Keep a safety cushion for when plans change.',
    love: 'You are exciting and fun. You need a partner who gives you freedom and keeps life interesting.',
    need: 'freedom and adventure',
    care: 'Your energy runs high. Moderation and enough sleep keep you balanced.',
  },
  6: {
    like: 'a natural carer',
    adj: 'warm and responsible',
    who: 'You are a carer at heart. Home, family and the people you love come first for you.',
    strengths: 'warmth, loyalty and a strong sense of duty',
    watch: 'carrying everyone else’s load and wanting things to be perfect',
    tip: 'Look after yourself as well as you look after others. Saying no sometimes is a kindness too.',
    talent: 'You are good at caring, teaching, fixing problems and making places feel like home.',
    want: 'Deep down you want a loving home and to be needed by the people you love.',
    seen: 'People see you as kind and dependable, someone they turn to for help.',
    work: 'You do best in work that helps people: teaching, health, counselling, design or running a family business.',
    money: 'You tend to spend on others. Set aside something for yourself first.',
    love: 'You are devoted and generous in love. Let your partner care for you too.',
    need: 'a warm, loving home',
    care: 'You give a lot. Rest and time just for you keep your energy up.',
  },
  7: {
    like: 'a deep thinker',
    adj: 'thoughtful and private',
    who: 'You are a thinker and a seeker. You want to understand how things really work.',
    strengths: 'a sharp mind, good instincts and the patience to dig deep',
    watch: 'cutting yourself off and doubting people too much',
    tip: 'Trust your instincts, but let a few people close. You do not have to work everything out alone.',
    talent: 'You are good at research, analysis and spotting what others miss.',
    want: 'Deep down you want understanding, quiet and time to think.',
    seen: 'People see you as calm and a little mysterious, harder to get to know.',
    work: 'You do best where depth matters: research, science, technology, writing or any specialist field.',
    money: 'Money matters less to you than meaning. A simple plan keeps it from being neglected.',
    love: 'You love deeply but need space. Choose a partner who respects your quiet time.',
    need: 'space and real understanding',
    care: 'Too much noise wears you down. Time in nature and quiet thinking time restore you.',
  },
  8: {
    like: 'a born achiever',
    adj: 'strong and ambitious',
    who: 'You are an achiever. You aim high and have a gift for running things and making them pay.',
    strengths: 'ambition, good judgement and the strength to take charge',
    watch: 'working too hard and measuring yourself only by success',
    tip: 'Aim high, and keep time for the people and things that money cannot buy.',
    talent: 'You are good at managing, organising people and handling money and big decisions.',
    want: 'Deep down you want success and to be respected for what you build.',
    seen: 'People see you as strong and capable, a natural boss.',
    work: 'You do best with responsibility and reward: business, management, finance, law or running your own firm.',
    money: 'You have a feel for money. Play fair, because how you treat others comes back to you.',
    love: 'You are loyal and protective. Make sure work does not crowd out time together.',
    need: 'respect and a strong partnership',
    care: 'You can overdo it. Proper rest is part of doing well, not a break from it.',
  },
  9: {
    like: 'a generous idealist',
    adj: 'generous and idealistic',
    who: 'You are big-hearted and see the bigger picture. You want to make the world a little better.',
    strengths: 'compassion, generosity and broad vision',
    watch: 'giving too much and finding it hard to let go of the past',
    tip: 'Give freely, but let go of what is finished. Endings make room for better things.',
    talent: 'You are good at inspiring people, the arts and causes bigger than yourself.',
    want: 'Deep down you want to help, to make a difference and to be part of something larger.',
    seen: 'People see you as kind, wise and a little larger than life.',
    work: 'You do best in work with meaning: helping, teaching, the arts or anything that serves many people.',
    money: 'Money tends to follow good work done well. Keep some back so generosity does not leave you short.',
    love: 'You love generously. Look for a partner who shares your values and gives back.',
    need: 'shared ideals and kindness',
    care: 'You feel the world’s troubles. Letting go of what you cannot change keeps you well.',
  },
  11: {
    like: 'an inspirer',
    adj: 'sensitive and inspired',
    who: 'You are intuitive and inspiring. You sense things others miss and can light the way for people.',
    strengths: 'strong intuition, idealism and a gift for inspiring others',
    watch: 'nervous tension and swinging between high hopes and self-doubt',
    tip: 'Turn big visions into small daily steps. Calm routines help your ideas land.',
    talent: 'You are good at inspiring, teaching and seeing what could be.',
    want: 'Deep down you want to understand life and to lift other people up.',
    seen: 'People see you as gentle and somehow out of the ordinary.',
    work: 'You do best in work with meaning: teaching, counselling, the arts or anything that inspires people.',
    money: 'Practical money matters may bore you. A simple system or a steady partner keeps things in order.',
    love: 'You are romantic and intuitive. You need a calm partner who respects your sensitivity.',
    need: 'calm and deep understanding',
    care: 'You are finely tuned. Good sleep and calm surroundings matter a lot for you.',
  },
  22: {
    like: 'a big-picture builder',
    adj: 'visionary and practical',
    who: 'You combine big dreams with practical skill. You can build things that last and help many people.',
    strengths: 'vision, practical skill and staying power',
    watch: 'heavy pressure on yourself and trying to control everything',
    tip: 'Think big, act step by step and share the load.',
    talent: 'You are good at planning and running large projects and seeing far ahead.',
    want: 'Deep down you want to make a real, lasting difference.',
    seen: 'People see you as capable and impressive, someone who could run anything.',
    work: 'You do best on large projects: building, engineering, big organisations or founding something new.',
    money: 'You can build real wealth when it serves a bigger plan.',
    love: 'You are loyal and committed. Make sure your partner is not left behind by your work.',
    need: 'a partner who shares your plans',
    care: 'Stress is your main risk. Pace yourself, because big work is a marathon.',
  },
  33: {
    like: 'a born teacher and healer',
    adj: 'deeply caring',
    who: 'You are a deeply caring guide. You want to heal, teach and help people grow.',
    strengths: 'compassion, wisdom and devotion',
    watch: 'self-sacrifice and taking on other people’s burdens',
    tip: 'Give from strength, not guilt. Your own needs count too.',
    talent: 'You are good at caring, teaching and leading by example.',
    want: 'Deep down you want to ease suffering and help people grow.',
    seen: 'People see you as wise and caring, sometimes like a parent figure.',
    work: 'You do best in teaching, healing, counselling or community work.',
    money: 'Money follows service. Set limits so generosity does not leave you short.',
    love: 'You are devoted and nurturing. Choose a partner who looks after you too.',
    need: 'someone who cares for you in return',
    care: 'Rest and clear limits protect your energy.',
  },
}

/** One or two everyday words for each number's theme. */
const SHORT: Record<number, string> = { 1: 'independence', 2: 'partnership', 3: 'creativity', 4: 'hard work', 5: 'freedom', 6: 'family life', 7: 'reflection', 8: 'achievement', 9: 'giving' }

/** A Personal Year in everyday words. */
const YEAR: Record<number, { gist: string; tip: string }> = {
  1: { gist: 'a year for fresh starts', tip: 'Start the plan you have been putting off, because what you begin now can grow for years.' },
  2: { gist: 'a slower year for patience and teamwork', tip: 'Build good relationships and let things grow quietly, without forcing results.' },
  3: { gist: 'a lively, social year for fun and creativity', tip: 'Share your ideas and enjoy people, but keep an eye on spending.' },
  4: { gist: 'a hard-working year for building solid foundations', tip: 'Set good routines, sort out your budget and look after your body.' },
  5: { gist: 'a year of change, travel and surprises', tip: 'Say yes to new things, but think twice before big commitments.' },
  6: { gist: 'a year centred on home, family and love', tip: 'Put time into the people close to you, without carrying everyone.' },
  7: { gist: 'a quieter year for learning and thinking things through', tip: 'Study, rest and reflect, and leave hard bargaining for another year.' },
  8: { gist: 'a year when your hard work can pay off', tip: 'Ask for what you are worth and handle money with care.' },
  9: { gist: 'a year for finishing things and letting go', tip: 'Clear out what no longer fits and save big new starts for next year.' },
}
const MASTER_YEAR: Record<number, string> = {
  11: 'The year also carries extra sensitivity, so your gut feelings may be sharper than usual and calm routines help.',
  22: 'The year also brings a chance to build something bigger than usual, so plan carefully.',
  33: 'The year also puts extra weight on caring for and teaching others.',
}

/** A life chapter's opportunity in everyday words. */
const CHAPTER: Record<number, string> = {
  1: 'learning to stand on your own feet and take the lead',
  2: 'partnership, patience and working with others',
  3: 'expressing yourself, being creative and enjoying people',
  4: 'hard work and building solid foundations',
  5: 'change, travel and new experiences',
  6: 'home, family and looking after others',
  7: 'study, reflection and inner growth',
  8: 'achievement, career and money',
  9: 'finishing old business, giving back and seeing the bigger picture',
  11: 'inspiration, intuition and inspiring others',
  22: 'building something big that helps many people',
  33: 'caring for and teaching others',
}

/** A life chapter's lesson in everyday words. */
const LESSON: Record<number, string> = {
  0: 'choosing a direction and sticking with it',
  1: 'standing up for yourself without being bossy',
  2: 'not letting other people’s opinions hurt or rule you',
  3: 'sharing your feelings and talents openly',
  4: 'patience and steady work, without becoming rigid',
  5: 'handling change wisely, neither fearing it nor chasing it',
  6: 'caring for people without trying to control them',
  7: 'trusting life and people instead of pulling away',
  8: 'a healthy balance with money and success',
}

/** Skills a name lacks, as short nouns. */
const MISSING: Record<number, string> = {
  1: 'speaking up for yourself',
  2: 'patience with small details',
  3: 'expressing your feelings',
  4: 'routine and order',
  5: 'welcoming change',
  6: 'taking on responsibility',
  7: 'looking beneath the surface',
  8: 'handling money and authority',
  9: 'seeing the bigger picture',
}

/** Habits behind the "debt" numbers, everyday words. */
const HABIT: Record<number, { noun: string; tip: string }> = {
  13: { noun: 'cutting corners', tip: 'Shortcuts tend to backfire for you, while steady effort and finishing what you start pay off.' },
  14: { noun: 'overdoing things', tip: 'Too much of a good thing trips you up, so moderation and sticking with your choices help.' },
  16: { noun: 'pride', tip: 'Pride can bring sudden upsets, so staying humble and honest turns them into growth.' },
  19: { noun: 'refusing help', tip: 'You are learning to stand on your own while still accepting help when it is offered.' },
}

/** The older Babylonian-style method's reading of a single number, everyday words. */
const OLD: Record<number, string> = {
  1: 'ambitious, keen to lead and full of creative drive',
  2: 'imaginative and gentle, with changeable moods',
  3: 'keen to rise, with a strong sense of duty',
  4: 'unconventional and independent, succeeding through effort',
  5: 'quick-witted, versatile and restless',
  6: 'warm and charming, drawn to love, beauty and home',
  7: 'intuitive and original, drawn to travel and mystery',
  8: 'serious and persistent, often misunderstood at first',
  9: 'brave and energetic, a natural fighter',
}

const BALANCE: Record<number, string> = {
  1: 'face it head-on, but do not shut people out',
  2: 'look for peace and co-operation, without giving in just to avoid a row',
  3: 'talk it through and keep your sense of humour',
  4: 'get organised and deal with it step by step',
  5: 'stay flexible and look for a new angle, not a distraction',
  6: 'turn to the people who love you and accept their help',
  7: 'step back, think it through and trust your instincts',
  8: 'take charge calmly, without trying to control everything',
  9: 'take the wider view and let go of what you cannot change',
  11: 'stay calm and trust your gut, because your sensitivity spots trouble early',
  22: 'turn the problem into a practical plan',
}


export interface PlainPart {
  title: string
  plain: string[]
}

const MONTH: Record<number, string> = {
  1: 'start something and act on your own ideas',
  2: 'slow down, work with others and look after the details',
  3: 'talk, create and enjoy good company',
  4: 'work steadily and get organised',
  5: 'welcome change, movement and new contacts',
  6: 'focus on home, family and your responsibilities',
  7: 'reflect, study and rest',
  8: 'push for results in work and money',
  9: 'finish things and clear the decks',
}

export interface PlainTables {
  p: Record<number, PlainNumber>
  /** One or two everyday words for each number's theme. */
  shortTheme: Record<number, string>
  year: Record<number, { gist: string; tip: string }>
  masterYear: Record<number, string>
  chapter: Record<number, string>
  lesson: Record<number, string>
  missing: Record<number, string>
  habit: Record<number, { noun: string; tip: string }>
  old: Record<number, string>
  balance: Record<number, string>
  month: Record<number, string>
  theme: Record<number, string>
}

export const PLAIN_TABLES: Omit<PlainTables, 'theme'> = {
  p: P,
  shortTheme: SHORT,
  year: YEAR,
  masterYear: MASTER_YEAR,
  chapter: CHAPTER,
  lesson: LESSON,
  missing: MISSING,
  habit: HABIT,
  old: OLD,
  balance: BALANCE,
  month: MONTH,
}

/** Plain headline and section texts, keyed by section id, in the language of `w`. */
export function numerologyPlain(c: NumerologyChart, debts: { n: number }[], w: PlainWords): { headline: string; sections: Record<string, PlainPart> } {
  const pn = (n: number): PlainNumber => w.p[n] ?? w.p[single(n)]
  const theme = (n: number) => w.theme[n] ?? w.theme[single(n)]
  const lp = c.date.lifePath
  const L = pn(lp.value)
  const f = c.full
  const [y0, y1, y2] = c.years
  const out: Record<string, PlainPart> = {}

  // Core
  out.core = {
    title: w.core.title,
    plain: [w.core.p1(!!f), w.core.p2(lp.value, L.like, L.adj), ...(f ? [] : [w.core.noName])],
  }
  out['name-needed'] = { title: w.nameNeeded.title, plain: [w.nameNeeded.p1, w.nameNeeded.p2] }

  // Main number
  const lpExtra: string[] = []
  if (lp.master) lpExtra.push(w.lifepath.master(single(lp.value)))
  if (lp.karmic) lpExtra.push(w.habit[lp.karmic].tip)
  out.lifepath = { title: w.lifepath.title, plain: [L.who, w.lifepath.strengths(L.strengths, L.watch), [L.tip, ...lpExtra].join(' ')] }

  if (f) {
    const ex = f.expression
    out.expression = { title: w.expression.title, plain: [pn(ex.value).talent + (ex.karmic ? ' ' + w.habit[ex.karmic].tip : ''), w.expression.points(theme(ex.value))] }
    out.soul = { title: w.soul.title, plain: [pn(f.soul.value).want, w.soul.lacks(pn(f.soul.value).need)] }
    out.personality = { title: w.personality.title, plain: [pn(f.personality.value).seen, w.personality.draws(theme(f.personality.value))] }
  }

  // How it fits together
  const fit: string[] = []
  if (f) {
    const ex = f.expression
    const gap = Math.abs(single(lp.value) - single(ex.value))
    fit.push(gap === 0 ? w.interplay.same : inFamily(lp.value, ex.value) ? w.interplay.family : w.interplay.apart(w.bridge(gap)))
    const so = f.soul
    const pe = f.personality
    fit.push(single(so.value) === single(pe.value) ? w.interplay.seenSame : w.interplay.seenDiff(pn(pe.value).adj, pn(so.value).adj))
    const core = [lp, ex, so, pe, c.date.birthday].map((r) => single(r.value))
    const counts = new Map<number, number>()
    core.forEach((n) => counts.set(n, (counts.get(n) ?? 0) + 1))
    const repeated = [...counts].filter(([, k]) => k >= 2).map(([n]) => n)
    const later: string[] = []
    if (repeated.length) later.push(w.interplay.repeat(repeated.map((n) => w.shortTheme[n])))
    if (c.maturity) later.push(w.interplay.maturity(theme(c.maturity.value)))
    if (later.length) fit.push(later.join(' '))
  } else {
    fit.push(inFamily(lp.value, c.date.birthday.value) ? w.interplay.noNameSame : w.interplay.noNameDiff)
  }
  const masters = [lp, f?.expression, f?.soul, f?.personality, c.date.birthday].filter((r): r is Reduced => !!r?.master)
  if (masters.length && !lp.master && fit.length < 3) fit.push(w.interplay.masters)
  out.interplay = { title: w.interplay.title, plain: fit.slice(0, 3) }

  // Habits and lessons
  const kp: string[] = []
  const uniq = [...new Set(debts.map((d) => d.n))]
  if (!uniq.length) kp.push(w.karmic.none)
  else if (uniq.length <= 2) kp.push(uniq.map((n) => w.habit[n].tip).join(' '))
  else kp.push(w.karmic.many(uniq.map((n) => w.habit[n].noun)))
  if (f) {
    kp.push(f.karmicLessons.length ? w.karmic.lessons(f.karmicLessons.map((n) => w.missing[n])) : w.karmic.noLessons)
    const crisis = w.karmic.crisis[f.subconscious >= 8 ? 'high' : f.subconscious >= 6 ? 'mid' : 'low']
    kp.push(w.karmic.passion(crisis, f.hiddenPassion.map((n) => w.theme[n])))
  }
  out.karmic = { title: w.karmic.title, plain: kp }

  if (f) {
    out.details = {
      title: w.details.title,
      plain: [
        w.details.balance(w.balance[f.balance.value] ?? w.balance[single(f.balance.value)]),
        w.details.startFinish(theme(f.cornerstone.value), theme(f.capstone.value)),
        w.details.birthday(theme(c.date.birthday.value)),
      ],
    }
  }

  // Life areas
  const ex = f?.expression
  const workP = [L.work]
  if (ex && single(ex.value) !== single(lp.value)) workP.push(w.work.adds(w.talentLc(ex.value)))
  const moneyP = [L.money]
  if (f && f.counts[8] === 0) moneyP.push(w.work.no8)
  if (f && f.counts[8] >= 3) moneyP.push(w.work.many8)
  out.work = { title: w.work.title, plain: [workP.join(' '), moneyP.join(' ')] }

  out.love = {
    title: w.love.title,
    plain: [L.love, ...(f ? [single(f.soul.value) === single(lp.value) ? w.love.soulSame : w.love.soulNeed(pn(f.soul.value).need)] : []), w.love.family(w.family(lp.value))],
  }
  out.wellbeing = { title: w.wellbeing.title, plain: [L.care, w.wellbeing.note] }

  // Timing
  const yp = (y: { py: { value: number } }) => w.year[y.py.value]
  out.timing = {
    title: w.timing.title,
    plain: [w.timing.first(y0.year, yp(y0).gist, yp(y0).tip), w.timing.month(y0.py.master ? w.masterYear[y0.py.master] : undefined, w.month[c.pm.value]), w.timing.next(y1.year, yp(y1).gist, y2.year, yp(y2).gist)],
  }

  // Life chapters
  const pi = c.pinnacle
  const p = c.date.pinnacles[pi]
  const ch = c.date.challenges[pi]
  const next = pi < 3 ? c.date.pinnacles[pi + 1] : null
  out.pinnacles = {
    title: w.pinnacles.title,
    plain: [
      w.pinnacles.now(w.ages(p.from, p.to), w.chapter[p.number.value], w.lesson[ch.number.value]),
      ...(next ? [w.pinnacles.next(w.agesCap(next.from, next.to), w.chapter[next.number.value])] : []),
      ch.number.value === c.date.challenges[2].number.value ? w.pinnacles.sameLesson : w.pinnacles.lifelong(w.lesson[c.date.challenges[2].number.value]),
    ],
  }

  if (c.essence.length) {
    const e = c.essence[0]
    const shift = c.essence.find((x) => x.essence.value !== e.essence.value)
    out.essence = {
      title: w.essence.title,
      plain: [w.essence.now(e.age, theme(e.essence.value), e.essence.karmic ? w.habitTipLc(e.essence.karmic) : undefined), ...(shift ? [w.essence.shift(shift.age, theme(shift.essence.value))] : [])],
    }
  }

  if (c.minor && f) {
    const mi = c.minor
    out.minor = {
      title: w.minor.title,
      plain: [w.minor.p1, single(mi.expression.value) === single(f.expression.value) ? w.minor.same : w.minor.adds(theme(mi.expression.value), theme(f.expression.value))],
    }
  }

  // Older method
  const cb = c.chaldean.birth
  const cn = c.chaldean.name
  const old = [w.chaldean.birth(w.old[cb.birthNumber])]
  if (cn) {
    const tone = cn.compound >= 10 ? COMPOUND_TONE(cn.compound) : null
    old.push(w.chaldean.name(!!c.currentName, w.old[cn.single], tone ? w.chaldean.verdict[tone] : ''))
    old.push(cn.single === cb.birthNumber || inFamily(cn.single, cb.birthNumber) ? w.chaldean.harmony : w.chaldean.clash)
  } else old.push(w.chaldean.none)
  out.chaldean = { title: w.chaldean.title, plain: old }

  if (c.thai) {
    const t = c.thai
    const total = t.name.words.length > 1 ? t.name.total : t.name.words[0]?.total ?? t.name.total
    const v = THAI_VERDICT(total)
    const k = t.kalakini
    const day = w.day(k.dayTh)
    out.thai = {
      title: w.thai.title,
      plain: [w.thai.p1, v ? (v === 'good' ? w.thai.good(w.thaiText(total)) : v === 'mixed' ? w.thai.mixed(w.thaiText(total)) : w.thai.weak) : w.thai.beyond, k.found.length ? w.thai.found(day) : w.thai.clean(day)],
    }
  }

  // Advice
  out.advice = { title: w.advice.title, plain: [L.tip, w.advice.year(y0.year, w.year[y0.py.value].tip), w.advice.chapter(w.chapter[p.number.value], w.lesson[ch.number.value])] }

  const headline = w.headline({ like: L.like, adj: L.adj, talent: f && single(f.expression.value) !== single(lp.value) ? theme(f.expression.value) : undefined, year: y0.year, gist: w.year[y0.py.value].gist })
  return { headline, sections: out }
}

const COMPOUND_TONE = (n: number) => cheiroCompound(n)?.tone ?? null
const THAI_VERDICT = (n: number) => THAI_TOTAL[n]?.v
