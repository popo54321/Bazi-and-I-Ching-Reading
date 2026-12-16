import type { Point, Sign } from '../../astro/ephemeris.ts'

export const SIGN_TEXT: Record<Sign, { keywords: string; profile: string; gift: string; shadow: string }> = {
  Aries: { keywords: 'bold, direct, pioneering', profile: 'You meet life head on. You like to start things, act fast and lead by doing, and you are at your best with a challenge in front of you.', gift: 'courage, energy and honesty', shadow: 'impatience, temper and dropping things once the thrill fades' },
  Taurus: { keywords: 'steady, sensual, loyal', profile: 'You build slowly and well. Comfort, beauty and security matter to you, and once you commit you hold on through anything.', gift: 'patience, reliability and a good eye for value', shadow: 'stubbornness, resistance to change and possessiveness' },
  Gemini: { keywords: 'curious, quick, talkative', profile: 'Your mind never stops. You collect ideas, people and skills, and you are happiest when there is something new to learn or discuss.', gift: 'wit, adaptability and a gift for words', shadow: 'restlessness, scattered focus and saying what people want to hear' },
  Cancer: { keywords: 'caring, protective, intuitive', profile: 'You lead with feeling. Home, family and the people you belong to come first, and you read moods before words are spoken.', gift: 'empathy, memory and fierce loyalty', shadow: 'moodiness, holding on to hurt and retreating into your shell' },
  Leo: { keywords: 'warm, proud, creative', profile: 'You shine. You want to create, to be seen and to make others feel special, and you bring warmth and drama wherever you go.', gift: 'generosity, confidence and loyalty', shadow: 'pride, needing praise and taking criticism personally' },
  Virgo: { keywords: 'precise, helpful, analytical', profile: 'You notice what others miss. You like to improve things, serve a purpose and get the details right.', gift: 'skill, care and practical intelligence', shadow: 'worry, perfectionism and being hard on yourself' },
  Libra: { keywords: 'fair, charming, relational', profile: 'You seek balance and partnership. Fairness, beauty and good relationships matter to you, and you see every side of a question.', gift: 'diplomacy, taste and grace', shadow: 'indecision, people-pleasing and avoiding conflict' },
  Scorpio: { keywords: 'intense, deep, private', profile: 'You go all the way down. You want truth, depth and real bonds, and you have the strength to transform yourself after any loss.', gift: 'focus, loyalty and insight into people', shadow: 'jealousy, secrecy and holding grudges' },
  Sagittarius: { keywords: 'free, optimistic, philosophical', profile: 'You look for meaning and adventure. Travel, learning and big ideas feed you, and you speak your mind.', gift: 'humour, faith and a broad view', shadow: 'overpromising, tactlessness and restlessness' },
  Capricorn: { keywords: 'ambitious, disciplined, responsible', profile: 'You play the long game. You build structures that last and earn respect through work, and you grow stronger with age.', gift: 'discipline, realism and dependability', shadow: 'coldness, pessimism and putting work before feeling' },
  Aquarius: { keywords: 'original, independent, humane', profile: 'You think ahead of your time. You value freedom, friendship and ideals, and you see the system behind the situation.', gift: 'originality, fairness and vision', shadow: 'detachment, stubborn ideas and keeping people at arm’s length' },
  Pisces: { keywords: 'imaginative, compassionate, spiritual', profile: 'You feel everything. You are drawn to art, music, healing and the unseen, and your empathy has few limits.', gift: 'compassion, imagination and intuition', shadow: 'escapism, vagueness and losing yourself in others' },
}

export const POINT_TEXT: Record<Point | 'Ascendant' | 'Midheaven', { role: string; asks: string }> = {
  Sun: { role: 'your core self and purpose', asks: 'what makes you feel alive and who you are becoming' },
  Moon: { role: 'your emotions and needs', asks: 'what makes you feel safe and how you react' },
  Mercury: { role: 'your mind and communication', asks: 'how you think, learn and speak' },
  Venus: { role: 'love, beauty and values', asks: 'what you find beautiful, how you love and what you value' },
  Mars: { role: 'drive, desire and anger', asks: 'how you go after what you want and how you fight' },
  Jupiter: { role: 'growth, luck and belief', asks: 'where life opens up and where you find meaning' },
  Saturn: { role: 'discipline, limits and maturity', asks: 'where you must work hard and where you earn mastery' },
  Uranus: { role: 'freedom and sudden change', asks: 'where you rebel and innovate' },
  Neptune: { role: 'dreams, ideals and spirituality', asks: 'where you dissolve boundaries, for inspiration or confusion' },
  Pluto: { role: 'power and transformation', asks: 'where you face crisis and rebirth' },
  Node: { role: 'your life direction (North Node)', asks: 'the growth your life is pulling you toward' },
  Lilith: { role: 'your raw, untamed side (Black Moon Lilith)', asks: 'what you refuse to give up to please others' },
  Ascendant: { role: 'your outer manner and first impression', asks: 'how you meet the world and how others first see you' },
  Midheaven: { role: 'your public path and calling', asks: 'what you are known for and the career you grow into' },
}

export const HOUSE_TEXT = [
  'self, body and appearance',
  'money, possessions and self-worth',
  'communication, siblings, neighbours and short trips',
  'home, family, roots and the private self',
  'creativity, romance, children and play',
  'daily work, health and routines',
  'partnership, marriage and open rivals',
  'shared money, intimacy, crisis and rebirth',
  'travel, higher learning, belief and publishing',
  'career, reputation and ambition',
  'friends, groups, hopes and networks',
  'solitude, the unconscious, endings and hidden help',
]

export const ASPECT_TEXT: Record<string, string> = {
  Conjunction: 'are fused: they act together as one strong force',
  Opposition: 'pull in opposite directions; balance comes through awareness and relationships',
  Trine: 'flow together easily, a natural talent that can be taken for granted',
  Square: 'clash and create pressure, a source of drive and growth through effort',
  Sextile: 'support each other, an opportunity that rewards effort',
  Quincunx: 'do not understand each other and need constant small adjustments',
}

export const ELEMENT_TEXT: Record<string, { high: string; low: string }> = {
  Fire: { high: 'Lots of Fire: enthusiasm, courage and the urge to act and inspire.', low: 'Little Fire: you may need to build confidence and spontaneity on purpose, or let others supply the spark.' },
  Earth: { high: 'Lots of Earth: practical, grounded and focused on real results.', low: 'Little Earth: routines, budgets and the body need deliberate attention.' },
  Air: { high: 'Lots of Air: ideas, conversation and connecting people.', low: 'Little Air: step back to see the bigger picture and put feelings into words.' },
  Water: { high: 'Lots of Water: deep feeling, intuition and empathy.', low: 'Little Water: emotions may be hard to read; make time to feel rather than fix.' },
}

export const MODALITY_TEXT: Record<string, string> = {
  Cardinal: 'Mostly Cardinal: you start things and take the initiative.',
  Fixed: 'Mostly Fixed: you persevere, finish and hold your ground.',
  Mutable: 'Mostly Mutable: you adapt, learn and change course easily.',
}

export const DIGNITY_TEXT: Record<string, string> = {
  domicile: 'at home in this sign, so it works strongly and naturally',
  exaltation: 'exalted here, at its most admired and effective',
  detriment: 'in detriment here, so it works in an unusual way and needs conscious handling',
  fall: 'in fall here, so its themes take extra effort and bring hard-won wisdom',
}
