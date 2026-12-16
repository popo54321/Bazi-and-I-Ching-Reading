// Plain words for the Nine Star Ki chart card on the Readings page: what each
// number stands for, what the squares mean and why a direction is bad, so the
// card makes sense without knowing the art. The Japanese terms stay as small notes.
import type { Lang } from '../../i18n/lang.ts'
import type { CycleKind, DirectionInfo } from './ninestar.ts'

export interface PlainNineStarView {
  intro: string
  /** [plain label, small term] for each number. */
  main: [string, string]
  month: [string, string]
  day: [string, string]
  tilt: [string, string]
  boards: string
  birthYear: (y: number) => string
  birthMonth: string
  thisYear: (y: number) => string
  thisMonth: string
  status: Record<DirectionInfo['status'], string>
  you: string
  good: string
  avoid: string
  noGood: string
  /** Why a direction is bad, keyed by the term at the start of the reason. */
  why: Record<string, string>
  /** The 9-year strip. */
  cycle: {
    title: [string, string]
    intro: string
    kind: Record<CycleKind, string>
    legend: Record<CycleKind, string>
    now: (year: number, short: string) => string
    next: (kind: CycleKind, year: number) => string
    step: (n: number) => string
    yearStart: string
  }
}

const EN: PlainNineStarView = {
  intro:
    'This Japanese art gives everyone a number from one to nine for the year, the month and the day they were born. Each number has its own character. The year starts on 4 February, so a birthday in January or early February counts in the year before.',
  main: ['How others see you', 'birth-year star 本命星'],
  month: ['Your inner side', 'birth-month star 月命星'],
  day: ['Your daily habits', 'birth-day star 日命星'],
  tilt: ['What drives you underneath', 'tilt palace 傾斜宮'],
  boards:
    'Each square below is a direction, with south at the top as on Japanese charts. The number in a square is the star sitting in that direction. Your own number has a gold outline. On the boards for this year and this month, green squares are good directions for trips or a move, and red squares are directions to avoid.',
  birthYear: (y) => `The year you were born (${y})`,
  birthMonth: 'The month you were born',
  thisYear: (y) => `This year (from 4 February ${y})`,
  thisMonth: 'This month',
  status: { best: 'best', good: 'good', bad: 'avoid', neutral: '' },
  you: 'you',
  good: 'Good directions',
  avoid: 'Avoid',
  noGood: 'none',
  why: {
    五黄殺: 'the worst direction',
    暗剣殺: 'trouble from other people',
    本命殺: 'trouble you bring on yourself',
    本命的殺: 'plans go off target',
    歳破: 'clashes with the year',
    月破: 'clashes with the month',
  },
  cycle: {
    title: ['Your nine-year round', '九星 nine-year cycle, 運気'],
    intro: 'Your star moves to a new square every year and is back where it started after nine years. The round opens with a resting year. Each year here starts around 4 February.',
    kind: { good: 'Good', rest: 'Rest', care: 'Care' },
    legend: { good: 'good years, for pushing ahead', rest: 'resting years, for slowing down and planning', care: 'years of change, to take carefully' },
    now: (y, short) => `This year (${y}) is ${short}.`,
    next: (k, y) => (k === 'good' ? `Your next good year after this one is ${y}.` : `Your next resting year is ${y}.`),
    step: (n) => `year ${n} of 9`,
    yearStart: 'year from 立春',
  },
}

const TH: PlainNineStarView = {
  intro:
    'ศาสตร์ญี่ปุ่นนี้ให้ทุกคนมีเลขหนึ่งถึงเก้าจากปี เดือน และวันที่เกิด เลขแต่ละตัวมีนิสัยของตัวเอง ปีเริ่มวันที่ 4 กุมภาพันธ์ คนที่เกิดเดือนมกราคมหรือต้นกุมภาพันธ์จึงนับเป็นปีก่อนหน้า',
  main: ['คนอื่นเห็นคุณแบบไหน', 'ดาวปีเกิด 本命星'],
  month: ['ตัวตนข้างใน', 'ดาวเดือนเกิด 月命星'],
  day: ['นิสัยในชีวิตประจำวัน', 'ดาววันเกิด 日命星'],
  tilt: ['แรงขับลึกๆ ในใจ', 'วังเอียง 傾斜宮'],
  boards:
    'แต่ละช่องด้านล่างคือทิศ ทิศใต้อยู่ด้านบนเหมือนผังของญี่ปุ่น เลขในช่องคือดาวที่อยู่ทิศนั้น เลขของคุณมีกรอบสีทอง ในผังปีนี้และเดือนนี้ ช่องสีเขียวคือทิศที่ดีสำหรับเดินทางหรือย้ายบ้าน ช่องสีแดงคือทิศที่ควรเลี่ยง',
  birthYear: (y) => `ปีที่คุณเกิด (${y})`,
  birthMonth: 'เดือนที่คุณเกิด',
  thisYear: (y) => `ปีนี้ (ตั้งแต่ 4 กุมภาพันธ์ ${y})`,
  thisMonth: 'เดือนนี้',
  status: { best: 'ดีมาก', good: 'ดี', bad: 'เลี่ยง', neutral: '' },
  you: 'คุณ',
  good: 'ทิศที่ดี',
  avoid: 'ควรเลี่ยง',
  noGood: 'ไม่มี',
  why: {
    五黄殺: 'ทิศที่แย่ที่สุด',
    暗剣殺: 'เรื่องร้ายจากคนอื่น',
    本命殺: 'เรื่องร้ายที่ก่อเอง',
    本命的殺: 'แผนพลาดเป้า',
    歳破: 'ชงกับปี',
    月破: 'ชงกับเดือน',
  },
  cycle: {
    title: ['รอบเก้าปีของคุณ', '九星 รอบเก้าปี 運気'],
    intro: 'ดาวของคุณย้ายไปช่องใหม่ทุกปี และกลับมาที่เดิมเมื่อครบเก้าปี รอบเริ่มจากปีพัก ปีในแถบนี้เริ่มราววันที่ 4 กุมภาพันธ์',
    kind: { good: 'ดี', rest: 'พัก', care: 'ระวัง' },
    legend: { good: 'ปีดี เดินหน้าได้', rest: 'ปีพัก ผ่อนลงและวางแผน', care: 'ปีเปลี่ยน ค่อยๆ ไปอย่างระวัง' },
    now: (y, short) => `ปีนี้ (${y}) เป็น${short}`,
    next: (k, y) => (k === 'good' ? `ปีดีถัดไปคือปี ${y}` : `ปีพักถัดไปคือปี ${y}`),
    step: (n) => `ปีที่ ${n} จาก 9`,
    yearStart: 'ปีนับจาก 立春',
  },
}

export const PLAIN_NS_VIEW: Record<Lang, PlainNineStarView> = { en: EN, th: TH }

/** A bad direction's reasons in plain words, from the term each reason starts with. */
export const plainWhy = (d: DirectionInfo, w: PlainNineStarView) => d.reasons.map((r) => w.why[r.split(' ')[0]] ?? r)
