// Interpretation texts for the Vedic reading. Plain British English, with the
// Sanskrit term glossed the first time it appears.
import type { Graha } from './vedic.ts'

export const SIGN_TEXT: { element: string; quality: string; lagna: string; moon: string; sun: string }[] = [
  { element: 'fire', quality: 'movable', lagna: 'direct, quick to act and happiest when leading from the front. You meet life head-on, recover fast and dislike waiting', moon: 'emotionally quick and honest: feelings flare, are spoken and pass. You need independence and a challenge to feel alive', sun: 'a pioneering soul that wants to begin things and be first; the Sun is exalted here, so confidence and will are strong' },
  { element: 'earth', quality: 'fixed', lagna: 'steady, patient and sensual, with a calm presence. You build slowly and keep what you build', moon: 'content and loyal. Vrishabha is the Moon’s sign of exaltation, so feelings are stable, comfort-loving and generous. Security and good food matter', sun: 'a soul that seeks lasting value and beauty; steady effort brings recognition' },
  { element: 'air', quality: 'dual', lagna: 'curious, talkative and adaptable, with a young look and a busy mind. You learn by connecting people and ideas', moon: 'a restless, witty mind that needs conversation and variety; boredom is the enemy, and talking things through calms you', sun: 'a soul that shines through skill, writing, trade and clever ideas' },
  { element: 'water', quality: 'movable', lagna: 'caring, protective and moody like the tides, with strong ties to home and family. People feel looked after by you', moon: 'deeply feeling and nurturing: the Moon rules Karka, so emotions run strong and memory is long. Home is your refuge', sun: 'a soul that leads through care; the Sun here can feel less sure of itself in public and strongest at home' },
  { element: 'fire', quality: 'fixed', lagna: 'dignified, warm and generous, with natural authority. You want respect and give loyalty in return', moon: 'proud and warm-hearted: you need to be appreciated and to be at the centre of your own life', sun: 'a soul made to lead; the Sun rules Simha, so self-belief and presence are strong' },
  { element: 'earth', quality: 'dual', lagna: 'careful, modest and analytical, with an eye for detail and a wish to be useful. You improve whatever you touch', moon: 'a precise, worrying mind that calms down through order and service; you notice what others miss', sun: 'a soul that shines through skill, analysis and service' },
  { element: 'air', quality: 'movable', lagna: 'charming, fair-minded and sociable, with good taste. You seek balance and do your best work in partnership', moon: 'a mind that needs harmony and company; conflict unsettles you, and beauty restores you', sun: 'a soul that must learn to share the stage; the Sun is debilitated in Tula, so confidence grows through partnership rather than ego' },
  { element: 'water', quality: 'fixed', lagna: 'intense, private and determined, with great staying power. You see beneath the surface and keep your own counsel', moon: 'deep, guarded feelings: the Moon is debilitated in Vrishchika, so emotions are strong and can turn inward. Trust, once given, is total', sun: 'a soul drawn to research, healing and hidden power' },
  { element: 'fire', quality: 'dual', lagna: 'optimistic, frank and freedom-loving, drawn to big ideas, travel and teaching. You need a purpose bigger than yourself', moon: 'a hopeful, philosophical mind that needs space, meaning and honesty', sun: 'a soul that seeks truth and teaches it; principles guide you' },
  { element: 'earth', quality: 'movable', lagna: 'ambitious, practical and dutiful, often serious when young and lighter with age. You climb steadily', moon: 'a reserved, responsible heart: you show care by doing, and feel safest with a plan', sun: 'a soul that earns its place through work and discipline' },
  { element: 'air', quality: 'fixed', lagna: 'independent, idealistic and thoughtful, interested in groups, systems and the future. You go your own way', moon: 'a detached, humane mind: you care about people in general and need freedom in close ties', sun: 'a soul that works for the many; recognition comes through networks and causes' },
  { element: 'water', quality: 'dual', lagna: 'gentle, imaginative and compassionate, with a spiritual streak. You absorb the moods around you', moon: 'a dreamy, sensitive heart that feels everything; music, prayer and quiet restore you', sun: 'a soul drawn to service, art and the spiritual life' },
]

export const NAK_TEXT: { deity: string; symbol: string; gana: 'Deva' | 'Manushya' | 'Rakshasa'; text: string }[] = [
  { deity: 'the Ashwini Kumaras, the healing twins', symbol: "a horse's head", gana: 'Deva', text: 'quick, eager and helpful, with a healer’s touch. You like to start things and rescue people, and you move fast. Learn to finish as well as begin' },
  { deity: 'Yama, lord of restraint and death', symbol: 'the womb', gana: 'Manushya', text: 'strong-willed and able to carry heavy loads. You feel life intensely and handle birth-and-ending moments well. Your lesson is moderation' },
  { deity: 'Agni, the fire god', symbol: 'a razor or flame', gana: 'Rakshasa', text: 'sharp, honest and protective, with a cutting mind that separates true from false. You can be blunt; warmth makes your fire useful' },
  { deity: 'Brahma, the creator', symbol: 'an ox cart', gana: 'Manushya', text: 'attractive, artistic and fond of comfort and growth. Rohini was the Moon’s favourite star; you draw people and resources to you. Watch possessiveness' },
  { deity: 'Soma, the Moon god', symbol: "a deer's head", gana: 'Deva', text: 'gentle, curious and searching, always looking for the next idea or place. You are good at research and conversation, but can be restless' },
  { deity: 'Rudra, the storm god', symbol: 'a teardrop', gana: 'Manushya', text: 'thinking, probing and transforming: storms clear the air. You learn through upheaval and can be brilliant with technical or emotional problems' },
  { deity: 'Aditi, mother of the gods', symbol: 'a quiver of arrows', gana: 'Deva', text: 'kind, hopeful and resilient: you bounce back and come home again. Simple living and generosity suit you' },
  { deity: 'Brihaspati, teacher of the gods', symbol: "a cow's udder", gana: 'Deva', text: 'nourishing, dutiful and wise; Pushya is held to be the most auspicious nakshatra. You care for others and keep traditions alive' },
  { deity: 'the Nagas, the serpent beings', symbol: 'a coiled serpent', gana: 'Rakshasa', text: 'perceptive, persuasive and protective of your inner world. You read people well; use that insight kindly' },
  { deity: 'the Pitris, the ancestors', symbol: 'a royal throne', gana: 'Rakshasa', text: 'dignified, proud of your roots and drawn to authority. You honour lineage and want your work to last' },
  { deity: 'Bhaga, god of delight and fortune', symbol: 'the front legs of a bed', gana: 'Manushya', text: 'warm, creative and pleasure-loving, with a gift for relaxation and romance. Rest and enjoyment are part of your strength' },
  { deity: 'Aryaman, god of contracts and friendship', symbol: 'the back legs of a bed', gana: 'Manushya', text: 'reliable, generous and good at partnerships and agreements. People trust your word' },
  { deity: 'Savitar, the Sun’s creative power', symbol: 'an open hand', gana: 'Deva', text: 'skilful with the hands, clever and practical, with a light sense of humour. You make things happen' },
  { deity: 'Vishvakarma, the divine architect', symbol: 'a bright jewel', gana: 'Rakshasa', text: 'stylish, inventive and eye-catching, with a talent for design and making. You want what you build to be beautiful' },
  { deity: 'Vayu, the wind', symbol: 'a young shoot in the wind', gana: 'Deva', text: 'independent, flexible and diplomatic, with a gift for trade. You need freedom and grow best at your own pace' },
  { deity: 'Indra and Agni together', symbol: 'a triumphal arch', gana: 'Rakshasa', text: 'goal-driven and determined: once you choose a target you pursue it for years. Patience turns ambition into achievement' },
  { deity: 'Mitra, god of friendship', symbol: 'a lotus', gana: 'Deva', text: 'loyal, devoted and good at cooperation, often successful far from home. Friendship is your wealth' },
  { deity: 'Indra, king of the gods', symbol: 'an earring or umbrella', gana: 'Rakshasa', text: 'capable, protective and responsible, often the eldest in spirit. You take charge in a crisis; avoid carrying it all alone' },
  { deity: 'Nirriti, goddess of dissolution', symbol: 'a bunch of roots', gana: 'Rakshasa', text: 'searching for root causes, philosophical and able to start over from nothing. Endings clear the ground for you' },
  { deity: 'Apas, the waters', symbol: 'a fan', gana: 'Manushya', text: 'confident, persuasive and hard to defeat, with a youthful spirit. You inspire others to keep going' },
  { deity: 'the Vishvadevas, the universal gods', symbol: "an elephant's tusk", gana: 'Manushya', text: 'principled, steady and destined for lasting achievement; victories come late but stay. Integrity is your shield' },
  { deity: 'Vishnu, the preserver', symbol: 'an ear', gana: 'Deva', text: 'a good listener and learner, connected and well informed. You gain through study, advice and a good name' },
  { deity: 'the Eight Vasus, gods of abundance', symbol: 'a drum', gana: 'Rakshasa', text: 'rhythmic, generous and ambitious, with a talent for music and group work. Wealth and fame are possible' },
  { deity: 'Varuna, lord of the cosmic waters', symbol: 'an empty circle', gana: 'Rakshasa', text: 'independent, secretive and a natural healer or researcher. You need time alone to recharge' },
  { deity: 'Aja Ekapada, the one-footed goat', symbol: 'the front of a funeral cot', gana: 'Manushya', text: 'idealistic and intense, able to give everything to a cause. Balance passion with rest' },
  { deity: 'Ahir Budhnya, the serpent of the deep', symbol: 'the back of a funeral cot', gana: 'Manushya', text: 'calm, wise and self-controlled, with deep reserves. You become a pillar for others' },
  { deity: 'Pushan, the nourisher and guide', symbol: 'a fish or drum', gana: 'Deva', text: 'kind, protective and imaginative, a guide for travellers and the lost. Gentle and trusting; keep healthy boundaries' },
]

export const GANA_TEXT = { Deva: 'Deva gana (divine temperament): gentle and idealistic', Manushya: 'Manushya gana (human temperament): practical and balanced', Rakshasa: 'Rakshasa gana (fierce temperament): strong-willed and fearless' }

export const GRAHA_TEXT: Record<Graha, { karaka: string; strong: string; weak: string; dasha: string; mantra: string; colour: string; day: string; charity: string }> = {
  Sun: { karaka: 'soul, father, authority, vitality and government', strong: 'confidence, leadership and a good name', weak: 'doubts about self-worth, friction with authority or with the father, low energy', dasha: 'a period about status, recognition and responsibility, often linked to bosses, father or government; good for leading and for health routines', mantra: 'Om Suryaya Namah, or the Aditya Hridayam hymn, at sunrise', colour: 'red, copper and gold', day: 'Sunday', charity: 'wheat, jaggery or help for fathers and elders' },
  Moon: { karaka: 'mind, mother, emotions, public and nourishment', strong: 'a calm mind, popularity and care from others', weak: 'mood swings, worry and a need for reassurance', dasha: 'a period about home, mother, feelings and the public; travel, property and caring roles come forward', mantra: 'Om Chandraya Namah, or Om Som Somaya Namah', colour: 'white and silver', day: 'Monday', charity: 'rice, milk or water to those in need' },
  Mars: { karaka: 'energy, courage, siblings, land, surgery and sport', strong: 'drive, courage and the will to win', weak: 'anger, accidents from haste, quarrels', dasha: 'an energetic period for property, sport, technical work and bold moves; keep temper and speed in check', mantra: 'Om Mangalaya Namah, or the Hanuman Chalisa on Tuesdays', colour: 'red and coral', day: 'Tuesday', charity: 'red lentils or help to soldiers and labourers' },
  Mercury: { karaka: 'intellect, speech, trade, writing and youth', strong: 'quick learning, wit and business sense', weak: 'nervous strain, scattered thinking, trouble with contracts', dasha: 'a period of study, communication, trade and networking; good for writing, accounts and new skills', mantra: 'Om Budhaya Namah, or the Vishnu Sahasranama', colour: 'green', day: 'Wednesday', charity: 'green gram (mung beans) or books for students' },
  Jupiter: { karaka: 'wisdom, teachers, children, wealth and dharma (right living)', strong: 'good judgement, faith and protection', weak: 'poor advice, overconfidence, weight gain', dasha: 'a period of growth: learning, teaching, children, faith and finances; mentors appear', mantra: 'Om Gurave Namah, or Om Brihaspataye Namah', colour: 'yellow', day: 'Thursday', charity: 'yellow foods such as chickpeas or turmeric, or support for teachers' },
  Venus: { karaka: 'love, marriage, beauty, art, vehicles and comfort', strong: 'charm, love and a good life', weak: 'indulgence, relationship trouble, overspending', dasha: 'a period of relationships, art, comfort and wealth; marriages, homes and vehicles often come', mantra: 'Om Shukraya Namah, or prayer to Lakshmi on Fridays', colour: 'white and pastel shades', day: 'Friday', charity: 'white sweets, rice or clothes for women in need' },
  Saturn: { karaka: 'time, discipline, work, servants, old age and endurance', strong: 'patience, steadiness and lasting results', weak: 'delays, burdens, loneliness or fatigue', dasha: 'a long period of hard work and slow, solid results; responsibility grows and what you build lasts', mantra: 'Om Shanaye Namah, or the Hanuman Chalisa on Saturdays', colour: 'dark blue and black', day: 'Saturday', charity: 'sesame, oil or blankets for the poor and elderly' },
  Rahu: { karaka: 'ambition, foreign things, technology and the unconventional', strong: 'bold ambition and success in new or foreign fields', weak: 'confusion, obsession and restlessness', dasha: 'a period of big wants and sudden changes, foreign links and new technology; keep your values clear', mantra: 'Om Rahave Namah, or prayer to Durga', colour: 'smoky grey and dark blue', day: 'Saturday', charity: 'help for outcasts and animals, black sesame' },
  Ketu: { karaka: 'detachment, spirituality, past skills and liberation', strong: 'insight, spiritual depth and hidden talent', weak: 'loss of direction, sudden endings, feeling cut off', dasha: 'a period of letting go and turning inward; research, spirituality and simplifying life go well', mantra: 'Om Ketave Namah, or prayer to Ganesha', colour: 'grey and earthy browns', day: 'Tuesday', charity: 'blankets, or food for dogs and the needy' },
}

export const HOUSE_TEXT: { sa: string; en: string; themes: string }[] = [
  { sa: 'Tanu', en: 'self', themes: 'body, health, character and the direction of life' },
  { sa: 'Dhana', en: 'wealth', themes: 'savings, family, speech and food' },
  { sa: 'Sahaja', en: 'courage', themes: 'siblings, effort, short journeys, skills and communication' },
  { sa: 'Sukha', en: 'happiness', themes: 'mother, home, property, vehicles and inner peace' },
  { sa: 'Putra', en: 'children', themes: 'children, intelligence, creativity, study and past merit' },
  { sa: 'Ari', en: 'enemies', themes: 'illness, debts, rivals, daily work and service' },
  { sa: 'Kalatra', en: 'partner', themes: 'marriage, partnerships, clients and public dealings' },
  { sa: 'Ayu', en: 'longevity', themes: 'long life, sudden events, hidden matters, research and inheritance' },
  { sa: 'Dharma', en: 'fortune', themes: 'luck, father, teachers, faith, higher learning and long journeys' },
  { sa: 'Karma', en: 'career', themes: 'career, status, action and reputation' },
  { sa: 'Labha', en: 'gains', themes: 'income, gains, friends, elder siblings and hopes' },
  { sa: 'Vyaya', en: 'loss', themes: 'expenses, sleep, foreign lands, retreat and spiritual release' },
]

/** What it means for the lord of a house to sit in each house, in a few words. */
export const PLACEMENT_TONE: string[] = [
  'in the 1st, so these matters are central to who you are and come through your own effort',
  'in the 2nd, linking these matters to money, family and speech',
  'in the 3rd, so these matters need courage and effort, and grow with time',
  'in the 4th, a kendra, linking these matters to home, mother and peace of mind',
  'in the 5th, a trikona of fortune, so these matters are blessed by intelligence and past merit',
  'in the 6th, a house of struggle, so these matters come through service, competition and overcoming obstacles',
  'in the 7th, a kendra, linking these matters to partners and the public',
  'in the 8th, a hidden house, so these matters bring sudden changes and depth, and reward research',
  'in the 9th, the best trikona, so these matters are supported by luck, teachers and faith',
  'in the 10th, the strongest kendra, so these matters show in your career and public life',
  'in the 11th, the house of gains, so these matters bring income and helpful friends',
  'in the 12th, the house of loss and release, so these matters involve expense, distance, foreign places or spiritual life',
]

export const PARTNER_STYLE = ['direct and spirited', 'steady and sensual', 'witty and curious', 'caring and protective', 'proud and warm-hearted', 'careful and helpful', 'charming and fair-minded', 'intense and private', 'frank and adventurous', 'ambitious and dutiful', 'independent and idealistic', 'gentle and imaginative']

export const DIGNITY_EN: Record<string, string> = {
  exalted: 'exalted (uchcha, at its strongest)',
  moolatrikona: 'in moolatrikona (its office sign, very strong)',
  'own sign': 'in its own sign (swakshetra, comfortable and strong)',
  'great friend': "in a great friend's sign",
  friend: "in a friend's sign",
  neutral: 'in a neutral sign',
  enemy: "in an enemy's sign",
  'great enemy': "in a great enemy's sign",
  debilitated: 'debilitated (neecha, at its weakest)',
}

export const TITHI_GROUP = ['Nanda (joy)', 'Bhadra (welfare)', 'Jaya (victory)', 'Rikta (empty)', 'Purna (full)']
export const TITHI_GROUP_TEXT = [
  'good for celebrations, art and pleasant beginnings',
  'good for health, buying and steady work',
  'good for overcoming rivals, legal matters and bold action',
  'traditionally avoided for new beginnings, but good for clearing, cutting and finishing',
  'complete and auspicious, good for most undertakings',
]

export const VARA_TEXT = ['the Sun’s day, for authority and health', 'the Moon’s day, for home and feelings', 'Mars’s day, for courage and physical work', 'Mercury’s day, for study and trade', 'Jupiter’s day, for learning and blessings', 'Venus’s day, for love and the arts', 'Saturn’s day, for duty and patience']

export const YOGA_GLOSS = [
  'support', 'love', 'long life', 'good fortune', 'splendour', 'great danger', 'good deeds', 'steadiness', 'spear', 'knot', 'growth', 'constancy', 'beating', 'joy',
  'thunderbolt', 'success', 'calamity', 'comfort', 'obstacle', 'auspicious', 'accomplished', 'achievable', 'blessed', 'bright', 'creator', 'chief', 'discord',
]

export const KARANA_GLOSS: Record<string, string> = {
  Bava: 'good for steady, lasting work', Balava: 'good for learning and charity', Kaulava: 'good for friendship and social ties', Taitila: 'good for home and property',
  Garaja: 'good for farming and building', Vanija: 'good for trade and deals', Vishti: 'Bhadra, traditionally avoided for new beginnings',
  Shakuni: 'good for medicine and strategy', Chatushpada: 'good for dealing with animals and land', Naga: 'fixed and harsh, for firm or difficult tasks', Kimstughna: 'good for auspicious and charitable acts',
}

export const SADE_SATI_TEXT: Record<number, string> = {
  12: 'the rising phase, when Saturn is in the 12th from your Moon: expenses, sleep and a sense of pressure building; a time to clear and prepare',
  1: 'the peak phase, when Saturn passes over your Moon sign: the mind feels heavy and life asks for maturity; health and patience need care, and real character is built',
  2: 'the setting phase, when Saturn is in the 2nd from your Moon: family, money and speech are tested, and the rewards of the earlier effort begin to show',
}

export const SPECIAL_TEXT: Record<string, string> = {
  Ekadashi: 'the 11th lunar day, sacred to Vishnu and kept as a fast by many Hindus (marked here by the sunrise rule; Vaishnava calendars can differ by a day)',
  Purnima: 'full moon day: good for worship, charity and completion',
  Amavasya: 'new moon day: for remembering ancestors; avoided for new beginnings',
  Sankranti: 'the Sun enters a new sidereal sign: a day for charity and bathing in sacred water',
  Pradosha: 'Trayodashi at sunset: the evening twilight is sacred to Shiva',
}
