// The names of 六爻's parts in English: the five relatives (六親), the six
// spirits (六神) and the kinds of question with the line each one reads. They
// sit apart from the rules in liuyao.ts so that words.ts can read them without
// importing the rules, which import words.ts.

export type Relative = '父母' | '兄弟' | '子孫' | '妻財' | '官鬼'
export const RELATIVE_EN: Record<Relative, { en: string; means: string }> = {
  父母: { en: 'Parents', means: 'parents and elders, documents, contracts, a house or a car, study and news' },
  兄弟: { en: 'Siblings', means: 'brothers, sisters, friends and rivals; also spending and competition for money' },
  子孫: { en: 'Children', means: 'children and pets, joy and rest, medicine and cures; it holds off trouble' },
  妻財: { en: 'Wealth', means: 'money and goods, a wife or girlfriend, and things you own or have lost' },
  官鬼: { en: 'Officials and ghosts', means: 'a job, a boss or the law, a husband or boyfriend; also illness, worry and trouble' },
}

export type Spirit = '青龍' | '朱雀' | '勾陳' | '螣蛇' | '白虎' | '玄武'
export const SPIRIT_EN: Record<Spirit, string> = {
  青龍: 'Green Dragon: joy, kindness and good news',
  朱雀: 'Vermilion Bird: talk, papers, quarrels and gossip',
  勾陳: 'Hooked Array: land, slowness and things held up',
  螣蛇: 'Flying Serpent: worry, strange events and false alarms',
  白虎: 'White Tiger: force, injury, illness and mourning',
  玄武: 'Black Tortoise: secrets, theft and deceit',
}

export type YaoTopic = 'general' | 'career' | 'money' | 'love-woman' | 'love-man' | 'health' | 'study' | 'home' | 'children' | 'lost' | 'dispute' | 'travel'
export const YAO_TOPICS: { id: YaoTopic; en: string; use: Relative | '世'; why: string }[] = [
  { id: 'general', en: 'General question', use: '世', why: 'the world line 世 stands for you' },
  { id: 'career', en: 'Work, a job or promotion', use: '官鬼', why: '官鬼 is the job, the post and the boss' },
  { id: 'money', en: 'Money, a deal or a business', use: '妻財', why: '妻財 is money and goods' },
  { id: 'love-woman', en: 'Love or marriage: about a woman', use: '妻財', why: 'for a man asking about a woman, 妻財 is the partner' },
  { id: 'love-man', en: 'Love or marriage: about a man', use: '官鬼', why: 'for a woman asking about a man, 官鬼 is the partner' },
  { id: 'health', en: 'Health or an illness (your own)', use: '世', why: 'the world line 世 is you; 官鬼 is the illness and 子孫 the cure' },
  { id: 'study', en: 'An exam, a document or a contract', use: '父母', why: '父母 is papers, exams and news' },
  { id: 'home', en: 'A house, land or a car', use: '父母', why: '父母 is the roof over you and the vehicle that carries you' },
  { id: 'children', en: 'Children or pets', use: '子孫', why: '子孫 is children and animals in your care' },
  { id: 'lost', en: 'Something lost', use: '妻財', why: '妻財 is things you own' },
  { id: 'dispute', en: 'A dispute or a lawsuit', use: '世', why: 'the world line 世 is your side and the response line 應 the other side' },
  { id: 'travel', en: 'A journey', use: '世', why: 'the world line 世 is the traveller' },
]
