import type { Body, DayPlanet } from './thai.ts'
import type { DignityKey, ReukGroup, TaksaPlace, AspectKind, PairKind, KalaKey, Direction } from 'suriyayatra'

/** What each body stands for in Thai astrology (โหราศาสตร์ไทย). */
export const PLANET_TEXT: Record<Body, { rules: string; gift: string; risk: string }> = {
  sun: {
    rules: 'rank, honour, the father, government and people in charge, pride and the will to lead',
    gift: 'dignity, self-respect and the courage to stand in front',
    risk: 'pride, a hot temper and clashes with authority',
  },
  moon: {
    rules: 'the mind and feelings, the mother, women, the public, charm and comfort',
    gift: 'gentleness, imagination and a way of winning people over',
    risk: 'changing moods, worry and being easily swayed',
  },
  mars: {
    rules: 'courage, drive, fighting, brothers, soldiers and police, machines, blood and accidents',
    gift: 'bravery, energy and the push to get things started',
    risk: 'quarrels, rash moves, cuts and accidents',
  },
  mercury: {
    rules: 'speech, thinking, study, trade, travel, young people and friends',
    gift: 'a quick mind, a way with words and skill in business',
    risk: 'restlessness, gossip and changing your mind too often',
  },
  jupiter: {
    rules: 'wisdom, teachers, religion, law, elders, protection and good fortune',
    gift: 'good judgement, generosity and the help of wise people',
    risk: 'over-confidence, preaching and taking too much on',
  },
  venus: {
    rules: 'love, beauty, art, money, luxury, pleasure and, for a man, the wife',
    gift: 'charm, taste and a talent for making life pleasant',
    risk: 'laziness, overspending and being led by desire',
  },
  saturn: {
    rules: 'hard work, delay, patience, land, labour, old age and hardship',
    gift: 'endurance, discipline and results that last',
    risk: 'heaviness, loneliness, slow progress and chronic illness',
  },
  rahu: {
    rules: 'desire, ambition, risk, the foreign and the hidden, vice and sudden gain or loss',
    gift: 'boldness, cleverness and the nerve to go where others will not',
    risk: 'obsession, deception, excess and trouble that comes from nowhere',
  },
  ketu: {
    rules: 'sudden change, fate, the spiritual, detachment and the unexpected',
    gift: 'intuition, spiritual depth and the ability to let go',
    risk: 'sudden upsets and plans that change without warning',
  },
  uranus: {
    rules: 'upheaval, invention, rebellion and change that sweeps up many people at once',
    gift: 'original ideas and the courage to break with the past',
    risk: 'sudden breaks, accidents and stubborn contrariness',
  },
}

export const SIGN_TEXT: { element: string; quality: string; lagna: string }[] = [
  { element: 'fire', quality: 'moving (จร)', lagna: 'Fast, brave and direct. You like to lead and to act first, and you lose patience with delay. Your life improves when you finish what you start.' },
  { element: 'earth', quality: 'fixed (สถิร)', lagna: 'Steady, patient and fond of comfort and good things. You build slowly and keep what you build. You are reliable, and the cost is some stubbornness.' },
  { element: 'air', quality: 'two-sided (ทวิภาวะ)', lagna: 'Quick, curious and talkative, with many interests and many friends. You learn fast and adapt easily, but can scatter your energy.' },
  { element: 'water', quality: 'moving (จร)', lagna: 'Caring, sensitive and attached to home and family. You remember everything and protect your own. Moods can rise and fall like the tide.' },
  { element: 'fire', quality: 'fixed (สถิร)', lagna: 'Proud, warm and dignified, born to be seen. You are generous to those who respect you. Learn to take advice without feeling smaller.' },
  { element: 'earth', quality: 'two-sided (ทวิภาวะ)', lagna: 'Careful, precise and modest, with a sharp eye for detail. You are useful to everyone, but can worry and criticise yourself too much.' },
  { element: 'air', quality: 'moving (จร)', lagna: 'Polite, fair and pleasant, with a feel for beauty and balance. You work best with a partner. Choosing can take you a long time.' },
  { element: 'water', quality: 'fixed (สถิร)', lagna: 'Deep, private and strong-willed. You feel intensely and do not forget a wrong. Once committed you go all the way.' },
  { element: 'fire', quality: 'two-sided (ทวิภาวะ)', lagna: 'Open, honest and fond of freedom, learning and travel. You speak your mind and believe in principles. Watch for promising more than you can do.' },
  { element: 'earth', quality: 'moving (จร)', lagna: 'Ambitious, serious and practical. You climb step by step and become stronger with age. Allow yourself rest and warmth along the way.' },
  { element: 'air', quality: 'fixed (สถิร)', lagna: 'Independent, thoughtful and unusual. You think for yourself and care about people in general. You can seem distant up close.' },
  { element: 'water', quality: 'two-sided (ทวิภาวะ)', lagna: 'Kind, dreamy and sympathetic, with strong intuition. You help others easily. Keep firm boundaries so others cannot take advantage.' },
]

export const HOUSE_TEXT: { en: string; about: string }[] = [
  { en: 'Self', about: 'your body, character and life as a whole' },
  { en: 'Wealth', about: 'money, earnings and possessions' },
  { en: 'Siblings', about: 'brothers and sisters, friends, short trips and messages' },
  { en: 'Home', about: 'the mother, family, home, land and vehicles' },
  { en: 'Children', about: 'children, pleasure, romance and creative work' },
  { en: 'Enemies', about: 'rivals, illness, debt, staff and daily work' },
  { en: 'Partner', about: 'marriage, partners, contracts and open opponents' },
  { en: 'Crisis', about: 'loss, danger, illness, inheritance and hidden matters' },
  { en: 'Fortune', about: 'luck, the father, teachers, religion and long journeys' },
  { en: 'Work', about: 'career, duty, rank and what you do in the world' },
  { en: 'Gains', about: 'income, rewards, windfalls and wishes coming true' },
  { en: 'Loss', about: 'spending, hidden trouble, distant places and letting go' },
]

/** Strength: positive helps the planet, negative weakens it. */
export const DIGNITY_TEXT: Record<DignityKey, { en: string; strength: number; text: string }> = {
  uch: { en: 'exalted', strength: 3, text: 'At its highest (อุจจ์). Its good side shows strongly and brings honour in its areas.' },
  kaset: { en: 'at home', strength: 2, text: 'In its own sign (เกษตร). It acts with confidence and its qualities show fully.' },
  mahachak: { en: 'great wheel', strength: 2, text: 'In a sign of command (มหาจักร). Textbooks liken it to an emperor: power and standing.' },
  rachachok: { en: 'royal luck', strength: 1.5, text: 'In a sign of royal luck (ราชาโชค). Favour from superiors and people in power.' },
  thewichok: { en: 'queen\'s luck', strength: 1.5, text: 'In a sign of the queen\'s luck (เทวีโชค). Help through women, partners and charm.' },
  uchawilat: { en: 'graceful', strength: 1, text: 'In a sign of grace (อุจจาวิลาส). Charm, enjoyment and being liked.' },
  uchaphimuk: { en: 'rising', strength: 1, text: 'Facing its exaltation (อุจจาภิมุข). It grows better with time and effort.' },
  chulachak: { en: 'lesser wheel', strength: 1, text: 'In a sign of lesser command (จุลจักร). Some authority within a smaller circle.' },
  pra: { en: 'in detriment', strength: -2, text: 'Opposite its own sign (ประ). It works uneasily, so effort brings less than it should.' },
  nich: { en: 'fallen', strength: -3, text: 'At its lowest (นิจ). Its areas of life are where you meet setbacks, though textbooks say effort and good company can lift it.' },
}

export const WEEKDAY_TEXT: Record<DayPlanet, { day: string; colour: string; hex: string; profile: string; strengths: string; cautions: string }> = {
  1: { day: 'Sunday', colour: 'red', hex: '#c0352b', profile: 'Thai tradition sees Sunday people as proud, dignified and independent, natural leaders who keep their word.', strengths: 'leadership; generosity; self-respect', cautions: 'pride; a hot temper; not asking for help' },
  2: { day: 'Monday', colour: 'yellow', hex: '#d9b52b', profile: 'Monday people are said to be gentle, charming and sensitive, with good memories and a feel for art.', strengths: 'kindness; charm; imagination', cautions: 'moodiness; worry; indecision' },
  3: { day: 'Tuesday', colour: 'pink', hex: '#d96a9a', profile: 'Tuesday people are said to be brave, hard-working and direct, quick to defend others.', strengths: 'courage; energy; loyalty', cautions: 'rashness; quarrels; impatience' },
  4: { day: 'Wednesday (day)', colour: 'green', hex: '#2f7a4f', profile: 'Wednesday daytime people are said to be clever, talkative and sociable, quick learners with a head for trade.', strengths: 'wit; speech; adaptability', cautions: 'restlessness; gossip; spreading too thin' },
  8: { day: 'Wednesday (night)', colour: 'grey', hex: '#55565c', profile: 'Wednesday night people fall under Rahu: bold, ambitious and unconventional, hard to fool and drawn to the unusual.', strengths: 'nerve; cleverness; independence', cautions: 'secrecy; excess; taking risks too far' },
  5: { day: 'Thursday', colour: 'orange', hex: '#d9822b', profile: 'Thursday people are said to be wise, calm and principled, respected like teachers.', strengths: 'wisdom; honesty; patience', cautions: 'rigidity; preaching; holding back' },
  6: { day: 'Friday', colour: 'light blue', hex: '#5b9bd5', profile: 'Friday people are said to be charming, artistic and kind, with good taste and a love of pleasure.', strengths: 'charm; taste; warmth', cautions: 'laziness; overspending; being led by love' },
  7: { day: 'Saturday', colour: 'purple', hex: '#6b3fa0', profile: 'Saturday people are said to be patient, serious and tough, building their lives by their own effort.', strengths: 'endurance; responsibility; discipline', cautions: 'gloom; distrust; stubbornness' },
}

export const TAKSA_TEXT: Record<TaksaPlace, { en: string; text: string }> = {
  บริวาร: { en: 'People around you', text: 'family, partner, staff and followers' },
  อายุ: { en: 'Life and health', text: 'health, wellbeing and a long life' },
  เดช: { en: 'Power', text: 'authority, influence, reputation and winning' },
  ศรี: { en: 'Fortune', text: 'luck, money, charm and blessings' },
  มูละ: { en: 'Foundation', text: 'property, savings, roots and stability' },
  อุตสาหะ: { en: 'Effort', text: 'work, diligence and persistence' },
  มนตรี: { en: 'Support', text: 'patrons, advisers and protection from elders' },
  กาลกิณี: { en: 'Misfortune', text: 'obstacles and bad luck; its letters are avoided in names and its colour in clothes' },
}

/** Thai letters ruled by each planet, used for names (ทักษา). */
export const LETTERS: Record<DayPlanet, string> = {
  1: 'all vowels (สระ) and อ',
  2: 'ก ข ฃ ค ฅ ฆ ง',
  3: 'จ ฉ ช ซ ฌ ญ',
  4: 'ฎ ฏ ฐ ฑ ฒ ณ',
  5: 'บ ป ผ ฝ พ ฟ ภ ม',
  6: 'ศ ษ ส ห ฬ ฮ',
  7: 'ด ต ถ ท ธ น',
  8: 'ย ร ล ว',
}

export const REUK_TEXT: Record<ReukGroup, string> = {
  thalittho: 'the poor man\'s star: humble starts and thrift, suited to work that grows from little',
  mahatthano: 'the rich man\'s star: wealth, trade and gathering resources',
  choro: 'the thief\'s star: cunning, quick moves and risk',
  phumipalo: 'the land guardian\'s star: property, stability and looking after others',
  thesatri: 'the traveller\'s star: distant places, trade abroad and moving about',
  thewi: 'the goddess\'s star: charm, beauty, arts and the favour of women',
  phetchakhat: 'the executioner\'s star: hard, decisive action that cuts cleanly',
  racha: 'the king\'s star: authority, rank and command',
  samano: 'the monk\'s star: peace, learning and spiritual life',
}

export const MAHA_TEXT: Record<DayPlanet, string> = {
  1: 'rank and recognition, dealings with people in power, matters of the father and tests of pride',
  2: 'feelings, home and family, women and the public; fortune rises and falls like the Moon',
  3: 'action, competition and courage, with a higher risk of conflict and accidents',
  4: 'study, trade, travel, paperwork and friendships',
  5: 'growth, wisdom, mentors, protection and a good name',
  6: 'love, money, art and comfort, with the pull to spend and enjoy',
  7: 'hard work, responsibility and delays that build something lasting',
  8: 'ambition and risk, sudden gains and losses, and strong temptations',
}

export const ASPECT_TEXT: Record<AspectKind | 'special', string> = {
  kum: 'together in one sign (กุม): their themes blend strongly',
  leng: 'facing each other across the chart (เล็ง): a strong pull, often through other people',
  trikon: 'in a triangle (ตรีโกณ): an easy, helpful flow',
  yok: 'linked at three or eleven signs (โยค): light support',
  special: 'a special aspect (กระแสพิเศษ) that Mars, Jupiter and Saturn cast',
}

export const PAIR_TEXT: Record<PairKind, string> = {
  mit: 'friends (คู่มิตร), so they help each other',
  sattru: 'enemies (คู่ศัตรู), so they pull against each other',
  thatu: 'an element pair (คู่ธาตุ), so they work together naturally',
  sompon: 'a strength pair (คู่สมพล), so each makes the other stronger',
}

export const KALA_TEXT: Record<KalaKey, { en: string; good: boolean; text: string }> = {
  thongchai: { en: 'Victory day', good: true, text: 'the best weekday of the year for starting things' },
  athibodi: { en: 'Lordship day', good: true, text: 'good for asking favours, taking office and dealing with superiors' },
  ubat: { en: 'Misfortune day', good: false, text: 'avoid starting important things' },
  lokawinat: { en: 'Ruin day', good: false, text: 'the worst weekday of the year for new beginnings' },
}

export const DIRECTION_EN: Record<Direction, string> = {
  east: 'east',
  southeast: 'south-east',
  south: 'south',
  southwest: 'south-west',
  west: 'west',
  northwest: 'north-west',
  north: 'north',
  northeast: 'north-east',
}
