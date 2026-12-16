import type { Article } from '../../learn/types.ts'

export const flyingstars: Article = {
  id: 'flyingstars',
  name: 'Feng shui',
  native: '風水',
  summary: 'The Chinese art of reading how a place, its shape and its facing, and the passing of time affect the people who live there.',
  sections: [
    {
      heading: 'What it is',
      paras: [
        'Feng shui (風水) means “wind and water”. It is the Chinese practice of choosing and arranging places to live, work and bury the dead so that they sit well with the land and with time. An older name for it is “canopy and carriage” (堪輿), meaning heaven and earth.',
        'The idea behind it is a breath or energy that the tradition says runs through the land, called qi (氣). Wind scatters qi and water holds it. A good site gathers qi and lets it settle; a poor one lets it rush past or go stale. Feng shui is the set of rules for telling the two apart and for improving what you have.',
        'There are many schools. Destiny Atlas uses two of them. Flying Stars (玄空飛星) reads a building: which way it faces, when it was built, and how the years and months change it. Eight Mansions (八宅) reads a person: a number from the birth year that gives four good and four bad directions.',
      ],
    },
    {
      heading: 'Where it comes from',
      paras: [
        'Choosing sites with care is very old in China. Texts from the Zhou and Han periods talk about reading the land before founding a town or placing a grave. By the Han dynasty there were specialists in reading heaven and earth (堪輿), and the yin-yang and five-element ideas they used were already settled.',
        'The word feng shui itself comes from the Book of Burial (葬書), which tradition credits to Guo Pu (郭璞, 276–324) of the Jin dynasty. Its best-known lines say that qi rides the wind and scatters, and stops when it meets water, and that the ancients gathered it so it would not scatter and guided it so it would stay; “so it is called 風水.” Scholars think the text as we have it was added to and edited after Guo Pu’s time, but the attribution has stuck.',
        'In the Tang dynasty, Yang Yunsong (楊筠松) is remembered as the master of reading land forms. Tradition says he served at the imperial court, took the court’s geomancy books south when Chang’an fell into chaos, and taught in Jiangxi, where people called him “Yang who saves the poor” (楊救貧). Two classics on tracing mountain ridges carry his name, the 撼龍經 and the 疑龍經.',
        'The magnetic compass changed the art. By the Song dynasty geomancers were using a magnetised needle: Shen Kuo (沈括) noted in his Dream Pool Essays (夢溪筆談, 1088) that diviners rubbed needles on lodestone to make them point south, and that they pointed slightly east of true south. From this grew the feng shui compass (羅盤, luopan) and the schools that work from compass directions.',
        'Xuan Kong (玄空), the school behind Flying Stars, took its modern shape in the Ming–Qing period. Jiang Dahong (蔣大鴻, 17th century) wrote a commentary, the 地理辨正, on texts credited to Yang Yunsong such as the 青囊經 and the 天玉經. He hinted at the method but kept its working secret, so later students argued over what he meant.',
        'In the late Qing, Shen Zhurreng (沈竹礽, 1849–1906) worked out a full method of charting a building’s stars from his reading of Jiang Dahong. His notes were edited and published after his death as Mr Shen’s Xuan Kong (沈氏玄空學). Most Flying Stars taught today, including what this app does, follows this Shen school.',
        'Eight Mansions comes down through a Qing manual, the Bright Mirror of the Eight Mansions (八宅明鏡), credited to a writer who signed himself “the Daoist in the bamboo hat” (箬冠道人). It gives each person and each house a trigram and sorts the eight directions into lucky and unlucky ones.',
      ],
    },
    {
      heading: 'What people use it for',
      paras: [
        'For most of its history feng shui was first about graves. A family chose a burial site with care because the tradition held that the ancestors’ resting place affected the fortunes of their descendants. Houses, palaces and whole cities were read in the same way: Beijing’s Forbidden City sits on a north–south line with hills behind and water in front.',
        'Today people use it mostly for homes and businesses. They ask which home to buy or rent, which room to sleep or work in, where to put the front door, the desk or the stove, and which parts of the house to keep quiet this year. They also use it to choose a date for moving in, renovating or opening a shop.',
      ],
    },
    {
      heading: 'How it works: forms and compass',
      paras: [
        'Every school combines two kinds of reading. The Form school (巒頭) looks at the shape of the land and the building: hills, roads, water, neighbouring buildings, the door and the layout. The ideal is a site with higher ground behind it, lower open ground in front, protection on both sides, and water or a road curving gently past the front.',
        'The Compass school (理氣) looks at directions and time. It needs the luopan (羅盤), a compass set in a square base with rings of characters around the needle. The most used ring divides the circle into 24 directions of 15° each, called the 24 mountains (二十四山). Each mountain is named by a stem, a branch or a trigram, so 子 is due north and 午 is due south.',
        'Teachers in both camps agree that forms come first. A good compass chart cannot rescue a house with a road aimed straight at its door, and a bad one matters less in a well-shaped site. Flying Stars and Eight Mansions are both Compass school methods, so in practice they are used alongside a look at the real building.',
      ],
    },
    {
      heading: 'How Flying Stars works',
      paras: [
        'Flying Stars starts from the Lo Shu (洛書), the three-by-three square of the numbers 1 to 9 in which every row, column and diagonal adds up to 15. Each number is a “star” with its own element, colour and nature. The numbers move round the nine squares in a fixed path, centre first and then north-west, west, north-east, south, north, south-west, east and south-east. This movement is the “flying”.',
        'Time is measured in periods of 20 years (元運). Nine periods make a Great Cycle of 180 years, split into three eras (三元). The current cycle began in 1864. Period 8 ran from 2004 to 2023, and Period 9 began at the start of spring (立春, about 4 February) 2024 and runs to early 2044.',
        'A building’s natal chart is fixed by two things: the period when it was built or moved into, and the exact compass direction its front faces. The period number goes in the centre and flies round to make the base chart. Then the numbers that land on the sitting side and the facing side go into the centre in turn and fly again, forwards or backwards depending on whether the mountain is yin or yang. Each of the nine squares ends up with three numbers: the period star, the mountain star for people and health (山星) and the facing star for money and work (向星).',
        'The mountain star is read for people, health and relationships; the facing star for money, work and activity. A star is strongest in its own period, growing in the two after, and weak or harmful when its time has passed. In Period 9 the 9 star is at its peak, 1 and 2 are growing, and 8 has started to retreat. The pairs of stars in each square, and how their elements meet, give each sector its character.',
        'Some charts form named patterns. When the period’s own star lands on both the sitting mountain star and the facing star (旺山旺向), the chart is counted lucky; when they are reversed (上山下水), it is counted unlucky. When the facing lies near the line between two mountains, many teachers use a stand-in chart, the replacement chart (替卦), flying different stars by a verse credited to Yang Yunsong. A facing that sits right on a line is called “empty” (空亡) and is thought unsettled.',
        'On top of the building’s fixed chart come the stars of the year and month, which fly through the house in the same way. The year’s 5 Yellow (五黃), which brings trouble, and 2 Black (二黑), which brings illness, are the ones people watch most, along with the year god’s direction (太歲), the direction opposite it (歲破) and the three killings (三煞). The usual advice is not to dig or renovate in those sectors that year.',
      ],
    },
    {
      heading: 'How Eight Mansions works',
      paras: [
        'Eight Mansions gives each person a direction number, the Gua number (命卦), from their birth year, counted from the start of spring. Men and women count differently, so a brother and sister born in the same year can have different numbers. The number stands for one of the eight trigrams; a result of 5 has no trigram and becomes 2 for men and 8 for women in the usual rule.',
        'The eight numbers fall into an East group (1, 3, 4, 9) and a West group (2, 6, 7, 8). For each Gua, a verse (大遊年歌) sets out four good and four bad directions. The good ones are vitality (生氣), health (天醫), long life and harmony (延年) and stability (伏位). The bad ones are mishaps (禍害), six killings (六煞), five ghosts (五鬼) and total loss (絕命).',
        'People use these directions for where to sleep, which way to face at a desk and where the main door should be. A house also has a trigram, from the side it sits on, and a house of the same group as its owner is thought to suit them. The method is simple, which is part of why it is so widely used.',
      ],
    },
    {
      heading: 'Schools and disagreements',
      paras: [
        'Feng shui has no central authority, and teachers disagree often. Even within Xuan Kong there are lineages that read Jiang Dahong differently from the Shen school, and some keep their methods private. Common points of argument include when to use the replacement chart, how wide the “empty” zone is, and whether a major renovation resets a building’s period.',
        'There are also disagreements between schools. Three Harmonies (三合, San He) feng shui reads water flow and the twelve growth stages, and some masters prefer it to Xuan Kong. Eight Mansions is criticised by Flying Stars teachers for ignoring time: it gives the same directions every year. Its defenders answer that it is about the person, and the person does not change.',
        'Teachers also differ over the facing of a flat in a tall block. Some take the building’s main entrance, some the side with the most light and view, some the flat’s own door.',
      ],
    },
    {
      heading: 'How it is used today',
      paras: [
        'Feng shui is part of everyday life in Hong Kong, Taiwan, Singapore and Malaysia, and among Chinese communities elsewhere. Developers there consult masters on new buildings, and some estate agents mention a home’s facing in their listings. In mainland China it was discouraged as superstition for much of the 20th century but is practised widely again.',
        'Since the 1990s it has also been sold in the West, often in a simplified form that uses a fixed grid laid over the floor plan rather than a compass. That “Black Hat” style is a modern invention and has little to do with the classical schools described here.',
        'The change to Period 9 in 2024 brought a wave of interest. Homes that were strong in Period 8 lost some of their luck in the eyes of practitioners, and many people had their homes read again.',
      ],
    },
    {
      heading: 'What it can and cannot tell you',
      paras: [
        'Feng shui is a cultural tradition with its own logic, not a science. There is no evidence that a house’s compass facing or the year’s 5 Yellow changes anyone’s health or income. The rules come from Chinese cosmology, and different schools give different answers for the same house.',
        'Some of the Form school’s advice makes sense on its own terms: shelter from cold winds, a dry site, good light, a calm entrance and a tidy, uncluttered home are pleasant to live with whatever the reason. Treat the rest as a way of thinking about your space, and do not let a chart talk you out of a home that suits you, or into spending money on cures.',
      ],
    },
    {
      heading: 'In Destiny Atlas',
      paras: [
        'The Feng shui art reads your Gua number and your homes. From your birth year and gender it gives your Gua, your East or West group and your eight Eight Mansions directions.',
        'You can save several homes, each with its compass facing in degrees and the period it was built or moved into. For each home the app finds the facing mountain, draws the natal chart (using the replacement chart when the facing is more than 4.5° from the middle of its mountain, and warning when it is within 1.5° of a mountain line), names any formations, and reads each of the nine sectors with what it suits and simple element cures. It overlays this year’s and this month’s stars, shows where the 5 Yellow, the 2 Black, the year god, its opposite and the three killings fall (太歲, 歲破, 三煞), and says whether the house’s group fits yours.',
        'Its calendar marks good and bad days for moving house, renovating and starting work, from the daily star and the Chinese almanac’s day officer (建除) and lists of what to do and avoid. Feng shui also feeds the Good days and Export tabs. In Read together, your Gua directions are set beside your Bazi useful elements; in Compatibility, two people’s Gua numbers are matched through the Eight Mansions star they form, with long life (延年) best for a partner and vitality (生氣) for business.',
        'The app follows the Shen school. It does not see your street or your floor plan, so it cannot do the Form school reading that teachers say comes first.',
      ],
    },
  ],
  terms: [
    { term: '風水', plain: 'Wind and water', meaning: 'Feng shui, “wind and water”: reading how a place affects the people in it.' },
    { term: '堪輿', plain: 'An older name for feng shui', meaning: 'An older name for feng shui, “canopy and carriage”, meaning heaven and earth.' },
    { term: '氣', plain: 'Energy in a place', meaning: 'Qi, the breath or energy the tradition says flows through land and buildings.' },
    { term: '巒頭', plain: 'Reading the shape of the land', meaning: 'The Form school: reading the shape of land, water, roads and buildings.' },
    { term: '理氣', plain: 'Reading direction and time', meaning: 'The Compass school: reading directions and time with a compass.' },
    { term: '羅盤', plain: 'The feng shui compass', meaning: 'Luopan, the feng shui compass, with rings of characters around a needle.' },
    { term: '二十四山', plain: 'The 24 compass directions', meaning: 'The 24 mountains: the compass circle split into 24 directions of 15° each.' },
    { term: '玄空飛星', plain: 'Charting a building’s stars', meaning: 'Xuan Kong Flying Stars: charting a building’s nine stars from its facing and its period.' },
    { term: '洛書', plain: 'The magic square', meaning: 'Lo Shu, the three-by-three magic square of 1 to 9 that the stars move round.' },
    { term: '元運', plain: 'Twenty-year periods', meaning: 'A period of 20 years. Period 9 runs from 2024 to early 2044.' },
    { term: '山星', plain: 'The star for people and health', meaning: 'Mountain star: read for people, health and relationships.' },
    { term: '向星', plain: 'The star for money and work', meaning: 'Facing star: read for money, work and activity.' },
    { term: '旺山旺向', plain: 'A well-set chart', meaning: 'A chart where the period’s own star sits well at both the back and the front. Counted lucky.' },
    { term: '上山下水', plain: 'A reversed chart', meaning: 'A chart where those stars are reversed. Counted unlucky.' },
    { term: '替卦', plain: 'The stand-in chart', meaning: 'Replacement chart, used when a building faces near the edge of a mountain.' },
    { term: '空亡', plain: 'A facing on the line', meaning: '“Empty”: a facing right on the line between two directions, thought unsettled.' },
    { term: '五黃', plain: 'The most feared star', meaning: 'The 5 Yellow star, the most feared visitor in the yearly and monthly charts.' },
    { term: '太歲', plain: 'The year’s protected direction', meaning: 'The direction of the year’s branch, not to be disturbed by building work.' },
    { term: '八宅', plain: 'Good and bad directions for a person', meaning: 'Eight Mansions: the school that gives each person four good and four bad directions.' },
    { term: '命卦', plain: 'Your personal direction number', meaning: 'Ming Gua, the personal Gua number from the birth year and gender.' },
  ],
  sources: [
    '葬書 (Book of Burial), traditionally credited to Guo Pu 郭璞, Jin dynasty',
    '撼龍經 and 疑龍經, credited to Yang Yunsong 楊筠松, Tang dynasty',
    '青囊經 and 天玉經, classics of the compass tradition credited to Yang Yunsong’s line',
    '夢溪筆談, Shen Kuo 沈括, 1088 (the magnetic needle)',
    '地理辨正, Jiang Dahong 蔣大鴻, 17th century',
    '沈氏玄空學, from the work of Shen Zhurreng 沈竹礽 (1849–1906)',
    '八宅明鏡, credited to 箬冠道人, Qing dynasty',
  ],
}
