import type { Palace, Relation, Star } from './ninestar.ts'

export interface StarText {
  nature: string
  strengths: string
  watch: string
  work: string
  love: string
  body: string
  image: string
}

/** Character of each star as the main (year) star. */
export const STAR_TEXT: Record<Star, StarText> = {
  1: {
    image: 'water flowing in the dark of winter, finding its way round every obstacle',
    nature: 'quiet, adaptable and deeper than people first think. You fit into any group like water into a cup, yet keep your own thoughts hidden',
    strengths: 'patience, a calm head in trouble, good judgement of people and a gift for slowly building trust',
    watch: 'worry, secrecy and going with the flow for too long; you can sink into low moods when alone',
    work: 'roles that need tact and staying power: research, counselling, finance, trade, anything behind the scenes',
    love: 'loyal and sensual, but slow to open up; you need a partner who earns your trust over time',
    body: 'kidneys, bladder and the cold; keep warm and rest enough',
  },
  2: {
    image: 'the open field that receives the seed and feeds everyone',
    nature: 'kind, steady and supportive. You do your best work helping others shine and you rarely give up on a task',
    strengths: 'hard work, care, reliability and a talent for finishing what others start',
    watch: 'self-sacrifice, slow decisions and worrying about details; taking the lead can feel uncomfortable',
    work: 'support roles, management of people, teaching, property, food and care work',
    love: 'devoted and nurturing; you show love through what you do rather than words',
    body: 'stomach and digestion; eat at regular times',
  },
  3: {
    image: 'thunder in early spring and the young shoot breaking out of the ground',
    nature: 'lively, quick and outspoken. You start things with great energy and say what you think',
    strengths: 'drive, optimism, new ideas and the courage to act first',
    watch: 'speaking before thinking, impatience and leaving projects half done',
    work: 'starting things up, sales, media, music, technology and anything fast-moving',
    love: 'warm and direct; you fall quickly and need a partner who enjoys your energy',
    body: 'liver, nerves and throat; avoid overdoing it',
  },
  4: {
    image: 'the wind that carries scent and seeds far and wide',
    nature: 'gentle, sociable and easy to like. You connect people and smooth the way for deals',
    strengths: 'charm, trustworthiness, good manners and a talent for networking',
    watch: 'indecision, being swayed by others and saying yes to too much',
    work: 'trade, travel, communications, matchmaking, any business built on relationships',
    love: 'romantic and considerate; you need harmony and dislike harsh words',
    body: 'breathing and intestines; fresh air helps',
  },
  5: {
    image: 'the centre of the square, where everything begins and ends',
    nature: 'strong-willed, proud and all-or-nothing. You attract people and tend to end up in charge',
    strengths: 'great energy, leadership, resilience and the power to rebuild after a fall',
    watch: 'stubbornness, wanting control and swinging between big success and big loss',
    work: 'leadership, running your own business, politics, anything with high stakes',
    love: 'protective and generous, but you need to give your partner room',
    body: 'digestion and general strength; avoid extremes',
  },
  6: {
    image: 'the clear sky of heaven, strong and moving without rest',
    nature: 'principled, proud and hard-working. You set high standards and like to lead from the front',
    strengths: 'integrity, a sense of duty, ambition and the respect of others',
    watch: 'pride, stubbornness and finding it hard to ask for help or admit a mistake',
    work: 'leadership, government, large companies, law, finance and engineering',
    love: 'faithful and responsible, but you can seem distant; show your feelings more',
    body: 'head, lungs and bones; watch overwork',
  },
  7: {
    image: 'the still lake at harvest time, reflecting joy',
    nature: 'charming, witty and good with words. You enjoy life and draw people around you',
    strengths: 'eloquence, social ease, a sense of fun and an eye for beauty and money',
    watch: 'spending, gossip and losing interest once the fun stops',
    work: 'sales, speaking, entertainment, food and drink, finance and beauty',
    love: 'playful and affectionate; you need fun and good talk in a partner',
    body: 'mouth, teeth and lungs; enjoy food and drink in moderation',
  },
  8: {
    image: 'the mountain, still and solid, where one season ends and the next begins',
    nature: 'steady, careful and patient. You save, plan and build slowly towards a big goal',
    strengths: 'persistence, prudence, good sense with money and the ability to turn a setback into a fresh start',
    watch: 'stubbornness, holding on too tightly and sudden changes of direction after long stillness',
    work: 'property, banking, building, family business, anything that grows over many years',
    love: 'loyal and family-minded; you show love through security',
    body: 'joints, back and lymph; stay active',
  },
  9: {
    image: 'the sun at midsummer, bright, warm and seen by everyone',
    nature: 'bright, passionate and artistic. You notice beauty, think fast and want recognition',
    strengths: 'intelligence, style, insight and a gift for inspiring people',
    watch: 'vanity, quick temper and burning out after a bright start',
    work: 'design, the arts, fashion, publishing, teaching, law and anything in the public eye',
    love: 'passionate and romantic, but you need admiration; cool quarrels quickly',
    body: 'heart, eyes and blood pressure; keep calm',
  },
}

/** Whether a year or month with your star in this palace is good, mixed or hard (a rule, the same in every language). */
export const PALACE_TONE: Record<Palace, 'favourable' | 'mixed' | 'challenging'> = {
  C: 'mixed', NW: 'favourable', W: 'favourable', NE: 'mixed', S: 'mixed', N: 'challenging', SW: 'mixed', E: 'favourable', SE: 'favourable',
}

/** What it means when your star sits in a palace for a year or month. */
export const PALACE_THEME: Record<Palace, { name: string; tone: 'favourable' | 'mixed' | 'challenging'; text: string }> = {
  C: { name: 'Centre (八方塞がり)', tone: 'mixed', text: 'a turning point. You are hemmed in on every side, so big moves are risky, but it is a good time to look inward and finish what has been building. Keep steady and avoid starting large ventures' },
  NW: { name: 'North-west (乾宮)', tone: 'favourable', text: 'a busy, productive time. Work grows, people above you notice, and effort pays. Watch out for overwork' },
  W: { name: 'West (兌宮)', tone: 'favourable', text: 'harvest and enjoyment. Money comes in, social life is lively and romance is likely. Keep spending and indulgence under control' },
  NE: { name: 'North-east (艮宮)', tone: 'mixed', text: 'change. Jobs, homes and plans may shift, and old matters end so new ones can begin. Use it to reset rather than hold on' },
  S: { name: 'South (離宮)', tone: 'mixed', text: 'fame and exposure. You are seen, both good and bad, and secrets come out. Good for recognition, bad for disputes; stay honest' },
  N: { name: 'North (坎宮)', tone: 'challenging', text: 'rest and the lowest point of the cycle. Energy is low and progress is slow, so rest, study and plan. Good for quiet romance and inner work' },
  SW: { name: 'South-west (坤宮)', tone: 'mixed', text: 'groundwork. Results come slowly, so lay foundations, support others and work steadily. Good for health routines and family' },
  E: { name: 'East (震宮)', tone: 'favourable', text: 'new starts. Energy rises, plans move and your voice is heard. Act on your ideas, but think before you speak' },
  SE: { name: 'South-east (巽宮)', tone: 'favourable', text: 'growth, trust and connections. Deals, travel, partnership and marriage are favoured; your reputation spreads' },
}

/** Inner nature from the 傾斜 (tilt) palace. */
export const KEISHA_TEXT: Record<Palace, string> = {
  C: '',
  N: '坎宮傾斜: inside you are thoughtful, private and quietly persistent. You need time alone and you understand people\'s hidden feelings',
  SW: '坤宮傾斜: inside you are caring and hard-working, happiest when useful. You build slowly and rarely give up',
  E: '震宮傾斜: inside you are quick, eager and outspoken. You need action and new things to stay happy',
  SE: '巽宮傾斜: inside you are gentle, sociable and diplomatic. You value trust and harmony and dislike conflict',
  NW: '乾宮傾斜: inside you are proud and principled with a strong sense of duty. You want to lead and to be respected',
  W: '兌宮傾斜: inside you are warm, playful and pleasure-loving. Talk, food and friends recharge you',
  NE: '艮宮傾斜: inside you are steady and careful, with strong views. You change direction rarely, but completely when you do',
  S: '離宮傾斜: inside you are bright, sensitive and quick to feel. You care about beauty, ideas and being recognised',
}

export const RELATION_TEXT: Record<Relation, string> = {
  same: 'the same element: you understand each other easily, but can share the same blind spots',
  'supports-you': 'their element feeds yours: they help and support you',
  'you-support': 'your element feeds theirs: you give to them, which feels good but can tire you',
  'you-control': 'your element controls theirs: you lead, and need to be careful not to dominate',
  'controls-you': 'their element controls yours: they can press on you, so expect friction or lessons',
}

export const ROKUYO_TEXT: Record<string, { en: string; text: string }> = {
  大安: { en: 'great peace', text: 'lucky all day; the favourite day for weddings, openings and moving' },
  赤口: { en: 'red mouth', text: 'unlucky except around noon (11 to 13); avoid fire, knives and quarrels' },
  先勝: { en: 'first wins', text: 'lucky in the morning, unlucky in the afternoon; act early' },
  友引: { en: 'pulling friends', text: 'good in the morning and evening, bad at noon; good for celebrations, avoided for funerals' },
  先負: { en: 'first loses', text: 'unlucky in the morning, fine in the afternoon; keep quiet and wait' },
  仏滅: { en: 'Buddha\'s death', text: 'the least lucky day; avoid celebrations and new starts' },
}

export const MARK_TEXT: Record<string, { en: string; good: boolean; text: string }> = {
  天赦日: { en: 'heaven\'s pardon', good: true, text: 'the luckiest day of the calendar, a few times a year; anything started today goes well' },
  一粒万倍日: { en: 'one grain becomes ten thousand', good: true, text: 'what you start grows many times; good for opening, saving, buying a wallet, but borrowing also grows' },
  寅の日: { en: 'tiger day', good: true, text: 'money that goes out comes back; good for travel and buying' },
  巳の日: { en: 'snake day', good: true, text: 'day of Benzaiten, goddess of money and the arts; good for money, music and learning' },
  己巳の日: { en: 'earth-snake day', good: true, text: 'the strongest snake day, once every 60 days; very lucky for money' },
  不成就日: { en: 'day of no success', good: false, text: 'what you start does not come to anything; avoid new starts and contracts' },
  三隣亡: { en: 'ruin of three neighbours', good: false, text: 'avoided for building work and moving house' },
}

export const ELEMENT_EN: Record<string, string> = { water: 'Water', earth: 'Earth', wood: 'Wood', metal: 'Metal', fire: 'Fire' }
