import type { Article } from '../../learn/types.ts'

export const ziwei: Article = {
  id: 'ziwei',
  name: 'Zi Wei Dou Shu',
  native: '紫微斗數',
  summary: 'A Chinese birth-chart system that places more than a hundred named stars in twelve palaces, each palace standing for one part of a life.',
  sections: [
    {
      heading: 'What it is',
      paras: [
        'Zi Wei Dou Shu (紫微斗數) is a way of reading a person’s life from the lunar date and the two-hour period of their birth. The name is usually put into English as Purple Star astrology. Zi Wei (紫微) is the Purple Star, the old Chinese name for the area around the celestial pole, where the emperor of the sky was said to live. Dou Shu (斗數) means roughly “the reckoning of the Dipper”.',
        'The chart is a ring of twelve boxes called palaces (宮). Each palace stands for one part of life: the self, siblings, partner, children, money, health, travel, friends, career, property, inner contentment and parents. A set of rules then drops stars into these boxes. The stars carry characters, and a reader judges each part of life by which stars land in its palace and how strong they are there.',
        'Despite the name, the stars are not the stars in the sky. They are points worked out from the calendar, much as the pillars of Bazi (八字) are. No telescope or ephemeris is needed; the whole chart comes from the birth year’s stem and branch, the lunar month and day, the birth hour and the person’s sex.',
      ],
    },
    {
      heading: 'Where it comes from',
      paras: [
        'Tradition credits the system to Chen Tuan (陳摶, died 989), also called Chen Xiyi (陳希夷), a Daoist recluse of Mount Hua who lived through the end of the Five Dynasties and the start of the Song. The attribution is traditional. No text of Zi Wei Dou Shu survives from Chen Tuan’s own time, and historians treat the link to him as a way of giving the art an old and respected founder.',
        'The books we have come from the Ming dynasty (1368–1644). The best known is the 紫微斗數全書 (Complete Book of Zi Wei Dou Shu), which names Chen Xiyi as author and the Ming scholar Luo Hongxian (羅洪先) as editor. It holds the rules for setting up a chart, verses on each star in each palace, and lists of good and bad star patterns (格局). Most later teaching, and most of the disputes, go back to this book and the verses in it.',
        'For centuries the art was passed on by private teachers and in hand-copied manuals. It spread widely only in the twentieth century, through printed books and magazines in Taiwan and Hong Kong. From there it reached Chinese communities in South-east Asia and elsewhere, and later computer and phone programs made the chart easy to set up for anyone.',
      ],
    },
    {
      heading: 'What people use it for',
      paras: [
        'People use Zi Wei Dou Shu much as they use Bazi: to understand their character, to see which parts of life come easily and which take effort, and to know which years and decades suit which plans. Because each palace is one subject, the chart is good at answering focused questions. Someone worried about money looks first at the money palace (財帛宮); someone thinking of marriage looks at the partner palace (夫妻宮).',
        'Readers also use it to compare two charts for marriage or business, and to choose days for important events. Many people in Taiwan and Hong Kong have a Zi Wei chart read alongside a Bazi reading, since the two come from the same calendar but look at a life in different ways. Bazi weighs the balance of the five elements; Zi Wei describes life area by area through its stars.',
      ],
    },
    {
      heading: 'How a chart is built',
      paras: [
        'The chart starts with the lunar calendar, not the solar terms that Bazi uses. The birth year is taken from Chinese New Year, and the month and day are lunar ones. A birth in a leap month (閏月) has to be placed by a school rule, because schools disagree on whether it counts as the month before or the month after.',
        'The steps follow a fixed order, and each depends on the one before:',
      ],
      list: [
        'Find the Life palace (命宮) by counting from the birth month and the birth hour around the twelve earthly branches. The Body palace (身宮) is found from the same two numbers in another way.',
        'Give each palace a top sign (heavenly stem), worked out from the birth year’s top sign by a fixed table (the 五虎遁 rule).',
        'Work out the five-element bureau (五行局) from the stem and branch of the Life palace. It is one of Water 2, Wood 3, Metal 4, Earth 5 or Fire 6.',
        'Place the Purple Star (紫微) from the bureau number and the lunar birth day. The other five stars of its group follow at set distances.',
        'Place the Treasury Star (天府) opposite the Purple Star by a mirror rule, and the seven other stars of its group after it. This gives the fourteen main stars.',
        'Add the helper stars and the troublesome stars, most of them from the birth year, month or hour, then dozens of minor stars.',
        'Mark each star’s brightness in its palace, from strong (廟, 旺) to weak (陷).',
        'Attach the four changes, called the four transformations (四化), from the birth year’s top sign. They mark one star each for ease, power, a good name and trouble.',
      ],
    },
    {
      heading: 'The stars and the palaces',
      paras: [
        'The fourteen main stars (主星) carry most of the meaning. The Purple Star (紫微) leads one group with the Clever Star (天機), the Sun (太陽), the Military Star (武曲), the Harmony Star (天同) and the Upright Star (廉貞). The Treasury Star (天府) leads the other with the Moon (太陰), the Greedy Wolf (貪狼), the Great Gate (巨門), the Minister (天相), the Roof Beam (天梁), the Seven Killings (七殺) and the Army Breaker (破軍). Each has a character: the Purple Star is the emperor, dignified and wanting respect; the Military Star is the star of money and hard decisions; the Clever Star is quick and restless; the Army Breaker breaks things down so they can be rebuilt.',
        'Around them sit the helper stars: two for support from others (左輔, 右弼), two for learning and writing (文昌, 文曲) and two for help from people above you (天魁, 天鉞). The troublesome stars include the Ram and the Spinning Top (擎羊, 陀羅), the Fire and Bell stars (火星, 鈴星) and the two Earth stars of loss (地空, 地劫). The Salary Star (祿存) brings steady money, and the Heavenly Horse (天馬) movement and travel. A palace with no main star in it is called empty, and the reader borrows the main stars from the palace opposite.',
        'A star’s meaning changes with where it sits. The same star can be bright in one branch and dim in another, and it reads differently in the career palace than in the health palace. That is why a Zi Wei reading cannot be reduced to “your star is X”: it is always this star, at this brightness, in this palace, beside these other stars.',
      ],
    },
    {
      heading: 'How a reader reads it',
      paras: [
        'A reader starts with the Life palace, which describes the person’s character and the general shape of their life. The Body palace adds how that character shows up later in life and in what the person puts their effort into.',
        'Next comes the idea of the “three sides and four directions” (三方四正). A palace is never read alone. The reader also looks at the palace opposite it and at the two palaces that stand at four steps either side of it, making a triangle. For the Life palace these are the travel palace (opposite), the career palace and the money palace. Stars in all four palaces bear on the answer.',
        'Then the reader looks for known patterns (格局). Some are good, such as the Purple Star and the Treasury Star sharing the Life palace (紫府同宮), or the emperor meeting his ministers (君臣慶會), when the Purple Star is met by its helpers. Others warn, such as the Ram and the Spinning Top squeezing a palace that holds the trouble change (羊陀夾忌). The Ming books list dozens of these, each with conditions that have to be met in full.',
        'Last, the reader follows the four transformations. The ease change (化祿) brings ease and income, the power change (化權) power and control, the name change (化科) reputation and a good name, and the trouble change (化忌) obstacles, worry or attachment. Where the birth year’s trouble change falls is often treated as the part of life that will need the most care.',
      ],
    },
    {
      heading: 'Timing',
      paras: [
        'Zi Wei Dou Shu reads time in layers. The largest is the ten-year period (大限). The first one starts at the age given by the bureau number, so a Water 2 chart starts its first period at age 2 and a Fire 6 chart at age 6. The periods move from palace to palace around the ring, clockwise for men born in yang years and women born in yin years, and the other way for the rest. Each decade is read as if its palace were a new Life palace.',
        'Inside the decades come the yearly palace (流年), with its own four transformations from that year’s stem, the small limit (小限), and then the monthly (流月), daily (流日) and even hourly palaces. A reader looks at how the year’s ease and trouble changes fall on the birth chart and on the current decade. Ages are counted in the Chinese way (虛歲), where a baby is one at birth and gains a year at each New Year.',
      ],
    },
    {
      heading: 'Schools and disagreements',
      paras: [
        'The oldest broad approach is the “three harmonies” school (三合). It reads each palace with its three partner palaces, pays close attention to star brightness and the many minor stars, and leans on the patterns and verses of the Ming books. Most chart software follows its methods for placing stars.',
        'The other large family is the flying-star or four-transformation school (飛星派, 四化派), which grew up mainly in Taiwan in the twentieth century. It uses fewer stars. Instead it takes the stem of each palace and “flies” that stem’s four transformations into other palaces, tracing how one area of life feeds or troubles another. A reader of this school might ask where the money palace’s trouble change lands, and read cause and effect from that.',
        'In Hong Kong the writer Wang Tingzhi (王亭之) published a long series of books in the name of the Zhongzhou school (中州派), a school he said came to him through a private line of teachers. Many readers today mix methods, setting the chart by three-harmonies rules and then using flying transformations for detail.',
        'There are smaller disputes too. Schools differ on the four changes for some top signs (the 庚 and 壬 years most of all), on leap months, on how the 23:00 hour is handled, on the brightness tables, and on how the Fire and Bell stars are placed. Two programs can give slightly different charts for the same birth for these reasons.',
      ],
    },
    {
      heading: 'How it is used today',
      paras: [
        'In Taiwan and Hong Kong, Zi Wei Dou Shu is one of the best-known forms of Chinese fortune-telling. There are courses, yearly forecast books and television and online readers, and many people get a chart drawn up by a phone app before they ever see a reader. Some readers specialise in it; others use it beside Bazi, feng shui and face reading.',
        'The art has also reached readers in mainland China, Singapore, Malaysia and the West, mostly through translated books and websites. The open-source program iztro is one of several that now let anyone set up a full three-harmonies chart in a browser.',
      ],
    },
    {
      heading: 'What it can and cannot tell you',
      paras: [
        'Zi Wei Dou Shu is a cultural tradition, built up by teachers over several centuries. It is not a science, and there is no scientific evidence that a chart set up from a birth time can describe a person or foretell events. Two people born in the same two-hour period, of the same sex, on the same date, have the same chart.',
        'What it does offer is a structured way of thinking about the parts of a life, and a vocabulary that many people in the Chinese-speaking world share. A reading can be a prompt for reflection or a talking point with family. It is a poor basis for medical, legal or money decisions, and nobody should give up a plan or a person because a chart warns against them.',
      ],
    },
    {
      heading: 'In Destiny Atlas',
      paras: [
        'Destiny Atlas sets up a three-harmonies (三合) chart from the birth time, using the same sun-time and 23:00 settings as Bazi unless you change them for Zi Wei. It places the Life and Body palaces, the palace stems, the bureau, all fourteen main stars, the helper and troublesome stars, the Salary Star and the Heavenly Horse, the birth year’s four changes, star brightness, two twelve-step cycles of minor stars (長生, 博士), the life and body ruling stars (命主, 身主), and about 35 minor stars. It checks the chart for 32 named patterns and shows each one only when all its conditions are met. The chart is drawn as a ring of twelve palaces, with a full reading and a plain-English version.',
        'For timing it gives the ten-year periods (大限), with the childhood years before the first (童限), the small limit (小限), the year’s palace (流年) with that year’s four changes, and a calendar of month and day palaces (流月, 流日). The year begins at Chinese New Year. The school choices the app makes, such as the four changes for the 庚 top sign and the leap-month rule, are stated on the page.',
        'Zi Wei also takes part in other tabs. Good days reads the day’s palace and the day’s four changes against the palace for the purpose (the partner palace for a wedding, the property palace for a move) and suggests an hour. Year ahead shows the month palace and how many of its days look good or need care. Compatibility lays one person’s birth-year four changes over the other’s palaces and checks whose Life palace sits on the other’s partner or work palaces. Read together sets the Life palace stars and this year’s trouble change beside the Bazi results. All of these need a birth time; without one, Zi Wei is left out.',
      ],
    },
  ],
  terms: [
    { term: '紫微 (Zi Wei)', plain: 'The emperor star', meaning: 'The Purple Star, leader of one star group and the emperor of the chart. It gives the art its name.' },
    { term: '斗數 (Dou Shu)', plain: 'Counting by the Dipper', meaning: 'Roughly “Dipper reckoning”: counting out a fate with the stars of the Dipper.' },
    { term: '宮 (palace)', plain: 'A box for one part of life', meaning: 'One of the twelve boxes of the chart, each standing for one part of life.' },
    { term: '命宮 (Life palace)', plain: 'Your own box', meaning: 'The palace of the self: character and the general shape of the life. Reading starts here.' },
    { term: '身宮 (Body palace)', plain: 'Your effort box', meaning: 'A second personal palace, read for later life and where a person puts their effort.' },
    { term: '主星 (main stars)', plain: 'The fourteen main stars', meaning: 'The fourteen leading stars, from the Purple Star (紫微) to the Army Breaker (破軍), that carry most of the meaning.' },
    { term: '五行局 (bureau)', plain: 'The chart’s element number', meaning: 'The element and number (Water 2 to Fire 6) worked out from the Life palace; it places the Purple Star and sets when the first decade starts.' },
    { term: '廟旺 and 陷 (brightness)', plain: 'How strong a star is', meaning: 'How strong a star is in a given palace, from at home and strong to fallen and weak.' },
    { term: '四化 (four transformations)', plain: 'The four changes', meaning: 'Four changes, set by a year’s stem, that attach to four stars.' },
    { term: '化祿', plain: 'The change for ease and money', meaning: 'The transformation of ease, income and good fortune.' },
    { term: '化權', plain: 'The change for power', meaning: 'The transformation of power, control and drive.' },
    { term: '化科', plain: 'The change for a good name', meaning: 'The transformation of reputation, learning and a good name.' },
    { term: '化忌', plain: 'The change for trouble', meaning: 'The transformation of obstacles, worry and attachment.' },
    { term: '三方四正', plain: 'A box read with its partners', meaning: 'A palace read together with the palace opposite and the two palaces that form a triangle with it.' },
    { term: '格局 (patterns)', plain: 'Named star groups', meaning: 'Named star combinations, good or bad, listed in the classic books.' },
    { term: '大限 (decade)', plain: 'Ten-year stretches', meaning: 'A ten-year period, each ruled by one palace in turn.' },
    { term: '流年 (flowing year)', plain: 'One year’s stars', meaning: 'The palace and four transformations that govern one calendar year.' },
    { term: '三合派 and 飛星派', plain: 'The two main schools', meaning: 'The two main schools: one reads palaces in triangles with many stars, the other flies each palace’s four changes into the others.' },
  ],
  sources: [
    '紫微斗數全書 (Complete Book of Zi Wei Dou Shu), Ming dynasty, attributed to Chen Xiyi and edited by Luo Hongxian 羅洪先',
    'Chen Tuan 陳摶 (Chen Xiyi 陳希夷, died 989), the Daoist recluse tradition names as the founder',
    'Wang Tingzhi 王亭之, Hong Kong writer of the 中州派 books on Zi Wei Dou Shu',
    'iztro, the open-source Zi Wei Dou Shu library whose brightness table Destiny Atlas follows',
  ],
}
