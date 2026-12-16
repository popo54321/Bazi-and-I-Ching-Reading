import type { Article } from '../../learn/types.ts'

export const saju: Article = {
  id: 'saju',
  name: 'Korean Saju',
  native: '사주팔자 · 四柱八字',
  summary:
    'The Korean practice of reading a person’s life from the four pillars of their birth, the same eight characters as Chinese Bazi, with its own words, emphases and customs.',
  sections: [
    {
      heading: 'What it is',
      paras: [
        'The name means “four pillars, eight characters”: 사주팔자 in Korean, from the Chinese 四柱八字. The year, month, day and hour of birth are each written as a pair of signs from the Chinese calendar: a top sign, called a heavenly stem (천간), and a bottom sign, called an earthly branch (지지). The four pairs make eight characters, and the reading is about how their five elements (오행) sit together.',
        'In everyday Korean, 사주 is often used loosely for any fortune-telling, and “사주를 보다” means “to have your fortune read”. The study itself has a formal name, “the study of the principles of fate” (명리학, 命理學). Someone who practises it seriously is called a 역술인 or 명리학자.',
        'The method is the Ziping method of China, the same one this app calls Bazi. A Korean and a Chinese reader working from the same birth time will write down the same eight characters. What differs is the vocabulary, some of the tools that are stressed, and the customs that have grown up around it in Korea.',
      ],
    },
    {
      heading: 'Where it comes from',
      paras: [
        'Nobody knows exactly when Ziping astrology reached Korea. The stems and branches, yin and yang and the five elements had been known on the peninsula for many centuries through Chinese books, and fortune-reading by the birth date was certainly in use by the start of the Joseon dynasty (1392 to 1897).',
        'Under Joseon it had an official place. The royal office for astronomy, the calendar and geomancy (관상감, 觀象監) included a section for reading fate and choosing dates (명과학, 命課學). Its officials were recruited through the state examination in yin-yang studies (음양과), which also tested astronomy (천문학) and geomancy (지리학). The rules for this exam were set down in the law code 경국대전 (the Great Code of State Administration), completed in the late 15th century. Court fate-readers chose auspicious days for royal weddings, funerals and building work.',
        'Outside the court, fortune-telling was a common trade. Many fortune-tellers in Joseon were blind men, and reading fate by the birth date was one of the few professions open to them. Families consulted readers before a marriage, a move or a burial, and the habit of checking a couple’s charts (궁합) became a normal part of arranging a match.',
        'In the 20th century Korean masters wrote their own textbooks rather than only reprinting Chinese ones. Lee Seok-young (이석영, pen name 자강), whose 사주첩경 (四柱捷徑) is still widely read, and Park Jae-wan (박재완, pen name 도계) are among the best known. Their books use Chinese terms in their Korean reading, which is the vocabulary Korean practice still uses.',
      ],
    },
    {
      heading: 'What people use it for',
      paras: [
        'The questions are much the same as in China: career, money, health, the timing of change, and above all marriage. Korean clients often ask about their spouse (배우자) and about whether a partner’s chart suits theirs. Parents ask about a child’s talents and the right field of study, and some choose a child’s name at a name-giving office (작명소), so that the name adds an element the chart lacks.',
        'Two times of year are especially busy. At the lunar New Year (설날) many people have the coming year read, and before the big university entrance exam (수능) and job-hunting season, students and parents ask about results. Couples consult before setting a wedding date, and families before moving house.',
      ],
    },
    {
      heading: 'How a chart is built',
      paras: [
        'The chart is drawn up from a table of the pillars for every day (만세력, 萬歲曆), now always a computer program. The year begins at the Start of Spring (입춘), around 4 February, and each month at one of twelve fixed points in the sun’s year, the solar terms (절기), exactly as in Chinese practice. The day comes from the unbroken sixty-day cycle (육십갑자), and the hour from the two-hour period of birth.',
        'Time is a point Korean readers pay close attention to. Korea’s clocks run on UTC+9, the time of the 135th meridian, but Seoul sits near 127° East, so the sun reaches noon there about half an hour after the clock does. Many Korean readers therefore move the birth time back by around 30 minutes, which means the rat hour (자시, 子時) runs from about 23:30 to 01:30 by the clock. Korea also used UTC+8:30 at times in the 20th century, including 1954 to 1961, and births in those years need care.',
        'Each bottom sign holds smaller top signs hidden inside it, the hidden stems (지장간, 支藏干). Korean teaching shares the thirty days of a month among these hidden stems by fixed numbers of days, a rule called 월률분야 (月律分野). 辰, for example, is 乙 for 9 days, 癸 for 3 and 戊 for 18. A reader can then say which hidden stem was in charge on the day of birth (사령, 司令).',
        'The ten-year stretches of life, the luck periods (대운, 大運), run forward or backward from the month pillar depending on the year stem’s yin or yang and the person’s sex. The number that says when they start (대운수) is found by counting the days to the nearest solar term and dividing by three.',
      ],
    },
    {
      heading: 'How a reader reads it',
      paras: [
        'The top sign of the day of birth, the day stem (일간, 日干), stands for the person, and the day pillar as a whole (일주) is often the first thing a Korean reader names: “you are a 신미 일주” is a common opening. Then the reading usually follows these steps.',
      ],
      list: [
        { lead: 'The ten roles', term: '십성 (十星), the Ten Gods', text: 'Each other sign is named by how it relates to the day stem, the sign that stands for you. Your peers are 비견 and 겁재; what you make and say is 식신 and 상관; wealth is 정재 and 편재; authority and pressure are 정관 and 편관; support and learning are 정인 and 편인. Korean apps often show how many of each a chart has, and say a chart is “heavy in 관” (authority) or “without 재” (wealth).' },
        { lead: 'Twelve stages of life', term: '12운성 (十二運星)', text: 'Twelve steps from birth (장생) through the peak (제왕) to the grave (묘) and cut off (절). They show how strong each top sign is on each bottom sign.' },
        { lead: 'A strong or weak self', term: '신강 · 신약', text: 'The reader asks whether the day stem has the season on its side (득령), a root in its own day branch (득지) and help from the rest of the chart (득세).' },
        { lead: 'The element that helps you', term: '용신 (用神), the useful element', text: 'The main ways to find it are balancing strength (억부, 抑扶), which weakens a strong day stem or helps a weak one, and balancing heat and cold (조후, 調候), which warms a cold chart or cools a hot one. For heat and cold Korean readers use the Chinese book 窮通寶鑑 under its Korean name 궁통보감. Other ways are bridging two elements in conflict (통관), finding the chart’s “illness” and its “medicine” (병약) and going with an overwhelming element (전왕). Around the helping element sit the one that helps it (희신), the one that attacks it (기신) and the one that feeds the attacker (구신).' },
        { lead: 'The chart’s overall shape', term: '격국 (格局)', text: 'Taken mainly from the month branch.' },
        { lead: 'Pulls and pushes between signs', term: '합충형파해 (合沖刑破害)', text: 'Pairings, clashes, punishments, breaks and harms among the bottom signs, plus pairs that resent each other (원진, 怨嗔).' },
        { lead: 'Lucky and unlucky marker stars', term: '신살 (神煞), the symbolic stars', text: 'Korean practice leans on twelve of them (12신살), counted from the year or day branch, such as the travel star for moving about (역마살), the peach blossom for charm and romance (도화살) and the canopy star for art, religion and solitude (화개살). Popular culture knows these well: someone who travels a lot is said to have 역마살.' },
        { lead: 'Empty spots', term: '공망 (空亡), the void', text: 'Two bottom signs count as “empty” for each day pillar, and they weaken what they touch.' },
      ],
    },
    {
      heading: 'Timing: ten-year stretches, single years and the three hard years',
      term: '대운 · 세운 · 삼재',
      paras: [
        'Each ten-year stretch (대운) brings a stem and branch for ten years, and the reader judges whether it brings the element that helps the chart (용신) or the one that works against it (기신). Each year has its own pillar too (세운, 歲運). Ages are a source of confusion: older books and many readers count in the traditional Korean age (세는나이), in which a baby is one at birth and everyone gains a year at New Year, while the law switched to the international age (만 나이) in June 2023.',
        'The “three disasters” (삼재, 三災) come in a nine-year cycle in which three years in a row are counted as risky. Which years they are depends on the birth-year animal: people born in the years of the monkey, rat or dragon (申子辰), for instance, have them in the years of the tiger, rabbit and dragon. The three years are called entering (들삼재), staying (눌삼재) and leaving (날삼재). The three hard years belong to folk practice more than to the classical study, and many serious readers play it down, but it is widely known and some families still buy a talisman against them (부적) or visit a temple when one begins.',
      ],
    },
    {
      heading: 'Marriage matching',
      term: '궁합',
      paras: [
        'Comparing two people’s charts before marriage (궁합, 宮合) is the use of Saju most Koreans know. A simple “outer matching” (겉궁합) compares the two birth-year animals or the sound elements of the year pillars (납음). A fuller “inner matching” (속궁합) compares the day pillars: whether the day stems pair up (천간합), whether the day branches clash, and whether each person’s chart supplies the element the other needs.',
        'Pairs of signs that resent each other (원진) are taken more seriously in Korean matching than in most Chinese practice. A couple whose year animals form such a pair, such as the rat and the goat or the ox and the horse, may be told they will irritate each other. In the past a bad match could end a proposed match; today most couples treat it as advice, though some parents still take it to heart.',
      ],
    },
    {
      heading: 'Korean almanac customs and the New Year fortune book',
      term: '토정비결',
      paras: [
        'Korean date customs come from the same calendar. The days with no wandering spirit (손 없는 날), when the spirit 손 is said to be away, fall on lunar days ending in 9 or 0, and moving companies in Korea charge more on those days because demand is high. The twelve day officers, which mark each day as good for some jobs and bad for others (12직, 建除十二神), are used as in China, and the leap month (윤달) is thought a safe time for jobs like moving graves or making burial clothes.',
        'The New Year fortune book, 토정비결 (土亭秘訣), is a different thing from Saju, though the two are often mixed up. It is a book of yearly fortunes credited to the Joseon scholar Yi Ji-ham (이지함, 李之菡, pen name 토정, 1517 to 1578); many scholars think it was written later and given his name. It uses the lunar year, month and day of birth to pick one of 144 numbered readings for the coming year, with a short verse for each month. It needs no four pillars, no elements and no birth hour. Reading it at New Year was a common household custom and is still offered by fortune sites.',
      ],
    },
    {
      heading: 'How Korean practice differs, and where it does not',
      paras: [
        'The core is the same as Chinese Bazi: the pillars, the Ten Gods, strength, the useful element, the luck periods and the classic Chinese books, which Korean readers study in the original or in translation. A Korean reading would make sense to a Chinese reader once the words are translated.',
        'The differences are mostly of emphasis. Korean teaching shares out the hidden stems by days (월률분야), uses the twelve marker stars (신살) more than most Chinese readers do, counts resentful pairs (원진) in matching, keeps the three hard years (삼재) and the days with no wandering spirit (손 없는 날) in everyday life, and argues hard about the time correction for Korea’s longitude and about the late rat hour (야자시, 夜子時): whether a birth between 23:00 and midnight belongs to the old day or the new one.',
      ],
    },
    {
      heading: 'How it is used today',
      paras: [
        'Saju is a normal part of Korean life. “Philosophy houses” (철학관, 哲學館) are small offices where a reader works through a client’s chart; the name gives the trade a scholarly ring. Saju cafés (사주카페), where a reader sits at the table while you drink coffee, are popular with young people and found around university districts.',
        'Most consulting now happens on phones. Fortune apps and portal sites give a free daily fortune, a yearly reading and a couple match from the birth date and hour. Some universities and private schools teach the study as a course, and there are many books and video channels on it.',
      ],
    },
    {
      heading: 'What it can and cannot tell you',
      paras: [
        'Saju is a cultural tradition, not a science. There is no good evidence that the moment of birth fixes character or events, and many people share the same eight characters. Korean readers themselves often say the chart shows tendencies and timing, and that effort and choices decide what is made of them.',
        'It can be a useful prompt for thinking about your strengths, your habits and your plans for the next few years, and a couple match can start a frank conversation between a couple. It should not decide a marriage, a medical question or a large financial step on its own. Take any reading, including this app’s, as one view among several.',
      ],
    },
    {
      heading: 'In Destiny Atlas',
      paras: [
        'The Saju view uses the same pillars as the Bazi chart, so the two never disagree on the characters, unless you set Saju’s own time choices under Birth details: sun time on or off, and the late rat hour (야자시, 23:00 to midnight) counted as the next day or the same day. Every page that reads Saju follows those choices.',
        'On top of the pillars the app adds the Korean layer. It names the role of each sign (십성), the hidden stems shared out by days (지장간, 월률분야) and the stem in charge at birth (사령), and the twelve stages of life (12운성), both on each branch and with each stem on its own branch. It weighs whether you have the season, a root and help (득령, 득지, 득세), says whether you are strong or weak (신강, 신약), and finds the element that helps you (용신) with the ones that help it, work against it and feed the trouble (희신, 기신, 구신). The helping element comes from balancing strength (억부), except in the hottest and coldest months (巳午未 and 亥子丑), when balancing heat and cold (조후) from the 궁통보감 table decides. It also names the chart’s shape (격국) and lists the pulls and pushes between signs (합충형파해) with resentful pairs (원진), the twelve marker stars (신살) from both the year and the day branch, special ones such as the white tiger star and the strong-willed star (백호살, 괴강살), and the empty spots (공망).',
        'For timing it gives the ten-year stretches (대운) with their starting age in both international and Korean age (만 나이, 세는나이) and each year’s pillar (세운), each with a rule-of-thumb verdict, plus your three hard years (삼재). The profile reading is written in plain English.',
        'The Korean calendar is computed in Korean time, so its lunar dates are Korea’s, not China’s (lunar New Year, 설날, falls on 7 February 2027 in Korea and 6 February in China). It shows each day’s pillar (일진), the 24 solar terms (절기), the day officers (12직), the days with no wandering spirit (손 없는 날), Korean holidays and the days that clash with your day branch. Saju also feeds the Korean line in Good days, the three hard years in Year ahead, and Compatibility, where outer matching by year animals (겉궁합, with 원진) and inner matching by day stems and branches (속궁합) are weighed with each person’s helping element. The app does not work out the New Year fortune book (토정비결) or the lucky days by age (생기복덕).',
      ],
    },
  ],
  terms: [
    { term: '사주팔자', plain: 'The birth chart and its reading', meaning: '“Four pillars, eight characters”: the birth chart, and the art of reading it.' },
    { term: '명리학', plain: 'The formal name of the art', meaning: 'The study of fate from the birth pillars; the formal name for Saju.' },
    { term: '만세력', plain: 'The calendar table used to draw a chart', meaning: 'The perpetual calendar of pillars used to draw up a chart.' },
    { term: '천간 · 지지', plain: 'The top and bottom signs', meaning: 'The ten heavenly stems and twelve earthly branches that make up each pillar.' },
    { term: '일간', plain: 'You, in the chart', meaning: 'Day stem: the top character of the day pillar, standing for the person.' },
    { term: '십성', plain: 'The ten roles', meaning: 'The Ten Gods: the ten relationships other characters have to the day stem.' },
    { term: '지장간', plain: 'Signs hidden inside a bottom sign', meaning: 'Hidden stems inside each branch.' },
    { term: '월률분야', plain: 'Sharing out the month’s days', meaning: 'The Korean way of sharing a month’s days among a branch’s hidden stems.' },
    { term: '12운성', plain: 'Twelve stages of life', meaning: 'The twelve life stages a stem passes through on the twelve branches.' },
    { term: '신강 · 신약', plain: 'A strong or weak self', meaning: 'A strong or weak day stem.' },
    { term: '용신', plain: 'The element that helps you', meaning: 'The useful element that best balances the chart.' },
    { term: '억부 · 조후', plain: 'Two ways to find the helping element', meaning: 'The two main ways to find the helping element (용신): balancing strength, and balancing heat and cold.' },
    { term: '격국', plain: 'The chart’s overall shape', meaning: 'The structure of the chart, set mainly by the month branch.' },
    { term: '신살', plain: 'Lucky and unlucky marker stars', meaning: 'Symbolic stars such as the travel star (역마살) and the peach blossom (도화살), found from fixed tables.' },
    { term: '원진', plain: 'Pairs that resent each other', meaning: 'Six pairs of branches said to resent each other, such as the rat (子) and the goat (未).' },
    { term: '공망', plain: 'Empty spots', meaning: 'The void: two branches read as empty for a given pillar.' },
    { term: '대운 · 세운', plain: 'Ten-year stretches and single years', meaning: 'Ten-year luck periods, and the pillar of each single year.' },
    { term: '삼재', plain: 'Three hard years', meaning: 'Three risky years in a row, every nine years, set by the birth-year animal.' },
    { term: '궁합', plain: 'Marriage matching', meaning: 'Marriage matching: comparing two people’s charts.' },
    { term: '토정비결', plain: 'A New Year fortune book', meaning: 'A separate book of yearly fortunes, read at New Year, which does not use the four pillars.' },
  ],
  sources: [
    'Xu Ziping 徐子平 and the Chinese Ziping tradition on which Saju rests',
    '窮通寶鑑 (궁통보감), the Chinese text on climate balance used for 조후',
    '子平真詮 and 滴天髓, Chinese classics widely studied in Korea',
    '경국대전 (late 15th century), the Joseon law code that set out the 음양과 examination',
    '이지함 李之菡 (토정, 1517 to 1578), to whom 토정비결 is credited',
    '이석영 (자강), author of 사주첩경 四柱捷徑',
    '박재완 (도계), 20th-century Korean master and author',
  ],
}
