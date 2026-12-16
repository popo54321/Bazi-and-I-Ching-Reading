// Everyday-English building blocks for the plain mode of a Zi Wei reading.
// No art terms, no Chinese script: these are read by people who have never heard of Zi Wei.
import type { Pattern } from './patterns.ts'
import { MAIN_STAR_TEXT, PALACE_TEXT } from './texts.ts'
import type { PalaceName } from './chart.ts'
import type { MainStar } from './stars.ts'

export interface PlainStar {
  /** A short picture of the person, used after "you're" ("a natural leader"). */
  like: string
  /** One sentence on how they come across. */
  nature: string
  /** Their main gifts, as a noun phrase. */
  gift: string
  /** What to watch, as a noun phrase. */
  watch: string
  /** One practical tip. */
  tip: string
  /** A gentle, non-medical note on energy and habits. */
  energy: string
}

export const PLAIN_STAR: Record<MainStar, PlainStar> = {
  紫微: {
    like: 'a natural leader',
    nature: 'You carry yourself with quiet authority and want a life with real responsibility.',
    gift: 'leading and gathering capable people round you',
    watch: 'pride and not wanting to take advice',
    tip: 'Build a team you trust, and really listen to them.',
    energy: 'You run best on regular meals and proper rest.',
  },
  天機: {
    like: 'a quick-thinking planner',
    nature: 'Your mind is always busy, spotting how things fit together and finding the clever way through.',
    gift: 'planning, learning fast and giving good advice',
    watch: 'overthinking and changing course too often',
    tip: 'Pick one plan and give it a fair run before you change it.',
    energy: 'Tension builds when you overthink, so give your mind real breaks.',
  },
  太陽: {
    like: 'a warm, giving person',
    nature: 'Like sunshine, you give out energy, help others and do well when people can see your work.',
    gift: 'generosity and the knack of inspiring people',
    watch: 'giving more than you get back and wearing yourself out',
    tip: 'Let other people give back to you too.',
    energy: 'You tend to run on empty, so rest before you feel drained.',
  },
  武曲: {
    like: 'a practical doer',
    nature: 'You are firm and decisive, and you like results you can measure.',
    gift: 'drive and a good head for money',
    watch: 'bluntness and a hard edge with the people you love',
    tip: 'Soften your tone at home; not every problem needs fixing.',
    energy: 'Staying active and getting fresh air keeps you at your best.',
  },
  天同: {
    like: 'an easy-going, kind soul',
    nature: 'You like comfort and peace, and people find you pleasant to be around.',
    gift: 'a calm temper and bouncing back quickly',
    watch: 'drifting or putting off hard choices',
    tip: 'Set yourself one clear goal each year to keep moving.',
    energy: 'Watch comfort eating, and keep some gentle exercise in your week.',
  },
  廉貞: {
    like: 'a person of deep principle',
    nature: 'You feel things deeply, stand up for what you believe in and are not easy to read.',
    gift: 'determination and a strong sense of fairness',
    watch: 'moods, and passion that turns into conflict',
    tip: 'Agree clear rules up front, and let strong feelings cool before you act.',
    energy: 'Avoid burning the candle at both ends; steady routines suit you.',
  },
  天府: {
    like: 'a steady, reliable keeper',
    nature: 'You like security and a well-run life, and people trust you with what matters.',
    gift: 'looking after resources and running things calmly',
    watch: 'holding on to comfort and resisting change',
    tip: 'Try one new thing each season so comfort does not turn into a rut.',
    energy: 'Go easy on rich food and keep your days in a steady rhythm.',
  },
  太陰: {
    like: 'a gentle, thoughtful soul',
    nature: 'You notice moods and beauty, and you prefer quiet influence to open force.',
    gift: 'intuition, care and building savings slowly',
    watch: 'worry and keeping your feelings hidden',
    tip: 'Say what you feel sooner rather than later.',
    energy: 'Good sleep and calm evenings matter a lot for you.',
  },
  貪狼: {
    like: 'a charming all-rounder',
    nature: 'You have a big appetite for life, lots of interests and an easy way with people.',
    gift: 'charm, social skill and many talents',
    watch: 'wanting too much and spreading yourself thin',
    tip: 'Pick two or three passions and go deep with them.',
    energy: 'Moderation suits you best, especially with food, drink and late nights.',
  },
  巨門: {
    like: 'a sharp questioner',
    nature: 'You dig for the truth, test ideas and use words as your main tool.',
    gift: 'clear thinking, research and speaking well',
    watch: 'arguments and doubt, since words can wound',
    tip: 'Pause before you speak when you are annoyed, and put agreements in writing.',
    energy: 'Worry shows up quickly in you, so talk things through early.',
  },
  天相: {
    like: 'a fair, dependable helper',
    nature: 'You are the trusted person who keeps things running and treats people fairly.',
    gift: 'fairness, tact and reliability',
    watch: 'leaning too much on what others think',
    tip: 'Trust your own judgement more often.',
    energy: 'Order and a tidy routine help you feel well.',
  },
  天梁: {
    like: 'a wise protector',
    nature: 'You like to advise, look after others and stand up for what is right.',
    gift: 'maturity and coming through trouble well',
    watch: 'lecturing and taking on everyone else’s problems',
    tip: 'Help when you are asked, not always before.',
    energy: 'You tend to bounce back well, but do not let small niggles drag on.',
  },
  七殺: {
    like: 'a bold free spirit',
    nature: 'You act fast, take risks and like to make your own way.',
    gift: 'courage and a cool head in a crisis',
    watch: 'impatience and going it alone',
    tip: 'Make a plan B before you leap.',
    energy: 'Slow down a little, since rushing is when knocks and strains happen.',
  },
  破軍: {
    like: 'a restless pioneer',
    nature: 'You clear away the old to make room for the new, and your life has several fresh starts.',
    gift: 'courage and the ability to rebuild',
    watch: 'tearing things down before the new is ready',
    tip: 'Finish one thing before you start the next.',
    energy: 'Take care with speed, and leave quiet time between big pushes.',
  },
}

/** Each area of life in everyday words. */
export const PLAIN_AREA: Record<PalaceName, { area: string; short: string }> = {
  命宮: { area: 'yourself and the direction you set', short: 'You' },
  兄弟: { area: 'brothers, sisters and close peers', short: 'Siblings and peers' },
  夫妻: { area: 'love and partnership', short: 'Love' },
  子女: { area: 'children and the things you create', short: 'Children and creativity' },
  財帛: { area: 'money', short: 'Money' },
  疾厄: { area: 'health and energy', short: 'Health and energy' },
  遷移: { area: 'life away from home', short: 'Travel and the outside world' },
  交友: { area: 'friends, colleagues and your wider circle', short: 'Friends and colleagues' },
  官祿: { area: 'work and career', short: 'Work' },
  田宅: { area: 'home and property', short: 'Home' },
  福德: { area: 'happiness and peace of mind', short: 'Peace of mind' },
  父母: { area: 'parents, bosses and paperwork', short: 'Parents and bosses' },
}

/** Lines from the detailed text that need different words in plain mode. */
const IN_OVERRIDE: Partial<Record<MainStar, Partial<Record<PalaceName, string>>>> = {
  太陽: { 夫妻: 'A warm, active and outgoing partner suits you.' },
  太陰: {
    夫妻: 'A gentle, caring partner suits you, and the bond grows through quiet care.',
    田宅: 'Home matters a lot to you, and a lovely home and property are likely.',
  },
  天同: { 福德: 'You know how to enjoy life, and peace of mind comes naturally to you.' },
  武曲: { 財帛: 'Money is your home ground: you can earn well through finance, business or hard work.' },
  天府: { 田宅: 'Home is a strong area for you, and you are likely to own good property.' },
}

/** What one kind of person brings to one area of life, in plain words. */
export function plainIn(star: MainStar, palace: PalaceName): string {
  if (palace === '疾厄') return PLAIN_STAR[star].energy
  return IN_OVERRIDE[star]?.[palace] ?? MAIN_STAR_TEXT[star].in[palace]
}

/** Where life pulls you more as you get older. */
export const PLAIN_BODY: Partial<Record<PalaceName, string>> = {
  命宮: 'You stay very much yourself all through life, with one strong direction.',
  夫妻: 'Partnership becomes more and more central as you get older, and your partner shapes you a lot.',
  財帛: 'Earning and managing money become a bigger concern as you get older.',
  遷移: 'You are often on the move, and time away from home shapes who you become.',
  官祿: 'Work becomes a big part of who you are as the years go on.',
  福德: 'Inner peace, hobbies and simple enjoyment matter more and more as you get older.',
}

/** What a good or a hard influence means in each area, in plain words. */
export const plainGood = (p: PalaceName) => PALACE_TEXT[p].hua['祿']
export const plainCare = (p: PalaceName) => PALACE_TEXT[p].hua['忌']
export const plainPeriod = (p: PalaceName) => PALACE_TEXT[p].period

/** The named combinations, one plain sentence each. */
const PLAIN_PATTERN: Record<string, string> = {
  'zifu-tong': 'You have a rare mix of ambition and caution, which the old books link to wealth and standing, as long as you stay open to advice.',
  'zifu-chao': 'People of standing tend to back you, and you do well in organised, rewarding settings.',
  fuxiang: 'You tend to move up steadily, win people’s trust and enjoy a comfortable life.',
  shapolang: 'Your life is built for change: bold moves, ups and downs, and big chances if you keep going.',
  jiyue: 'You make a capable planner and steady professional, at home in big organisations or skilled support roles.',
  'riyue-ming': 'You have clear thinking, a good name and support from both men and women.',
  'riyue-fanbei': 'Success comes through effort rather than ease, often away from where you grew up.',
  rizhao: 'You have a bright, energetic start in life that favours a good name and a steady rise.',
  rili: 'You have strong energy and a natural public role, as long as you avoid burning out.',
  yuelang: 'You are refined, clever and quietly well off.',
  mingzhu: 'You are a talented late bloomer whose name grows steadily over the years.',
  shizhong: 'Your talent shows slowly, like a gem inside rock, so build real skill before you seek the limelight.',
  xiongsu: 'You rise through your own effort and integrity, often in rules-based or technical work.',
  'qisha-chaodou': 'Courage tends to be rewarded for you, with real chances to lead.',
  jixiang: 'You have dignity, leadership and a good chance of a respected position.',
  junchen: 'You gather loyal helpers and can lead a team well.',
  zuoyou: 'You are generous, well liked and rarely without help.',
  changqu: 'You have a gift for learning, words and good taste.',
  kuiyue: 'Help from older or senior people tends to arrive at just the right time.',
  sanqi: 'Success, influence and a good name come together for you, which the old books count as a sign of real achievement.',
  shuanglu: 'You often have two sources of income or support, and a knack for building wealth.',
  luma: 'Money tends to come through movement: trade, travel or work far from home.',
  火星: 'You may see sudden success or windfalls, often in mid-life, so put some aside when they come.',
  鈴星: 'You may see sudden success or windfalls, often in mid-life, so put some aside when they come.',
  wutan: 'Your ambition and practical drive tend to pay off from about your thirties.',
  juji: 'You have a quick, articulate mind that can take you far in skilled or professional work.',
  yangliang: 'You are well suited to study, qualifications and public careers.',
  'riyue-jia': 'You have steady background support from family and older people.',
  'zuoyou-jia': 'Friends and peers tend to help you out.',
  'changqu-jia': 'Learning and good taste surround you.',
  'kuiyue-jia': 'Helpful mentors turn up when you need them.',
  'yangtuo-jiaji': 'You can feel pressure from both sides, so plan carefully and do not force things.',
  'huoling-jia': 'Life can feel restless and pressured at times, so calm routines really help.',
  'kongjie-jia': 'Plans can slip away unexpectedly, so keep savings in reserve and avoid gambles.',
}

export const plainPattern = (p: Pattern) => PLAIN_PATTERN[p.id] ?? (p.good ? 'This is one of the helpful combinations the old books name.' : 'This is one of the tougher combinations the old books name, so go steadily.')
