import type { Article } from '../../learn/types.ts'

export const western: Article = {
  id: 'western',
  name: 'Western astrology',
  native: 'Astrologia',
  summary: 'A way of reading a person from where the Sun, Moon and planets stood in the sky at the moment and place of their birth.',
  sections: [
    {
      heading: 'What it is',
      paras: [
        'Western astrology reads meaning into the positions of the Sun, the Moon and the planets. Its main tool is the birth chart, also called the natal chart or horoscope: a map of the sky drawn for the minute and place a person was born.',
        'The chart is a circle cut into twelve signs, from Aries to Pisces, with the planets placed in them. A second set of twelve divisions, the houses, is laid over the circle from the horizon of the birth place. The angles the planets make with each other are called aspects.',
        'Most people know only their Sun sign, the sign the Sun was in on their birthday. In a full reading that is one factor among many. The Moon, the rising sign and the house and aspect of every planet are read as well, and two people with the same Sun sign can have very different charts.',
      ],
    },
    {
      heading: 'Where it comes from',
      paras: [
        'The oldest roots are in Mesopotamia. Babylonian scribes kept long records of what the sky did and what happened on earth afterwards. The largest collection, Enūma Anu Enlil, runs to about seventy tablets of omens, most of them about the king and the country: an eclipse in a certain month might warn of a ruler’s death or a bad harvest.',
        'By the fifth century BC the Babylonians had divided the path of the Sun into twelve equal signs of thirty degrees. The oldest known personal horoscope is a cuneiform tablet for a child born in 410 BC. It lists where the Moon and planets stood and gives a short forecast.',
        'After Alexander’s conquests, Babylonian sky lore met Greek geometry and Egyptian ideas in Hellenistic Egypt, with Alexandria at its centre. Between about the second century BC and the first century AD, astrologers there put together the system that is still used: signs, houses counted from the rising sign, aspects, and planets ruling signs. Ptolemy’s Tetrabiblos, written in Alexandria in the second century AD, tried to explain astrology in terms of the physics of his day. Vettius Valens, a working astrologer of the same century, wrote the Anthology, which is full of real client charts and practical methods.',
        'When the Western Roman Empire fell, much of this learning survived in Persian, Syriac and Arabic. In ninth-century Baghdad Abu Ma’shar wrote his Great Introduction to astrology, along with work on the great conjunctions of Jupiter and Saturn as markers of history. Latin translations of Arabic books in the twelfth century brought astrology back into Europe, where it was taught in universities and used by doctors to time treatment.',
        'In seventeenth-century England William Lilly published Christian Astrology (1647), the first large textbook of astrology in English, much of it on horary astrology, which answers a question from a chart cast for the moment it is asked. After the late seventeenth century astrology lost its place among educated people. The new astronomy of Copernicus, Kepler and Newton explained the heavens without it, and it lived on mainly in cheap almanacs.',
      ],
    },
    {
      heading: 'The modern revival',
      paras: [
        'Astrology came back at the end of the nineteenth century. Alan Leo, an English member of the Theosophical Society, published magazines and simple textbooks and ran a postal service selling chart readings. He moved the art away from predicting events and towards describing character, and he gave the Sun sign much more weight than older writers had.',
        'In the twentieth century Dane Rudhyar, in The Astrology of Personality (1936), joined astrology to the ideas of Carl Jung, and treated the chart as a picture of a person’s growth more than a list of fates. Liz Greene carried this further from the 1970s, writing as a Jungian analyst, and in 1983 she founded the Centre for Psychological Astrology in London with Howard Sasportas. Much of what astrologers say today about a chart comes from this psychological school.',
        'Newspaper horoscopes began in 1930, when R. H. Naylor wrote about the chart of the newborn Princess Margaret for the Sunday Express. The piece was popular, and his later columns, sorted by birthday, became the Sun-sign column printed in papers and magazines ever since.',
        'Three new planets were added along the way: Uranus, found by William Herschel in 1781; Neptune, found in 1846; and Pluto, found by Clyde Tombaugh in 1930. Modern astrologers gave them signs to rule (Aquarius, Pisces and Scorpio) next to the older rulers. Pluto was reclassed as a dwarf planet by astronomers in 2006, but astrologers still use it.',
      ],
    },
    {
      heading: 'What people use it for',
      paras: [
        'Most people come to a birth chart to understand themselves: their temperament, what they want, how they love, what kind of work suits them, where they keep tripping up. A reader goes through the chart and tells them in plain words what each part is said to mean.',
        'Astrology is also used for timing. People ask when a hard stretch will end, when to move house or start a business, or why a certain year felt the way it did. Comparing two people’s charts, called synastry, is used for love and for business partners.',
        'There are narrower branches too. Horary astrology answers a single question from the chart of the moment it is asked. Electional astrology picks a good moment to begin something, such as a wedding or a launch. Mundane astrology looks at nations, elections and world events, the way the Babylonian omen writers did.',
      ],
    },
    {
      heading: 'How a chart is worked out',
      paras: [
        'A chart needs three things: the date, the exact time and the place of birth. From these an astrologer works out where each planet was along the zodiac. In the past this meant tables called ephemerides and long hand sums; today a computer does it in a moment.',
        'The time and place give the Ascendant, the degree of the zodiac rising over the eastern horizon, and the Midheaven, the degree highest in the sky. The Ascendant moves through all twelve signs in about a day, so an error of even a few minutes in the birth time can change it. Without a birth time the Moon’s position is uncertain by several degrees, and the houses and angles cannot be drawn at all.',
        'The houses are then marked out from the Ascendant. Each house stands for an area of life: the first for the self and body, the seventh for partners, the tenth for career and reputation, and so on round the circle. There are many ways to divide them (see the section on schools below).',
        'Last, the astrologer finds the aspects: pairs of planets a set number of degrees apart, allowing a few degrees either side, called the orb.',
      ],
      list: [
        { lead: 'Acting together', term: 'Conjunction (0°)', text: 'The two planets work as one.' },
        { lead: 'Easy, helpful links', term: 'Sextile (60°) · trine (120°)', text: 'The planets help each other along.' },
        { lead: 'Tension', term: 'Square (90°) · opposition (180°)', text: 'Pressure that pushes for change.' },
        { lead: 'An awkward link', term: 'Quincunx (150°)', text: 'It needs constant adjusting.' },
      ],
    },
    {
      heading: 'How a reader reads it',
      paras: [
        'A common way in is to read the planets as what, the signs as how and the houses as where. Mars is drive and anger; Mars in Cancer acts on feelings and protects; Mars in the tenth house puts that drive into a career. The aspects then show how the planets get on with each other.',
        'Readers also weigh each planet’s strength. A planet in a sign it rules, or in the sign of its exaltation, is said to work well there; in the opposite signs, its detriment and fall, it works with more difficulty. This scheme of dignities goes back to Hellenistic times.',
        'Then come the overall patterns: how many planets fall in fire, earth, air and water signs; how many in cardinal, fixed and mutable signs; whether they crowd one half of the chart. The planet that rules the rising sign, the chart ruler, gets extra attention. A careful reader puts all of this together and looks for themes that come up more than once, because a theme repeated three times in a chart counts for more than a single placement.',
      ],
    },
    {
      heading: 'Timing',
      paras: [
        'Astrologers have several ways to follow a chart through life. The most used is transits: where the planets are today, compared with where they were at birth. When slow planets such as Saturn or Pluto touch an important point in the birth chart, a reader expects a period of pressure or change in the matching part of life.',
        'Some transits come at nearly the same age for everyone. Saturn takes about 29½ years to go round the zodiac, so the Saturn return, when it comes back to its birth place, falls around ages 29 and 58. Astrologers link it to growing up and taking on responsibility. Jupiter returns about every twelve years.',
        'Secondary progressions count one day after birth as one year of life, so the chart for the thirtieth day after birth describes the thirtieth year. The progressed Moon moves through a sign in about two and a half years, and readers follow it for changes of mood and focus. Other methods include solar arc directions, the solar return (a chart for the moment the Sun comes back to its birth degree each year) and annual profections, an old Hellenistic technique that has been revived.',
      ],
    },
    {
      heading: 'Schools and disagreements',
      paras: [
        'The biggest split is over the zodiac itself. The Western tropical zodiac starts Aries at the spring equinox, so the signs are tied to the seasons. Indian and Thai astrology use a sidereal zodiac tied to the fixed stars. Because the Earth’s axis slowly wobbles, the equinox slides backwards against the stars by about one degree every 72 years, an effect called precession that Hipparchus noticed in the second century BC. The two zodiacs lined up in the early centuries AD and are now about 24 degrees apart, so most people’s Western Sun sign is one sign later than their Indian one.',
        'Astrologers also disagree about houses. Whole sign houses, where each sign is one house, are the oldest and were the usual method in Hellenistic times; many modern astrologers have gone back to them. Placidus, named after the seventeenth-century monk Placidus de Titis, became the default in English-speaking astrology because the most widely sold tables used it. Equal houses, Koch and several others each have their followers, and the same planet can sit in different houses depending on the method.',
        'There are other arguments. Traditional astrologers use only the seven visible planets and older techniques; modern ones add Uranus, Neptune and Pluto, asteroids and points such as the lunar nodes. Some read the chart mainly as psychology, others as forecasting events. Some use only the major aspects, others add many minor ones.',
      ],
    },
    {
      heading: 'How it is used today',
      paras: [
        'Western astrology is now more widely seen than at any time since the seventeenth century. Sun-sign columns still run in newspapers, and phone apps send daily horoscopes worked out from a full birth chart. Social media has made phrases such as Mercury retrograde, which marks the weeks when Mercury seems to move backwards in the sky, part of ordinary talk.',
        'Professional astrologers give paid readings, teach courses and sit exams set by schools such as the Faculty of Astrological Studies in London, founded in 1948. Many clients use a reading the way others use a personality test or a talk with a counsellor: as a prompt to think about their own life.',
      ],
    },
    {
      heading: 'What it can and cannot tell you',
      paras: [
        'Astrology is a cultural tradition with more than two thousand years of history. It is not a science, and the controlled tests done so far have not found that it works as claimed. There is no known way for the planets to shape a person’s character at birth, and the signs used by Western astrology no longer line up with the constellations they are named after.',
        'The best-known test was by the physicist Shawn Carlson, published in Nature in 1985. Astrologers who had agreed the method beforehand were asked to match birth charts to personality test results; they did no better than chance. A 2003 study by Geoffrey Dean and Ivan Kelly followed more than two thousand people born in London within minutes of each other in 1958, and found these “time twins” no more alike than anyone else. Michel Gauquelin’s claim of a “Mars effect” in the charts of sports champions has been argued over since the 1950s and was not confirmed by later tests.',
        'Part of why readings feel accurate is the Forer effect: people tend to accept general descriptions as personal ones. That does not make a reading worthless as a way of thinking about your life, and many people find the language of the chart useful for that. It does mean a chart should not be the basis for medical, money or legal decisions, or for judging other people.',
      ],
    },
    {
      heading: 'In Destiny Atlas',
      paras: [
        'Destiny Atlas draws a tropical birth chart in the browser, using the astronomy-engine library for the planet positions. It places the Sun, Moon and planets out to Pluto, the mean lunar node and Black Moon Lilith, and with a birth time and place it adds the Ascendant, Midheaven, houses and the Part of Fortune. You can choose Placidus (the default), whole sign or equal houses. Without a birth time, houses and angles are left out.',
        'The chart page shows the wheel, a table of planets with their signs, houses and dignities, and the six aspects listed above with their orbs. It counts elements, modes and hemispheres, names the chart ruler and whether it is a day or night chart, and writes a reading from all of this. For timing it gives the progressed Sun and Moon, the dates of Saturn and Jupiter returns, and the slow planets now aspecting the birth chart.',
        'Elsewhere in the app, the Western calendar shows the Moon’s sign and phase each day, sign changes, retrogrades and stations, eclipses and planetary hours. The Good days tab also checks for a void-of-course Moon and for transits to your Sun, Moon and Ascendant. The Year ahead page uses transits of Jupiter to Pluto for each month and marks Saturn and Jupiter returns and the solar return. Match compares two people’s charts by synastry aspects and by the elements of their Sun and Moon.',
      ],
    },
  ],
  terms: [
    { term: 'Birth chart (natal chart)', plain: 'A map of the sky at birth', meaning: 'A map of the sky for the exact minute and place of a birth.' },
    { term: 'Zodiac', plain: 'The twelve signs', meaning: 'The band of sky the Sun, Moon and planets move through, split into twelve signs of 30 degrees.' },
    { term: 'Tropical zodiac', plain: 'Signs that follow the seasons', meaning: 'The Western zodiac, which starts Aries at the spring equinox and so follows the seasons.' },
    { term: 'Sidereal zodiac', plain: 'Signs fixed to the stars', meaning: 'A zodiac fixed to the stars, used in Indian and Thai astrology; now about 24 degrees from the tropical one.' },
    { term: 'Precession', plain: 'The slow drift of the seasons', meaning: 'The slow backward slide of the equinox against the stars, about one degree in 72 years.' },
    { term: 'Sun sign', plain: 'Your star sign', meaning: 'The sign the Sun was in at birth; the sign in newspaper horoscopes.' },
    { term: 'Ascendant (rising sign)', plain: 'The sign rising at birth', meaning: 'The degree of the zodiac rising on the eastern horizon at birth. It needs an exact birth time.' },
    { term: 'Midheaven (MC)', plain: 'The top of the sky', meaning: 'The degree of the zodiac at the highest point of the sky at birth, linked to career and standing.' },
    { term: 'House', plain: 'An area of life', meaning: 'One of twelve divisions of the chart, each standing for an area of life such as home, work or partners.' },
    { term: 'Aspect', plain: 'An angle between planets', meaning: 'A set angle between two planets, such as 90 or 120 degrees, read as a link between them.' },
    { term: 'Orb', plain: 'Leeway', meaning: 'How far from the exact angle two planets can be and still count as in aspect.' },
    { term: 'Dignity', plain: 'How well placed a planet is', meaning: 'How well placed a planet is in a sign: strong in its own sign or exaltation, weak in its detriment or fall.' },
    { term: 'Chart ruler', plain: 'The chart’s key planet', meaning: 'The planet that rules the rising sign, read as a key to the whole chart.' },
    { term: 'Transit', plain: 'Where a planet is today', meaning: 'A planet’s position today compared with a point in the birth chart.' },
    { term: 'Secondary progression', plain: 'A day for a year', meaning: 'A timing method that counts each day after birth as one year of life.' },
    { term: 'Return', plain: 'A planet coming back', meaning: 'When a planet comes back to the place it held at birth, such as the Saturn return near age 29.' },
    { term: 'Retrograde', plain: 'A planet that seems to go backwards', meaning: 'When a planet seems to move backwards in the sky, as seen from Earth.' },
    { term: 'Void-of-course Moon', plain: 'A quiet Moon', meaning: 'The time after the Moon’s last major aspect in a sign and before it enters the next; thought poor for starting things.' },
    { term: 'Synastry', plain: 'Comparing two charts', meaning: 'Comparing two people’s charts to see how they get on.' },
    { term: 'Horary astrology', plain: 'Answering one question', meaning: 'Answering one question from a chart cast for the moment the question is asked.' },
  ],
  sources: [
    'Enūma Anu Enlil, the Babylonian collection of sky omens (late second millennium BC onwards)',
    'Claudius Ptolemy, Tetrabiblos (2nd century AD)',
    'Vettius Valens, Anthology (2nd century AD)',
    'Dorotheus of Sidon, Carmen Astrologicum (1st century AD)',
    'Abu Ma’shar, The Great Introduction to Astrology (9th century)',
    'William Lilly, Christian Astrology (1647)',
    'Alan Leo, the Astrologer’s Manuals and the magazine Modern Astrology (early 20th century)',
    'Dane Rudhyar, The Astrology of Personality (1936)',
    'Liz Greene, Saturn: A New Look at an Old Devil (1976)',
    'Shawn Carlson, “A double-blind test of astrology”, Nature 318 (1985)',
    'Nicholas Campion, A History of Western Astrology (two volumes, 2008–2009)',
  ],
}
