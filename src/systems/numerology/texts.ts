// Interpretation texts for Pythagorean numerology (after the meanings in Hans Decoz,
// "Numerology: Key to Your Inner Self", and Matthew Oliver Goodwin, "Numerology: The Complete
// Guide"), written fresh in plain British English, and Cheiro's Chaldean compound numbers.

export interface NumberText {
  name: string
  keywords: string
  /** Core nature, any position. */
  core: string
  /** As a Life Path: the road and its purpose. */
  path: string
  /** As Expression: talents and how you work. */
  talent: string
  /** As Soul Urge: what you want deep down. */
  heart: string
  /** As Personality: how others first see you. */
  outer: string
  /** As Birthday: a special gift. */
  gift: string
  strengths: string[]
  shadows: string[]
  work: string
  money: string
  love: string
  wellbeing: string
  advice: string
}

export const NUMBER: Record<number, NumberText> = {
  1: {
    name: 'The Pioneer',
    keywords: 'independence, initiative, will, originality',
    core: 'One is the first step: the drive to stand alone, start things and make your own mark. It thinks for itself, dislikes being told what to do and is happiest when it is out in front.',
    path: 'Your road is to become truly independent: to trust your own judgement, start what others only talk about and lead by example. Early life often pushes you to stand on your own feet, and the lesson is to do so without becoming hard or lonely.',
    talent: 'You are built to originate. You see the first move before others do, work best with authority over your own patch, and bring courage and decisiveness to any team.',
    heart: 'Deep down you want to be your own person, to be first and to be respected for what you achieve alone. Being controlled or overlooked frustrates you more than almost anything.',
    outer: 'People see you as confident, capable and direct, someone who knows what they want. You can seem more self-contained, or more forceful, than you feel.',
    gift: 'A gift for getting things started and for thinking on your feet.',
    strengths: ['courage and initiative', 'original ideas', 'determination', 'self-reliance'],
    shadows: ['impatience', 'stubbornness', 'bossiness', 'a habit of going it alone when help would serve you better'],
    work: 'Suits roles with independence and authority: running your own business, leading a project, inventing, sport, sales, any field where you can set the direction. Routine under close supervision drains you.',
    money: 'You earn best when you are paid for initiative rather than time. Watch for impulsive spending on whatever is new, and for taking risks alone that a partner could check.',
    love: 'Loyal and protective, but you need a partner who has a life of their own and does not try to manage you. Remember to ask, not just decide.',
    wellbeing: 'Stress shows up as tension and headaches when you push too hard. Physical exercise that lets you compete with yourself suits you.',
    advice: 'Lead, but let people in. Your best results come when you combine your drive with other people’s strengths.',
  },
  2: {
    name: 'The Peacemaker',
    keywords: 'co-operation, sensitivity, tact, partnership',
    core: 'Two is the number of partnership. It notices what others miss, feels the mood of a room and brings people together. Its power is quiet: diplomacy, patience and attention to detail.',
    path: 'Your road is to learn the strength of co-operation: to bring people together, to mediate and to support, while also learning to value yourself. The lesson is to be sensitive without being easily hurt.',
    talent: 'You are a natural diplomat and collaborator. You read people, handle detail with care and make any partnership work better. You do your best work beside others rather than alone at the top.',
    heart: 'Deep down you want peace, closeness and to be loved. Harmony at home and real partnership matter more to you than recognition.',
    outer: 'People see you as gentle, approachable and easy to be with. You may be underestimated because you do not push yourself forward.',
    gift: 'A gift for tact and for sensing what people need before they say it.',
    strengths: ['diplomacy', 'patience', 'intuition about people', 'care with detail'],
    shadows: ['over-sensitivity', 'indecision', 'putting others first until you resent it', 'avoiding conflict that needs facing'],
    work: 'Suits mediation, counselling, human resources, teaching, design, music, administration and any partnership role. You shine as the trusted second who makes the leader effective.',
    money: 'Steady rather than spectacular; you do well saving and sharing. Avoid lending or signing for others out of kindness when your instinct says no.',
    love: 'Love is central to your life. You are devoted and affectionate; the work is to say what you want rather than hoping it will be guessed.',
    wellbeing: 'You absorb other people’s moods, so stress can settle in the stomach and nerves. Quiet time, music and calm surroundings restore you.',
    advice: 'Your gentleness is a strength, not a weakness. Speak up early, before small hurts pile up.',
  },
  3: {
    name: 'The Communicator',
    keywords: 'expression, creativity, joy, sociability',
    core: 'Three is the number of self-expression. It is creative, witty and warm, loves words, colour and company, and lifts the mood of everyone near it.',
    path: 'Your road is to express yourself: through words, art, performance or simply the way you light up a room. The lesson is to develop your talent with discipline instead of scattering it.',
    talent: 'You are a gifted communicator with imagination and charm. Writing, speaking, design and anything that needs inspiration come naturally; others are drawn to your enthusiasm.',
    heart: 'Deep down you want to create, to be heard and to enjoy life with others. A life without play or beauty feels like a cage to you.',
    outer: 'People see you as friendly, lively and fun, often the best-dressed or most talkative person present. They may not see the doubt you hide behind the sparkle.',
    gift: 'A gift for words and for making other people feel good.',
    strengths: ['creativity', 'humour and charm', 'optimism', 'a way with words'],
    shadows: ['scattering your energy', 'superficiality', 'moodiness', 'spending or talking more than is wise'],
    work: 'Suits writing, media, marketing, teaching, performing, design, hospitality and sales. You need variety and an audience; finishing what you start is the skill to train.',
    money: 'Money comes and goes easily. A simple budget and a habit of saving part of every windfall turn talent into security.',
    love: 'Romantic and affectionate, you need a partner who enjoys your liveliness and gives you room to socialise. Keep your feelings honest rather than covering them with jokes.',
    wellbeing: 'When you are down it shows quickly in your energy and throat or voice. Creative play and good company are medicine for you.',
    advice: 'Choose one or two talents and take them seriously. Discipline is what turns your sparkle into lasting work.',
  },
  4: {
    name: 'The Builder',
    keywords: 'order, work, reliability, foundations',
    core: 'Four is the square: solid, practical and dependable. It builds slowly and well, values method and honesty, and is the person everyone relies on to get things done.',
    path: 'Your road is to build something lasting through steady effort: a home, a business, a skill, a system. The lesson is to work hard without becoming rigid, and to accept that slow progress is still progress.',
    talent: 'You are an organiser and a builder. You turn ideas into plans and plans into results, and you are trusted because you do what you say.',
    heart: 'Deep down you want security and order: a stable home, a sound plan and people you can rely on.',
    outer: 'People see you as serious, sensible and trustworthy. You may come across as more reserved or strict than you are.',
    gift: 'A gift for organisation and for seeing a job through to the end.',
    strengths: ['reliability', 'practical skill', 'discipline', 'honesty'],
    shadows: ['rigidity', 'stubbornness', 'working too much', 'resisting change even when it helps'],
    work: 'Suits engineering, building, accounting, law, management, administration, craft and any field that rewards precision and persistence.',
    money: 'Careful and capable with money; you build wealth through savings, property and patience. Do not let caution stop you taking a sound opportunity.',
    love: 'Loyal and committed, you show love through what you do rather than what you say. Make room for spontaneity and say the warm words too.',
    wellbeing: 'Overwork and tension in the back and joints are your warning signs. Regular routines, stretching and real time off keep you strong.',
    advice: 'Keep your plans, but loosen your grip. Some of the best results come from change you did not plan.',
  },
  5: {
    name: 'The Adventurer',
    keywords: 'freedom, change, curiosity, the senses',
    core: 'Five is the centre of the numbers and the number of freedom. It is curious, quick, adaptable and restless, and learns by experience rather than by rules.',
    path: 'Your road is to learn the right use of freedom: to explore, travel, change and taste life fully, and to find the discipline that makes freedom constructive rather than chaotic.',
    talent: 'You are versatile, persuasive and quick to learn. You handle change better than anyone and can sell, promote or adapt almost anything.',
    heart: 'Deep down you want freedom and variety: travel, new people, new ideas. Being tied down too tightly makes you want to run.',
    outer: 'People see you as lively, attractive and fun, always on the move. They may not trust you to stay put.',
    gift: 'A gift for adapting quickly and for bringing fresh energy to anything stale.',
    strengths: ['adaptability', 'curiosity', 'persuasion', 'courage to change'],
    shadows: ['restlessness', 'impulsiveness', 'overindulgence', 'dropping commitments when they become dull'],
    work: 'Suits travel, sales, marketing, journalism, media, events, consultancy and any work with variety and people. A desk job with no change will not hold you.',
    money: 'Earnings can swing. Set rules for yourself before temptation arrives, and keep a reserve for the changes you will certainly make.',
    love: 'Exciting and generous, you need a partner who is also a companion in adventure. Commitment works when it does not feel like a cage.',
    wellbeing: 'Your nerves run fast, and excess in food, drink or late nights catches up with you. Movement, travel and variety keep you balanced.',
    advice: 'Choose your freedoms. A few chosen commitments give your restlessness a direction.',
  },
  6: {
    name: 'The Nurturer',
    keywords: 'responsibility, love, home, service, beauty',
    core: 'Six is the number of care and responsibility. It looks after family and community, loves beauty and harmony, and feels most alive when it is needed.',
    path: 'Your road is to learn love in action: to take responsibility for family, home and community, and to serve without controlling or sacrificing yourself. The lesson is to care for others and accept that they will live their own way.',
    talent: 'You are a natural carer, counsellor and teacher, with a strong eye for beauty and balance. People bring you their problems because you take them seriously.',
    heart: 'Deep down you want a loving home, a family to care for and a world that is fair and beautiful.',
    outer: 'People see you as warm, kind and dependable, the one to turn to. You often look more composed than you feel.',
    gift: 'A gift for making a place feel like home and people feel looked after.',
    strengths: ['compassion', 'responsibility', 'an eye for beauty', 'loyalty'],
    shadows: ['interfering', 'self-sacrifice', 'perfectionism', 'worrying about others more than is useful'],
    work: 'Suits teaching, healthcare, counselling, hospitality, interior or fashion design, community work, law and any role that serves families or the public.',
    money: 'Money tends to come through service and good reputation. Guard against overspending on others or on beautiful things for the home.',
    love: 'Love and family are at the heart of your life. You are devoted; let your partner give to you as well as receive.',
    wellbeing: 'Worry and carrying everyone’s burdens can wear you down. Beauty, music, gardens and time for yourself restore you.',
    advice: 'Care without controlling. Ask what people want before you help.',
  },
  7: {
    name: 'The Seeker',
    keywords: 'analysis, wisdom, solitude, faith',
    core: 'Seven is the number of the mind and the spirit. It questions, studies and looks beneath the surface, needs time alone, and trusts what it has tested for itself.',
    path: 'Your road is to seek the truth: through study, reflection, research or spiritual practice. The lesson is to trust life and other people enough to open up, so that your wisdom is shared rather than hidden.',
    talent: 'You are an analyst and specialist with a deep, original mind. You see what others miss and do your best work given time, quiet and a subject worth mastering.',
    heart: 'Deep down you want understanding: time alone to think, and answers to the big questions. Shallow company and noise wear you out.',
    outer: 'People see you as reserved, intelligent and a little mysterious. You may seem aloof when you are simply thinking.',
    gift: 'A gift for deep thought and for finding the truth under appearances.',
    strengths: ['insight', 'analytical skill', 'independence of mind', 'spiritual depth'],
    shadows: ['aloofness', 'suspicion', 'isolation', 'perfectionism that delays action'],
    work: 'Suits research, science, technology, analysis, law, writing, philosophy, religion and any specialism you can master in depth.',
    money: 'Money is rarely your main motive, yet expert knowledge pays well. Plan finances calmly rather than ignoring them.',
    love: 'You need a partner who respects your need for space and can meet you in conversation. Sharing your inner world is how love deepens for you.',
    wellbeing: 'Overthinking and isolation affect your mood and sleep. Nature, quiet walks and time near water calm you.',
    advice: 'Trust what you know, then share it. Wisdom kept to yourself helps no one.',
  },
  8: {
    name: 'The Executive',
    keywords: 'power, achievement, authority, the material world',
    core: 'Eight is the number of power and results. It understands money, management and the way the world works, and has the drive and judgement to achieve on a large scale.',
    path: 'Your road is to learn the right use of power and money: to achieve, to lead and to manage resources well, and to balance material success with fairness. Big rises and setbacks teach you that power must be used for more than yourself.',
    talent: 'You are an organiser of people and resources with executive judgement. Business, finance and leadership come naturally; you think big and see how to make it pay.',
    heart: 'Deep down you want success, influence and the security of being in control of your life.',
    outer: 'People see you as strong, capable and successful, someone in charge. You may seem tougher than you are.',
    gift: 'A gift for business sense and for handling responsibility under pressure.',
    strengths: ['ambition', 'leadership', 'judgement', 'resilience'],
    shadows: ['workaholism', 'control', 'materialism', 'impatience with those who are slower'],
    work: 'Suits management, business, finance, law, property, politics and any role with real authority and measurable results.',
    money: 'You have a talent for money, but the eight brings both gains and losses. Sound structures, honest dealing and generosity keep wealth steady.',
    love: 'Loyal and protective, but work can crowd out love. Show your softer side and let your partner be an equal, not a team member.',
    wellbeing: 'Stress builds up in the body through long hours and pressure. Build rest into the schedule the way you would a meeting.',
    advice: 'Measure success by what you build for others as well as for yourself.',
  },
  9: {
    name: 'The Humanitarian',
    keywords: 'compassion, idealism, completion, generosity',
    core: 'Nine is the last single number and holds something of all the others. It is broad-minded, generous and idealistic, and is moved by the needs of the wider world.',
    path: 'Your road is to serve something larger than yourself: to give, to forgive and to let go. Endings come more often to a nine than to others, and the lesson is to release the past gracefully and keep your heart open.',
    talent: 'You are a natural humanitarian, teacher and artist with a wide view of life. You inspire people and work best on causes that matter.',
    heart: 'Deep down you want a better world and a life with meaning. Personal gain alone never satisfies you.',
    outer: 'People see you as warm, wise and somewhat noble, someone with presence. They may not realise how much you feel.',
    gift: 'A gift for understanding many kinds of people and for seeing the big picture.',
    strengths: ['compassion', 'generosity', 'tolerance', 'creative vision'],
    shadows: ['martyrdom', 'holding on to the past', 'disappointment when others fall short', 'scattering yourself across too many causes'],
    work: 'Suits teaching, medicine, the arts, charity, law, international work and any calling that serves people widely.',
    money: 'Money comes when you do work you believe in, and leaves when you give too freely. Generosity is a virtue; plan it.',
    love: 'You love deeply but can be distant, as though part of you belongs to everyone. Let one person come close.',
    wellbeing: 'Emotional strain shows in tiredness. Forgiveness, creative work and time in wide open places renew you.',
    advice: 'Let go of what is finished. Your next chapter needs your hands free.',
  },
  11: {
    name: 'The Illuminator (master number)',
    keywords: 'intuition, inspiration, sensitivity, vision',
    core: 'Eleven is a master number: a doubled one that carries the gentleness of two (1 + 1). It brings strong intuition, nervous energy and the power to inspire. It is demanding, and many elevens live as a two until they grow into it.',
    path: 'Your road is to inspire: to trust your intuition and share insights that light the way for others. The lesson is to manage a highly sensitive nervous system and to turn inner tension into vision rather than anxiety.',
    talent: 'You are an inspirer with flashes of insight. Teaching, counselling, the arts and spiritual work suit you; people sense something special in you.',
    heart: 'Deep down you want to understand and to uplift, to live by a higher ideal. Ordinary goals alone feel hollow.',
    outer: 'People see you as charismatic, gentle and somehow out of the ordinary. You may seem more confident than your nerves allow.',
    gift: 'A gift for intuition and for inspiring people.',
    strengths: ['intuition', 'idealism', 'charisma', 'sensitivity'],
    shadows: ['nervous tension', 'self-doubt', 'impractical dreaming', 'swinging between high hopes and low moods'],
    work: 'Suits teaching, counselling, ministry, the arts, invention, design and any role that inspires others. Work with meaning matters more than position.',
    money: 'Practical matters may bore you; a steady partner or plain system keeps money in order.',
    love: 'Deeply romantic and intuitive, you need a calm, understanding partner who respects your sensitivity.',
    wellbeing: 'Your nervous system is finely tuned. Regular sleep, meditation and calm surroundings are essential, not optional.',
    advice: 'Ground your visions in daily practice. Small steady steps let the inspiration land.',
  },
  22: {
    name: 'The Master Builder (master number)',
    keywords: 'vision made real, large-scale building, discipline',
    core: 'Twenty-two is the master builder: the vision of eleven joined to the practicality of four (2 + 2). It can turn great ideas into lasting structures that serve many people. The pressure is high, and many twenty-twos live as a four until they are ready.',
    path: 'Your road is to build something of lasting value on a large scale: an organisation, a movement, a body of work. The lesson is to keep the vision while doing the patient, practical work, and not to be crushed by your own expectations.',
    talent: 'You combine vision with method. You can plan and run large projects, manage people and resources, and see far ahead.',
    heart: 'Deep down you want to make a real, lasting difference, to leave something solid behind.',
    outer: 'People see you as capable, steady and impressive, someone who could run anything.',
    gift: 'A gift for turning big ideas into working reality.',
    strengths: ['vision', 'practical genius', 'leadership', 'endurance'],
    shadows: ['overwhelming pressure', 'controlling', 'fear of failing at the big task', 'settling for less out of caution'],
    work: 'Suits large-scale business, architecture, engineering, government, international work and founding institutions.',
    money: 'Capable of building great wealth when it serves the larger plan; keep it working for people, not only for status.',
    love: 'Loyal and committed; make sure your partner shares the vision and is not left behind by the work.',
    wellbeing: 'Stress is your main risk. Pace yourself; the great work is a marathon.',
    advice: 'Think big, act step by step, and share the load.',
  },
  33: {
    name: 'The Master Teacher (master number)',
    keywords: 'compassionate service, healing, selfless love',
    core: 'Thirty-three is the master teacher: the care of six raised to a higher level (3 + 3). It brings deep compassion and the wish to heal and uplift. It is rare as a core number, and many thirty-threes live as a six for much of life.',
    path: 'Your road is to serve through love and teaching: to heal, guide and uplift without losing yourself. The lesson is to give from strength, not from guilt.',
    talent: 'You are a healer, teacher and carer of unusual depth, able to inspire through example.',
    heart: 'Deep down you want to ease suffering and to help people grow.',
    outer: 'People see you as caring, wise and dependable, sometimes as a parent figure.',
    gift: 'A gift for compassion and for teaching by example.',
    strengths: ['compassion', 'wisdom', 'devotion', 'creative care'],
    shadows: ['self-sacrifice', 'taking on others’ burdens', 'perfectionism', 'neglecting your own needs'],
    work: 'Suits teaching, healing professions, counselling, the arts and community leadership.',
    money: 'Money follows service; set limits so generosity does not leave you short.',
    love: 'Devoted and nurturing; choose a partner who also looks after you.',
    wellbeing: 'Rest and boundaries protect your energy.',
    advice: 'Look after yourself as carefully as you look after others.',
  },
}

/** Short themes for cycles and letters, 1–9. */
export const THEME: Record<number, string> = {
  1: 'new beginnings, independence and initiative',
  2: 'patience, partnership and co-operation',
  3: 'self-expression, creativity and social life',
  4: 'work, order and building foundations',
  5: 'change, freedom and travel',
  6: 'home, family, responsibility and love',
  7: 'study, reflection and inner growth',
  8: 'achievement, money and authority',
  9: 'completion, release and giving',
  11: 'intuition, inspiration and heightened sensitivity',
  22: 'large-scale building and practical vision',
  33: 'compassionate service and teaching',
}

export interface YearText {
  theme: string
  text: string
  do: string
  avoid: string
}

export const PERSONAL_YEAR: Record<number, YearText> = {
  1: {
    theme: 'A year of new beginnings',
    text: 'A new nine-year cycle starts. This is the year to plant seeds: start the project, take the job, make the move, set the direction for the next nine years. Energy is high, doors open to the bold, and what you begin now grows for years.',
    do: 'start things, take initiative, set clear goals, act independently',
    avoid: 'waiting for permission, clinging to the old, letting others set your agenda',
  },
  2: {
    theme: 'A year of patience and partnership',
    text: 'After the push of the one year, things slow down. The seeds are underground. This year rewards co-operation, patience, diplomacy and attention to detail. Relationships, both personal and working, come to the fore. Progress is real but quiet.',
    do: 'build partnerships, listen, gather information, be patient, look after details',
    avoid: 'forcing results, confrontation, making big solo moves',
  },
  3: {
    theme: 'A year of expression and enjoyment',
    text: 'Life opens up. This is a social, creative, expressive year: good for writing, speaking, socialising, travel for pleasure and anything that shows your talents. The trap is scattering yourself; keep an eye on money and commitments.',
    do: 'create, communicate, socialise, enjoy, show your work',
    avoid: 'scattering energy, overspending, gossip',
  },
  4: {
    theme: 'A year of work and foundations',
    text: 'Time to roll up your sleeves. A four year asks for steady work, organisation and building structures: budgets, routines, health habits, skills, property. It can feel heavy, but what you build now carries you through the rest of the cycle.',
    do: 'work steadily, organise, plan finances, look after health, finish practical tasks',
    avoid: 'shortcuts, laziness, neglecting the body',
  },
  5: {
    theme: 'A year of change and freedom',
    text: 'The midpoint of the cycle brings change, movement and the unexpected. Travel, new people, new work or a move are all likely. Welcome change, but choose it rather than running from things: it is a year to update your life, not tear it down.',
    do: 'travel, try new things, update your life, network, adapt',
    avoid: 'impulsive commitments, excess, restlessness for its own sake',
  },
  6: {
    theme: 'A year of home, love and responsibility',
    text: 'Family, home and relationships take centre stage. Commitments deepen, which can mean marriage, a new home, children or caring duties. Others will lean on you. It is a warm, settling year if you accept responsibility without martyrdom.',
    do: 'invest in home and family, commit, care, beautify, settle disputes',
    avoid: 'interfering, carrying everyone else’s load, perfectionism',
  },
  7: {
    theme: 'A year of reflection and inner growth',
    text: 'A quieter year for study, reflection and the inner life. Outer results may be slow; that is the point. Learn, research, rest and look honestly at where you are going. Intuition is strong. It is not the best year for hard selling or forcing deals.',
    do: 'study, reflect, rest, specialise, spend time in nature, trust your intuition',
    avoid: 'forcing outcomes, big speculative moves, isolating yourself completely',
  },
  8: {
    theme: 'A year of achievement and reward',
    text: 'Effort from earlier years pays off. An eight year brings recognition, promotion, money and power, together with heavier responsibility. Act with confidence and good judgement in business and finance; deal fairly, because what you sow is returned quickly.',
    do: 'pursue goals, ask for what you are worth, handle money well, lead',
    avoid: 'overreaching, cutting corners, neglecting health and family for work',
  },
  9: {
    theme: 'A year of completion and release',
    text: 'The end of the nine-year cycle. Finish, clear out and let go of what no longer fits: jobs, habits, possessions, sometimes relationships. Generosity and forgiveness are rewarded. Save the big new starts for next year.',
    do: 'finish projects, declutter, forgive, give, reflect on the cycle just ending',
    avoid: 'starting major new ventures, clinging to what is ending',
  },
}

export const MASTER_YEAR: Record<number, string> = {
  11: 'Because the year adds up to 11 before reducing, it carries the master vibration 11/2: intuition is sharper, nerves are more sensitive and inspiration can strike. Spiritual growth, creative insight and meaningful meetings stand out. Keep calm routines to steady the energy.',
  22: 'Because the year adds up to 22 before reducing, it carries the master vibration 22/4: a chance to build something bigger than usual and to lay foundations of real scale, with matching pressure. Plan carefully and think long term.',
  33: 'Because the year passes through 33, it carries the master vibration 33/6: service, healing and teaching are emphasised.',
}

export const PERSONAL_MONTH: Record<number, string> = {
  1: 'start something; act on your own initiative',
  2: 'slow down, co-operate and attend to details',
  3: 'communicate, create and enjoy company',
  4: 'work steadily and get organised',
  5: 'expect change, movement and new contacts',
  6: 'focus on home, family and responsibilities',
  7: 'reflect, study and rest',
  8: 'push for results in work and money',
  9: 'finish things and clear the decks',
}

/** What a Personal Day of each number suits. */
export const DAY_SUITS: Record<number, { suits: string; avoid: string }> = {
  1: { suits: 'starting things, applying, launching, taking the lead, working alone', avoid: 'waiting for others to move first' },
  2: { suits: 'teamwork, negotiation, listening, detail work, quiet talks with a partner', avoid: 'confrontation and rushing decisions' },
  3: { suits: 'socialising, writing, presenting, creative work, celebrations', avoid: 'heavy paperwork and careless spending' },
  4: { suits: 'hard work, paperwork, budgets, repairs, planning, exercise routines', avoid: 'shortcuts and speculation' },
  5: { suits: 'travel, change, marketing, meeting new people, trying something new', avoid: 'signing long-term commitments on impulse' },
  6: { suits: 'home, family, caring, beauty, fixing relationships, hosting', avoid: 'interfering in other people’s business' },
  7: { suits: 'rest, study, research, reflection, spiritual practice, time alone', avoid: 'hard selling and pushing for decisions' },
  8: { suits: 'business, money matters, negotiating, decisions, dealing with authority', avoid: 'overreaching and careless deals' },
  9: { suits: 'finishing, clearing out, giving, forgiving, ending what is done', avoid: 'starting major new ventures' },
}

export const PINNACLE_TEXT: Record<number, string> = {
  1: 'a period of independence and self-reliance: you are pushed to stand on your own, take the lead and develop willpower',
  2: 'a period of partnership and patience: progress comes through co-operation, relationships and attention to detail',
  3: 'a period of self-expression: creativity, social life and communication open doors, as long as you do not scatter yourself',
  4: 'a period of hard work and building: steady effort lays foundations in work, money and home',
  5: 'a period of change and freedom: travel, new experiences and turning points; adaptability is the key',
  6: 'a period of home and responsibility: family, marriage, caring duties and community take centre stage',
  7: 'a period of study and inner growth: specialised learning, reflection and spiritual questions come first',
  8: 'a period of achievement and power: career, money and authority grow, with matching responsibility',
  9: 'a period of completion and service: broad vision, generosity and letting go of what is outgrown',
  11: 'a master period of inspiration and intuition: spiritual insight and the chance to inspire others, with heightened sensitivity',
  22: 'a master period of building on a large scale: the chance to realise big plans that serve many people',
  33: 'a master period of compassionate service and teaching',
}

export const CHALLENGE_TEXT: Record<number, string> = {
  0: 'the challenge of choice: none of the usual obstacles is fixed for you, so the test is to choose a direction and commit to it',
  1: 'the challenge of self-assertion: learning to stand up for yourself without being domineering, and to act without waiting for approval',
  2: 'the challenge of sensitivity: learning not to be hurt or ruled by others’ opinions, and to co-operate without losing yourself',
  3: 'the challenge of self-expression: learning to share feelings and talents openly instead of hiding them or scattering them',
  4: 'the challenge of discipline: learning patience, order and steady work instead of resisting routine or becoming rigid',
  5: 'the challenge of freedom: learning to handle change and appetite wisely, neither fearing change nor chasing it',
  6: 'the challenge of responsibility: learning to care without controlling, and to accept people as they are',
  7: 'the challenge of faith: learning to trust life and other people instead of withdrawing into doubt or isolation',
  8: 'the challenge of power and money: learning a balanced relationship with material success, neither grasping nor neglecting it',
}

export const KARMIC_DEBT_TEXT: Record<number, string> = {
  13: 'Karmic debt 13 (13/4) speaks of effort: progress comes through hard, focused work, and shortcuts or laziness backfire. Finishing what you start and keeping order turn this into great practical strength.',
  14: 'Karmic debt 14 (14/5) speaks of freedom used wisely: excess, impulsiveness or running from commitment cause trouble. Moderation and staying with what you have chosen turn it into adaptable strength.',
  16: 'Karmic debt 16 (16/7) speaks of the fall of the ego: sudden upsets, often in relationships or plans built on pride, clear the way for something truer. Humility and honesty turn it into real wisdom.',
  19: 'Karmic debt 19 (19/1) speaks of independence learned the right way: you must stand on your own, yet also accept help. Using power for others, not only for yourself, turns it into strong leadership.',
}

export const LESSON_TEXT: Record<number, string> = {
  1: 'no 1s: learning to assert yourself, take initiative and trust your own judgement',
  2: 'no 2s: learning patience, tact and co-operation, and paying attention to small details',
  3: 'no 3s: learning to express yourself and to let joy and creativity in',
  4: 'no 4s: learning order, routine and steady work',
  5: 'no 5s: learning to welcome change and new experience',
  6: 'no 6s: learning responsibility in love, family and community',
  7: 'no 7s: learning to look deeper, study and trust your inner voice',
  8: 'no 8s: learning to handle money, authority and practical affairs',
  9: 'no 9s: learning compassion, tolerance and a wider view',
}

/** Bridge numbers: the gap between two core numbers and what closes it. */
export const BRIDGE_TEXT: Record<number, string> = {
  0: 'the two numbers are the same, so they speak with one voice and strengthen each other',
  1: 'bridge with 1: act on your own judgement more boldly',
  2: 'bridge with 2: more patience, tact and attention to others',
  3: 'bridge with 3: express yourself more openly and with more joy',
  4: 'bridge with 4: more method, order and steady effort',
  5: 'bridge with 5: more flexibility and openness to change',
  6: 'bridge with 6: more care and responsibility towards others',
  7: 'bridge with 7: more reflection and trust in your inner knowing',
  8: 'bridge with 8: more confidence with power, money and decisions',
}

/** Chaldean single numbers, after Cheiro. */
export const CHEIRO_SINGLE: Record<number, string> = {
  1: 'Sun: ambition, leadership, individuality and creative force',
  2: 'Moon: imagination, gentleness, sensitivity and changeable moods',
  3: 'Jupiter: ambition to rise, discipline, duty and success in authority',
  4: 'Uranus (Rahu): unconventional, independent, against the grain; success through effort',
  5: 'Mercury: quick wits, versatility, speculation, travel and nervous energy',
  6: 'Venus: love, beauty, magnetism, home and the arts',
  7: 'Neptune (Ketu): intuition, travel, mystical and original thought',
  8: 'Saturn: deep, serious, often misunderstood; great success or great struggle, through persistence',
  9: 'Mars: courage, energy, fighting spirit; success through struggle',
}

export interface CheiroCompound {
  symbol?: string
  text: string
  tone: 'favourable' | 'mixed' | 'challenging'
}

const same = (n: number): CheiroCompound => ({ ...CHEIRO_BASE[n], symbol: CHEIRO_BASE[n].symbol })

/** Cheiro's compound numbers, "Cheiro's Book of Numbers" (1926), retold in plain English. */
const CHEIRO_BASE: Record<number, CheiroCompound> = {
  10: { symbol: 'the Wheel of Fortune', text: 'honour, faith and self-confidence, with rise and fall; your name will be known for good or ill according to your aims. Plans tend to be carried out, so it is counted fortunate', tone: 'favourable' },
  11: { symbol: 'a clenched hand and a muzzled lion', text: 'hidden dangers, trials and betrayal by others; difficulties to overcome. A warning number', tone: 'challenging' },
  12: { symbol: 'the Sacrifice, or the Victim', text: 'anxiety and being sacrificed to the plans of others; take care whom you serve', tone: 'challenging' },
  13: { symbol: 'Death, a skeleton reaping', text: 'change of plans or place; not unlucky in itself, but power that can destroy its holder if misused, and a warning of the unexpected', tone: 'mixed' },
  14: { text: 'movement, gatherings of people and things, and dangers from natural forces. Good for money, speculation and business change, but risk comes from others’ rashness', tone: 'mixed' },
  15: { text: 'magic and mystery, eloquence, artistic gifts and personal magnetism; good for gaining money and favours. Lucky with good numbers, less so with 4s and 8s', tone: 'favourable' },
  16: { symbol: 'the Shattered Citadel', text: 'a tower struck by lightning: accidents and the defeat of plans. A warning to plan well in advance', tone: 'challenging' },
  17: { symbol: 'the Star of the Magi', text: 'peace and love; rising above trials; a name that lives after you. Fortunate', tone: 'favourable' },
  18: { text: 'materialism against the spirit: quarrels, upheaval, betrayal, and danger from the elements. Take great care', tone: 'challenging' },
  19: { symbol: 'the Prince of Heaven (the Sun)', text: 'happiness, success, esteem and honour. One of the most fortunate numbers', tone: 'favourable' },
  20: { symbol: 'the Awakening, or the Judgement', text: 'a call to a higher purpose; not a material number, so worldly success is uncertain. Delays overcome through spiritual growth', tone: 'mixed' },
  21: { symbol: 'the Universe, or the Crown of the Magi', text: 'advancement, honour and success after long struggle and testing. Fortunate', tone: 'favourable' },
  22: { symbol: 'a good man blinded by the folly of others', text: 'illusion, false judgement and being led by others. A warning to heed', tone: 'challenging' },
  23: { symbol: 'the Royal Star of the Lion', text: 'success, help from superiors and protection from the powerful. Very fortunate', tone: 'favourable' },
  24: { text: 'help from people of rank and gain through love and partnership. Fortunate', tone: 'favourable' },
  25: { text: 'strength gained through experience and watching people; success after early trials. Favourable for the future', tone: 'favourable' },
  26: { text: 'serious warnings: ruin through partners, bad advice or speculation. Choose associates with care', tone: 'challenging' },
  27: { symbol: 'the Sceptre', text: 'authority, power and command, with reward from creative intellect. Follow your own ideas. Fortunate', tone: 'favourable' },
  28: { text: 'great promise that can be lost: losses through trust in others, rivals and law, and the need to start again. Unfavourable', tone: 'challenging' },
  29: { text: 'uncertainty, treachery and deception by friends; trials in love. A serious warning', tone: 'challenging' },
  30: { text: 'thoughtful deduction and mental superiority; material matters are put aside by choice. Neither lucky nor unlucky', tone: 'mixed' },
  31: { text: 'like 30 but more self-contained and lonely; not fortunate in material things', tone: 'mixed' },
  32: { text: 'the magic power of 5, 14 and 23: fortunate when you hold to your own judgement; plans wrecked by others’ stubbornness if you do not', tone: 'favourable' },
  37: { text: 'good friendships, love and partnerships of every kind. Fortunate', tone: 'favourable' },
  43: { text: 'revolution, upheaval, strife and failure. Unfortunate', tone: 'challenging' },
  51: { symbol: 'the Warrior', text: 'sudden advancement, especially for leaders; but also enemies and danger', tone: 'mixed' },
}

const SAME_AS: Record<number, number> = { 33: 24, 34: 25, 35: 26, 36: 27, 38: 29, 39: 30, 40: 31, 41: 32, 42: 24, 44: 26, 45: 27, 46: 37, 47: 29, 48: 30, 49: 31, 50: 32, 52: 43 }

export function cheiroCompound(n: number): CheiroCompound | null {
  if (CHEIRO_BASE[n]) return CHEIRO_BASE[n]
  if (SAME_AS[n]) return { ...same(SAME_AS[n]), text: `read as ${SAME_AS[n]}: ${CHEIRO_BASE[SAME_AS[n]].text}` }
  return null
}

/** Plain-English names of the letters' positions. */
export const TRANSIT_NAME = { physical: 'Physical', mental: 'Mental', spiritual: 'Spiritual' } as const
