import type { Relation } from './cast.ts'

export interface HexText {
  /** The classic judgement (卦辭), in the original. */
  ci: string
  /** What the hexagram is about, in plain English. */
  gist: string
  /** What to do. */
  advice: string
  tone: 'good' | 'mixed' | 'poor'
}

/** By King Wen number. The Chinese judgements are the classic text; the English is our own summary. */
export const HEX_TEXT: Record<number, HexText> = {
  1: { ci: '元亨利貞。', tone: 'good', gist: 'Pure creative strength, like heaven moving without rest. Great success is possible through steady effort.', advice: 'Lead, act with integrity and keep going; avoid arrogance.' },
  2: { ci: '元亨，利牝馬之貞。君子有攸往，先迷後得主，利。西南得朋，東北喪朋。安貞吉。', tone: 'good', gist: 'Receptive earth that supports and carries everything. Success comes by following a good lead rather than forcing.', advice: 'Support, be patient and work with others; do not try to lead this time.' },
  3: { ci: '元亨利貞，勿用有攸往，利建侯。', tone: 'mixed', gist: 'A difficult birth: new things are starting amid confusion. Growth is coming but the beginning is hard.', advice: 'Do not rush ahead; get help, organise and lay foundations.' },
  4: { ci: '亨。匪我求童蒙，童蒙求我。初筮告，再三瀆，瀆則不告。利貞。', tone: 'mixed', gist: 'Youthful inexperience. You do not yet see clearly and need a teacher.', advice: 'Learn, ask the right person once and listen; do not keep asking the same question.' },
  5: { ci: '有孚，光亨，貞吉。利涉大川。', tone: 'good', gist: 'Waiting for rain with confidence. The right time is coming.', advice: 'Wait calmly, prepare and eat well; do not force things before their time.' },
  6: { ci: '有孚，窒惕，中吉，終凶。利見大人，不利涉大川。', tone: 'poor', gist: 'Conflict. You may be in the right, but pushing a dispute to the end hurts everyone.', advice: 'Seek a fair middle ground or a mediator; avoid big risks now.' },
  7: { ci: '貞，丈人吉，无咎。', tone: 'mixed', gist: 'The army: organised effort under a strong, fair leader.', advice: 'Discipline and good leadership win; follow someone experienced.' },
  8: { ci: '吉。原筮元永貞，无咎。不寧方來，後夫凶。', tone: 'good', gist: 'Holding together. People unite around a trustworthy centre.', advice: 'Join or build the group now; those who come late miss out.' },
  9: { ci: '亨。密雲不雨，自我西郊。', tone: 'mixed', gist: 'Small taming: dense clouds but no rain yet. Progress is held back a little.', advice: 'Make small gains and refine details; the big result needs more time.' },
  10: { ci: '履虎尾，不咥人，亨。', tone: 'mixed', gist: 'Treading on the tiger\'s tail without being bitten. A risky situation handled with good manners.', advice: 'Act with care and courtesy; know your place.' },
  11: { ci: '小往大來，吉亨。', tone: 'good', gist: 'Peace: heaven and earth meet, small goes and great comes. A time of harmony and flow.', advice: 'Use the good time to build; do not become careless.' },
  12: { ci: '否之匪人，不利君子貞，大往小來。', tone: 'poor', gist: 'Standstill: heaven and earth do not meet. Communication fails and good people are not heard.', advice: 'Keep your principles, stay quiet and wait for the tide to turn.' },
  13: { ci: '同人于野，亨。利涉大川，利君子貞。', tone: 'good', gist: 'Fellowship in the open. Shared goals bring people together.', advice: 'Work openly with others; avoid cliques.' },
  14: { ci: '元亨。', tone: 'good', gist: 'Great possession: like the sun high in the sky. Wealth, success and recognition.', advice: 'Share and stay modest; you keep plenty by giving some away.' },
  15: { ci: '亨，君子有終。', tone: 'good', gist: 'Modesty: the mountain under the earth. Humble people succeed in the end.', advice: 'Stay modest, balance what is too much with what is too little.' },
  16: { ci: '利建侯行師。', tone: 'good', gist: 'Enthusiasm: thunder rising from the earth. Energy and joy move people.', advice: 'Inspire and prepare; do not get carried away by excitement.' },
  17: { ci: '元亨利貞，无咎。', tone: 'good', gist: 'Following: adapting to the times and to good leadership.', advice: 'Go with the flow of events, but follow what is right, not just what is popular.' },
  18: { ci: '元亨，利涉大川。先甲三日，後甲三日。', tone: 'mixed', gist: 'Work on what has spoiled: old problems need fixing.', advice: 'Find the root cause, plan before and check after, then repair it.' },
  19: { ci: '元亨利貞。至于八月有凶。', tone: 'good', gist: 'Approach: good influence is growing, like spring arriving.', advice: 'Move forward now, but remember the good season will not last for ever.' },
  20: { ci: '盥而不薦，有孚顒若。', tone: 'mixed', gist: 'Contemplation: the wind over the earth. Watch, understand and set an example.', advice: 'Observe before acting; lead by example.' },
  21: { ci: '亨。利用獄。', tone: 'mixed', gist: 'Biting through: an obstacle must be removed firmly.', advice: 'Deal with the problem directly and fairly; use rules or law if needed.' },
  22: { ci: '亨。小利有攸往。', tone: 'mixed', gist: 'Grace: beauty and form. Good for appearances and small matters.', advice: 'Polish the presentation, but do not let style replace substance.' },
  23: { ci: '不利有攸往。', tone: 'poor', gist: 'Splitting apart: things are falling away from below.', advice: 'Do not start anything; protect what matters and wait.' },
  24: { ci: '亨。出入无疾，朋來无咎。反復其道，七日來復，利有攸往。', tone: 'good', gist: 'Return: the light comes back after the darkest point.', advice: 'Begin again gently; recovery comes step by step.' },
  25: { ci: '元亨利貞。其匪正有眚，不利有攸往。', tone: 'mixed', gist: 'Innocence: acting sincerely, without hidden aims.', advice: 'Be honest and natural; scheming brings trouble.' },
  26: { ci: '利貞，不家食吉，利涉大川。', tone: 'good', gist: 'Great taming: strength held back and stored up.', advice: 'Build up knowledge and resources; a big step is possible later.' },
  27: { ci: '貞吉。觀頤，自求口實。', tone: 'mixed', gist: 'Nourishment: what you feed yourself and others.', advice: 'Watch what you take in, in food, words and ideas.' },
  28: { ci: '棟橈，利有攸往，亨。', tone: 'mixed', gist: 'Great exceeding: the ridgepole is bending under too much weight.', advice: 'Act decisively to relieve the pressure before something breaks.' },
  29: { ci: '習坎，有孚，維心亨，行有尚。', tone: 'poor', gist: 'The abyss: danger upon danger, like water in a ravine.', advice: 'Keep faith and keep moving like water; do not stop in the danger.' },
  30: { ci: '利貞，亨。畜牝牛，吉。', tone: 'good', gist: 'Clinging fire: clear light, and holding on to what you depend on.', advice: 'Stay with what is right and bright; care for what you depend on.' },
  31: { ci: '亨，利貞，取女吉。', tone: 'good', gist: 'Influence: mutual attraction, feelings that move both sides.', advice: 'Be open and receptive; good for relationships and marriage.' },
  32: { ci: '亨，无咎，利貞，利有攸往。', tone: 'good', gist: 'Duration: what lasts, like a long marriage.', advice: 'Keep steady on your path; consistency brings success.' },
  33: { ci: '亨，小利貞。', tone: 'mixed', gist: 'Retreat: the time to step back has come.', advice: 'Withdraw with dignity and save your strength for later.' },
  34: { ci: '利貞。', tone: 'good', gist: 'Great power: strength is at its height.', advice: 'Use power rightly; do not charge ahead like a goat into a fence.' },
  35: { ci: '康侯用錫馬蕃庶，晝日三接。', tone: 'good', gist: 'Progress: the sun rising over the earth. Advancement and recognition.', advice: 'Step forward and show your merit; rewards come quickly.' },
  36: { ci: '利艱貞。', tone: 'poor', gist: 'Darkening of the light: the good are hurt and must hide their light.', advice: 'Keep your values inside, stay low and wait out the hard time.' },
  37: { ci: '利女貞。', tone: 'good', gist: 'The family: each person in their right place.', advice: 'Put the home and close relationships in order first.' },
  38: { ci: '小事吉。', tone: 'mixed', gist: 'Opposition: fire and lake go different ways.', advice: 'Small matters succeed; find common ground despite differences.' },
  39: { ci: '利西南，不利東北。利見大人，貞吉。', tone: 'poor', gist: 'Obstruction: water on the mountain, the way is blocked.', advice: 'Stop, look at yourself and get help; go round, not through.' },
  40: { ci: '利西南，无所往，其來復吉。有攸往，夙吉。', tone: 'good', gist: 'Deliverance: the storm breaks and tension is released.', advice: 'Act quickly to clear things up, then return to normal life; forgive.' },
  41: { ci: '有孚，元吉，无咎，可貞，利有攸往。曷之用，二簋可用享。', tone: 'mixed', gist: 'Decrease: giving something up now brings gain later.', advice: 'Simplify, cut excess and be sincere; less can be more.' },
  42: { ci: '利有攸往，利涉大川。', tone: 'good', gist: 'Increase: blessings flow down and grow.', advice: 'Act now and help others; it is a time to make big moves.' },
  43: { ci: '揚于王庭，孚號有厲，告自邑，不利即戎，利有攸往。', tone: 'mixed', gist: 'Breakthrough: a firm decision brings an issue into the open.', advice: 'Speak the truth openly and resolve it, but without force or anger.' },
  44: { ci: '女壯，勿用取女。', tone: 'mixed', gist: 'Coming to meet: an unexpected encounter or influence.', advice: 'Be careful of what you let in; a small thing can grow strong.' },
  45: { ci: '亨。王假有廟，利見大人，亨，利貞。用大牲吉，利有攸往。', tone: 'good', gist: 'Gathering: people and resources come together.', advice: 'Unite around a shared purpose; prepare for the unexpected.' },
  46: { ci: '元亨，用見大人，勿恤，南征吉。', tone: 'good', gist: 'Pushing upward: a tree growing steadily from the earth.', advice: 'Rise step by step and seek the support of people above you.' },
  47: { ci: '亨，貞，大人吉，无咎，有言不信。', tone: 'poor', gist: 'Oppression: the lake has run dry, resources are exhausted.', advice: 'Stay true inside; actions count more than words now.' },
  48: { ci: '改邑不改井，无喪无得，往來井井。汔至亦未繘井，羸其瓶，凶。', tone: 'mixed', gist: 'The well: a source that never runs out, if it is kept in order.', advice: 'Go back to the deep source; maintain what feeds everyone.' },
  49: { ci: '己日乃孚，元亨利貞，悔亡。', tone: 'good', gist: 'Revolution: fire in the lake, the old must change.', advice: 'Make the change when the time is ripe and people trust you.' },
  50: { ci: '元吉，亨。', tone: 'good', gist: 'The cauldron: transformation and nourishment, a new order.', advice: 'Train talent and work ideas into something that lasts.' },
  51: { ci: '亨。震來虩虩，笑言啞啞。震驚百里，不喪匕鬯。', tone: 'mixed', gist: 'Thunder: a shock that wakes you up.', advice: 'Stay calm through the shock; afterwards you can laugh.' },
  52: { ci: '艮其背，不獲其身，行其庭，不見其人，无咎。', tone: 'mixed', gist: 'Keeping still: the mountain. Rest and stop.', advice: 'Stop, calm the mind and act only when it is time.' },
  53: { ci: '女歸吉，利貞。', tone: 'good', gist: 'Gradual progress: a tree on a mountain grows slowly.', advice: 'Go step by step and follow the proper order.' },
  54: { ci: '征凶，无攸利。', tone: 'poor', gist: 'The marrying maiden: a position without full power.', advice: 'Know your limits and do not push; think of the long term.' },
  55: { ci: '亨，王假之，勿憂，宜日中。', tone: 'good', gist: 'Abundance: the peak, like the sun at noon.', advice: 'Enjoy the fullness and act now, knowing it will pass.' },
  56: { ci: '小亨，旅貞吉。', tone: 'mixed', gist: 'The wanderer: a traveller in a strange place.', advice: 'Be modest and careful; small matters go well.' },
  57: { ci: '小亨，利有攸往，利見大人。', tone: 'mixed', gist: 'The gentle wind: influence that works by steady small pressure.', advice: 'Persist gently and follow wise guidance.' },
  58: { ci: '亨，利貞。', tone: 'good', gist: 'Joy: the lake. Pleasure, talk and friendship.', advice: 'Share joy and talk openly, but stay sincere.' },
  59: { ci: '亨。王假有廟，利涉大川，利貞。', tone: 'mixed', gist: 'Dispersion: the wind scatters, what was frozen loosens.', advice: 'Break down barriers and selfishness; bring people back together.' },
  60: { ci: '亨。苦節不可貞。', tone: 'mixed', gist: 'Limitation: setting healthy limits.', advice: 'Use sensible limits, but not so strict that they become bitter.' },
  61: { ci: '豚魚吉，利涉大川，利貞。', tone: 'good', gist: 'Inner truth: sincerity that reaches even pigs and fish.', advice: 'Be completely honest; people who trust you will open doors.' },
  62: { ci: '亨，利貞，可小事，不可大事。飛鳥遺之音，不宜上宜下，大吉。', tone: 'mixed', gist: 'Small exceeding: the bird should fly low.', advice: 'Do small things carefully; avoid big ambitions now.' },
  63: { ci: '亨小，利貞，初吉終亂。', tone: 'mixed', gist: 'After completion: everything is in place, which is when disorder begins.', advice: 'Guard what you have achieved; stay alert.' },
  64: { ci: '亨，小狐汔濟，濡其尾，无攸利。', tone: 'mixed', gist: 'Before completion: almost across the river.', advice: 'Be careful in the last steps; success is near but not yet here.' },
}

/** What each line position means in a hexagram. */
export const LINE_POSITION: Record<number, string> = {
  1: 'the bottom line: the very beginning, things still hidden. Be careful with first steps',
  2: 'the second line: the centre of the inner world. A sound position for steady work',
  3: 'the third line: the edge of the lower half. A place of risk and overreach',
  4: 'the fourth line: close to the top, like an adviser to the ruler. Needs caution and tact',
  5: 'the fifth line: the ruler\'s place, the centre of the outer world. Usually the strongest position',
  6: 'the top line: the end of the matter. Things have gone as far as they can, so expect a turn',
}

export const TOPICS = ['general', 'career', 'money', 'love', 'health', 'travel', 'exam', 'lost', 'dispute', 'weather'] as const
export type Topic = (typeof TOPICS)[number]

export const TOPIC_EN: Record<Topic, string> = {
  general: 'General question',
  career: 'Work and career',
  money: 'Money and business',
  love: 'Love and marriage',
  health: 'Health of someone',
  travel: 'Travel and moving',
  exam: 'Exam, interview or application',
  lost: 'Something lost',
  dispute: 'Dispute or legal matter',
  weather: 'Weather',
}

/** Shao Yong's reading of body and use for each kind of question (梅花易數 占卜論). */
export const TOPIC_RELATION: Record<Topic, Record<Relation, string>> = {
  general: {
    'other-generates-body': 'The matter helps you; expect a good result with little effort.',
    same: 'Things go smoothly with help from people like you.',
    'body-controls-other': 'You can get what you want, but you have to push for it, and it may come late.',
    'body-generates-other': 'You give out more than you get; expect costs, effort or tiredness.',
    'other-controls-body': 'The matter works against you; expect obstacles or a poor result.',
  },
  career: {
    'other-generates-body': 'Help from above: promotion, support or a good offer is likely.',
    same: 'Colleagues support you; work goes smoothly.',
    'body-controls-other': 'You can achieve the goal by your own effort, though it takes work.',
    'body-generates-other': 'You work hard for others with little return; watch your energy.',
    'other-controls-body': 'Pressure from the job or a superior; a poor time to push for change.',
  },
  money: {
    'other-generates-body': 'Money comes to you; gains are likely.',
    same: 'Steady income; partnership with peers works.',
    'body-controls-other': 'Money can be made, as the classic says, "the body controls the use, so there is wealth", but it needs effort.',
    'body-generates-other': 'Money goes out: expenses or losses.',
    'other-controls-body': 'No money from this, and a risk of loss; avoid investing.',
  },
  love: {
    'other-generates-body': 'The other person favours you; the match is likely to succeed.',
    same: 'A harmonious match; you are well suited.',
    'body-controls-other': 'It can work, but slowly, and you will need to make the effort.',
    'body-generates-other': 'You give more than you receive; the match is hard to bring about.',
    'other-controls-body': 'Hard to succeed, or the relationship weighs on you.',
  },
  health: {
    'other-generates-body': 'Recovery is likely and fairly quick, according to the tradition.',
    same: 'The condition is stable and should improve.',
    'body-controls-other': 'Recovery comes, but slowly.',
    'body-generates-other': 'Recovery is slow and energy is low; take more care.',
    'other-controls-body': 'The tradition reads this as a worrying sign; get proper medical advice.',
  },
  travel: {
    'other-generates-body': 'A good journey with gains along the way.',
    same: 'A smooth trip.',
    'body-controls-other': 'You can go, and get what you went for, but with some effort.',
    'body-generates-other': 'Costs and tiredness on the way; not much gained.',
    'other-controls-body': 'Better not to go now; trouble on the road.',
  },
  exam: {
    'other-generates-body': 'A good result; examiners favour you.',
    same: 'A fair result, helped by preparation.',
    'body-controls-other': 'You can pass if you push hard.',
    'body-generates-other': 'Much effort for a moderate result.',
    'other-controls-body': 'A hard test; the result may disappoint.',
  },
  lost: {
    'other-generates-body': 'It will be found, or comes back by itself.',
    same: 'It is nearby and can be found.',
    'body-controls-other': 'It can be found if you search, but late.',
    'body-generates-other': 'Hard to find; it may be lost for good.',
    'other-controls-body': 'Unlikely to be found.',
  },
  dispute: {
    'other-generates-body': 'You win, or the other side gives way.',
    same: 'A settlement is likely.',
    'body-controls-other': 'You can win, but it costs time and effort.',
    'body-generates-other': 'You lose money or energy in the fight.',
    'other-controls-body': 'You are likely to lose; settle if you can.',
  },
  weather: {
    'other-generates-body': 'The weather helps your plans.',
    same: 'The weather stays as it is.',
    'body-controls-other': 'The weather can be managed.',
    'body-generates-other': 'The weather changes.',
    'other-controls-body': 'The weather works against your plans.',
  },
}

/** What each trigram stands for, used when reading what the matter is about (萬物類象). */
export const TRIGRAM_IMAGE: Record<string, string> = {
  乾: 'father, leader, the boss, government, metal, round things, the north-west, a horse',
  兌: 'youngest daughter, talk, joy, a mouth, a lake, food, money in small amounts, the west, a sheep',
  離: 'middle daughter, brightness, documents, fame, fire, eyes, the heart, the south, a pheasant',
  震: 'eldest son, movement, shock, a vehicle, noise, the liver, the east, a dragon',
  巽: 'eldest daughter, the wind, trade, travel, rumours, long things, the south-east, a rooster',
  坎: 'middle son, water, danger, hidden things, the kidneys, wine, the north, a pig',
  艮: 'youngest son, a mountain, stillness, a gate, a house, hands, the north-east, a dog',
  坤: 'mother, earth, the people, the farm, the stomach, cloth, the south-west, an ox',
}
