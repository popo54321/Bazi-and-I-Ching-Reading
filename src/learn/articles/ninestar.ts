import type { Article } from '../types'

export const ninestar: Article = {
  id: 'ninestar',
  name: 'Nine Star Ki',
  native: '九星気学',
  summary: 'A Japanese system, built on the Chinese nine-square grid, that gives each person a star from their birth year and month and reads good and bad directions from where the stars move each year, month and day.',
  sections: [
    {
      heading: 'What it is',
      paras: [
        'Nine Star Ki is the English name for 九星気学 (Kyūsei Kigaku), “the study of ki by the nine stars”. It sorts every year, month and day under one of nine stars, numbered one to nine. Each star has a colour, one of the five elements and a home direction. A person’s main star (本命星) comes from the year they were born, and a second star (月命星) from the month.',
        'The nine stars move around a three-by-three grid in a fixed path, a different star taking the centre each year, each month and each day. Readers use the grid for two things. The first is character: what your main and month stars say about you, and how you get on with people of other stars. The second, and in Japan the more important, is direction: which way it is lucky or unlucky to move house, travel or build in a given year or month.',
        'Like the other East Asian arts, the stars are not stars in the sky. They are numbers in a cycle, counted from the calendar.',
      ],
    },
    {
      heading: 'The nine stars',
      paras: [
        'Each star takes its name from a number, a colour and an element. Its home is the square it holds in the grid’s starting layout, and each outer square is linked to one of the eight trigrams of the Book of Changes (易經).',
      ],
      list: [
        '一白水星 One White Water: home in the north, trigram 坎.',
        '二黒土星 Two Black Earth: home in the south-west, trigram 坤.',
        '三碧木星 Three Jade Wood: home in the east, trigram 震.',
        '四緑木星 Four Green Wood: home in the south-east, trigram 巽.',
        '五黄土星 Five Yellow Earth: home in the centre, with no trigram.',
        '六白金星 Six White Metal: home in the north-west, trigram 乾.',
        '七赤金星 Seven Red Metal: home in the west, trigram 兌.',
        '八白土星 Eight White Earth: home in the north-east, trigram 艮.',
        '九紫火星 Nine Purple Fire: home in the south, trigram 離.',
      ],
    },
    {
      heading: 'Where it comes from',
      paras: [
        'The grid is the Lo Shu 洛書, the “writing from the river Luo”. Legend says it appeared on the back of a turtle that came out of the river in the time of Yu the Great. It is a magic square: the numbers one to nine are set out so that every row, column and diagonal adds up to fifteen, with five in the centre. The legend cannot be dated, but the nine-palace (九宮) layout is old. A diviner’s board laid out in nine palaces was found in a Han dynasty tomb at Shuanggudui, closed in 165 BC.',
        'In China the nine colour-and-number stars (紫白九星) became part of the calendar and of feng shui. Almanacs listed the ruling star of the year, month and day, and feng shui masters used the same stars, flown around the nine palaces, to judge buildings and directions. The Flying Stars school of feng shui still works with these stars today.',
        'The stars came to Japan with Chinese calendar learning and were printed in Japanese almanacs. Japan already had a strong habit of attending to directions: in the Heian court, someone who had to travel towards a direction that was closed that day would first go somewhere else, stay the night, and set off again from there (方違え).',
        'The system as it is now taught in Japan was put together in the Taishō era (1912–1926) by Sonoda Shinjirō 園田真次郎, who called it 気学, “the study of ki”. Most accounts date his founding of 気学 to around 1924. He brought the year, month and day stars together with the trigrams and the five elements into a method for reading people and, above all, for choosing directions. The name 九星気学 and most of the rules taught in Japan today go back to him and his students.',
      ],
    },
    {
      heading: 'What people use it for',
      paras: [
        'In Japan the main use is choosing directions. Before moving house, changing jobs to a new office, or taking a long trip, people check whether the direction from their home is lucky for their star that year and month. Going in a good direction on purpose, to take in its good effect, is called 方位取り or 祐気取り. Some people make short trips in a lucky direction, staying a night or visiting a hot spring or shrine there, to pick up that good ki.',
        'The second use is character and relationships. Two people’s main stars are compared by the five elements: stars of the same element, or of elements that feed each other, are thought to get on well, and those whose elements clash need more care. The third is timing. Each year and month your star lands in one square of the grid, and the square tells you whether it is a time to push ahead, harvest, rest or prepare.',
      ],
    },
    {
      heading: 'How a chart is built',
      paras: [
        'The Nine Star Ki year does not begin on 1 January or at the lunar New Year. It begins at 立春 (Risshun, the start of spring), about 4 February. Someone born on 1 February belongs to the year before. The year stars count down by one each year: 2024 was 三碧, 2025 二黒, 2026 一白, and 2027 will be 九紫.',
        'The months follow the same solar calendar. Month one starts at 立春 and the others at the solar terms that open each month (about 6 March, 5 April and so on). The month star is found from the year star and the month by a fixed table.',
        'A personal chart has three parts:',
      ],
      list: [
        'The main star (本命星), from the solar year of birth. This is the star people mean when they say “I am a six”.',
        'The month star (月命星), from the solar month of birth. It is read for inner character and for childhood.',
        'The tilt palace (傾斜宮), found by placing the month star in the centre of the grid and seeing which square the main star falls in. Many Japanese teachers read it as the person’s underlying temperament. When both stars are 五黄, schools disagree on what to do.',
      ],
    },
    {
      heading: 'How the stars move',
      paras: [
        'Each period has a centre star. The others are laid out from it in a fixed order called the flight path: centre, north-west, west, north-east, south, north, south-west, east, south-east. If 一白 is in the centre, 二黒 goes to the north-west, 三碧 to the west, and so on. In 2026, with 一白 in the centre, 五黄 lands in the south.',
        'The same pattern repeats for months and days. Day stars rise one by one for half the year and fall for the other half, switching at the 甲子 day nearest each solstice. Japanese almanacs, such as the yearly 神宮館 高島暦, print the year, month and day stars alongside the other calendar notes.',
      ],
    },
    {
      heading: 'How a reader reads it',
      paras: [
        'The reader begins with where your main star sits on the year’s grid. Each square has a feel. In the centre it is a turning point, a time to finish things rather than start them. In the north it is a quiet, low time for rest and study. In the east things begin and your voice is heard; in the west money and pleasure come more easily. The same reading is done for the month.',
        'Then come the directions. Some are bad for everyone in that period, and some only for you:',
      ],
      list: [
        '五黄殺 (Five Yellow): the square where 五黄 lands. Thought to be the heaviest bad direction, bringing trouble that starts within.',
        '暗剣殺 (Dark Sword): the square opposite 五黄. Trouble that comes from outside.',
        '本命殺: the square where your own main star sits. Trouble through yourself, often health.',
        '本命的殺: the square opposite your main star. Plans that go off target.',
        '歳破 and 月破: the square opposite the year’s or month’s animal sign, said to be broken.',
      ],
    },
    {
      heading: 'Good directions and timing',
      paras: [
        'Once the bad squares are crossed out, a direction is good when the star in it gets on with your main star by the five elements, and best when it also suits your month star. 五黄 is never a good direction, whatever its element. A move is the biggest change of direction a person makes, so many teachers ask that the direction be good in the year and the month together, and some check the day as well.',
        'Readers also watch for a year when your star returns to the centre, which comes every nine years and is read as the end of one cycle and the start of the next. Because the year turns at 立春, the new year’s directions apply from about 4 February.',
      ],
    },
    {
      heading: 'Schools and disagreements',
      paras: [
        'Sonoda’s students and later teachers formed several schools and associations in Japan, and they differ in detail. They disagree over how far a move must go before the direction counts, how long a person must stay for a direction to take effect, how to treat the tilt palace when both stars are 五黄, and what to do in the years when the day-star switch at the solstice leaves an odd gap. Some teachers add the day star to every reading; others hardly use it.',
        'There is also a split between Japanese 気学 and the Chinese use of the same stars. In Chinese feng shui the nine stars mostly describe a building and its sectors over time. In Japanese 気学 they mostly describe a person and the directions that person should take.',
      ],
    },
    {
      heading: 'How it is used today',
      paras: [
        'In Japan 九星気学 is everyday knowledge. Yearly almanacs and fortune books are sorted by the nine stars, magazines run star forecasts, and some people still check the year’s lucky direction before buying a house. It sits beside 六曜, the six-day cycle that decides which days are good for weddings and funerals, in the same almanacs.',
        'In the West, Nine Star Ki spread mostly through the macrobiotic movement. Michio Kushi 久司道夫 (1926–2014), who settled in the United States after the Second World War and taught macrobiotics from Boston, taught Nine Star Ki as part of the same Japanese view of ki, food and the seasons, and wrote a book on it. Much English writing on the subject comes from his students.',
      ],
    },
    {
      heading: 'What it can and cannot tell you',
      paras: [
        'Nine Star Ki is a cultural tradition, put into its present form about a hundred years ago from much older Chinese material. It is not a science. Everyone born in the same solar year shares the same main star, so the main star alone describes one person in nine. No study has shown that moving in a lucky direction changes how a life goes.',
        'Used lightly, the year and month readings give a rhythm for planning, and the star comparisons give couples and colleagues something to talk about. It is a poor reason to turn down a good job or home. If a move cannot wait for a better direction, nothing in the art says it must.',
      ],
    },
    {
      heading: 'In Destiny Atlas',
      paras: [
        'Destiny Atlas works out your main, month and day stars and your tilt palace from the exact moment of birth, with the year turning at 立春 and the months at the solar terms. It leaves the tilt palace out when both main and month star are 五黄. It draws the year and month grids and marks each direction as best, good, neutral or bad, naming the reason for each bad one (五黄殺, 暗剣殺, 本命殺, 本命的殺, 歳破 or 月破). There is a year and month outlook, a profile reading and a plain-English version.',
        'The Nine Star Ki calendar shows each day’s star with 六曜 and the special days of Japanese almanacs: 天赦日, 一粒万倍日, 不成就日, 寅の日, 巳の日 and 三隣亡, along with your good and bad directions for the day. Day stars switch at the 甲子 day nearest each solstice; in the rare years when that leaves an odd gap the app applies no special rule.',
        'Nine Star Ki also feeds other tabs. Good days weighs 六曜, the special days and the day star against your main star, and for a move checks the year, month and day directions together. Year ahead shows which square your star sits in each month. Compatibility compares two people’s main stars by the five elements, with the month stars at lower weight. Read together sets your main star’s element beside the Bazi day master and this year’s directions beside your feng shui Gua directions. The feng shui Flying Stars tab uses the same year, month and day stars.',
      ],
    },
  ],
  terms: [
    { term: '九星 (kyūsei)', meaning: 'The nine stars, numbered one to nine, each with a colour, an element and a home direction.' },
    { term: '気学 (kigaku)', meaning: '“The study of ki”, Sonoda Shinjirō’s name for the Japanese system.' },
    { term: '気 (ki)', meaning: 'Life energy, the Japanese reading of the Chinese 氣 (qi).' },
    { term: '洛書 (Lo Shu)', meaning: 'The three-by-three magic square, with five in the centre, that the grid is based on.' },
    { term: '九宮 (nine palaces)', meaning: 'The nine squares of the grid: the centre and the eight directions.' },
    { term: '本命星 (honmei-sei)', meaning: 'Your main star, from the solar year of birth.' },
    { term: '月命星 (getsumei-sei)', meaning: 'Your month star, from the solar month of birth.' },
    { term: '傾斜宮 (keisha-kyū)', meaning: 'The tilt palace: where your main star falls when your month star is in the centre.' },
    { term: '立春 (Risshun)', meaning: 'The start of spring, about 4 February, when the Nine Star Ki year begins.' },
    { term: '方位取り (hōi-tori)', meaning: 'Going in a lucky direction on purpose to take in its good effect.' },
    { term: '吉方位 (kippōi)', meaning: 'A lucky direction for you in a given period.' },
    { term: '五黄殺 (gōsatsu)', meaning: 'The direction where Five Yellow sits; the heaviest bad direction.' },
    { term: '暗剣殺 (ankensatsu)', meaning: 'The Dark Sword: the direction opposite Five Yellow.' },
    { term: '本命殺 and 本命的殺', meaning: 'The direction where your own star sits, and the one opposite it; both bad for you.' },
    { term: '歳破 and 月破', meaning: 'The direction opposite the year’s or month’s animal sign, said to be broken.' },
    { term: '方違え (katatagae)', meaning: 'The old Heian court habit of stopping the night somewhere else first, so as not to travel straight towards a closed direction.' },
    { term: '六曜 (rokuyō)', meaning: 'A six-day cycle of lucky and unlucky days printed in Japanese calendars beside the stars.' },
  ],
  sources: [
    'The Lo Shu 洛書 legend and the nine-palace (九宮) tradition of Han dynasty China',
    'The diviner’s nine-palace board from the Han tomb at Shuanggudui (closed 165 BC)',
    'Sonoda Shinjirō 園田真次郎, who founded 気学 in the Taishō era',
    'The 神宮館 高島暦, a yearly Japanese almanac that prints the nine stars',
    'Michio Kushi 久司道夫 (1926–2014), teacher of macrobiotics who taught Nine Star Ki in the West',
  ],
}
