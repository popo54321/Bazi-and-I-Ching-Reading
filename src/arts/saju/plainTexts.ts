// Everyday-English texts for the Saju reading's plain mode: no Korean terms, no jargon.
import type { PillarKey } from '../bazi/pillars.ts'
import type { Structure } from '../bazi/strength.ts'
import type { Verdict } from '../bazi/flow.ts'
import type { Element, Stem, TenGod } from '../../core/ganzhi/index.ts'

/** The person's core image and a short trait, in everyday words. */
export const STEM_PLAIN: Record<Stem, { image: string; trait: string; watch: string }> = {
  甲: { image: 'a tall tree', trait: 'upright and always reaching to grow', watch: 'You can be stubborn, so stay open to advice and change.' },
  乙: { image: 'climbing flowers and vines', trait: 'adaptable and hardy', watch: "You may bend too far to keep the peace, so decide what you won't give up." },
  丙: { image: 'the sun', trait: 'warm, open and generous', watch: 'You can promise too much or burn out, so pace yourself.' },
  丁: { image: 'a candle flame', trait: 'thoughtful and caring', watch: 'Your mood can flicker with your surroundings, so protect your energy and share your worries.' },
  戊: { image: 'a mountain', trait: 'solid and dependable', watch: "You can get set in your views, so don't let calm turn into standing still." },
  己: { image: 'rich garden soil', trait: 'nurturing and practical', watch: 'You can take on too much, so set limits before you wear yourself out.' },
  庚: { image: 'raw iron', trait: 'direct and courageous', watch: 'You can come across as blunt, so soften the delivery when it matters.' },
  辛: { image: 'a polished jewel', trait: 'refined and self-respecting', watch: 'Criticism can sting and you may chase perfection, so go easy on yourself.' },
  壬: { image: 'the open sea', trait: 'clever and free-spirited', watch: 'You can get restless or scattered, so give your energy clear goals.' },
  癸: { image: 'gentle rain', trait: 'intuitive and imaginative', watch: 'You can keep things to yourself or lose heart, so trust your instincts and speak up.' },
}

/** Each element as an everyday kind of energy. */
export const ELEMENT_PLAIN: Record<Element, { word: string; gist: string }> = {
  Wood: { word: 'wood', gist: 'growth, learning and fresh starts' },
  Fire: { word: 'fire', gist: 'warmth, passion and being seen' },
  Earth: { word: 'earth', gist: 'stability, routine and keeping promises' },
  Metal: { word: 'metal', gist: 'structure, clear rules and firm decisions' },
  Water: { word: 'water', gist: 'rest, reflection and going with the flow' },
}
/** A short body link for each energy, for the plain health note. */
export const BODY_PLAIN: Record<Element, string> = {
  Wood: 'liver and eyes',
  Fire: 'heart and circulation',
  Earth: 'stomach and digestion',
  Metal: 'lungs and skin',
  Water: 'kidneys and bones',
}
export const energy = (e: Element) => `${ELEMENT_PLAIN[e].word} energy, meaning ${ELEMENT_PLAIN[e].gist}`

/** The five groups of influences, in everyday words. */
export const GROUP_PLAIN: Record<Structure, { name: string; heavy: string; none: string; work: string; money: string }> = {
  Companion: {
    name: 'independence and friendship',
    heavy: 'Independence is the loudest note in your make-up. You are loyal to friends and like to answer to yourself, but may resist taking orders.',
    none: 'You may lack backup and push on alone, so teams and partners help more than you think.',
    work: 'running your own show, sales against targets, sport, or any role where you answer to yourself',
    money: 'Keep money and friendship separate, and think twice before lending or co-signing for anyone.',
  },
  Output: {
    name: 'self-expression and creativity',
    heavy: 'Self-expression is the loudest note in your make-up. You are inventive and quick to speak, and you need an outlet for your talent.',
    none: 'You may keep your ideas to yourself, so practise showing your work and speaking up.',
    work: 'creative, technical or teaching work, food and hospitality, or anything where skill becomes a product',
    money: 'Your income tends to follow your skill: the more you make and show, the more you earn.',
  },
  Wealth: {
    name: 'practical results and money sense',
    heavy: 'Practical results are the loudest note in your make-up. You have an eye for opportunity and are good with resources and people.',
    none: 'Money and practical results matter less to you than ideas or people, so budgeting is a skill worth learning.',
    work: 'business, finance, trading, sales or looking after budgets',
    money: 'You have a natural sense for money, so the real task is keeping it rather than finding it.',
  },
  Influence: {
    name: 'duty and reputation',
    heavy: 'Duty and reputation are the loudest notes in your make-up. You respect rules and take responsibility seriously, though pressure can weigh on you.',
    none: 'You prefer freedom to hierarchy, so discipline has to come from within.',
    work: 'public service, large organisations, law, management or any role with a clear title and structure',
    money: 'Steady income tends to come through a salaried role and a good reputation.',
  },
  Resource: {
    name: 'learning and support',
    heavy: 'Learning and support are the loudest notes in your make-up. You are thoughtful and well backed, but can overthink or wait too long to start.',
    none: 'You learn by doing rather than by study, and rely on yourself more than on mentors.',
    work: 'teaching, research, writing, counselling, or any role that rewards knowledge and qualifications',
    money: 'Money tends to come through qualifications, property and the backing of organisations.',
  },
}

/** The themes each of the ten influences brings, in everyday words. */
export const GOD_PLAIN: Record<TenGod, string> = {
  比肩: 'independence and standing on your own feet',
  劫财: 'competition, bold moves and money that comes and goes',
  食神: 'talent, enjoyment and steady creative work',
  伤官: 'speaking out, new ideas and breaking old habits',
  偏财: 'business chances, deals and travel',
  正财: 'steady pay, saving and careful planning',
  七杀: 'pressure, challenge and tests of nerve',
  正官: 'responsibility, titles, rules and reputation',
  偏印: 'unusual knowledge, intuition and specialist skills',
  正印: 'study, paperwork, qualifications and support from others',
}

/** The kind of partner the chart points to. */
export const PARTNER_PLAIN: Record<TenGod, string> = {
  比肩: 'a partner who feels like a friend and an equal, though you may sometimes compete',
  劫财: 'a lively, strong-willed partner, so keep money matters clear between you',
  食神: 'an easy-going, caring partner and a comfortable home',
  伤官: 'a clever, outspoken partner, so kind words matter at home',
  偏财: 'a sociable, generous partner and an active, outgoing life together',
  正财: 'a sensible partner who is good at running a home and a budget',
  七杀: 'a forceful, dynamic partner and a strong bond that can feel intense',
  正官: 'a responsible, steady partner who brings order to life',
  偏印: 'an unusual, independent-minded partner, so give each other room',
  正印: 'a nurturing, supportive partner who feels like family early on',
}

/** The person's energy style, from where they sit in the twelve-stage cycle. */
export const STAGE_PLAIN: Record<string, string> = {
  长生: 'You come across as fresh and curious, and people tend to welcome you.',
  沐浴: 'You have a restless, attractive streak that loves new tastes and change, so build in some stability.',
  冠带: 'You are ambitious and like to look the part, and recognition matters to you.',
  临官: 'You stand on your own feet and work best when trusted to get on with it.',
  帝旺: "You have a strong will and natural leadership, so watch that you don't push too hard.",
  衰: 'You come across as mature and careful, better at advising than charging ahead.',
  病: 'You are sensitive and caring, with a big imagination, so guard your energy.',
  死: 'You are quiet and deep, at your best when you focus on one thing and do it well.',
  墓: 'You are careful with what you have, with a talent for research and keeping things safe.',
  绝: 'You can change direction suddenly and start afresh more easily than most.',
  胎: 'You are full of plans and new ideas, and do best with some protection while they grow.',
  养: 'You grow slowly and safely, and others tend to help you along.',
}

/** The part of life each of the four birth times stands for. */
export const AREA_PLAIN: Record<PillarKey, string> = {
  year: 'your family background',
  month: 'your working life',
  day: 'your personal life',
  hour: 'your plans for later life',
}

/** Special signs, in everyday words. */
export const SPECIAL_PLAIN: Record<string, string> = {
  천을귀인: 'You have a helper sign: people tend to turn up when you need them, so do ask for help.',
  문창귀인: 'You learn quickly and have a gift for writing and exams.',
  양인살: 'You have real drive and courage, with a fierce temper at times, so take extra care on the road.',
  백호살: 'You carry strong, intense energy that suits demanding, precise work, so take sensible care with safety.',
  괴강살: 'You have a commanding will and a sharp mind, so leave room for give and take with a partner.',
  귀문관살: 'You have sharp intuition and nervous energy, so a steady routine and good sleep keep you balanced.',
  원진살: 'Small irritations can build up with someone close, so patience and a little space help.',
  홍염살: 'You have a warm charm that draws people in.',
  현침살: 'You have a sharp mind and a sharp tongue, and a gift for fine, precise work.',
}

/** Which order to mention special signs in: helpful ones first. */
export const SPECIAL_ORDER = ['천을귀인', '문창귀인', '홍염살', '현침살', '괴강살', '양인살', '백호살', '귀문관살', '원진살']

/** Signs among the twelve yearly stars worth a plain mention. */
export const TWELVE_PLAIN: Record<string, string> = {
  역마살: 'You have a travelling streak: trips, moves and work with movement keep you fresh.',
  화개살: 'You have a quiet artistic or spiritual side that enjoys study and time alone.',
  연살: 'You have natural charm and style that draws people to you.',
}

/** What two parts of life meeting in tension tends to bring. */
export const TENSION_PLAIN: Record<string, string> = {
  충: 'moves and changes of direction',
  천간충: 'clashing choices',
  형: 'hard lessons that make you tougher',
  삼형: 'hard lessons that make you tougher',
  자형: 'being too hard on yourself',
  파: 'plans that need mending',
  해: 'small misunderstandings',
  원진: 'love-hate moments that need patience',
}

export const VERDICT_PLAIN: Record<Verdict, string> = { favourable: 'helpful', mixed: 'mixed', challenging: 'demanding' }

export const YEAR_TIP: Record<Verdict, string> = {
  favourable: 'so plan big pushes and new starts for this time.',
  mixed: 'so pick one or two priorities and pace yourself.',
  challenging: 'so keep plans simple, rest more and check details before you commit.',
}

export const CHAPTER_TIP: Record<Verdict, string> = {
  favourable: 'It is a good stretch to grow and take sensible chances.',
  mixed: 'Expect ups and downs, and steady effort pays.',
  challenging: 'Go steadily, look after yourself and keep big risks small.',
}

export const lowerFirst = (x: string) => x.charAt(0).toLowerCase() + x.slice(1)
/** Drops a bracketed note, such as a Korean colour name. */
export const unbracket = (x: string) => x.replace(/\s*\([^)]*\)/g, '')
