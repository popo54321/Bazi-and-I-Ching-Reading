import type { Article } from '../types'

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
        '사주팔자 is the Korean reading of the Chinese words 四柱八字, “four pillars, eight characters”. The year, month, day and hour of birth are each written as a pair of signs from the Chinese calendar: a heavenly stem (천간) on top and an earthly branch (지지) below. The four pairs make eight characters, and the reading is about how their five elements (오행) sit together.',
        'In everyday Korean, 사주 is often used loosely for any fortune-telling, and “사주를 보다” means “to have your fortune read”. The study itself is called 명리학 (命理學), “the study of the principles of fate”. Someone who practises it seriously is a 역술인 or 명리학자.',
        'The method is the Ziping method of China, the same one this app calls Bazi. A Korean and a Chinese reader working from the same birth time will write down the same eight characters. What differs is the vocabulary, some of the tools that are stressed, and the customs that have grown up around it in Korea.',
      ],
    },
    {
      heading: 'Where it comes from',
      paras: [
        'Nobody knows exactly when Ziping astrology reached Korea. The stems and branches, yin and yang and the five elements had been known on the peninsula for many centuries through Chinese books, and fortune-reading by the birth date was certainly in use by the start of the Joseon dynasty (1392 to 1897).',
        'Under Joseon it had an official place. The 관상감 (觀象監), the royal office for astronomy, the calendar and geomancy, included a section for 명과학 (命課學), the reading of fate and the choice of dates. Its officials were recruited through the 음양과, the state examination in yin-yang studies, which also tested astronomy (천문학) and geomancy (지리학). The rules for this exam were set down in the law code 경국대전, completed in the late 15th century. Court fate-readers chose auspicious days for royal weddings, funerals and building work.',
        'Outside the court, fortune-telling was a common trade. Many fortune-tellers in Joseon were blind men, and reading fate by the birth date was one of the few professions open to them. Families consulted readers before a marriage, a move or a burial, and the habit of checking a couple’s charts, 궁합, became a normal part of arranging a match.',
        'In the 20th century Korean masters wrote their own textbooks rather than only reprinting Chinese ones. Lee Seok-young (이석영, pen name 자강), whose 사주첩경 (四柱捷徑) is still widely read, and Park Jae-wan (박재완, pen name 도계) are among the best known. Their books use Chinese terms in their Korean reading, which is the vocabulary Korean practice still uses.',
      ],
    },
    {
      heading: 'What people use it for',
      paras: [
        'The questions are much the same as in China: career, money, health, the timing of change, and above all marriage. Korean clients often ask about their spouse (배우자) and about whether a partner’s chart suits theirs. Parents ask about a child’s talents and the right field of study, and some choose a child’s name with a 작명소, a name-giving office, so that the name adds an element the chart lacks.',
        'Two times of year are especially busy. At the lunar New Year (설날) many people have the coming year read, and before the big university entrance exam (수능) and job-hunting season, students and parents ask about results. Couples consult before setting a wedding date, and families before moving house.',
      ],
    },
    {
      heading: 'How a chart is built',
      paras: [
        'The chart is drawn up from a 만세력 (萬歲曆), a table of the pillars for every day, now always a computer program. The year begins at 입춘 (Start of Spring, around 4 February) and each month at one of the twelve 절기 solar terms, exactly as in Chinese practice. The day comes from the unbroken sixty-day cycle (육십갑자), and the hour from the two-hour period of birth.',
        'Time is a point Korean readers pay close attention to. Korea’s clocks run on UTC+9, the time of the 135th meridian, but Seoul sits near 127° East, so the sun reaches noon there about half an hour after the clock does. Many Korean readers therefore move the birth time back by around 30 minutes, which means the 자시 (子時) hour runs from about 23:30 to 01:30 by the clock. Korea also used UTC+8:30 at times in the 20th century, including 1954 to 1961, and births in those years need care.',
        'Each branch holds hidden stems, 지장간 (支藏干). Korean teaching gives them by 월률분야 (月律分野): the thirty days of a month are shared among the hidden stems by fixed numbers of days. 辰, for example, is 乙 for 9 days, 癸 for 3 and 戊 for 18. A reader can then say which hidden stem was in charge on the day of birth, called 사령 (司令).',
        'The ten-year luck periods, 대운 (大運), run forward or backward from the month pillar depending on the year stem’s yin or yang and the person’s sex. The number that says when they start, 대운수, is found by counting the days to the nearest solar term and dividing by three.',
      ],
    },
    {
      heading: 'How a reader reads it',
      paras: [
        'The day stem, 일간 (日干), stands for the person, and the day pillar as a whole, the 일주, is often the first thing a Korean reader names: “you are a 신미 일주” is a common opening. Then the reading usually follows these steps.',
      ],
      list: [
        '십성 (十星), the Ten Gods: each other character is named by its relation to the day stem. 비견 and 겁재 are peers, 식신 and 상관 are what you produce and express, 정재 and 편재 are wealth, 정관 and 편관 are authority and pressure, and 정인 and 편인 are support and learning. Korean apps often show how many of each a chart has, and talk of a chart being “heavy in 관” or “without 재”.',
        '12운성 (十二運星): the twelve life stages, from 장생 (birth) through 제왕 (peak) to 묘 (grave) and 절 (cut off), which show how strong each stem is on each branch.',
        '신강 or 신약, strong or weak: the reader asks whether the day stem has the season (득령), a root in its own day branch (득지) and help from the rest of the chart (득세).',
        '용신 (用神), the useful element. The main methods are 억부 (抑扶), weakening a strong day stem or helping a weak one, and 조후 (調候), warming a cold chart or cooling a hot one, for which Korean readers use the Chinese book 窮通寶鑑 under its Korean name 궁통보감. Others are 통관 (bridging two elements in conflict), 병약 (finding the “illness” in the chart and its “medicine”) and 전왕 (following an overwhelming element). Around the 용신 sit the 희신 that helps it, the 기신 that attacks it and the 구신 that feeds the 기신.',
        '격국 (格局), the chart’s structure, taken mainly from the month branch.',
        '합충형파해 (合沖刑破害): combinations, clashes, punishments, breaks and harms among the branches, plus 원진 (怨嗔), a pair of branches that resent each other.',
        '신살 (神煞), the symbolic stars. Korean practice leans on the twelve 신살 (12신살), such as 역마살 (travel and moving), 도화살 (charm and romance) and 화개살 (art, religion and solitude), counted from the year or day branch. Popular culture knows these well: someone who travels a lot is said to have 역마살.',
        '공망 (空亡), the void: two branches that are “empty” for each day pillar, which weaken what they touch.',
      ],
    },
    {
      heading: 'Timing: 대운, 세운 and 삼재',
      paras: [
        'Each 대운 brings a stem and branch for ten years, and the reader judges whether it brings the 용신 or the 기신. Each year has its 세운 (歲運), the year’s own pillar. Ages are a source of confusion: older books and many readers count in 세는나이, the traditional Korean age in which a baby is one at birth and everyone gains a year at New Year, while the law switched to 만 나이, the international age, in June 2023.',
        '삼재 (三災), “three disasters”, is a nine-year cycle in which three years in a row are counted as risky. Which years they are depends on the birth-year animal: people born in the years of the monkey, rat or dragon (申子辰), for instance, have 삼재 in the years of the tiger, rabbit and dragon. The three years are called 들삼재 (entering), 눌삼재 (staying) and 날삼재 (leaving). 삼재 belongs to folk practice more than to classical 명리학, and many serious readers play it down, but it is widely known and some families still buy a 삼재 talisman (부적) or visit a temple when one begins.',
      ],
    },
    {
      heading: 'Marriage matching: 궁합',
      paras: [
        '궁합 (宮合) is the comparison of two people’s charts before marriage, and it is the use of Saju most Koreans know. A simple 겉궁합, “outer matching”, compares the two birth-year animals or the 납음 elements of the year pillars. A fuller 속궁합, “inner matching”, compares the day pillars: whether the day stems combine (천간합), whether the day branches clash, and whether each person’s chart supplies the other’s 용신.',
        '원진 is taken more seriously in Korean 궁합 than in most Chinese practice. A couple whose year animals form a 원진 pair, such as the rat and the goat or the ox and the horse, may be told they will irritate each other. In the past a bad 궁합 could end a proposed match; today most couples treat it as advice, though some parents still take it to heart.',
      ],
    },
    {
      heading: 'Korean almanac customs and 토정비결',
      paras: [
        'Korean date customs come from the same calendar. 손 없는 날, the days when the wandering spirit 손 is said to be absent, falls on lunar days ending in 9 or 0, and moving companies in Korea charge more on those days because demand is high. The twelve day officers, 12직 (建除十二神), are used as in China, and the leap month (윤달) is thought a safe time for jobs like moving graves or making burial clothes.',
        '토정비결 (土亭秘訣) is a different thing from Saju, though the two are often mixed up. It is a book of yearly fortunes credited to the Joseon scholar 이지함 (李之菡, pen name 토정, 1517 to 1578); many scholars think it was written later and given his name. It uses the lunar year, month and day of birth to pick one of 144 numbered readings for the coming year, with a short verse for each month. It needs no four pillars, no elements and no birth hour. Reading your 토정비결 at New Year was a common household custom and is still offered by fortune sites.',
      ],
    },
    {
      heading: 'How Korean practice differs, and where it does not',
      paras: [
        'The core is the same as Chinese Bazi: the pillars, the Ten Gods, strength, the useful element, the luck periods and the classic Chinese books, which Korean readers study in the original or in translation. A Korean reading would make sense to a Chinese reader once the words are translated.',
        'The differences are mostly of emphasis. Korean teaching gives the hidden stems by 월률분야 days, uses the twelve 신살 more than most Chinese readers do, counts 원진 in matching, keeps 삼재 and 손 없는 날 in everyday life, and argues hard about the time correction for Korea’s longitude and about 야자시 (夜子時), whether a birth between 23:00 and midnight belongs to the old day or the new one.',
      ],
    },
    {
      heading: 'How it is used today',
      paras: [
        'Saju is a normal part of Korean life. 철학관 (哲學館), “philosophy houses”, are small offices where a reader works through a client’s chart; the name gives the trade a scholarly ring. 사주카페, cafés where a reader sits at the table while you drink coffee, are popular with young people and are found around university districts.',
        'Most consulting now happens on phones. Fortune apps and portal sites give a free daily fortune, a yearly reading and 궁합 from the birth date and hour. Some universities and private schools teach 명리학 as a course, and there are many books and video channels on it.',
      ],
    },
    {
      heading: 'What it can and cannot tell you',
      paras: [
        'Saju is a cultural tradition, not a science. There is no good evidence that the moment of birth fixes character or events, and many people share the same eight characters. Korean readers themselves often say the chart shows tendencies and timing, and that effort and choices decide what is made of them.',
        'It can be a useful prompt for thinking about your strengths, your habits and your plans for the next few years, and 궁합 can start a frank conversation between a couple. It should not decide a marriage, a medical question or a large financial step on its own. Take any reading, including this app’s, as one view among several.',
      ],
    },
    {
      heading: 'In Destiny Atlas',
      paras: [
        'The Saju view uses the same pillars as the Bazi chart, so the two never disagree on the characters, unless you set Saju’s own time choices under Birth details: sun time on or off, and 야자시 counted as the next day or the same day. Every page that reads Saju follows those choices.',
        'On top of the pillars the app adds the Korean layer: 십성, 지장간 by 월률분야 days and the ruling stem at birth (사령), 12운성 (both on each branch and with each stem on its own branch), 득령, 득지 and 득세, 신강 or 신약, and the 용신 with its 희신, 기신 and 구신. The 용신 is found by 억부, except in the hottest and coldest months (巳午未 and 亥子丑), when 조후 from the 궁통보감 table decides. It also names the 격국 and lists 합충형파해 with 원진, the twelve 신살 from both the year and the day branch, special 신살 such as 백호살 and 괴강살, and 공망.',
        'For timing it gives the 대운 with their starting age in both 만 나이 and 세는나이 and each year’s 세운, each with a rule-of-thumb verdict, plus your 삼재 years. The profile reading is written in plain English.',
        'The Korean calendar is computed in Korean time, so its lunar dates are Korea’s, not China’s (설날 2027 falls on 7 February in Korea and 6 February in China). It shows 일진, the 24 절기, 12직, 손 없는 날, Korean holidays and the days that clash with your day branch. Saju also feeds the Korean line in Good days, the 삼재 dates in Year ahead, and Compatibility, where 겉궁합 by year animals (with 원진) and 속궁합 by day stems and branches are weighed with each person’s 용신. The app does not compute 토정비결 or 생기복덕 lucky days by age.',
      ],
    },
  ],
  terms: [
    { term: '사주팔자', meaning: '“Four pillars, eight characters”: the birth chart, and the art of reading it.' },
    { term: '명리학', meaning: 'The study of fate from the birth pillars; the formal name for Saju.' },
    { term: '만세력', meaning: 'The perpetual calendar of pillars used to draw up a chart.' },
    { term: '천간 · 지지', meaning: 'The ten heavenly stems and twelve earthly branches that make up each pillar.' },
    { term: '일간', meaning: 'Day stem: the top character of the day pillar, standing for the person.' },
    { term: '십성', meaning: 'The Ten Gods: the ten relationships other characters have to the day stem.' },
    { term: '지장간', meaning: 'Hidden stems inside each branch.' },
    { term: '월률분야', meaning: 'The Korean way of sharing a month’s days among a branch’s hidden stems.' },
    { term: '12운성', meaning: 'The twelve life stages a stem passes through on the twelve branches.' },
    { term: '신강 · 신약', meaning: 'A strong or weak day stem.' },
    { term: '용신', meaning: 'The useful element that best balances the chart.' },
    { term: '억부 · 조후', meaning: 'The two main ways to find the 용신: balancing strength, and balancing heat and cold.' },
    { term: '격국', meaning: 'The structure of the chart, set mainly by the month branch.' },
    { term: '신살', meaning: 'Symbolic stars such as 역마살 and 도화살, found from fixed tables.' },
    { term: '원진', meaning: 'Six pairs of branches said to resent each other, such as 子 and 未.' },
    { term: '공망', meaning: 'The void: two branches read as empty for a given pillar.' },
    { term: '대운 · 세운', meaning: 'Ten-year luck periods, and the pillar of each single year.' },
    { term: '삼재', meaning: 'Three risky years in a row, every nine years, set by the birth-year animal.' },
    { term: '궁합', meaning: 'Marriage matching: comparing two people’s charts.' },
    { term: '토정비결', meaning: 'A separate book of yearly fortunes, read at New Year, which does not use the four pillars.' },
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
