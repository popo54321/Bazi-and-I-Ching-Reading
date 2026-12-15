// Everyday-English wording for the Thai reading's plain mode: no astrology terms,
// no Thai script. Each table mirrors a detailed table in texts.ts.
import type { ReukGroup } from 'suriyayatra'
import type { Body, DayPlanet } from './thai'

/** Each planet as the side of the person it stands for. */
export const PLAIN_BODY: Record<Body, { label: string; gift: string; watch: string }> = {
  sun: { label: 'pride', gift: 'self-respect and the courage to stand in front', watch: 'pride and clashes with people in charge' },
  moon: { label: 'feelings', gift: 'gentleness, imagination and a way of winning people over', watch: 'changing moods and worry' },
  mars: { label: 'drive', gift: 'bravery and the push to get things started', watch: 'rushing in and quarrels' },
  mercury: { label: 'thinking', gift: 'a quick mind and a way with words', watch: 'restlessness and changing your mind too often' },
  jupiter: { label: 'wisdom', gift: 'good judgement, generosity and help from wise people', watch: 'over-confidence and taking too much on' },
  venus: { label: 'love life', gift: 'charm, taste and a talent for making life pleasant', watch: 'overspending and being led by desire' },
  saturn: { label: 'staying power', gift: 'patience, discipline and results that last', watch: 'feeling weighed down or going it alone' },
  rahu: { label: 'ambition', gift: 'boldness and the nerve to go where others will not', watch: 'going too far and trouble from nowhere' },
  ketu: { label: 'intuition', gift: 'intuition and the ability to let go', watch: 'plans that change without warning' },
  uranus: { label: 'urge for change', gift: 'original ideas and the courage to break with the past', watch: 'sudden breaks and stubbornness' },
}

/** Life areas, long form. */
export const PLAIN_HOUSE: string[] = [
  'yourself and how your life goes overall',
  'money and what you own',
  'friends, brothers and sisters, short trips and keeping in touch',
  'home, family and property',
  'children, romance, fun and creative work',
  'daily work, rivals, debts and looking after yourself',
  'marriage, partners and agreements',
  'sudden changes, inheritance and private matters',
  'luck, teachers, faith and long journeys',
  'career, reputation and your place in the world',
  'income, rewards and wishes coming true',
  'spending, distant places and letting go',
]

/** Life areas, short form for lists (one idea each, so lists stay clear). */
export const PLAIN_AREA: string[] = [
  'yourself',
  'money',
  'friendships',
  'home life',
  'romance',
  'daily work',
  'marriage',
  'sudden changes',
  'luck',
  'career',
  'income',
  'spending',
]

export const PLAIN_DAY: Record<DayPlanet, { name: string; short: string; traits: string }> = {
  1: { name: 'Sunday', short: 'proud, dignified and independent', traits: 'proud, dignified and independent, natural leaders who keep their word' },
  2: { name: 'Monday', short: 'gentle, charming and sensitive', traits: 'gentle, charming and sensitive, with good memories and a feel for art' },
  3: { name: 'Tuesday', short: 'brave, hard-working and direct', traits: 'brave, hard-working and direct, quick to stand up for others' },
  4: { name: 'Wednesday', short: 'clever, talkative and sociable', traits: 'clever, talkative and sociable, quick learners with a head for trade' },
  8: { name: 'Wednesday evening', short: 'bold, ambitious and unconventional', traits: 'bold, ambitious and unconventional, hard to fool and drawn to the unusual' },
  5: { name: 'Thursday', short: 'wise, calm and principled', traits: 'wise, calm and principled, respected like teachers' },
  6: { name: 'Friday', short: 'charming, artistic and kind', traits: 'charming, artistic and kind, with good taste and a love of pleasure' },
  7: { name: 'Saturday', short: 'patient, serious and tough', traits: 'patient, serious and tough, building their lives by their own effort' },
}

/** Life chapters: what each one is about, and one practical tip. */
export const PLAIN_MAHA: Record<DayPlanet, { theme: string; tip: string }> = {
  1: { theme: 'recognition, standing and dealing with people in charge', tip: 'Keep your pride in check and share the credit.' },
  2: { theme: 'feelings, home, family and the public', tip: 'Look after your rest and your close bonds, and let ups and downs pass.' },
  3: { theme: 'action, competition and courage', tip: 'Take care on the road and count to ten before an argument.' },
  4: { theme: 'study, trade, travel, paperwork and friendships', tip: 'Read things carefully before you sign them.' },
  5: { theme: 'growth, learning, mentors and a good name', tip: 'Seek out people wiser than you and listen to them.' },
  6: { theme: 'love, money, art and comfort', tip: 'Enjoy it, but set yourself a spending limit.' },
  7: { theme: 'hard work, responsibility and slow building', tip: 'Be patient, because what you build now lasts.' },
  8: { theme: 'ambition, risk and sudden ups and downs', tip: 'Think twice before a big gamble or a tempting shortcut.' },
}

/** The Moon's star group, as instinct and luck. */
export const PLAIN_REUK: Record<ReukGroup, string> = {
  thalittho: 'You tend to start small and do well through thrift, so work that grows from little suits you',
  mahatthano: 'You have an instinct for money and trade, and gathering resources comes naturally',
  choro: 'You are quick and cunning, good at fast moves, so check the risks before you jump',
  phumipalo: 'You are drawn to property and stability, and to looking after others',
  thesatri: 'You are drawn to distant places and moving about, so work or trade abroad can suit you',
  thewi: 'You have charm and a feel for beauty and the arts, and people tend to favour you',
  phetchakhat: 'You can act firmly and cut cleanly when a hard decision is needed',
  racha: 'You have a natural air of authority and do well when you are in charge',
  samano: 'You are drawn to peace, learning and a quiet inner life',
}

/** "a, b and c" from a list. */
export const andList = (xs: string[]) => (xs.length <= 1 ? xs.join('') : `${xs.slice(0, -1).join(', ')} and ${xs[xs.length - 1]}`)
/** "a; b; c" text from texts.ts as "a, b and c". */
export const fromSemi = (x: string) => andList(x.split(/;\s*/))
