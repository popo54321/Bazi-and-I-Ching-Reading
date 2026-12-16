import type { Article } from '../../learn/types.ts'

export const ninestar: Article = {
  id: 'ninestar',
  name: 'Nine Star Ki',
  native: '九星気学',
  summary: 'A Japanese system, built on the Chinese nine-square grid, that gives each person a star from their birth year and month and reads good and bad directions from where the stars move each year, month and day.',
  sections: [
    {
      heading: 'What it is',
      paras: [
        'Nine Star Ki is the English name for a Japanese art whose own name means “the study of ki by the nine stars” (九星気学, Kyūsei Kigaku). Ki is life energy. It sorts every year, month and day under one of nine stars, numbered one to nine. Each star has a colour, one of the five elements and a home direction. A person’s main star (本命星) comes from the year they were born, and a second star, the month star (月命星), from the month.',
        'The nine stars move around a three-by-three grid in a fixed path, a different star taking the centre each year, each month and each day. Readers use the grid for two things. The first is character: what your main and month stars say about you, and how you get on with people of other stars. The second, and in Japan the more important, is direction: which way it is lucky or unlucky to move house, travel or build in a given year or month.',
        'Like the other East Asian arts, the stars are not stars in the sky. They are numbers in a cycle, counted from the calendar.',
      ],
    },
    {
      heading: 'The nine stars',
      paras: [
        'Each star takes its name from a number, a colour and an element. Its home is the square it holds in the grid’s starting layout, and each outer square is linked to one of the eight three-line figures of the Book of Changes (易經), called trigrams.',
      ],
      list: [
        { lead: 'One White Water', term: '一白水星', text: 'Home in the north; trigram 坎, water.' },
        { lead: 'Two Black Earth', term: '二黒土星', text: 'Home in the south-west; trigram 坤, earth.' },
        { lead: 'Three Jade Wood', term: '三碧木星', text: 'Home in the east; trigram 震, thunder.' },
        { lead: 'Four Green Wood', term: '四緑木星', text: 'Home in the south-east; trigram 巽, wind.' },
        { lead: 'Five Yellow Earth', term: '五黄土星', text: 'Home in the centre, with no trigram.' },
        { lead: 'Six White Metal', term: '六白金星', text: 'Home in the north-west; trigram 乾, heaven.' },
        { lead: 'Seven Red Metal', term: '七赤金星', text: 'Home in the west; trigram 兌, lake.' },
        { lead: 'Eight White Earth', term: '八白土星', text: 'Home in the north-east; trigram 艮, mountain.' },
        { lead: 'Nine Purple Fire', term: '九紫火星', text: 'Home in the south; trigram 離, fire.' },
      ],
    },
    {
      heading: 'Where it comes from',
      paras: [
        'The grid is a magic square called the “writing from the river Luo” (Lo Shu, 洛書). Legend says it appeared on the back of a turtle that came out of the river in the time of Yu the Great. It is a magic square: the numbers one to nine are set out so that every row, column and diagonal adds up to fifteen, with five in the centre. The legend cannot be dated, but the layout of nine squares, or nine palaces (九宮), is old. A diviner’s board laid out in nine palaces was found in a Han dynasty tomb at Shuanggudui, closed in 165 BC.',
        'In China the nine colour-and-number stars (紫白九星) became part of the calendar and of feng shui. Almanacs listed the ruling star of the year, month and day, and feng shui masters used the same stars, flown around the nine palaces, to judge buildings and directions. The Flying Stars school of feng shui still works with these stars today.',
        'The stars came to Japan with Chinese calendar learning and were printed in Japanese almanacs. Japan already had a strong habit of attending to directions: in the Heian court, someone who had to travel towards a direction that was closed that day would first go somewhere else, stay the night, and set off again from there. This was called 方違え, going round a closed direction.',
        'The system as it is now taught in Japan was put together in the Taishō era (1912–1926) by Sonoda Shinjirō (園田真次郎), who called it “the study of ki” (気学). Most accounts date his founding of it to around 1924. He brought the year, month and day stars together with the trigrams and the five elements into a method for reading people and, above all, for choosing directions. The full name and most of the rules taught in Japan today go back to him and his students.',
      ],
    },
    {
      heading: 'What people use it for',
      paras: [
        'In Japan the main use is choosing directions. Before moving house, changing jobs to a new office, or taking a long trip, people check whether the direction from their home is lucky for their star that year and month. Going in a good direction on purpose, to take in its good effect, is called “taking a direction” (方位取り or 祐気取り). Some people make short trips in a lucky direction, staying a night or visiting a hot spring or shrine there, to pick up that good ki.',
        'The second use is character and relationships. Two people’s main stars are compared by the five elements: stars of the same element, or of elements that feed each other, are thought to get on well, and those whose elements clash need more care. The third is timing. Each year and month your star lands in one square of the grid, and the square tells you whether it is a time to push ahead, harvest, rest or prepare.',
      ],
    },
    {
      heading: 'How a chart is built',
      paras: [
        'The Nine Star Ki year does not begin on 1 January or at the lunar New Year. It begins at the start of spring (立春, Risshun), about 4 February. Someone born on 1 February belongs to the year before. The year stars count down by one each year: 2024 was Three Jade (三碧), 2025 Two Black (二黒), 2026 One White (一白), and 2027 will be Nine Purple (九紫).',
        'The months follow the same solar calendar. Month one starts at the start of spring and the others at the solar terms that open each month (about 6 March, 5 April and so on). The month star is found from the year star and the month by a fixed table.',
        'A personal chart has three parts:',
      ],
      list: [
        { lead: 'Your main star', term: '本命星', text: 'From the solar year of birth. This is the star people mean when they say “I am a six”.' },
        { lead: 'Your month star', term: '月命星', text: 'From the solar month of birth. It is read for inner character and for childhood.' },
        { lead: 'Your inner leaning', term: '傾斜宮, the tilt palace', text: 'Found by placing the month star in the centre of the grid and seeing which square the main star falls in. Many Japanese teachers read it as the person’s underlying temperament. When both stars are Five Yellow, schools disagree on what to do.' },
      ],
    },
    {
      heading: 'How the stars move',
      paras: [
        'Each period has a centre star. The others are laid out from it in a fixed order called the flight path: centre, north-west, west, north-east, south, north, south-west, east, south-east. If One White is in the centre, Two Black goes to the north-west, Three Jade to the west, and so on. In 2026, with One White in the centre, Five Yellow lands in the south.',
        'The same pattern repeats for months and days. Day stars rise one by one for half the year and fall for the other half, switching at the first day of the sixty-day cycle (甲子) nearest each solstice. Japanese almanacs, such as the yearly Takashima almanac from Jingūkan (神宮館 高島暦), print the year, month and day stars alongside the other calendar notes.',
      ],
    },
    {
      heading: 'How a reader reads it',
      paras: [
        'The reader begins with where your main star sits on the year’s grid. Each square has a feel. In the centre it is a turning point, a time to finish things rather than start them. In the north it is a quiet, low time for rest and study. In the east things begin and your voice is heard; in the west money and pleasure come more easily. The same reading is done for the month.',
        'Then come the directions. Some are bad for everyone in that period, and some only for you:',
      ],
      list: [
        { lead: 'The worst direction', term: '五黄殺, Five Yellow', text: 'The square where Five Yellow lands. Thought to be the heaviest bad direction, bringing trouble that starts within.' },
        { lead: 'Danger from outside', term: '暗剣殺, Dark Sword', text: 'The square opposite Five Yellow. Trouble that comes from outside.' },
        { lead: 'Your own star’s square', term: '本命殺', text: 'The square where your own main star sits. Trouble through yourself, often health.' },
        { lead: 'Opposite your own star', term: '本命的殺', text: 'The square opposite your main star. Plans that go off target.' },
        { lead: 'The broken direction', term: '歳破 · 月破', text: 'The square opposite the year’s or month’s animal sign, said to be broken.' },
      ],
    },
    {
      heading: 'Good directions and timing',
      paras: [
        'Once the bad squares are crossed out, a direction is good when the star in it gets on with your main star by the five elements, and best when it also suits your month star. Five Yellow is never a good direction, whatever its element. A move is the biggest change of direction a person makes, so many teachers ask that the direction be good in the year and the month together, and some check the day as well.',
        'Readers also watch for a year when your star returns to the centre, which comes every nine years and is read as the end of one cycle and the start of the next. Because the year turns at the start of spring, the new year’s directions apply from about 4 February.',
      ],
    },
    {
      heading: 'Schools and disagreements',
      paras: [
        'Sonoda’s students and later teachers formed several schools and associations in Japan, and they differ in detail. They disagree over how far a move must go before the direction counts, how long a person must stay for a direction to take effect, how to treat the tilt palace when both stars are Five Yellow, and what to do in the years when the day-star switch at the solstice leaves an odd gap. Some teachers add the day star to every reading; others hardly use it.',
        'There is also a split between the Japanese study of ki and the Chinese use of the same stars. In Chinese feng shui the nine stars mostly describe a building and its sectors over time. In the Japanese study of ki they mostly describe a person and the directions that person should take.',
      ],
    },
    {
      heading: 'How it is used today',
      paras: [
        'In Japan Nine Star Ki is everyday knowledge. Yearly almanacs and fortune books are sorted by the nine stars, magazines run star forecasts, and some people still check the year’s lucky direction before buying a house. It sits beside the six-day cycle of lucky and unlucky days (六曜), the cycle that decides which days are good for weddings and funerals, in the same almanacs.',
        'In the West, Nine Star Ki spread mostly through the macrobiotic movement. Michio Kushi (久司道夫, 1926–2014), who settled in the United States after the Second World War and taught macrobiotics from Boston, taught Nine Star Ki as part of the same Japanese view of ki, food and the seasons, and wrote a book on it. Much English writing on the subject comes from his students.',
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
        'Destiny Atlas works out your main, month and day stars and your tilt palace from the exact moment of birth, with the year turning at the start of spring and the months at the solar terms. It leaves the tilt palace out when both main and month star are Five Yellow. It draws the year and month grids and marks each direction as best, good, neutral or bad, naming the reason for each bad one: the worst direction, danger from outside, your own star or its opposite, or the broken direction (五黄殺, 暗剣殺, 本命殺, 本命的殺, 歳破, 月破). There is a year and month outlook, a profile reading and a plain-English version.',
        'The Nine Star Ki calendar shows each day’s star with the six-day cycle (六曜) and the special days of Japanese almanacs: the best day of the year (天赦日), days when a little grows a lot (一粒万倍日), days when nothing comes off (不成就日), tiger and snake days for money (寅の日, 巳の日) and days that bring bad luck to building (三隣亡), along with your good and bad directions for the day. Day stars switch at the first day of the sixty-day cycle (甲子) nearest each solstice; in the rare years when that leaves an odd gap the app applies no special rule.',
        'Nine Star Ki also feeds other tabs. Good days weighs the six-day cycle, the special days and the day star against your main star, and for a move checks the year, month and day directions together. Year ahead shows which square your star sits in each month. Compatibility compares two people’s main stars by the five elements, with the month stars at lower weight. Read together sets your main star’s element beside the Bazi day master and this year’s directions beside your feng shui Gua directions. The feng shui Flying Stars tab uses the same year, month and day stars.',
      ],
    },
  ],
  terms: [
    { term: '九星 (kyūsei)', plain: 'The nine stars', meaning: 'The nine stars, numbered one to nine, each with a colour, an element and a home direction.' },
    { term: '気学 (kigaku)', plain: 'The Japanese name of the art', meaning: '“The study of ki”, Sonoda Shinjirō’s name for the Japanese system.' },
    { term: '気 (ki)', plain: 'Life energy', meaning: 'Life energy, the Japanese reading of the Chinese 氣 (qi).' },
    { term: '洛書 (Lo Shu)', plain: 'The magic square', meaning: 'The three-by-three magic square, with five in the centre, that the grid is based on.' },
    { term: '九宮 (nine palaces)', plain: 'The nine squares', meaning: 'The nine squares of the grid: the centre and the eight directions.' },
    { term: '本命星 (honmei-sei)', plain: 'Your main star', meaning: 'Your main star, from the solar year of birth.' },
    { term: '月命星 (getsumei-sei)', plain: 'Your month star', meaning: 'Your month star, from the solar month of birth.' },
    { term: '傾斜宮 (keisha-kyū)', plain: 'Your inner leaning', meaning: 'The tilt palace: where your main star falls when your month star is in the centre.' },
    { term: '立春 (Risshun)', plain: 'Where the year starts', meaning: 'The start of spring, about 4 February, when the Nine Star Ki year begins.' },
    { term: '方位取り (hōi-tori)', plain: 'Travelling for luck', meaning: 'Going in a lucky direction on purpose to take in its good effect.' },
    { term: '吉方位 (kippōi)', plain: 'Your lucky direction', meaning: 'A lucky direction for you in a given period.' },
    { term: '五黄殺 (gōsatsu)', plain: 'The worst direction', meaning: 'The direction where Five Yellow sits; the heaviest bad direction.' },
    { term: '暗剣殺 (ankensatsu)', plain: 'Danger from outside', meaning: 'The Dark Sword: the direction opposite Five Yellow.' },
    { term: '本命殺 and 本命的殺', plain: 'Your own bad directions', meaning: 'The direction where your own star sits, and the one opposite it; both bad for you.' },
    { term: '歳破 and 月破', plain: 'The broken direction', meaning: 'The direction opposite the year’s or month’s animal sign, said to be broken.' },
    { term: '方違え (katatagae)', plain: 'Going round a closed direction', meaning: 'The old Heian court habit of stopping the night somewhere else first, so as not to travel straight towards a closed direction.' },
    { term: '六曜 (rokuyō)', plain: 'The six-day luck cycle', meaning: 'A six-day cycle of lucky and unlucky days printed in Japanese calendars beside the stars.' },
  ],
  sources: [
    'The Lo Shu 洛書 legend and the nine-palace (九宮) tradition of Han dynasty China',
    'The diviner’s nine-palace board from the Han tomb at Shuanggudui (closed 165 BC)',
    'Sonoda Shinjirō 園田真次郎, who founded 気学 in the Taishō era',
    'The 神宮館 高島暦, a yearly Japanese almanac that prints the nine stars',
    'Michio Kushi 久司道夫 (1926–2014), teacher of macrobiotics who taught Nine Star Ki in the West',
  ],
}
