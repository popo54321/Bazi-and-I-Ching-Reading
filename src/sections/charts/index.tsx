// The chart arts: the nine arts read from a birth chart, and the tabs that read
// them together (Today, Readings, Year ahead, Compatibility, Good days, Calendar
// and Export). Pages load only when their tab is first opened.
import { ORDER } from '../../arts/base'
import { lazyPage } from '../../core/ui/lazyPage'
import { ATLAS_LOOK } from '../../systems/pageTheme'
import type { SectionModule, TabProps } from '../types'

export const charts: SectionModule = {
  id: 'charts',
  name: { en: 'Birth charts', th: 'ดวงชะตา' },
  arts: ORDER.culture,
  look: ATLAS_LOOK,
  tabs: [
    { id: 'today', label: { en: 'Today', th: 'วันนี้' }, icon: '☀️', note: { en: 'Good and poor times right now, across every art', th: 'ช่วงเวลาดีและไม่ดีตอนนี้ จากทุกศาสตร์' }, Page: lazyPage(() => import('../../pages/today/TodayPage')) },
    {
      id: 'read',
      label: { en: 'Readings', th: 'อ่านดวง' },
      icon: '📜',
      note: { en: 'Your chart in each tradition, in plain English', th: 'ดวงของคุณในแต่ละศาสตร์ เป็นภาษาที่อ่านง่าย' },
      aliases: ['chart'],
      onHome: false,
      Page: lazyPage(() =>
        import('../../pages/readings/ReadPage').then(({ default: ReadPage }) => ({
          default: ({ go }: TabProps) => <ReadPage onEdit={() => go('people')} />,
        })),
      ),
    },
    { id: 'year', label: { en: 'Year ahead', th: 'ปีข้างหน้า' }, icon: '🗓️', note: { en: 'The next twelve months, art by art', th: 'สิบสองเดือนข้างหน้า แยกตามศาสตร์' }, Page: lazyPage(() => import('../../pages/yearahead/YearAheadPage')) },
    { id: 'match', label: { en: 'Compatibility', th: 'ดวงสมพงษ์' }, icon: '🤝', note: { en: 'Compare two saved people in each art', th: 'เทียบดวงของสองคนที่บันทึกไว้ ในแต่ละศาสตร์' }, Page: lazyPage(() => import('../../pages/match/MatchPage')) },
    { id: 'gooddays', label: { en: 'Good days', th: 'หาฤกษ์' }, icon: '⭐', note: { en: 'Find the best days and times for a plan', th: 'หาวันและเวลาที่ดีที่สุดสำหรับเรื่องที่วางไว้' }, Page: lazyPage(() => import('../../pages/gooddays/GoodDaysView')) },
    { id: 'calendar', label: { en: 'Calendar', th: 'ปฏิทิน' }, icon: '📅', note: { en: 'Each tradition’s almanac, day by day', th: 'ปฏิทินของแต่ละศาสตร์ ดูทีละวัน' }, Page: lazyPage(() => import('../../pages/calendar/CalendarPage')) },
    { id: 'export', label: { en: 'Export', th: 'ส่งออก' }, icon: '📤', note: { en: 'One document of your charts for an AI chat', th: 'รวมดวงทั้งหมดเป็นเอกสารเดียว ไว้คุยกับ AI' }, Page: lazyPage(() => import('../../pages/export/ExportPage')) },
  ],
}
