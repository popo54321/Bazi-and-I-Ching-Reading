import type { Article } from '../../learn/types.ts'

export const bazi: Article = {
  id: 'bazi',
  name: 'Bazi',
  native: '八字 · 四柱命理',
  summary:
    'A Chinese way of reading a person’s character and the turns of their life from the moment of birth, written as four pairs of calendar signs: eight characters in all.',
  sections: [
    {
      heading: 'What it is',
      paras: [
        'The name means “eight characters” (八字). The Chinese calendar names every year, month, day and two-hour period with a pair of signs: one of ten top signs, the Heavenly Stems (天干), and one of twelve bottom signs, the Earthly Branches (地支), underneath. Write down the four pairs for the moment someone was born and you have four pillars of two characters each, which is why the art is also called Four Pillars of Destiny (四柱).',
        'Each of those eight characters belongs to one of the five elements: Wood, Fire, Earth, Metal and Water. Each is also yin or yang. A Bazi reading is an account of how these elements sit together in one chart: which are strong, which are missing, which feed each other and which clash.',
        'The centre of the chart is the stem of the day pillar, called the Day Master (日主). It stands for the person. Every other character is read by what it does to the Day Master: whether it supports it, drains it, controls it or is controlled by it. That single idea runs through everything else in the art.',
        'Bazi is also called Ziping (子平) astrology, after Xu Ziping, the teacher tradition credits with giving it its present form. In Chinese it is usually filed under “the principles of fate” (命理), alongside Zi Wei Dou Shu.',
      ],
    },
    {
      heading: 'Where it comes from',
      paras: [
        'The building blocks are very old. The cycle of sixty stem-and-branch pairs (六十甲子) was used to count days as far back as the Shang dynasty, where it appears on oracle bones from more than three thousand years ago. Counting years with the same cycle became standard under the Han. The theory of yin and yang and the five elements took shape in the Warring States and Han periods, and with it the idea that a moment in time has an elemental character.',
        'Fate-reading from the birth date is recorded in the Tang dynasty. Li Xuzhong (李虛中), an official of the late 8th and early 9th centuries, is the first name usually given. The writer Han Yu (韓愈) wrote his grave inscription and noted that Li could judge a person’s life and death, rank and fortune from the stems and branches of the year, month and day of birth. In Li’s method the year pillar mattered most, and the hour was not yet a full pillar.',
        'Tradition credits Xu Ziping (徐子平), who lived around the 10th century, at the end of the Five Dynasties or the start of the Song, with two changes: adding the hour as a fourth pillar and moving the centre of the reading from the year to the day stem. His dates and life are not well documented, and historians treat the change as something that happened over the Song period rather than the work of one person. The name stuck all the same, and the method is still called Ziping.',
        'The classic texts came later. 淵海子平 is credited to Xu Dasheng (徐大升) of the Southern Song; the version read today was edited in the Ming. 三命通會, a large compendium by Wan Minying (萬民英), dates from the Ming in the 16th century. 滴天髓 is a short verse text of uncertain date; one tradition attributes the commentary to Liu Ji (劉基) of the early Ming, but that is disputed, and the text is now mostly read with the Qing-era commentary of Ren Tieqiao (任鐵樵). 子平真詮 was written by Shen Xiaozhan (沈孝瞻) in the Qing, in the 18th century. 窮通寶鑑 is an older text on seasonal balance, revised and published in the Qing by Yu Chunting (余春台).',
        'In the early 20th century writers such as Xu Lewu (徐樂吾), Yuan Shushan (袁樹珊) and Wei Qianli (韋千里) published commentaries and plain-language guides that most modern teaching still follows. After 1949 fortune-telling was discouraged in mainland China, and the art was kept alive mainly in Hong Kong, Taiwan and among Chinese communities in South-East Asia. It has since come back on the mainland as well.',
      ],
    },
    {
      heading: 'What people use it for',
      paras: [
        'Most people come to Bazi with practical questions. What kind of work suits me? Is this a good time to change jobs, marry, buy property or start a business? Why do I keep running into the same kind of trouble? Will this ten years be easier than the last?',
        'A reader answers through the chart’s elements and their roles. Someone whose chart is short of Fire may be told to work with Fire, which can mean a sunny direction, a warm colour or a trade linked to that element. The same chart also shows which years and ten-year periods bring the missing element and which take it away.',
        'Families have long used Bazi when arranging marriages, comparing the two charts for harmony and clashes. It is also used to choose a date: a wedding, an opening or a house move is set on a day whose pillars suit the people involved. Some parents ask for a child’s chart before choosing a name, so the characters of the name can supply an element the chart lacks.',
      ],
    },
    {
      heading: 'How a chart is built',
      paras: [
        'The chart needs the date and time of birth and the place, because the time is local. The year and month pillars follow the sun, not the lunar calendar. The Bazi year starts at the Start of Spring (立春), on 3, 4 or 5 February, and each month starts at one of the twelve “節” solar terms, such as 驚蟄 in early March. Someone born on 1 February belongs to the year before.',
        'The day pillar comes from the unbroken sixty-day cycle, which has run without a gap for well over two thousand years. The hour pillar takes the two-hour period of birth: 子 is 23:00 to 01:00, 丑 is 01:00 to 03:00, and so on round the clock. The stem of the hour depends on the stem of the day, and the stem of the month depends on the stem of the year, by fixed tables.',
        'Each branch also holds one to three hidden stems (藏干). The branch 寅, for example, holds 甲 Wood as its main part, with smaller parts of 丙 Fire and 戊 Earth. These hidden stems count when the elements are added up, so a chart has more in it than the eight visible characters suggest.',
        'Last comes the set of ten-year luck pillars (大運). They start from the month pillar and run forward or backward through the sixty-pair cycle, depending on whether the year stem is yang or yin and whether the person is male or female. The age at which the first luck pillar begins is found by counting the days from birth to the next or the previous solar term: by the classic rule, three days make one year.',
      ],
    },
    {
      heading: 'How a reader reads it',
      paras: [
        'Readers differ in style, but most work through the chart in roughly the same order.',
      ],
      list: [
        'Find the Day Master and its element. A 甲 Day Master is tall, yang Wood, like a tree; a 乙 Day Master is yin Wood, like a vine or grass. The ten stems each have a well-known character.',
        'Name every other character by its Ten God (十神), the relationship it has to the Day Master. The same element is a Companion (比肩, 劫財); the element the Day Master produces is Output (食神, 傷官); the element it controls is Wealth (正財, 偏財); the element that controls it is Influence or Officer (正官, 七殺); the element that produces it is Resource (正印, 偏印). These are the vocabulary of the reading: Wealth stands for money and, for a man, his wife; Officer for rank, rules and, for a woman, her husband; Resource for learning, support and the mother.',
        'Judge the strength of the Day Master. The season of birth counts most: a Wood Day Master born in spring, when Wood is in power, starts strong. Then the reader adds up the support (Companion and Resource) against the drain (Output, Wealth and Influence).',
        'Choose the useful element (用神). A strong Day Master needs draining or controlling; a weak one needs support. The book 窮通寶鑑 adds a second test, heat and cold (調候, climate): a chart born in deep winter needs warmth, one born at midsummer needs water, whatever its strength.',
        'Find the structure (格局). The classic method, set out in the book 子平真詮, takes the role (Ten God) of the month’s bottom sign as the chart’s frame: a Direct Officer pattern, an Eating God pattern and so on. Each pattern has its own rules for what makes it work and what breaks it.',
        'Look at the interactions between the branches and stems: combinations (六合, 三合, 天干合), clashes (六沖), punishments (刑), harms (害) and breaks (破). A clash between the day branch and the month branch, for example, is read as tension between a person’s home life and their working life or parents.',
        'Add the symbolic stars (神煞), such as the helpful Nobleman (天乙貴人), Peach Blossom for romance (桃花) and the Travelling Horse for moving about (驛馬), and the Void (空亡), two signs read as empty. Classical writers such as Shen Xiaozhan treated these as secondary to the elements.',
      ],
    },
    {
      heading: 'Timing: luck pillars and years',
      paras: [
        'Bazi is as much about timing as about character. Each ten-year luck pillar brings its own stem and branch, and the reader asks how that pair meets the birth chart. If it brings the useful element, the decade is easier; if it brings the element that hurts the chart, it is harder. Many readers say the stem colours the first five years and the branch the second five, though not every school splits it that way.',
        'Each year (流年) and month (流月) has its own pillar too, so a year is read against both the birth chart and the current luck pillar. A year whose branch clashes with the day branch is often a year of change at home or in a relationship. Readers also note the year that clashes with the birth-year branch, which the popular almanac calls “offending the year god” (犯太歲).',
        'The same reasoning is used day by day in date selection (擇日), where the day’s pillar and the old almanac rules, such as the twelve day officers (建除十二神), are weighed against the person’s chart.',
      ],
    },
    {
      heading: 'Schools and disagreements',
      paras: [
        'There is no single authority. The pattern school follows 子平真詮 and reads structure first. The strength school, which most modern books follow, reads the balance of support and drain first and chooses the useful element from it. 滴天髓 and its commentators stress overall flow and balance, and 窮通寶鑑 stresses climate. Many readers combine all three. Since the late 20th century a “blind school” (盲派) has also been taught, which reads events from the way the characters act on each other with less weight on strength.',
        'Some charts are so one-sided that most schools read them in reverse. A very weak Day Master with no support may be read as a Follow chart (從格), where the person does best by going with the dominant element rather than fighting it. Readers disagree about how extreme a chart must be before it counts.',
        'Technical points are argued too. Should the time be clock time or true solar time, corrected for the birth place’s longitude? Does the day change at 23:00, when the 子 hour begins, or at midnight? Some schools split the 子 hour into an early and a late part to settle it. Does the year start at 立春 or at Chinese New Year? (Nearly all Bazi readers say 立春, but popular zodiac sites often use the New Year.) For births in the southern hemisphere, some readers swap the seasons; most do not.',
      ],
    },
    {
      heading: 'How it is used today',
      paras: [
        'Bazi is consulted across mainland China, Hong Kong, Taiwan, Singapore and Malaysia, and in Chinese communities elsewhere. Professional readers work from shops, temples and offices, and many now work online. Feng shui consultants often read a client’s Bazi first, so they can match a home or office to the person’s useful elements.',
        'Software does the calendar work that once took an almanac and tables, so the chart itself is no longer the skill. The skill is in the reading: weighing a dozen factors against each other and deciding which ones matter for this person. Two good readers can look at the same chart and stress different things.',
        'The Korean form of the art, Saju (사주팔자), uses the same pillars. Japan has a version called 四柱推命.',
      ],
    },
    {
      heading: 'What it can and cannot tell you',
      paras: [
        'Bazi is a cultural tradition with a long written history, not a science. No controlled study has shown that the moment of birth sets a person’s character or fortune in the way it describes. Everyone born in the same two-hour period, within the same time zone, has the same chart, and their lives are plainly not the same.',
        'What it can give is a structured way to think about yourself and your plans. The Ten Gods are a vocabulary for drives and relationships, and the luck pillars give a frame for looking back over a decade and asking what changed. Many people find that useful as a prompt for reflection, in the way some people use a personality test.',
        'It should not replace advice from a doctor, lawyer or financial adviser, and a reading should never be the only reason to make or break a marriage, take a loan or turn down medical care. Treat any reading, including the one in this app, as one view among several.',
      ],
    },
    {
      heading: 'In Destiny Atlas',
      paras: [
        'The app builds the four pillars from the birth date, time and place, with the year from 立春 and the months from the solar terms. True solar time is off by default and can be turned on. The day changes at 23:00 by default, a setting shared by the chart and the calendar. Dates before 1583 are not accepted. The hour pillar is left out when the birth time is unknown.',
        'For each chart it shows the hidden stems, the Ten Gods, the “sound” element of each pillar (納音) and the element balance on a 10-point scheme (each stem 10 points, each branch 10 shared among its hidden stems, the month branch doubled). It judges Day Master strength from the share of support, names the useful and unhelpful elements, finds the chart’s shape (格局) from the month branch, and lists symbolic stars, the Void, branch and stem interactions, and four extra points worked out from the pillars: conception, breath, life and body (胎元, 胎息, 命宮, 身宮). When a chart is extreme enough that some schools would read a Follow chart, the app says so rather than deciding for you.',
        'Luck pillars start by the classic rule of three days to one year, counting hours as well, and the current pillar is chosen by its exact start date. Yearly pillars are read against the chart. All of this feeds a plain-English profile reading, and the Copy chart data button gives a text version to paste into an AI chat.',
        'Outside the chart, Bazi drives the Chinese almanac (day pillars, solar terms, the twelve day officers (建除) and clashes with your chart), the Chinese side of the Good days finder for over a hundred purposes, the Bazi line in Year ahead (each month’s pillar against your chart), and the Bazi part of Compatibility (day masters, Ten Gods, useful elements and the day and year branches). Remember that every result is rule-based: it follows the common teaching, not the judgement of a particular master.',
      ],
    },
  ],
  terms: [
    { term: '八字', plain: 'The eight signs of a birth', meaning: '“Eight characters”: the four pillars of a birth chart, two characters each.' },
    { term: '四柱', plain: 'The four columns of a chart', meaning: 'The four pillars: year, month, day and hour of birth.' },
    { term: '天干', plain: 'The ten top signs', meaning: 'Heavenly Stems: the ten top characters, 甲 to 癸, each an element in its yin or yang form.' },
    { term: '地支', plain: 'The twelve bottom signs', meaning: 'Earthly Branches: the twelve lower characters, 子 to 亥, the same twelve as the zodiac animals.' },
    { term: '藏干', plain: 'Signs hidden inside a bottom sign', meaning: 'Hidden stems: the one to three stems held inside each branch.' },
    { term: '五行', plain: 'The five elements', meaning: 'The five elements (Wood, Fire, Earth, Metal, Water), which produce and control each other in fixed cycles.' },
    { term: '日主', plain: 'You, in the chart', meaning: 'Day Master: the stem of the day pillar, which stands for the person.' },
    { term: '十神', plain: 'The ten roles', meaning: 'Ten Gods: the ten relationships another character can have to the Day Master, such as Wealth, Officer or Resource.' },
    { term: '用神', plain: 'The element that helps you', meaning: 'Useful element: the element that best balances the chart.' },
    { term: '忌神', plain: 'The element that works against you', meaning: 'Unhelpful element: the element that makes the chart’s imbalance worse.' },
    { term: '格局', plain: 'The chart’s overall shape', meaning: 'Structure or pattern of a chart, usually set by the month branch.' },
    { term: '調候', plain: 'Balancing heat and cold', meaning: 'Climate adjustment: warming a winter chart or cooling a summer one.' },
    { term: '從格', plain: 'A chart that goes with the flow', meaning: 'Follow chart: an extreme chart read by going with its strongest element.' },
    { term: '大運', plain: 'Ten-year stretches of life', meaning: 'Luck pillars: ten-year periods, each with its own stem and branch.' },
    { term: '流年', plain: 'This year’s signs', meaning: 'The current year’s pillar, read against the birth chart.' },
    { term: '立春', plain: 'Where the year starts', meaning: 'Start of Spring, around 4 February: where the Bazi year begins.' },
    { term: '沖', plain: 'A clash', meaning: 'Clash: two branches six places apart, such as the rat (子) and the horse (午).' },
    { term: '合', plain: 'A pairing', meaning: 'Combination: stems or branches that pair up and pull together.' },
    { term: '神煞', plain: 'Lucky and unlucky marker stars', meaning: 'Symbolic stars, such as the Nobleman or Peach Blossom, found from fixed tables.' },
    { term: '空亡', plain: 'Empty spots', meaning: 'Void: two branches left over in each run of ten pillars, read as empty or weakened.' },
  ],
  sources: [
    'Li Xuzhong 李虛中 (Tang dynasty), early fate calculation from year, month and day; known through Han Yu’s grave inscription for him',
    'Xu Ziping 徐子平 (around the 10th century), credited by tradition with the day-stem method',
    '淵海子平, credited to Xu Dasheng 徐大升 (Southern Song), edited in the Ming',
    '三命通會, by Wan Minying 萬民英 (Ming, 16th century)',
    '滴天髓, author and date uncertain; read with the commentary of Ren Tieqiao 任鐵樵 (Qing)',
    '子平真詮, by Shen Xiaozhan 沈孝瞻 (Qing, 18th century); modern commentary by Xu Lewu 徐樂吾',
    '窮通寶鑑, revised by Yu Chunting 余春台 (Qing)',
    'Yuan Shushan 袁樹珊 and Wei Qianli 韋千里, 20th-century writers and teachers',
  ],
}
