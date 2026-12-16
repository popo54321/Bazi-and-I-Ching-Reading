import type { Article } from '../../learn/types.ts'

export const vedic: Article = {
  id: 'vedic',
  name: 'Vedic astrology',
  native: 'ज्योतिष',
  summary:
    'The astrology of India, Jyotish: a chart read against the fixed stars, with the Moon’s nakshatra at its centre and life timed by planetary periods called dashas.',
  sections: [
    {
      heading: 'What it is',
      paras: [
        'Jyotish (ज्योतिष, from jyoti, light) is the Indian study of the heavens. It covers three things that grew up together: astronomy and the calendar (gaṇita), the reading of birth charts (horā), and omens and public matters such as weather, harvests and kings (saṃhitā). In English it is usually called Vedic or Hindu astrology.',
        'A Vedic chart looks much like a Western one at first sight: twelve signs, twelve houses, the Sun, Moon and planets. The differences run deep, though. The signs are measured against the fixed stars, not the seasons, so most people’s Vedic Sun sign is one sign back from their Western one. The Moon matters more than the Sun, and the Moon’s star station at birth, one of 27 stretches of sky the Moon passes through (the nakshatras, or lunar mansions), sets the timing of a whole life.',
        'In India the art is part of daily and religious life. Families consult an astrologer (jyotiṣī) at a birth, for a name, before a marriage and before moving house, and the printed Hindu almanac (panchang) gives the holy days and the good and bad hours of every day.',
      ],
    },
    {
      heading: 'Where it comes from',
      paras: [
        'Jyotish is one of the six Vedāṅgas, the “limbs” of learning needed to perform the Vedic rituals at the right time. Its oldest text is the Vedāṅga Jyotiṣa, credited to Lagadha. It is a calendar manual, about the Sun, the Moon and the nakshatras, with nothing on birth charts. Its date is disputed: the solstice positions it records point to the late second millennium BCE, while many scholars place the text itself in the last centuries BCE.',
        'Horoscopes cast from the twelve signs reached India after contact with the Greek-speaking world. The Yavanajātaka (“Sayings of the Greeks”), a Sanskrit verse work by Sphujidhvaja usually dated to the third century CE, adapted Greek horoscopic astrology for Indian readers. Indian astronomers built on it: Āryabhaṭa wrote the Āryabhaṭīya in 499 CE, and the Sūrya Siddhānta became the standard text for working out the planets.',
        'In the sixth century Varāhamihira, who worked at Ujjain, wrote the Bṛhat Jātaka on birth charts, the Bṛhat Saṃhitā on omens and public matters, and the Pañcasiddhāntikā, a summary of the five astronomical schools of his day. The Bṛhat Jātaka is still taught.',
        'Tradition credits the sage Parāśara with the Bṛhat Parāśara Horā Śāstra, now the main reference for most Indian astrologers. The text in print today was compiled much later than the sage it is named after, and its editions differ. It sets out most of what modern practice uses: the houses, the finer divisional charts, the named planet combinations (yogas) and the 120-year planet periods (Vimshottari dasha). Later works added more, among them Kalyāṇavarman’s Sārāvalī, Mantreśvara’s Phaladīpikā, the Jaimini Sūtras and, for choosing times, Rāma Daivajña’s Muhūrta Cintāmaṇi (around 1600).',
      ],
    },
    {
      heading: 'What people use it for',
      paras: [
        'The best-known use is matching for marriage. Before an arranged marriage, the families compare the two birth charts, and many will not go ahead without the astrologer’s approval. The second is choosing an auspicious time (muhurta) for a wedding, a house-warming, a child’s first rice, a business opening or a journey.',
        'Many parents choose the first syllable of a baby’s name from the Moon’s nakshatra and its quarter at birth, since each quarter has its own syllable. People also go to an astrologer when things go wrong, to learn which planet’s period they are in and what remedies are prescribed: a gemstone, a mantra, a fast on a particular weekday, or gifts to charity.',
        'The almanac is used even by people who never have a chart cast. It tells them when Ekadashi, the eleventh lunar day, falls for fasting, when a festival begins, and which part of today to avoid for new ventures.',
      ],
    },
    {
      heading: 'How a chart is built',
      paras: [
        'The astrologer needs the date, time and place of birth. The planets are worked out for that moment and then shifted back by the gap between the tropical zodiac (tied to the seasons) and the sidereal one (tied to the stars), called the ayanamsa. The gap grows by about one degree every 72 years as the Earth’s axis slowly wobbles, and today it is about 24 degrees.',
        'Nine planets (grahas) are read: the Sun, Moon, Mars, Mercury, Jupiter, Venus and Saturn, and Rahu and Ketu, the Moon’s north and south nodes, where eclipses happen. Uranus, Neptune and Pluto are not part of the classical system. The sign rising in the east (the lagna) becomes the first house, and in the usual whole-sign method each following sign is the next house.',
        'Each planet has a standing, or dignity, in its sign: at its strongest (exalted), in its favourite stretch (moolatrikona), in its own sign, in a friend’s or enemy’s sign, or at its weakest (debilitated). Each also sits in one of the 27 star stations (nakshatras) of 13°20′, each split into four quarters (padas). The chart is drawn as a square, in the North Indian style with fixed houses or the South Indian style with fixed signs.',
        'From the main chart (the rashi chart, D1) come finer charts, called divisional charts or vargas. Each cuts every sign into equal parts and builds a new chart from them. The Bṛhat Parāśara Horā Śāstra lists sixteen. The navamsa (D9, ninths of a sign) is used in almost every reading and is linked to marriage and the inner strength of the planets; the dasamsa (D10) is read for career.',
      ],
    },
    {
      heading: 'How a reader reads it',
      paras: [
        'A reader starts with the rising sign and its lord, then the Moon, then the Sun. The houses are grouped: the angles (kendras: 1st, 4th, 7th, 10th) give strength, the trines (trikonas: 1st, 5th, 9th) give fortune, and the hard houses (dusthanas: 6th, 8th, 12th) bring trouble. A planet is judged by its dignity, the houses it rules from the rising sign, the house it sits in and the planets that aspect it. Every planet aspects the 7th house from itself; Mars also aspects the 4th and 8th, Jupiter the 5th and 9th, and Saturn the 3rd and 10th.',
        'Named combinations of planets (yogas) each promise a result. The elephant and lion combination (Gajakesari yoga, Jupiter in an angle from the Moon) promises respect; the five great-person combinations (Pancha Mahapurusha yogas) form when Mars, Mercury, Jupiter, Venus or Saturn is strong in an angle; royal and wealth combinations (raja and dhana yogas) link the lords of good houses and point to status and money. Faults in a chart are called doshas. The Mars fault (Mangal or Kuja dosha), Mars in certain houses, is checked before marriage.',
        'Classical books list hundreds of these combinations, and a chart usually holds several that pull in different ways. Weighing them is the reader’s skill, and it is why two astrologers can read the same chart differently.',
      ],
    },
    {
      heading: 'Timing',
      paras: [
        'Timing is where Vedic astrology differs most from other kinds. The 120-year planet periods (Vimshottari dasha) divide a life into stretches ruled by the nine planets in a fixed order: Ketu 7 years, Venus 20, the Sun 6, the Moon 10, Mars 7, Rahu 18, Jupiter 16, Saturn 19 and Mercury 17. The starting period is set by the ruler of the Moon’s star station at birth, and how far the Moon had moved through that station says how much of the first period was already used up.',
        'Each major period (mahadasha) is split into sub-periods (antardasha) in the same order, and those again into smaller ones. The reader asks how the ruling planets are placed in the birth chart: a well-placed Jupiter period should go well, a period of a debilitated planet that rules the 8th house less so.',
        'The planets moving now (transits, gochara) are read mostly from the Moon sign. The best known is Saturn’s seven and a half years (Sade Sati), when Saturn passes through the sign before the Moon, the Moon’s own sign and the sign after it, which many people dread. Some astrologers also use an annual chart for each birthday, the Tajika method, which came from Persian and Arabic astrology.',
      ],
    },
    {
      heading: 'The almanac and choosing good times',
      term: 'panchang · muhurta',
      paras: [
        'The almanac, the panchang (पञ्चाङ्ग, “five limbs”), describes each day by five measures: the lunar day (tithi), 30 to a lunar month; the weekday (vara); the Moon’s star station (nakshatra); a measure from the Sun and Moon’s positions added together, 27 in all (yoga); and half a lunar day (karana). Each has good and bad values, and one half-day, Vishti (also called Bhadra), is avoided for new work.',
        'Choosing a time (muhurta) puts these together with the planets of the moment and with the person’s own chart. Star strength (Tara Bala) counts the day’s star station from the person’s birth station, and Moon strength (Chandra Bala) counts the day’s Moon sign from their Moon sign. Each weekday also has stretches to avoid, such as Rahu’s period (Rahu Kalam), an eighth of the daylight, kept most strictly in South India, while the victorious hour around local noon (Abhijit) is counted good for most things.',
        'Marriage matching uses a points system (Ashtakoota or Guna Milan), comparing the Moons of the two charts in eight tests (Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot and Nadi) worth 36 points in all. Many families treat 18 as the pass mark; Drik Panchang, whose scale this app follows, counts 21 or more as good. A Nadi fault, where both score zero on Nadi, is taken seriously, and so is the Mars fault in one chart and not the other.',
      ],
    },
    {
      heading: 'Schools and disagreements',
      paras: [
        'The first question is the gap between the two zodiacs, the ayanamsa. Different values put the stars a degree or more apart, enough to change a sign or a nakshatra. In 1952 the Indian government set up a Calendar Reform Committee under the physicist Meghnad Saha; it recommended a value worked out by N. C. Lahiri, and the official Indian almanac has used it since 1957. Lahiri is now the common standard, though some use the Raman or Krishnamurti values.',
        'Beyond that there are schools. Parashari astrology, from the Bṛhat Parāśara Horā Śāstra, is the mainstream. The Jaimini system uses sign-based dashas and planets ranked by degree. Krishnamurti Paddhati (KP), developed by K. S. Krishnamurti in the twentieth century, splits the nakshatras further and uses house cusps. Kerala has its own tradition of horary astrology, set out in the Praśna Mārga.',
        'There are smaller arguments too: mean or true nodes, whole-sign or unequal houses, how to cancel a dosha, and whether newer ideas belong to the tradition at all. The serpent combination (Kaal Sarp), the belief that all planets on one side of the Rahu–Ketu axis bring trouble, is popular but is not in the classical texts.',
      ],
    },
    {
      heading: 'How it is used today',
      paras: [
        'Astrology is widely used across India and Nepal and in the Indian diaspora. Matrimonial adverts and websites often list the birth star station, the Moon sign or whether the person has the Mars fault, and online services print matching scores in seconds. Printed panchangs are still sold each year in many languages.',
        'In the twentieth century B. V. Raman did much to bring the art into the English-speaking world. He edited The Astrological Magazine, founded by his grandfather B. Suryanarain Rao, for decades, and his books, such as How to Judge a Horoscope, are still in print. In 2001 the University Grants Commission proposed university courses in Jyotir Vigyan; scientists objected, and the Supreme Court allowed the courses in 2004.',
      ],
    },
    {
      heading: 'What it can and cannot tell you',
      paras: [
        'Vedic astrology is a cultural and religious tradition, not a science. Tests of astrology have not shown that charts predict personality or events better than chance, and that includes tests run in India. Scientists in India have argued against it in public for decades.',
        'Within its own terms, it gives families a shared way to talk about timing, marriage and hard years, and it keeps the ritual calendar. The risks are real too: a low Guna Milan score or a Mangal dosha has ended marriages before they started, and remedies can cost a great deal. It is best taken as one voice among several, and never in place of medical, legal or financial advice.',
      ],
    },
    {
      heading: 'In Destiny Atlas',
      paras: [
        'The app casts the chart with the Lahiri gap (ayanamsa), mean nodes and whole-sign houses, and draws it in the North or South Indian style. It shows the main chart (rashi) with the ninths chart for marriage (navamsa, D9) and the tenths chart for career (dasamsa, D10), each planet’s star station, quarter and dignity, whether it is too close to the Sun (combust) or seems to move backwards (retrograde), and the almanac for the birth day. Without a birth time it leaves out the rising sign and houses.',
        'It works out the planet periods (Vimshottari dasha) to the third level, finds the main combinations (yogas: Gajakesari, Budhaditya, the Pancha Mahapurusha, raja and dhana yogas, the yogakaraka, Neecha Bhanga) and the faults (doshas: Kuja, Kemadruma, Kaal Sarp, the last marked as modern), and gives the dates of Saturn’s seven and a half years (Sade Sati). It then writes a reading.',
        'The Hindu calendar shows the daily almanac (panchang) with ending times, Rahu’s period and the other stretches to avoid, holy days such as Ekadashi, and your own star and Moon strength for the day (Tara Bala, Chandra Bala). Good days choose times by the rules for choosing times (muhurta). Compatibility runs the 36-point marriage match (Ashtakoota Guna Milan) with the Mars fault (Mangal dosha), and Year ahead marks when your planet period (dasha) and sub-period change.',
      ],
    },
  ],
  terms: [
    { term: 'ज्योतिष (Jyotish)', plain: 'The Indian study of the sky', meaning: 'The Indian study of the heavens: astronomy, calendar and astrology.' },
    { term: 'Graha', plain: 'The nine planets', meaning: 'One of the nine bodies read: Sun, Moon, Mars, Mercury, Jupiter, Venus, Saturn, Rahu and Ketu.' },
    { term: 'Rahu and Ketu', plain: 'The two shadow planets', meaning: 'The Moon’s north and south nodes, treated as shadow planets.' },
    { term: 'Rashi', plain: 'A zodiac sign', meaning: 'A sign of the sidereal zodiac; also the main birth chart (D1).' },
    { term: 'Lagna', plain: 'The rising sign', meaning: 'The sign rising in the east at birth; the first house.' },
    { term: 'Ayanamsa', plain: 'The gap between the two zodiacs', meaning: 'The gap in degrees between the tropical and sidereal zodiacs, about 24° today.' },
    { term: 'नक्षत्र (Nakshatra)', plain: 'The Moon’s 27 stations', meaning: 'One of 27 lunar mansions of 13°20′ each.' },
    { term: 'Pada', plain: 'A quarter of a station', meaning: 'A quarter of a nakshatra; each has a syllable used for names.' },
    { term: 'Bhava', plain: 'A house', meaning: 'A house of the chart.' },
    { term: 'Kendra, trikona, dusthana', plain: 'Groups of houses', meaning: 'House groups: angles (1, 4, 7, 10), trines (1, 5, 9) and difficult houses (6, 8, 12).' },
    { term: 'Varga', plain: 'A finer chart', meaning: 'A divisional chart, such as the navamsa (D9) or dasamsa (D10).' },
    { term: 'Yoga', plain: 'A planet combination', meaning: 'A named combination of planets in a chart; also one of the five panchang limbs.' },
    { term: 'Dosha', plain: 'A fault in a chart', meaning: 'A fault in a chart, such as Mangal (Kuja) dosha.' },
    { term: 'Dasha', plain: 'A planet’s period', meaning: 'A planetary period; Vimshottari is the 120-year system.' },
    { term: 'Gochara', plain: 'The planets now', meaning: 'Transits: the planets’ current movement read against the birth chart.' },
    { term: 'Sade Sati', plain: 'Saturn’s seven and a half years', meaning: 'Saturn’s seven-and-a-half-year passage around the birth Moon.' },
    { term: 'पञ्चाङ्ग (Panchang)', plain: 'The almanac', meaning: 'The almanac; the five limbs of a day: tithi, vara, nakshatra, yoga and karana.' },
    { term: 'Tithi', plain: 'The lunar day', meaning: 'A lunar day, one thirtieth of the lunar month.' },
    { term: 'Muhurta', plain: 'A good moment', meaning: 'An auspicious time chosen for an undertaking, and the art of choosing it.' },
    { term: 'Guna Milan (Ashtakoota)', plain: 'Marriage matching by points', meaning: 'Marriage matching by eight tests on the two Moons, out of 36 points.' },
  ],
  sources: [
    'Lagadha, Vedāṅga Jyotiṣa',
    'Sphujidhvaja, Yavanajātaka',
    'Āryabhaṭa, Āryabhaṭīya (499 CE)',
    'Sūrya Siddhānta',
    'Varāhamihira, Bṛhat Jātaka, Bṛhat Saṃhitā and Pañcasiddhāntikā (6th century)',
    'Bṛhat Parāśara Horā Śāstra, credited to the sage Parāśara',
    'Kalyāṇavarman, Sārāvalī',
    'Mantreśvara, Phaladīpikā',
    'Jaimini Sūtras',
    'Rāma Daivajña, Muhūrta Cintāmaṇi',
    'Praśna Mārga',
    'Report of the Calendar Reform Committee (Government of India, 1955), with N. C. Lahiri',
    'K. S. Krishnamurti, the Krishnamurti Paddhati readers',
    'B. V. Raman, How to Judge a Horoscope; The Astrological Magazine',
  ],
}
