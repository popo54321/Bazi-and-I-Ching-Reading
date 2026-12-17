// The article "How we combine the arts" (About the arts), in English. The Thai is in combine.th.ts.
// The numbers here are the ones in core/agree/types.ts (CUT, WEIGHT); combine.test.ts checks they match.
import type { Article } from '../types.ts'

export const COMBINE_EN: Article = {
  id: 'combine',
  name: 'How we combine the arts',
  native: '合參',
  summary: 'Nine arts read each day, month and match. This is how the app turns their answers into one result, and what it shows when they disagree.',
  sections: [
    {
      heading: 'Each art answers topic by topic',
      paras: [
        'For a day, the app asks every art about seven topics: work, money, love, health, travel, study, and home and family. For a match it asks about talking, money, family and passion, and about the match as a whole. With no purpose chosen, a day’s result is every art’s general reading of it, and the topics make the sentence under it.',
        'Each art answers each topic on a scale from −2 (strongly no) to +2 (strongly yes), or says nothing when the topic is outside what it reads. An art that leaves a topic out is not counted as a no.',
        'Some arts give one mood for the whole day, such as numerology. Their answer counts half. Arts that need your birth hour also count half when the hour is not known.',
      ],
    },
    {
      heading: 'The arts are grouped into five traditions',
      paras: ['Arts from the same tradition often share their roots, so they are averaged together first. The three Chinese arts count as one voice, the same as the two Western ones or the single Korean one.'],
      list: [
        { lead: 'Chinese', term: '中華', text: 'Bazi with the Chinese almanac, Zi Wei Dou Shu and feng shui.' },
        { lead: 'Japanese', term: '日本', text: 'Nine Star Ki with the 六曜 days. Both came to Japan from Chinese books, but Japan uses them in its own way, so it has its own voice.' },
        { lead: 'Korean', term: '한국', text: 'Saju.' },
        { lead: 'Thai and Indian', term: 'ไทย · भारत', text: 'Thai astrology and Vedic astrology.' },
        { lead: 'Western', text: 'Western astrology and numerology.' },
      ],
    },
    {
      heading: 'Some traditions count double',
      paras: [
        'When you pick a purpose, traditions known for it count double. Chinese and Thai and Indian count double for love and marriage, home and building, opening a business and funerals; Japanese counts double as well for love and marriage and for funerals; Korean counts double as well for moving house. Thai and Indian count double for faith and merit-making.',
        'You can also say which tradition you follow most, under Birth details or on the Today page. Your tradition counts double too.',
      ],
    },
    {
      heading: 'How the result is worked out',
      paras: [
        'The traditions’ scores are averaged with these weights. A tradition whose arts all say "neither" is left out of the average, so a quiet tradition does not pull a clear yes or no back to the middle. The average gives the result:',
        'On most days most arts say "neither", and their warnings outnumber their praise about two to one, so even a clearly good day averages well under 1. The cut-offs were set on every day of 2027 for two test people, so that a Very good day is uncommon but real and Avoid comes up about as often as it did before.',
      ],
      list: [
        { lead: 'Very good', text: 'an average of 0.5 or more.' },
        { lead: 'Good', text: '0.1 or more.' },
        { lead: 'Mixed', text: 'between −0.35 and 0.1.' },
        { lead: 'Avoid', text: '−0.35 or less.' },
        { lead: 'Split', text: 'at least one tradition says yes (1 or more), at least one says no (−1 or less), and the average lands in the middle. The middle here means the traditions cancel out, not that they think the day is ordinary.' },
      ],
    },
    {
      heading: 'A firm rule always shows',
      paras: [
        'Some arts have days that are simply out for a purpose. The Chinese almanac, for example, lists things to avoid on each day, and marks some days as good for nothing. Every such rule is shown as a warning.',
        'One art’s rule on its own is very common: Thai astrology rules out about half of all days and feng shui about two in five. So a lone rule counts as a strong no from its tradition. When rules come from two traditions or more, or from the tradition you follow, the result can be no better than Mixed, however much the others like the day.',
      ],
    },
    {
      heading: 'When the traditions disagree',
      paras: [
        'If you follow one tradition, it settles a split, and the page notes what the other side thinks.',
        'If you have not picked one, the page shows who says yes and who says no, with each side’s main reason, and the nearest good day in the next 60 that no tradition is against (no firm rule holding it down, and no tradition leaning no). The buttons "Follow Chinese" and the like set your tradition in one tap.',
        'A match is never settled this way. Both sides are shown, because a match concerns two people.',
      ],
    },
  ],
  terms: [
    { term: 'Split', plain: 'The traditions disagree', meaning: 'At least one tradition says yes and another says no, so the average means little on its own.' },
    { term: 'N of M traditions agree', plain: 'How many traditions back the result', meaning: 'Traditions that land on the same side as the result, out of those that read the topic at all.' },
  ],
  sources: [],
}
