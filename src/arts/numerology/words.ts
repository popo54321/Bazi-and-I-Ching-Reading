// Every word of the numerology reading, kept apart from the rules in reading.ts
// and plainTexts.ts. English is here; Thai is in words.th.ts with the same shape.
// The reading code picks one set with pick(NUMEROLOGY_WORDS, lang).
import type { Lang } from '../../i18n/lang.ts'
import { FAMILY, single } from './numerology.ts'
import { PLAIN_TABLES } from './plainTexts.ts'
import { THAI_PAIR, THAI_TOTAL, VERDICT_EN } from './thaiTexts.ts'
import {
  BRIDGE_TEXT,
  CHALLENGE_TEXT,
  CHEIRO_SINGLE,
  DAY_SUITS,
  KARMIC_DEBT_TEXT,
  LESSON_TEXT,
  MASTER_YEAR,
  NUMBER,
  PERSONAL_MONTH,
  PERSONAL_YEAR,
  PINNACLE_TEXT,
  THEME,
  cheiroCompound,
} from './texts.ts'
import { TH } from './words.th.ts'
import { andList as list } from '../../core/text/index.ts'
import type { Pos, NumerologyWords, PlainWords } from './words.types.ts'

export type { Pos, Level, NumerologyWords, PlainWords } from './words.types.ts'

const cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1)
const lower = (x: string) => x.charAt(0).toLowerCase() + x.slice(1)
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const ageRange = (from: number, to: number | null) => (to === null ? `from age ${from}` : from === 0 ? `birth to age ${to}` : `age ${from} to ${to}`)
const ages = (from: number, to: number | null) => (to === null ? `from age ${from} onwards` : from === 0 ? `from birth to age ${to}` : `from age ${from} to ${to}`)
const DAY_EN: Record<string, string> = { อาทิตย์: 'Sunday', จันทร์: 'Monday', อังคาร: 'Tuesday', พุธ: 'Wednesday', พุธกลางคืน: 'Wednesday night', พฤหัสบดี: 'Thursday', ศุกร์: 'Friday', เสาร์: 'Saturday' }
const num = (n: number) => NUMBER[n] ?? NUMBER[single(n)]
const BALANCE: Record<number, string> = {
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
const P = PLAIN_TABLES

const PLAIN_EN: PlainWords = {
  ...P,
  theme: THEME,
  list,
  family: (n) => FAMILY[single(n)].map(String).join(', ').replace(/, (\d)$/, ' or $1'),
  ages,
  agesCap: (a, b) => cap(ages(a, b)),
  habitTipLc: (n) => lower(P.habit[n].tip),
  talentLc: (n) => (P.p[n] ?? P.p[single(n)]).talent.replace(/^You are /, 'you are '),
  bridge: (gap) => BRIDGE_TEXT[gap].replace(/^bridge with \d: /, '').replace(/^more /, 'bring in more '),
  thaiText: (n) => THAI_TOTAL[n].text.replace(/;/g, ','),
  day: (d) => DAY_EN[d] ?? 'your day of birth',

  core: {
    title: 'What this reading is',
    p1: (name) => `This reading turns your birth date${name ? ' and your name at birth' : ''} into a handful of numbers. Each number stands for a theme in your life, not a fixed fate.`,
    p2: (lp, like, adj) => `Your main number, from your birth date, is ${lp}. It describes you as ${like}: ${adj}.`,
    noName: 'Only your birth date is used so far. Add your full name at birth to see your talents, inner wishes and more.',
  },
  nameNeeded: {
    title: 'Add your name for more',
    p1: 'Half of this reading comes from your name. Type your full name as it was on your birth certificate, every first, middle and family name.',
    p2: 'If you were born with a Thai name, use its usual English spelling, and add the Thai spelling in its own box for the Thai reading.',
  },
  lifepath: {
    title: 'Your life’s main theme',
    master: (b) => `Yours is a rarer, stronger form of the number ${b} that asks more of you, and it often feels like a plain ${b} until your thirties.`,
    strengths: (s, w) => `Your strengths are ${s}. Watch out for ${w}.`,
  },
  expression: { title: 'Your natural talents', points: (t) => `Your name points to ${t} as the tools you bring to everything you do.` },
  soul: { title: 'What you want deep down', lacks: (need) => `When life lacks ${need}, you can feel restless or empty even when things look fine from outside. So make room for it on purpose.` },
  personality: { title: 'How others first see you', draws: (t) => `That first impression draws people and chances linked to ${t}.` },
  interplay: {
    title: 'How it all fits together',
    same: 'Your talents fit your life’s main theme exactly, so you rarely feel pulled in two directions.',
    family: 'Your talents suit your life’s main direction well, so effort tends to feel natural.',
    apart: (b) => `Your talents and your life’s direction pull different ways at times. What helps is to ${b}.`,
    seenSame: 'What people see matches who you are inside, so they get to know the real you quickly.',
    seenDiff: (pe, so) => `People first meet someone ${pe}, but inside you are more ${so}. Those close to you see a side strangers miss.`,
    repeat: (s) => `Some of your numbers repeat, so ${list(s)} show${s.length > 1 ? '' : 's'} up loudly in your life, good sides and tricky ones.`,
    maturity: (t) => `From around your late thirties, life turns more towards ${t}.`,
    noNameSame: 'The day you were born on adds a gift that suits your main theme, so the two work well together.',
    noNameDiff: 'The day you were born on adds a different flavour to your main theme, which gives you more range.',
    masters: 'One of your numbers is a rarer, stronger kind that asks more of you. It often feels ordinary until your thirties or later.',
  },
  karmic: {
    title: 'Habits and lessons to work on',
    none: 'No old habits stand out as stumbling blocks in your numbers. Your lessons come mostly through the ordinary chapters of life.',
    many: (n) => `A few old habits are worth watching: ${list(n)}. Steady effort, moderation and honesty turn them into strengths.`,
    lessons: (m) => `Some skills do not come naturally to you, so life keeps giving you practice. ${m.length > 1 ? 'They are' : 'It is'} ${list(m)}.`,
    noLessons: 'Your name covers every number, so you start with a well-rounded set of tools.',
    crisis: { high: 'In a crisis you tend to stay calm and capable.', mid: 'In a crisis you cope well, though a short pause before reacting helps.', low: 'Surprises can rattle you, so routines and people you trust steady you.' },
    passion: (c, t) => `${c} Your name also leans strongly towards ${list(t)}, a talent that wants to be used.`,
  },
  details: {
    title: 'How you start, finish and cope',
    balance: (t) => `When trouble hits, your best move is to ${t}.`,
    startFinish: (a, b) => `You tend to start new things with an eye on ${a}, and you finish them through ${b}.`,
    birthday: (t) => `The day you were born on adds a gift for ${t}.`,
  },
  work: {
    title: 'Money and work',
    adds: (t) => `Your name adds another strength: ${t}`,
    no8: 'Money skills are something you build rather than something you are born with, so simple systems and good advice help.',
    many8: 'Your name also shows a strong natural feel for business and money.',
  },
  love: {
    title: 'Love and relationships',
    soulSame: 'What you want in love matches the road you are on, which makes your choices clearer.',
    soulNeed: (n) => `Underneath, you also need ${n}. A relationship lasts when a partner meets that need, not just the first spark.`,
    family: (f) => `People whose main number is ${f} tend to understand you most easily. Very different people help you grow.`,
  },
  wellbeing: { title: 'Looking after yourself', note: 'This is about your temperament, not health advice.' },
  timing: {
    title: 'This year and the next two',
    first: (y, g, t) => `For you, ${y} is ${g}. ${t}`,
    month: (m, t) => `${m ? m + ' ' : ''}This month is a good time to ${t}.`,
    next: (y1, g1, y2, g2) => `Then ${y1} is ${g1}, and ${y2} is ${g2}. So plan your big pushes with that rhythm in mind.`,
  },
  pinnacles: {
    title: 'The chapter of life you are in',
    now: (a, c, l) => `Right now, ${a}, your life is about ${c}. The thing to work on is ${l}.`,
    next: (a, c) => `${a}, the focus moves to ${c}.`,
    sameLesson: 'That lesson also runs underneath your whole life, so it is worth real effort.',
    lifelong: (l) => `Underneath every chapter, your lifelong lesson is ${l}.`,
  },
  essence: {
    title: 'The theme of this year of your life',
    now: (age, t, h) => `At age ${age}, until your next birthday, this year of your life leans towards ${t}.${h ? ' This year in particular, ' + h : ''}`,
    shift: (age, t) => `At age ${age} the theme moves to ${t}.`,
  },
  minor: {
    title: 'The name you go by',
    p1: 'The name you use every day does not change your core, but it colours how you come across.',
    same: 'It matches the talents in your birth name, so it backs up your natural strengths.',
    adds: (a, b) => `It adds a touch of ${a} to your natural talent for ${b}.`,
  },
  chaldean: {
    title: 'An older way to read your numbers',
    birth: (o) => `An older way of reading numbers, made famous about a century ago, looks at the day of the month you were born. It sees you as ${o}.`,
    verdict: { favourable: ' It rates the total of your name as lucky.', challenging: ' It reads the total of your name as a warning to take extra care.', mixed: ' It reads the total of your name as mixed, with ups and downs.' },
    name: (cur, o, v) => `It reads ${cur ? 'the name you use now' : 'your name'} as ${o}.${v}`,
    harmony: 'Your name is in tune with your birthday, which this method counts as lucky.',
    clash: 'Your name is not quite in tune with your birthday, which is why some people tweak the spelling of the name they use.',
    none: 'Add your name to see what this method makes of it.',
  },
  thai: {
    title: 'Your Thai name’s number',
    p1: 'Thai number lore, often used to choose names, phone numbers and car plates, gives each Thai letter a value and adds them up.',
    good: (t) => `Your Thai name adds up to a total rated good. In short: ${t}.`,
    mixed: (t) => `Your Thai name adds up to a total rated mixed, with good points and things to watch. In short: ${t}.`,
    weak: 'Your Thai name adds up to a total this list rates as weak. Teachers grade totals differently, so take it lightly.',
    beyond: 'Your Thai name adds up to a total beyond the usual list, so there is no rating for it.',
    found: (d) => `It contains letters that Thai custom avoids for someone born on a ${d}, though many people keep a family name as it is.`,
    clean: (d) => `It avoids the letters Thai custom counts as unlucky for someone born on a ${d}, which is a good sign.`,
  },
  advice: {
    title: 'What to do with all this',
    year: (y, t) => `For ${y}: ${t}`,
    chapter: (c, l) => `In this chapter of life, lean into ${c}, and keep working on ${l}.`,
  },
  headline: (o) => `You are ${o.like}: ${o.adj}${o.talent ? `, with a talent for ${o.talent}` : ''}. For you, ${o.year} is ${o.gist}.`,
}

const POS: Record<Pos, string> = { lifePath: 'Life Path', expression: 'Expression', soul: 'Soul Urge', personality: 'Personality', birthday: 'Birthday' }

export const EN: NumerologyWords = {
  list,
  months: MONTHS,
  number: NUMBER,
  bare: (n) => num(n).name.replace(' (master number)', ''),
  short: (n) => num(n).name.replace(/ \(master number\)/, '').replace(/^The /, 'the '),
  nm: (label, n) => `${label} (${num(n).name.replace(' (master number)', ', master number')})`,
  theme: THEME,
  personalYear: PERSONAL_YEAR,
  yearThemeLc: (n) => PERSONAL_YEAR[n].theme.toLowerCase(),
  yearTextBrief: (n) => PERSONAL_YEAR[n].text.split('. ').slice(0, 2).join('. ') + '.',
  masterYear: MASTER_YEAR,
  personalMonth: PERSONAL_MONTH,
  daySuits: DAY_SUITS,
  pinnacle: PINNACLE_TEXT,
  challenge: CHALLENGE_TEXT,
  challengeBrief: (n) => CHALLENGE_TEXT[n].split(':')[0].replace('the challenge of ', ''),
  karmicDebt: KARMIC_DEBT_TEXT,
  lesson: LESSON_TEXT,
  lessonBullet: (n) => cap(LESSON_TEXT[n]),
  lessonBrief: (n) => LESSON_TEXT[n].replace(/^no \d+s: learning /, ''),
  bridge: BRIDGE_TEXT,
  bridgeBrief: (n) => BRIDGE_TEXT[n].replace(/^bridge with \d: /, ''),
  cheiroSingle: CHEIRO_SINGLE,
  cheiro: cheiroCompound,
  balance: (n) => BALANCE[n] ?? BALANCE[single(n)],
  thaiTotal: THAI_TOTAL,
  thaiPair: THAI_PAIR,
  verdict: VERDICT_EN,
  day: (th) => (DAY_EN[th] ? `${DAY_EN[th]} (${th})` : th),
  pos: POS,
  ageRange,
  namePart: (p) => cap(p.toLowerCase()),

  core: {
    title: 'Your core numbers',
    native: 'Pythagorean',
    lifePath: (nm) => `Life Path ${nm}: your road and purpose, from the full birth date.`,
    expression: (nm) => `Expression (Destiny) ${nm}: your talents, from every letter of your birth name.`,
    soul: (nm) => `Soul Urge (Heart's Desire) ${nm}: what you want deep down, from the vowels.`,
    personality: (nm) => `Personality ${nm}: how others first see you, from the consonants.`,
    maturity: (nm) => `Maturity ${nm}: the goal of later life.`,
    birthday: (l, d) => `Birthday ${l}: a special gift, from your day of birth (${d}).`,
    attitude: (l) => `Attitude ${l}: the first impression you give, from month plus day.`,
    p1: `Numerology turns your birth date and the letters of your birth name into numbers from 1 to 9, plus the master numbers 11, 22 and 33, which are kept unreduced. Each number is a theme rather than a fixed fate. This chart uses the Pythagorean system (A=1 … I=9, J=1 … and so on), the method most numerologists use today, with the calculation rules taught by Hans Decoz.`,
    nameUsed: (name) => `The name used is your full name at birth, ${name}. Numerologists use the birth name because it is the "original blueprint"; a name you use now changes the surface, not the core.`,
    noName: `No full birth name is entered yet, so only the date-based numbers are shown. Add your full name at birth above to see your Expression, Soul Urge, Personality and more.`,
  },
  nameNeeded: {
    title: 'Add your full name at birth',
    text: 'Half of numerology comes from the name. Enter the full name on your birth certificate, every given name and the family name, spelled as it was then. If you were born with a Thai name, use its usual romanised spelling for the Pythagorean numbers and add the Thai script separately for Thai เลขศาสตร์.',
  },
  lifepath: {
    title: (l, name) => `Life Path ${l}: ${name}`,
    native: 'the road',
    comp: (o) => `month ${o.month} gives ${o.monthL}, day ${o.day} gives ${o.dayL}, year ${o.year} gives ${o.yearL}; together ${o.m} + ${o.d} + ${o.y} = ${o.compound}${o.value !== undefined ? `, which reduces to ${o.value}` : ''}`,
    how: (comp) => `How it is found: ${comp}. Month, day and year are reduced separately first, as Decoz teaches, because adding all the digits at once can hide a master number or a karmic debt.`,
    strengths: (s, sh) => `Strengths to build on: ${list(s)}. Shadows to watch: ${list(sh)}.`,
    master: (v, b, path) => `As a master number, ${v} also carries the lessons of ${b}: ${path}`,
  },
  expression: {
    title: (l, name) => `Expression ${l}: ${name}`,
    native: 'talents',
    part: (name, all, r) => `${name} ${all}${r !== undefined ? ` → ${r}` : ''}`,
    how: (parts, values, compound, value) => `How it is found: each name is added up and reduced on its own (${parts.join('; ')}), then the results are added: ${values.join(' + ')} = ${compound}${value !== undefined ? ` → ${value}` : ''}.`,
    masters: (names, values, themes) => `${list(names)} reduce${names.length > 1 ? '' : 's'} to the master number ${list(values.map(String))}, which adds ${list(themes)} to the way you work.`,
  },
  soul: {
    title: (l, name) => `Soul Urge ${l}: ${name}`,
    native: "heart's desire",
    yAuto: (ys) =>
      `Your name has a Y. By the common rule, Y is a vowel when it carries the vowel sound of its syllable (Lynn, Mary, Bryan) and a consonant when a vowel comes just before it (Murray) or it opens the name before a vowel (Yolanda). Here: ${ys.map((y) => `${y.name}: ${y.vowel ? 'vowel' : 'consonant'}`).join('; ')}. If it sounds otherwise in your name, change the Y setting above.`,
    yFixed: (rule) => `Your name has a Y, counted as a ${rule} by your choice above.`,
    from: (parts, yLine) => `From the vowels of each name (${parts.join('; ')}).${yLine ? ' ' + yLine : ''}`,
    feeds: (t) => `What feeds you: ${t}. When life lacks this, you feel restless or empty even when everything looks fine from outside.`,
  },
  personality: {
    title: (l, name) => `Personality ${l}: ${name}`,
    native: 'first impression',
    from: (parts) => `From the consonants (${parts.join('; ')}). The Personality is the front door: what you let people see first, and what draws certain people and situations to you.`,
  },
  interplay: {
    title: 'How your numbers work together',
    road: (o) =>
      `Life Path ${o.lp} is the road; Expression ${o.ex} is the equipment you bring to it. ${
        o.kind === 'same'
          ? 'They are the same number, so your talents fit your road exactly and the theme of ' + o.theme + ' runs through your whole life.'
          : o.kind === 'family'
            ? `They belong to the same number family (${o.family}), so your natural talents suit your road well.`
            : `They come from different number families, so your talents and your road pull in different directions at times; the gap between them is ${o.gap}, and what bridges it is ${o.bridge}.`
      }`,
    inside: (o) =>
      `Inside and outside: your Soul Urge ${o.so} is what you want, your Personality ${o.pe} is what people see. ${
        o.same ? 'They match, so people meet the real you straight away.' : `People first meet ${o.peShort}, while inside lives ${o.soShort}. Those close to you see a side that strangers miss. The bridge between them is ${o.gap}: ${o.bridge}.`
      }`,
    repeated: (items, themes) => {
      const times = (k: number) => (k === 2 ? 'twice' : `${k} times`)
      return `Repeated numbers count for more. Among your Life Path, Expression, Soul Urge, Personality and Birthday, ${list(items.map((i) => `${i.n} appears ${times(i.times)}`))}. ${items.length > 1 ? `These themes (${list(themes)}) are` : `This theme (${themes[0]}) is`} loud in your life, and both the strengths and the shadows show strongly.`
    },
    oneFamily: (f) => `All your core numbers sit in the ${f} family: a very focused, single-minded chart.`,
    maturity: (l, t) => `Maturity ${l}: Life Path plus Expression gives the goal you grow into, felt more strongly from about age 35 to 40. Later life turns towards ${t}.`,
    noName: (lp, bd, same) => `Your Life Path ${lp} and Birthday ${bd} ${same ? 'belong to the same number family, so your natural gift serves your road' : 'come from different number families, so your natural gift adds a different colour to your road'}.`,
    masters: (m) =>
      `Master number${m.length > 1 ? 's' : ''} ${list(m.map((x) => `${x.value} (${POS[x.where]})`))}${m.length > 1 ? ': each is' : ' is'} a higher octave of its base number and asks more of you. Master numbers often feel like their base number (${list(m.map((x) => `${x.value} as ${single(x.value)}`))}) until you grow into them, usually in your thirties or later.`,
  },
  karmic: {
    title: 'Karmic debts, lessons and passions',
    native: 'karma',
    debts: (d) => `Karmic debt numbers (13, 14, 16 and 19) are double numbers that appear on the way down to a core number. Numerologists read them as lessons carried in: habits to correct rather than punishments. Yours: ${list(d.map((x) => `${x.n} in the ${POS[x.where]}`))}.`,
    noDebts: 'None of your core numbers passes through a karmic debt number (13, 14, 16 or 19). Your lessons come through the cycles and challenges below rather than an inherited debt.',
    lessons: (ns) => `Karmic Lessons are numbers missing from your birth name. You have ${ns.length}: ${list(ns.map(String))}. They point to skills you did not bring with you and will meet again until you learn them.`,
    noLessons: 'Your birth name contains every number from 1 to 9, so you have no Karmic Lessons: a well-rounded set of tools.',
    passionOne: (n, k, t) => `Hidden Passion ${n}: the number repeated most often in your name (${k} times), a talent that pushes to be used: ${t}.`,
    passionMany: (ns, k, t) => `Hidden Passion ${list(ns.map(String))}: these numbers tie as the most repeated in your name (${k} times each), talents that push to be used: ${t.join('; ')}.`,
    subconscious: (n, lv) =>
      `Subconscious Self ${n}: nine minus the number of Karmic Lessons. It shows how you react in a crisis. ${lv === 'high' ? 'You have many resources to draw on, and tend to stay calm and capable under pressure.' : lv === 'mid' ? 'You cope well but can scatter your energy when surprised; a pause before reacting helps.' : 'Surprises can rattle you; routines and trusted advisers steady you.'}`,
  },
  details: {
    title: 'Smaller numbers that add detail',
    balance: (l, t) => `Balance ${l} (from your initials) shows how you handle trouble: ${t}.`,
    corners: (o) =>
      `Cornerstone ${o.cl} (${o.cv}), the first letter of your first name, shows how you approach new things: with the energy of ${o.ct}. Capstone ${o.kl} (${o.kv}), its last letter, shows how you finish: through ${o.kt}.${o.fv ? ` First vowel ${o.fv.l} (${o.fv.v}) is your quickest, most instinctive reaction: ${o.fv.t}.` : ''}`,
    birthday: (l, g) => `Birthday ${l}: ${g}`,
  },
  work: {
    title: 'Work and money',
    lp: (n, work, ex) => `Life Path ${n}: ${work}${ex ? ` Your Expression ${ex.label} adds: ${ex.work}` : ''}`,
    money: (m, ex) => `Money: ${m}${ex ? ` With Expression ${ex.n}: ${ex.money}` : ''}`,
    no8: 'There is no 8 in your birth name, so money and authority are skills you build consciously rather than ones you are born with: simple systems and good advisers matter.',
    many8: (n) => `Your name holds ${n} eights, a strong natural feel for business, money and management.`,
  },
  love: {
    title: 'Love and relationships',
    soulSame: (n) => `Your Soul Urge is also ${n}, so what you want in love matches the road you walk.`,
    soulAdds: (n, l) => `Your Soul Urge ${n} adds what you need underneath: ${l}`,
    personality: (n) => `Your Personality ${n} is what attracts people at first; a match lasts when a partner also meets the Soul Urge.`,
    family: (f) => `Numbers in the same family as your Life Path (${f.join(', ')}) understand you most easily; numbers from other families bring growth through difference. Compare Life Paths for a quick check of compatibility.`,
  },
  wellbeing: { title: 'Wellbeing', text: (t) => `${t} This is a reflection on temperament, not health advice.` },
  timing: {
    title: `Now and the next two years`,
    native: 'Personal Year',
    year: (o) => {
      const t = PERSONAL_YEAR[o.n]
      return `${o.first ? 'This year' : o.year}: Personal Year ${o.label}, ${t.theme.toLowerCase()}. ${o.first ? t.text : t.text.split('. ').slice(0, 2).join('. ') + '.'} Good for: ${t.do}. Avoid: ${t.avoid}.${o.master ? ' ' + MASTER_YEAR[o.master] : ''}`
    },
    intro: `Your Personal Year is your birth month plus birth day plus the year's own number, each reduced. It runs from 1 January to 31 December, the method most numerologists use (a few start it at the birthday). Personal Years move through a nine-year cycle from 1 (seeding) to 9 (completion).`,
    universal: (y, uy, para) => `${y} is a Universal Year ${uy} for everyone. ${para}`,
    month: (m, pm, t) => `This month (${MONTHS[m - 1]}) is your Personal Month ${pm}: ${t}.`,
  },
  pinnacles: {
    title: 'Pinnacles and challenges',
    native: 'life chapters',
    intro: (e) => `Your life falls into four chapters. Each has a Pinnacle (its opportunity) and a Challenge (its lesson). The first chapter ends at age 36 minus your Life Path (${e}); the next two last nine years each; the last runs for the rest of life. The change is felt over the year of the birthday it falls on.`,
    now: (o) => `Now (age ${o.age}) you are in chapter ${o.chapter}, ${o.ages}. Pinnacle ${o.pL}: ${o.pText}. Challenge ${o.ch}: ${o.chText}.`,
    next: (a, pL, t) => `Next, ${a}: Pinnacle ${pL}, ${t}.`,
    main: (n, t) => `Your third Challenge, ${n}, is often called the main challenge, because it runs underneath your whole life: ${t}.`,
    bullet: (i, a, pL, t, ch) => `Chapter ${i}, ${a}: Pinnacle ${pL} (${t}); Challenge ${ch}.`,
  },
  essence: {
    title: 'Letter transits and Essence',
    native: 'transits',
    intro: (nm) =>
      `Each letter of your birth name rules a stretch of years equal to its value (A for 1 year, B for 2 … I for 9, J for 1 again). The first name gives the Physical transit, the middle name(s) the Mental and the last name the Spiritual${nm ? ' (with no middle name, the last name gives both the Mental and the Spiritual, as Decoz teaches)' : ''}. Their sum is the Essence: the lesson of that year of life, from birthday to birthday.`,
    now: (o) =>
      `At age ${o.age}: Physical ${o.p.l} (${o.p.v}, ages ${o.p.from} to ${o.p.to}), Mental ${o.m.l} (${o.m.v}, ages ${o.m.from} to ${o.m.to}), Spiritual ${o.s.l} (${o.s.v}, ages ${o.s.from} to ${o.s.to}). Essence ${o.label}: ${o.theme}.${o.karmic ? ` The sum passes through karmic debt ${o.karmic}, so that lesson is active this year.` : ''}`,
    bullet: (a, b, letters, l, t) => `${a === b ? `Age ${a}` : `Ages ${a} to ${b}`}: ${letters}, Essence ${l}, ${t}.`,
  },
  minor: {
    title: 'The name you use now',
    p1: (name, ex, so, pe) => `${name} gives a Minor Expression ${ex}, Minor Soul Urge ${so} and Minor Personality ${pe}. A name used every day adds a layer on top of the birth name: it does not replace your core numbers, but it shapes how you come across and which talents get used.`,
    same: 'Its Expression matches your birth name, so it reinforces your natural talents.',
    adds: (a, b) => `It adds ${a} to your birth Expression of ${b}.`,
  },
  chaldean: {
    title: 'Chaldean numbers (Cheiro)',
    native: 'Chaldean',
    intro: `Chaldean numerology is the older Babylonian-style system that Cheiro made famous. Letters take values 1 to 8 by sound (9 is held sacred and not used), and it reads the name you are known by. Compound numbers from 10 to 52 carry their own meanings.`,
    birth: (o) => `Birth number (your day of birth, ${o.day}): ${o.bn}, ${o.bnText}. Whole birth date: ${o.dc} → ${o.d}, ${o.dText}.`,
    name: (o) =>
      `Name ${o.name} (${o.current ? 'the name you use now' : 'your birth name'}): total ${o.total}${o.compound !== o.total ? `, read as ${o.compound}` : ''}, single ${o.single}, ${o.singleText}.${o.cc ? ` Compound ${o.compound}${o.cc.symbol ? `, ${o.cc.symbol}` : ''}: ${o.cc.text}.` : ''}`,
    harmony: 'Cheiro held that a name in harmony with the birth number brings luck; yours is in tune with it.',
    clash: (bn, s) => `Cheiro held that a name should harmonise with the birth number (${bn}); yours (${s}) is in a different family, which is why some people adjust the spelling of the name they use.`,
    none: 'Enter your name above to see the Chaldean name number.',
  },
  thai: {
    title: 'Thai name number',
    native: 'เลขศาสตร์',
    intro: `Thai เลขศาสตร์ (popular Thai number lore, used when choosing names, phone numbers and car plates) gives every Thai consonant, vowel and tone mark a value from 1 to 9 and adds them up. This is Thai popular practice, separate from the Pythagorean system above.`,
    totals: (t, total) => `${t.join(', ')}${total !== undefined ? `; total ${total}` : ''}.`,
    mean: (n) => (THAI_TOTAL[n] ? `${n}, ${THAI_TOTAL[n].title} (${VERDICT_EN[THAI_TOTAL[n].v]}): ${THAI_TOTAL[n].text}` : `${n}: beyond the 1 to 100 table`),
    word: (w, m) => `${w}: ${m}.`,
    whole: (m) => `Whole name: ${m}.`,
    kalakini: (day, letters, found) =>
      `กาลกิณี (Misfortune) letters for a ${day} birth are ${letters.join(' ')}. ${found.length ? `Your Thai name contains ${found.join(' ')}; Thai custom avoids these in names, though many people keep a family name as it is.` : 'Your Thai name has none of them, which Thai custom counts as good.'}`,
    skipped: (s) => `Not counted (no agreed value): ${s.join(' ')}.`,
    note: 'Thai teachers grade some totals differently; the meanings here follow one widely read list.',
  },
  advice: {
    title: 'Practical advice',
    soul: (n, a) => `For your inner self (Soul Urge ${n}): ${a}`,
    year: (y, d) => `For ${y}: ${d}.`,
    chapter: (t, c) => `For this chapter of life: lean into ${t}, and work on the challenge of ${c}.`,
    lessons: (ns, b) => `Practise what your name lacks (${ns.join(', ')}): ${b.join('; ')}.`,
  },
  headline: (o) => `Life Path ${o.lp}, ${o.name}${o.ex ? `, with Expression ${o.ex} and Soul Urge ${o.so}` : ''}. ${o.year} is your Personal Year ${o.py}: ${o.theme}.`,

  plain: PLAIN_EN,
}

export const NUMEROLOGY_WORDS: Record<Lang, NumerologyWords> = { en: EN, th: TH }
