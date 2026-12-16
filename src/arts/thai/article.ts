import type { Article } from '../../learn/types.ts'

export const thai: Article = {
  id: 'thai',
  name: 'Thai astrology',
  native: 'โหราศาสตร์ไทย',
  summary:
    'The astrology of Thailand: an Indian sidereal chart worked out by the old Thai almanac method, read together with Thai rules built on the weekday of birth.',
  sections: [
    {
      heading: 'What it is',
      paras: [
        'Thai astrology (โหราศาสตร์ไทย, horasat thai) is the art of reading a person’s life, and choosing the right moment to act, from the positions of the Sun, Moon and planets. It is a branch of Indian astrology that has lived in Thailand for many centuries and has grown its own rules there.',
        'Two things set it apart. The planets are worked out by the old Thai almanac method (สุริยยาตร, Suriyayatra), so a Thai chart can differ by a degree or so from an Indian one cast for the same moment. And the weekday a person was born on matters a great deal: it decides the eight roles the planets play in their life (ทักษา, thaksa), and with it their lucky colours, name letters and life periods.',
        'Most Thais meet the art in small ways. They wear the colour of the day, choose a wedding date with a monk or an astrologer, check a child’s name against the birth day, or visit a fortune-teller (หมอดู) before a big decision. The full birth chart, with its rising sign and twelve houses, is the work of trained astrologers.',
      ],
    },
    {
      heading: 'Where it comes from',
      paras: [
        'Indian astronomy and astrology reached mainland South-East Asia with Brahmin priests, Sanskrit learning and Buddhism, long before there was a Thai state. The Khmer and Mon courts kept Indian calendars and Brahmin court ritual, and the Thai kingdoms took much of this over as they grew. Many Thai astrological words are Pali or Sanskrit: ลัคนา from lagna, ฤกษ์ from ṛkṣa (a star or lunar mansion), โหรา from horā.',
        'Sukhothai inscriptions already date events by lunar month and half-month. By the Ayutthaya period the court kept royal astrologers (โหรหลวง), who set the times of coronations, royal ceremonies, the founding of buildings and the start of military campaigns. The Ayutthaya chronicles count years in the “lesser era” (จุลศักราช, Chula Sakarat), whose year 0 began in 638 CE. The same era was used in Burma, and Thai almanac makers still use it for their sums.',
        'The method for working out the calendar and the planets is called Suriyayatra (สุริยยาตร). It belongs to the Indian tradition of the Sūrya Siddhānta and works by whole-number arithmetic counted from the start of the era, without telescopes or tables of observations. In the 1680s the French envoy Simon de La Loubère brought a set of Siamese calendar rules back from King Narai’s court, and the astronomer Jean-Dominique Cassini worked out what they meant. Modern scholars, J. C. Eade above all, have since reconstructed the whole system.',
        'After the Burmese sacked Ayutthaya in 1767, texts were lost and later gathered again at the Thonburi and Rattanakosin courts. The royal astrologers kept their place at court through the twentieth century and still have it. In 1888 King Chulalongkorn’s government moved official dating to a solar calendar, but the lunar calendar stayed in use for Buddhist holy days and for astrology.',
      ],
    },
    {
      heading: 'What people use it for',
      paras: [
        'The most common use is choosing a good moment, called a ฤกษ์ (roek). Thais ask for a good day and hour for weddings, ordinations, moving into a new house, setting the first post of a building, opening a shop, buying a car and starting a journey. Royal ceremonies run on the same principle. The date and time of the Royal Ploughing Ceremony, which opens the rice-growing season each May, are set by the court astrologers.',
        'The second use is naming. Parents, often with a monk’s help, pick letters for a child’s name that sit well with the birth weekday and avoid the letters of the misfortune planet (กาลกิณี, kalakini). Adults change their names for the same reason when life goes badly. The weekday also gives lucky colours, which is why so many Thais wear a colour for the day or a colour chosen for an interview.',
        'The third use is a reading of the birth chart: character, health, money, work, marriage, and when each part of life will go well. People also bring a single question to a fortune-teller, such as whether to take a job or marry a particular person.',
      ],
    },
    {
      heading: 'How a chart is built',
      paras: [
        'A Thai chart needs the date, time and place of birth. The astrologer works out where the Sun, the Moon and the planets stood in the sidereal zodiac, the twelve signs fixed against the stars as in India. Each body is written as a number: the Sun is 1, the Moon 2, Mars 3, Mercury 4, Jupiter 5, Venus 6, Saturn 7, Rahu (ราหู, the Moon’s north node) 8, Ketu (เกตุ, the south node) 9 and Uranus (มฤตยู) 0. Uranus was found by William Herschel in 1781; Thai astrologers added it to the old nine later.',
        'The rising sign at the moment of birth is the ลัคนา, marked ล on the chart. It fixes the twelve houses, each a whole sign counted from it, with the first house standing for the person and the others for money, siblings, home, children, enemies, partner and so on. The chart is often drawn as a circle or a square with the twelve signs in fixed places and the planet numbers written in.',
        'Each planet has standings in the signs. The main ones are its own sign (เกษตร), the sign where it is strongest (อุจ, exaltation), the sign opposite its own (ประ) and the sign where it is weakest (นิจ, fall). Astrologers also note the Moon’s lunar mansion (นักษัตร, one of 27), the navamsa (each sign cut into nine), and a hidden key planet (ตนุเศษ) found by counting from the rising sign to its lord and from there to the next lord.',
        'Then come the weekday rules. The birth weekday gives the birth planet, and the eight-role wheel (ทักษา) places all eight weekday planets around it. In the textbook, the Thai day begins at 06:00, not at midnight, so a baby born at 03:00 on a Tuesday counts as born on Monday. Wednesday is split in two: from 18:00 Wednesday night belongs to Rahu (ราหู), which makes eight birth days in the Thai week.',
      ],
    },
    {
      heading: 'The eight roles of the weekday planets',
      term: 'ทักษา (thaksa)',
      paras: [
        'The eight roles, ทักษา (thaksa), are the part of Thai astrology most people know. The eight weekday planets sit on a fixed wheel of eight directions in the order 1, 2, 3, 4, 7, 5, 8, 6. Starting from the birth planet and going round, each takes one role: household and followers (บริวาร), life and health (อายุ), power (เดช), fortune (ศรี), roots and property (มูละ), effort (อุตสาหะ), support and patrons (มนตรี) and misfortune (กาลกิณี).',
        'So the same planet means different things to different people. For someone born on Sunday, the Sun is household (บริวาร) and Venus is misfortune (กาลกิณี); for someone born on Monday, the Moon is household and the Sun is misfortune. Each planet also owns a group of Thai letters and a colour, which is how the wheel turns into advice on names and clothes.',
        'The same wheel also gives the life periods (มหาทักษา, maha thaksa). Each planet rules a set number of years: the Sun 6, the Moon 15, Mars 8, Mercury 17, Saturn 10, Jupiter 19, Rahu 12 and Venus 21, which add up to 108. Life runs through them in wheel order, beginning with the birth planet, and the role a period’s planet plays in the person’s wheel colours those years.',
      ],
    },
    {
      heading: 'How a reader reads it',
      paras: [
        'A reading starts from the rising sign (ลัคนา) and its lord: where the lord sits, in what standing, and which planets join or face it. Planets are judged by their standings and by the houses they occupy and rule. Thai books list pairs of planets as friends or enemies (คู่มิตร, คู่ศัตรู) and give planets one-way aspects of the 3rd, 5th and 7th signs as well as the opposite one.',
        'The reader then sets the chart beside the eight roles and the current life period. A strong Jupiter that is also the person’s fortune planet (ศรี) promises more than one that is their misfortune planet (กาลกิณี). The Moon’s lunar mansion and its group of nine (ฤกษ์, from ทลิทโทฤกษ์ to สมโณฤกษ์) add a note on temperament and luck.',
        'Much of the craft is passed from teacher to student, and every astrologer weighs the parts differently. Two readings of the same chart can stress different things and still both be within the tradition.',
      ],
    },
    {
      heading: 'Timing and choosing days',
      paras: [
        'For timing a life, astrologers use the life periods and the planets moving over the birth chart (ดวงจร), with Saturn and Rahu watched most closely. Some also cast a chart for the moment of each birthday or each Thai new year.',
        'Choosing a day draws on the Thai lunar calendar. Each Thai year names four weekdays as good or bad (กาลโยค): victory (ธงชัย) and lordship (อธิบดี) for important work, misfortune (อุบาทว์) and ruin (โลกาวินาศ) to avoid. The lunar date (ดิถี) brings its own good and bad days, the Moon’s mansion gives the day’s ฤกษ์, and the eight watches (ยามอัฐกาล) cut the day and the night each into eight watches ruled by the planets, so the best hour can be picked too. The person’s own misfortune weekday is avoided.',
        'Folk rules sit beside the textbook ones and vary by region: no wedding on a Wednesday, no moving house on a Saturday, no haircut on a Wednesday, no funeral on a Friday. The Buddhist holy days (วันพระ), on the 8th and 15th of each lunar half-month, are kept for merit-making.',
      ],
    },
    {
      heading: 'Schools and disagreements',
      paras: [
        'The biggest split is over where the planets are. Traditional astrologers use the almanac method (สุริยยาตร). Others take true positions from modern astronomy and shift them by an Indian ayanamsa, usually Lahiri. The two can differ by about a degree, enough to move the rising sign or a planet into the next sign near a boundary.',
        'There are also disagreements over when the birth day starts (06:00, sunrise or midnight), over some lunar-date tables (ดิถี), and over the rules of northern Lanna texts against the central Thai ones. Alongside the main tradition, Thailand has popular systems of its own, such as seven-number astrology (เลข ๗ ตัว) and the fortune manual Phrommachat (พรหมชาติ), and some Thai astrologers use the German Uranian method.',
      ],
    },
    {
      heading: 'How it is used today',
      paras: [
        'Astrology is part of everyday life in Thailand. Newspapers and websites print daily and weekly forecasts by weekday, and well-known astrologers appear on television. Fortune-tellers (หมอดู) work from offices, markets, temple grounds and phone lines, and many also read palms or cards.',
        'Monks still name children and choose dates for weddings, ordinations and house blessings. Businesses ask for a ฤกษ์ to open a branch or sign a deal, and families pick the hour for moving into a home. The court astrologers publish the Songkran announcement (ประกาศสงกรานต์) for each new year and set the times of royal ceremonies, as they did for the coronation in 2019.',
      ],
    },
    {
      heading: 'What it can and cannot tell you',
      paras: [
        'Thai astrology is a cultural tradition, not a science. Controlled studies of astrology in general have not found that charts predict character or events better than chance, and there is no reason to expect the Thai version to differ. Its value is in what it means to the people who use it.',
        'Used that way, it gives a shared language for big decisions. A ฤกษ์ makes a wedding or a house move into an occasion the whole family takes part in. Lucky colours and name letters give a person something to act on when they feel stuck, and a reading can be a prompt to think about a choice. It should not replace medical, legal or money advice.',
      ],
    },
    {
      heading: 'In Destiny Atlas',
      paras: [
        'The app casts the birth chart with the Thai almanac method (สุริยยาตร), using the open-source suriyayatra library: the ten bodies with their numbers, standings, lunar mansions and navamsa, the rising sign (ลัคนา) and the twelve houses with their lords and directions, aspects and the hidden key planet (ตนุเศษ). Without a birth time it shows the planets but not the rising sign or houses.',
        'From the birth weekday it gives the eight-role wheel (ทักษา) with colours and name letters, the life periods (มหาทักษา) with their dates, and a written reading. Under Birth details you can choose when the Thai day starts: 06:00 (the textbook, and the default), sunrise at the birth place, or midnight. Wednesday after 18:00 counts as Rahu’s day under every rule.',
        'The Thai calendar shows lunar dates, Buddhist holy days (วันพระ), the year’s good and bad weekdays (กาลโยค), the day’s ฤกษ์ and eight watches (ยามอัฐกาล), planets changing sign, and your own days in the wheel. The Good days page scores days by the textbook lunar-date rules, the year’s weekdays, your misfortune day and the folk customs. Compatibility compares two people’s birth planets as a Thai pair, each one’s birth day in the other’s wheel, and the two rising signs. Year ahead lists the planets moving over your chart month by month.',
      ],
    },
  ],
  terms: [
    { term: 'โหราศาสตร์', plain: 'Astrology', meaning: 'Astrology; an astrologer is a โหร (hon).' },
    { term: 'โหรหลวง', plain: 'Court astrologers', meaning: 'Royal court astrologers, who set the times of royal ceremonies.' },
    { term: 'หมอดู', plain: 'Fortune-tellers', meaning: 'A fortune-teller or astrologer who sees clients.' },
    { term: 'สุริยยาตร', plain: 'The Thai way of reckoning', meaning: 'The traditional Thai method of working out the calendar and the planets by arithmetic.' },
    { term: 'จุลศักราช', plain: 'The lesser era', meaning: 'The “lesser era”, counted from 638 CE, used for almanac sums.' },
    { term: 'ลัคนา', plain: 'The rising sign', meaning: 'The rising sign at birth (lagna); it fixes the twelve houses.' },
    { term: 'เกษตร, อุจ, ประ, นิจ', plain: 'Where a planet is strong or weak', meaning: 'A planet’s own sign, its sign of greatest strength, the sign opposite its own, and its sign of weakness.' },
    { term: 'นักษัตร', plain: 'The Moon’s 27 stations', meaning: 'One of the 27 lunar mansions the Moon passes through. (In everyday Thai the same word also means the twelve animal years.)' },
    { term: 'ตนุเศษ', plain: 'A hidden key planet', meaning: 'A planet found by counting from the rising sign to its lord, then on to the next lord.' },
    { term: 'ทักษา', plain: 'The eight weekday roles', meaning: 'The wheel of eight weekday planets, each given a role in a person’s life by their birth day.' },
    { term: 'บริวาร … กาลกิณี', plain: 'The eight roles by name', meaning: 'The eight roles of the weekday wheel: household, life, power, fortune, roots, effort, support and misfortune.' },
    { term: 'มหาทักษา', plain: 'Life periods', meaning: 'Life periods ruled in turn by the eight planets, 108 years in all.' },
    { term: 'ราหู', plain: 'The shadow planet', meaning: 'The Moon’s north node, planet 8; also the ruler of Wednesday night.' },
    { term: 'ฤกษ์', plain: 'A good moment', meaning: 'An auspicious moment; also the Moon’s mansion group that colours a day.' },
    { term: 'ดิถี', plain: 'The lunar date', meaning: 'A lunar date, counted in the waxing (ขึ้น) and waning (แรม) halves of the month.' },
    { term: 'กาลโยค', plain: 'The year’s good and bad weekdays', meaning: 'Four weekdays named each Thai year as good or bad for important work.' },
    { term: 'ยามอัฐกาล', plain: 'The eight watches', meaning: 'The eight watches of the day and of the night, each ruled by a planet.' },
    { term: 'วันพระ', plain: 'Buddhist holy days', meaning: 'Buddhist holy days on the 8th and 15th of each lunar half-month.' },
    { term: 'ดวงจร', plain: 'The planets now', meaning: 'The planets as they move now, read against the birth chart.' },
  ],
  sources: [
    'คัมภีร์สุริยยาตร์ and คัมภีร์มานัตต์, the traditional almanac texts',
    'Simon de La Loubère, Du Royaume de Siam (1691), with Cassini’s notes on the Siamese calendar rules',
    'J. C. Eade, The Calendrical Systems of Mainland South-East Asia (1995)',
    'J. C. Eade, “Rules for Interpolation in the Thai Calendar: Suriyayatra versus the Sasana”, Journal of the Siam Society 88 (2000)',
    'พระยาศรีวิสารวาจา (ed.), ตำราโหราศาสตร์ (1953)',
    'อั้น แก้วสนธิ, โหราศาสตร์เบื้องต้น และ การใช้ฤกษ์ (first printed 1961)',
    'ขุนวิบูลแพทยาคม and ดวงแข เลาหะคามิน, กลวิธีพิจารณาดวงชาตา ตามหลักวิชาโหราศาสตร์ (1965)',
    'หลวงวิศาลดรุณกร, คัมภีร์โหราศาสตร์ไทยมาตรฐาน',
    'ทองเจือ อ่างแก้ว, ปฏิทินโหราศาสตร์ไทย',
    'ตำราพรหมชาติ, the popular Thai fortune manual',
  ],
}
