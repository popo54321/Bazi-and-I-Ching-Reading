// The chart arts: the nine arts read from a birth chart, and the tabs that read
// them together (Today, Readings, Year ahead, Compatibility, Good days, Calendar
// and Export). Pages load only when their tab is first opened.
import { ORDER } from '../../arts/base'
import { lazyPage } from '../../core/ui/lazyPage'
import { ATLAS_LOOK } from '../../systems/pageTheme'
import type { SectionModule, TabProps } from '../types'
import { CHARTS_SECTION_WORDS as W } from './words'

export const charts: SectionModule = {
  id: 'charts',
  name: { en: W.en.birthCharts, th: W.th.birthCharts },
  arts: ORDER.culture,
  look: ATLAS_LOOK,
  tabs: [
    { id: 'today', label: { en: W.en.today, th: W.th.today }, icon: '☀️', note: { en: W.en.goodAndPoorTimes, th: W.th.goodAndPoorTimes }, Page: lazyPage(() => import('../../pages/today/TodayPage')) },
    {
      id: 'read',
      label: { en: W.en.readings, th: W.th.readings },
      icon: '📜',
      note: { en: W.en.yourChartInEach, th: W.th.yourChartInEach },
      aliases: ['chart'],
      onHome: false,
      Page: lazyPage(() =>
        import('../../pages/readings/ReadPage').then(({ default: ReadPage }) => ({
          default: ({ go }: TabProps) => <ReadPage onEdit={() => go('people')} />,
        })),
      ),
    },
    { id: 'year', label: { en: W.en.yearAhead, th: W.th.yearAhead }, icon: '🗓️', note: { en: W.en.theNextTwelveMonths, th: W.th.theNextTwelveMonths }, Page: lazyPage(() => import('../../pages/yearahead/YearAheadPage')) },
    { id: 'match', label: { en: W.en.compatibility, th: W.th.compatibility }, icon: '🤝', note: { en: W.en.compareTwoSavedPeople, th: W.th.compareTwoSavedPeople }, Page: lazyPage(() => import('../../pages/match/MatchPage')) },
    { id: 'gooddays', label: { en: W.en.goodDays, th: W.th.goodDays }, icon: '⭐', note: { en: W.en.findTheBestDays, th: W.th.findTheBestDays }, Page: lazyPage(() => import('../../pages/gooddays/GoodDaysView')) },
    { id: 'calendar', label: { en: W.en.calendar, th: W.th.calendar }, icon: '📅', note: { en: W.en.eachTraditionSAlmanac, th: W.th.eachTraditionSAlmanac }, Page: lazyPage(() => import('../../pages/calendar/CalendarPage')) },
    { id: 'export', label: { en: W.en.export, th: W.th.export }, icon: '📤', note: { en: W.en.oneDocumentOfYour, th: W.th.oneDocumentOfYour }, Page: lazyPage(() => import('../../pages/export/ExportPage')) },
  ],
}
