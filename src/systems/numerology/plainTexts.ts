// Plain-English mode for the numerology reading: everyday sentences for someone who has never
// heard of numerology. Built from the same chart values as the detailed text, so each person gets
// their own words. No art terms, no percentages, no foreign script, British spelling.
import type { NumerologyChart } from './reading'
import { FAMILY, inFamily, single, type Reduced } from './numerology'
import { THAI_TOTAL } from './thaiTexts'
import { BRIDGE_TEXT, THEME, cheiroCompound } from './texts'

interface PlainNumber {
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

/** Everyday words for a number in any position; falls back to its single digit. */
const pn = (n: number): PlainNumber => P[n] ?? P[single(n)]
const theme = (n: number) => THEME[n] ?? THEME[single(n)]
const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
const lower = (x: string) => x.charAt(0).toLowerCase() + x.slice(1)
const list = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
const ages = (from: number, to: number | null) => (to === null ? `from age ${from} onwards` : from === 0 ? `from birth to age ${to}` : `from age ${from} to ${to}`)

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

const DAY_EN: Record<string, string> = { อาทิตย์: 'Sunday', จันทร์: 'Monday', อังคาร: 'Tuesday', พุธ: 'Wednesday', พุธกลางคืน: 'Wednesday night', พฤหัสบดี: 'Thursday', ศุกร์: 'Friday', เสาร์: 'Saturday' }

export interface PlainPart {
  title: string
  plain: string[]
}

/** Plain-English headline and section texts, keyed by section id. */
export function numerologyPlain(c: NumerologyChart, debts: { n: number }[]): { headline: string; sections: Record<string, PlainPart> } {
  const lp = c.date.lifePath
  const L = pn(lp.value)
  const f = c.full
  const [y0, y1, y2] = c.years
  const out: Record<string, PlainPart> = {}
  const famOf = (n: number) => FAMILY[single(n)].map(String).join(', ').replace(/, (\d)$/, ' or $1')

  // Core
  out.core = {
    title: 'What this reading is',
    plain: [
      `This reading turns your birth date${f ? ' and your name at birth' : ''} into a handful of numbers. Each number stands for a theme in your life, not a fixed fate.`,
      `Your main number, from your birth date, is ${lp.value}. It describes you as ${L.like}: ${L.adj}.`,
      ...(f ? [] : ['Only your birth date is used so far. Add your full name at birth to see your talents, inner wishes and more.']),
    ],
  }
  out['name-needed'] = {
    title: 'Add your name for more',
    plain: [
      'Half of this reading comes from your name. Type your full name as it was on your birth certificate, every first, middle and family name.',
      'If you were born with a Thai name, use its usual English spelling, and add the Thai spelling in its own box for the Thai reading.',
    ],
  }

  // Main number
  const lpExtra: string[] = []
  if (lp.master) lpExtra.push(`Yours is a rarer, stronger form of the number ${single(lp.value)} that asks more of you, and it often feels like a plain ${single(lp.value)} until your thirties.`)
  if (lp.karmic) lpExtra.push(HABIT[lp.karmic].tip)
  out.lifepath = {
    title: 'Your life’s main theme',
    plain: [L.who, `Your strengths are ${L.strengths}. Watch out for ${L.watch}.`, [L.tip, ...lpExtra].join(' ')],
  }

  if (f) {
    const ex = f.expression
    out.expression = {
      title: 'Your natural talents',
      plain: [pn(ex.value).talent + (ex.karmic ? ' ' + HABIT[ex.karmic].tip : ''), `Your name points to ${theme(ex.value)} as the tools you bring to everything you do.`],
    }
    out.soul = {
      title: 'What you want deep down',
      plain: [pn(f.soul.value).want, `When life lacks ${pn(f.soul.value).need}, you can feel restless or empty even when things look fine from outside. So make room for it on purpose.`],
    }
    out.personality = {
      title: 'How others first see you',
      plain: [pn(f.personality.value).seen, `That first impression draws people and chances linked to ${theme(f.personality.value)}.`],
    }
  }

  // How it fits together
  const fit: string[] = []
  if (f) {
    const ex = f.expression
    const gap = Math.abs(single(lp.value) - single(ex.value))
    fit.push(
      gap === 0
        ? 'Your talents fit your life’s main theme exactly, so you rarely feel pulled in two directions.'
        : inFamily(lp.value, ex.value)
          ? 'Your talents suit your life’s main direction well, so effort tends to feel natural.'
          : `Your talents and your life’s direction pull different ways at times. What helps is to ${BRIDGE_TEXT[gap].replace(/^bridge with \d: /, '').replace(/^more /, 'bring in more ')}.`,
    )
    const so = f.soul
    const pe = f.personality
    fit.push(
      single(so.value) === single(pe.value)
        ? 'What people see matches who you are inside, so they get to know the real you quickly.'
        : `People first meet someone ${pn(pe.value).adj}, but inside you are more ${pn(so.value).adj}. Those close to you see a side strangers miss.`,
    )
    const core = [lp, ex, so, pe, c.date.birthday].map((r) => single(r.value))
    const counts = new Map<number, number>()
    core.forEach((n) => counts.set(n, (counts.get(n) ?? 0) + 1))
    const repeated = [...counts].filter(([, k]) => k >= 2).map(([n]) => n)
    const later: string[] = []
    if (repeated.length) later.push(`Some of your numbers repeat, so ${list(repeated.map((n) => SHORT[n]))} show${repeated.length > 1 ? '' : 's'} up loudly in your life, good sides and tricky ones.`)
    if (c.maturity) later.push(`From around your late thirties, life turns more towards ${theme(c.maturity.value)}.`)
    if (later.length) fit.push(later.join(' '))
  } else {
    fit.push(
      inFamily(lp.value, c.date.birthday.value)
        ? 'The day you were born on adds a gift that suits your main theme, so the two work well together.'
        : 'The day you were born on adds a different flavour to your main theme, which gives you more range.',
    )
  }
  const masters = [lp, f?.expression, f?.soul, f?.personality, c.date.birthday].filter((r): r is Reduced => !!r?.master)
  if (masters.length && !lp.master && fit.length < 3) fit.push('One of your numbers is a rarer, stronger kind that asks more of you. It often feels ordinary until your thirties or later.')
  out.interplay = { title: 'How it all fits together', plain: fit.slice(0, 3) }

  // Habits and lessons
  const kp: string[] = []
  const uniq = [...new Set(debts.map((d) => d.n))]
  if (!uniq.length) kp.push('No old habits stand out as stumbling blocks in your numbers. Your lessons come mostly through the ordinary chapters of life.')
  else if (uniq.length <= 2) kp.push(uniq.map((n) => HABIT[n].tip).join(' '))
  else kp.push(`A few old habits are worth watching: ${list(uniq.map((n) => HABIT[n].noun))}. Steady effort, moderation and honesty turn them into strengths.`)
  if (f) {
    kp.push(
      f.karmicLessons.length
        ? `Some skills do not come naturally to you, so life keeps giving you practice. ${f.karmicLessons.length > 1 ? 'They are' : 'It is'} ${list(f.karmicLessons.map((n) => MISSING[n]))}.`
        : 'Your name covers every number, so you start with a well-rounded set of tools.',
    )
    const crisis = f.subconscious >= 8 ? 'In a crisis you tend to stay calm and capable.' : f.subconscious >= 6 ? 'In a crisis you cope well, though a short pause before reacting helps.' : 'Surprises can rattle you, so routines and people you trust steady you.'
    kp.push(`${crisis} Your name also leans strongly towards ${list(f.hiddenPassion.map((n) => THEME[n]))}, a talent that wants to be used.`)
  }
  out.karmic = { title: 'Habits and lessons to work on', plain: kp }

  if (f) {
    const bd = c.date.birthday.value
    out.details = {
      title: 'How you start, finish and cope',
      plain: [
        `When trouble hits, your best move is to ${BALANCE[f.balance.value] ?? BALANCE[single(f.balance.value)]}.`,
        `You tend to start new things with an eye on ${theme(f.cornerstone.value)}, and you finish them through ${theme(f.capstone.value)}.`,
        `The day you were born on adds a gift for ${theme(bd)}.`,
      ],
    }
  }

  // Life areas
  const ex = f?.expression
  const workP = [L.work]
  if (ex && single(ex.value) !== single(lp.value)) workP.push(`Your name adds another strength: ${pn(ex.value).talent.replace(/^You are /, 'you are ')}`)
  const moneyP = [L.money]
  if (f && f.counts[8] === 0) moneyP.push('Money skills are something you build rather than something you are born with, so simple systems and good advice help.')
  if (f && f.counts[8] >= 3) moneyP.push('Your name also shows a strong natural feel for business and money.')
  out.work = { title: 'Money and work', plain: [workP.join(' '), moneyP.join(' ')] }

  out.love = {
    title: 'Love and relationships',
    plain: [
      L.love,
      ...(f
        ? [single(f.soul.value) === single(lp.value) ? 'What you want in love matches the road you are on, which makes your choices clearer.' : `Underneath, you also need ${pn(f.soul.value).need}. A relationship lasts when a partner meets that need, not just the first spark.`]
        : []),
      `People whose main number is ${famOf(lp.value)} tend to understand you most easily. Very different people help you grow.`,
    ],
  }
  out.wellbeing = { title: 'Looking after yourself', plain: [L.care, 'This is about your temperament, not health advice.'] }

  // Timing
  const yp = (y: { year: number; py: { value: number; master?: number } }) => YEAR[y.py.value]
  out.timing = {
    title: 'This year and the next two',
    plain: [
      `For you, ${y0.year} is ${yp(y0).gist}. ${yp(y0).tip}`,
      `${y0.py.master ? MASTER_YEAR[y0.py.master] + ' ' : ''}This month is a good time to ${monthText(c.pm.value)}.`,
      `Then ${y1.year} is ${yp(y1).gist}, and ${y2.year} is ${yp(y2).gist}. So plan your big pushes with that rhythm in mind.`,
    ],
  }

  // Life chapters
  const pi = c.pinnacle
  const p = c.date.pinnacles[pi]
  const ch = c.date.challenges[pi]
  const next = pi < 3 ? c.date.pinnacles[pi + 1] : null
  out.pinnacles = {
    title: 'The chapter of life you are in',
    plain: [
      `Right now, ${ages(p.from, p.to)}, your life is about ${CHAPTER[p.number.value]}. The thing to work on is ${LESSON[ch.number.value]}.`,
      ...(next ? [`${cap(ages(next.from, next.to))}, the focus moves to ${CHAPTER[next.number.value]}.`] : []),
      ch.number.value === c.date.challenges[2].number.value
        ? 'That lesson also runs underneath your whole life, so it is worth real effort.'
        : `Underneath every chapter, your lifelong lesson is ${LESSON[c.date.challenges[2].number.value]}.`,
    ],
  }

  if (c.essence.length) {
    const e = c.essence[0]
    const shift = c.essence.find((x) => x.essence.value !== e.essence.value)
    out.essence = {
      title: 'The theme of this year of your life',
      plain: [
        `At age ${e.age}, until your next birthday, this year of your life leans towards ${theme(e.essence.value)}.${e.essence.karmic ? ' This year in particular, ' + lower(HABIT[e.essence.karmic].tip) : ''}`,
        ...(shift ? [`At age ${shift.age} the theme moves to ${theme(shift.essence.value)}.`] : []),
      ],
    }
  }

  if (c.minor && f) {
    const mi = c.minor
    out.minor = {
      title: 'The name you go by',
      plain: [
        'The name you use every day does not change your core, but it colours how you come across.',
        single(mi.expression.value) === single(f.expression.value)
          ? 'It matches the talents in your birth name, so it backs up your natural strengths.'
          : `It adds a touch of ${theme(mi.expression.value)} to your natural talent for ${theme(f.expression.value)}.`,
      ],
    }
  }

  // Older method
  const cb = c.chaldean.birth
  const cn = c.chaldean.name
  const old = [`An older way of reading numbers, made famous about a century ago, looks at the day of the month you were born. It sees you as ${OLD[cb.birthNumber]}.`]
  if (cn) {
    const cc = cn.compound >= 10 ? cheiroCompound(cn.compound) : null
    const verdict = cc ? (cc.tone === 'favourable' ? ' It rates the total of your name as lucky.' : cc.tone === 'challenging' ? ' It reads the total of your name as a warning to take extra care.' : ' It reads the total of your name as mixed, with ups and downs.') : ''
    old.push(`It reads ${c.currentName ? 'the name you use now' : 'your name'} as ${OLD[cn.single]}.${verdict}`)
    old.push(
      cn.single === cb.birthNumber || inFamily(cn.single, cb.birthNumber)
        ? 'Your name is in tune with your birthday, which this method counts as lucky.'
        : 'Your name is not quite in tune with your birthday, which is why some people tweak the spelling of the name they use.',
    )
  } else old.push('Add your name to see what this method makes of it.')
  out.chaldean = { title: 'An older way to read your numbers', plain: old }

  if (c.thai) {
    const t = c.thai
    const total = t.name.words.length > 1 ? t.name.total : t.name.words[0]?.total ?? t.name.total
    const m = THAI_TOTAL[total]
    const k = t.kalakini
    const day = DAY_EN[k.dayTh] ?? 'your day of birth'
    out.thai = {
      title: 'Your Thai name’s number',
      plain: [
        'Thai number lore, often used to choose names, phone numbers and car plates, gives each Thai letter a value and adds them up.',
        m
          ? m.v === 'good'
            ? `Your Thai name adds up to a total rated good. In short: ${m.text.replace(/;/g, ',')}.`
            : m.v === 'mixed'
              ? `Your Thai name adds up to a total rated mixed, with good points and things to watch. In short: ${m.text.replace(/;/g, ',')}.`
              : 'Your Thai name adds up to a total this list rates as weak. Teachers grade totals differently, so take it lightly.'
          : 'Your Thai name adds up to a total beyond the usual list, so there is no rating for it.',
        k.found.length
          ? `It contains letters that Thai custom avoids for someone born on a ${day}, though many people keep a family name as it is.`
          : `It avoids the letters Thai custom counts as unlucky for someone born on a ${day}, which is a good sign.`,
      ],
    }
  }

  // Advice
  out.advice = {
    title: 'What to do with all this',
    plain: [
      L.tip,
      `For ${y0.year}: ${YEAR[y0.py.value].tip}`,
      `In this chapter of life, lean into ${CHAPTER[p.number.value]}, and keep working on ${LESSON[ch.number.value]}.`,
    ],
  }

  const headline = `You are ${L.like}: ${L.adj}${f && single(f.expression.value) !== single(lp.value) ? `, with a talent for ${theme(f.expression.value)}` : ''}. For you, ${y0.year} is ${YEAR[y0.py.value].gist}.`
  return { headline, sections: out }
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
const monthText = (n: number) => MONTH[n]
