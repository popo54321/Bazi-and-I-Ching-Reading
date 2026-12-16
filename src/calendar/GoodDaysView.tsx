import { useMemo, useState } from 'react'
import { Solar } from 'lunar-typescript'
import type { ArtId } from '../arts/types'
import './calendar.css'
import './gooddays/gooddays.css'
import '../people/people.css'
import { PURPOSES } from '../calendar/purposes'
import { PurposeOptions } from './PurposeOptions'
import { forPurpose, purposeById, type Purpose } from './purposes'
import { activityWord, directionWord, OFFICER_TH } from '../core/almanac/almanac'
import { BANGKOK } from '../core/time'
import type { Place } from '../chart/engine/places'
import { findDays, rankDays, type DayResult } from './gooddays/finder'
import { ART_NAMES, ART_ORDER, artNameIn, type ArtDay } from './gooddays/types'
import { PURPOSE_PALACE } from '../arts/ziwei/goodDays'
import { PALACE_PLAIN } from '../arts/ziwei/goodDaysWords.plain'
import { PALACE_PLAIN_TH } from '../arts/ziwei/goodDaysWords.plain.th'
import TermText from './gooddays/TermText'
import { usePageArt } from '../systems/pageTheme'
import { FAMILIES, familyInfo, familyOf, groupOfArt, type FamilyId } from '../systems/groups'
import { tr, useLang, type Lang, type Tr } from '../i18n/lang'
import { tFor } from '../core/text'
import { thaiList } from '../i18n/thai'
import { WEEKDAY_TH } from './words.th'
import { GOOD_DAYS_IN_GROUP, GRADE_WORD, type Grade } from '../core/tone'
import { GROUP_THEME } from '../systems/themes'
import SlotTimeline from './gooddays/SlotTimeline'
import { usePerson } from '../people/usePerson'
import { timesPlace, type TimesChoice } from './gooddays/timesPlace'
import PlaceSearch from '../chart/PlaceSearch'
import { Note } from '../systems/PlainTerm'
import { dayEvents, type EventShape } from './gooddays/calendarFile'
import { downloadIcs, toIcs } from './ics'
import { KEYS, read, write } from '../core/store'

const WEEK = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MAX_ALL = 120
const MAX_ONE = 400

type Choice = ArtId | 'all' | `group:${FamilyId}`

/** The good-day arts of one culture, in the order the reading page uses. */
const groupArts = (f: FamilyId): ArtId[] => ART_ORDER.filter((a) => familyOf(groupOfArt(a)).id === f)
/** The three families of arts, each with the Good days arts it holds. */
const GD_GROUPS = FAMILIES.map((f) => ({ id: f.id, name: f.name, native: f.native, gdArts: groupArts(f.id) })).filter((g) => g.gdArts.length)
const isChoice = (v: string): v is Choice =>
  v === 'all' || (ART_ORDER as string[]).includes(v) || GD_GROUPS.some((g) => `group:${g.id}` === v)
const artsOf = (c: Choice): ArtId[] => (c === 'all' ? ART_ORDER : c.startsWith('group:') ? groupArts(c.slice(6) as FamilyId) : [c as ArtId])
/** The name of an art inside its culture's row (the Chinese almanac row would otherwise just say "Chinese"). */
const IN_GROUP: Partial<Record<ArtId, Tr>> = GOOD_DAYS_IN_GROUP
const artName = (a: ArtId, lang: Lang) => artNameIn(a, lang)
const artInGroup = (a: ArtId, lang: Lang) => (IN_GROUP[a] ? tr(IN_GROUP[a], lang) : artName(a, lang))
const gradeWord = (g: Grade, lang: Lang) => tr(GRADE_WORD[g], lang)

const today = () => {
  const d = new Date()
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const loadArt = (): Choice => {
  const v = read(KEYS.goodDaysArt)
  return v && isChoice(v) ? v : 'all'
}

/** What each art weighs, in everyday words, shown under the art buttons. */
const ART_PLAIN: Record<ArtId, Tr> = {
  bazi: {
    en: 'Looks each day up in the Chinese almanac: what it says the day is good and bad for, and whether the day and its hours are lucky. With your birth details it also checks whether the day suits you or clashes with you. Days that clash with you, or that the almanac rules out, are marked Avoid.',
    th: 'เปิดปฏิทินจีนดูทีละวัน ว่าวันนั้นเหมาะหรือไม่เหมาะกับอะไร และวันกับยามนั้นดีหรือไม่ ถ้ามีข้อมูลเกิด จะดูด้วยว่าวันนั้นเข้ากับคุณหรือขัดกับคุณ วันที่ขัดกับคุณหรือวันที่ปฏิทินห้ามไว้จะขึ้นว่าควรเลี่ยง',
  },
  thai: {
    en: 'Uses Thai custom: this year’s lucky and unlucky weekdays, lucky and unlucky days of the lunar month, Buddhist holy days, and old rules such as no wedding on a Wednesday. With your birth details it checks which weekdays are good or bad for someone born on your day. The best time is the most fitting block of an hour and a half.',
    th: 'ใช้ตำราไทย ดูวันดีวันร้ายประจำปีนี้ ค่ำดีค่ำร้าย วันพระ และธรรมเนียมอย่างห้ามแต่งงานวันพุธ ถ้ามีข้อมูลเกิด จะดูว่าวันไหนดีหรือร้ายกับคนที่เกิดวันเดียวกับคุณ เวลาดีที่สุดคือช่วงชั่วโมงครึ่งที่เหมาะที่สุด',
  },
  western: {
    en: 'Western astrology for choosing a time: which sign the Moon is in and whether it is growing or shrinking, times when the Moon is idle, planets that seem to move backwards, eclipses, and how the day’s planets meet your birth chart. The best time is a planet’s hour that suits what you plan.',
    th: 'ใช้โหราศาสตร์ตะวันตกหาเวลา ดูว่าดวงจันทร์อยู่ราศีไหน ข้างขึ้นหรือข้างแรม ช่วงที่ดวงจันทร์ไม่ทำมุมกับดาวใด ดาวที่ดูเหมือนเดินถอยหลัง คราส และดาววันนั้นส่งผลกับดวงเกิดของคุณอย่างไร เวลาดีที่สุดคือชั่วโมงของดาวที่เข้ากับเรื่องที่จะทำ',
  },
  ninestar: {
    en: 'The Japanese almanac: the six-day cycle of lucky and unlucky days printed on Japanese calendars, and its special lucky days and days to avoid. With your birth details it also checks how the day’s energy meets yours and which directions are lucky for you.',
    th: 'ใช้ปฏิทินญี่ปุ่น ดูรอบหกวันที่พิมพ์ไว้ในปฏิทินญี่ปุ่น วันดีพิเศษ และวันที่ควรเลี่ยง ถ้ามีข้อมูลเกิด จะดูว่าพลังของวันเข้ากับคุณไหม และทิศไหนดีกับคุณ',
  },
  saju: {
    en: 'The Korean almanac: days free of the wandering spirit (the classic moving days), the 12-day cycle of what each day is good for, clashes with your birth day and year, leap-month customs, your three hard years and Korean holidays.',
    th: 'ใช้ปฏิทินเกาหลี ดูวันที่ผีเร่ร่อนไม่อยู่ (วันย้ายบ้านตามธรรมเนียม) รอบสิบสองวันว่าแต่ละวันเหมาะกับอะไร วันที่ขัดกับวันเกิดและปีเกิดของคุณ ธรรมเนียมเดือนแทรก สามปีเคราะห์ของคุณ และวันหยุดเกาหลี',
  },
  numerology: {
    en: 'Adds up the date and your birth date to give your number for the day, and checks it against what you plan (1 starts, 2 partnerships, 3 launches, 4 contracts and steady work, 5 travel and change, 6 home, marriage and moving, 7 study and healing, 8 money and business, 9 endings). Everyone’s number for the day counts for half. Numerology has no hours.',
    th: 'บวกเลขวันที่กับวันเกิดของคุณเป็นเลขประจำวันของคุณ แล้วเทียบกับเรื่องที่จะทำ (1 เริ่มต้น 2 หุ้นส่วนและคู่ 3 เปิดตัว 4 สัญญาและงานที่ต้องสม่ำเสมอ 5 เดินทางและเปลี่ยนแปลง 6 บ้าน แต่งงาน และย้ายบ้าน 7 เรียนและรักษาตัว 8 เงินและธุรกิจ 9 ปิดเรื่องเก่า) เลขประจำวันของทุกคนนับครึ่งเดียว ศาสตร์ตัวเลขไม่แบ่งชั่วโมง',
  },
  flyingstars: {
    en: 'Feng shui day choosing: the day’s star, the 12-day cycle, days that clash with the year or month, and the directions with bad stars this year and month, which matter most when you move or build.',
    th: 'เลือกวันแบบฮวงจุ้ย ดูดาวประจำวัน รอบสิบสองวัน วันที่ขัดกับปีหรือเดือน และทิศที่มีดาวร้ายในปีนี้และเดือนนี้ ซึ่งสำคัญที่สุดตอนย้ายบ้านหรือก่อสร้าง',
  },
  ziwei: {
    en: 'Zi Wei: which part of your birth chart the day falls on, and whether the day brings gain or an obstacle to the part that rules what you plan. Then it finds the two-hour block that helps that part most. Needs a birth time.',
    th: 'จื่อเวย: ดูว่าวันนั้นตกที่เรื่องไหนในดวงเกิดของคุณ และนำโชคลาภหรืออุปสรรคมาที่เรื่องที่จะทำหรือไม่ แล้วหาช่วงสองชั่วโมงที่หนุนเรื่องนั้นที่สุด ต้องมีเวลาเกิด',
  },
  vedic: {
    en: 'Hindu almanac timing: the day of the moon, the star group the Moon is in, the weekday, lucky and unlucky pairings of Sun and Moon, how the Moon stands to your birth Moon, and the seasons when weddings and house-warmings wait. It picks a time clear of the day’s unlucky stretches.',
    th: 'ใช้ปฏิทินฮินดูหาเวลา ดูข้างขึ้นข้างแรม กลุ่มดาวที่ดวงจันทร์อยู่ วันในสัปดาห์ ดวงอาทิตย์กับดวงจันทร์จับคู่ดีหรือร้าย ดวงจันทร์วันนั้นกับดวงจันทร์ตอนเกิดของคุณ และฤดูที่งานแต่งกับขึ้นบ้านใหม่ต้องรอ แล้วเลือกเวลาที่พ้นช่วงร้ายประจำวัน',
  },
}

/** What each art weighs in its own terms, under "Details" below the plain words. */
const ART_METHOD: Record<ArtId, string> = {
  bazi: 'Ranks each day by the Chinese almanac (suitable and unsuitable activities, Yellow and Black Path gods, the 12 Officers, the 28 Mansions) and, with a chart, by your useful elements and clashes with your own pillars. Days that clash your day branch, or that the almanac rules out, are marked Avoid.',
  thai: 'Uses this Thai year’s กาลโยค weekdays (วันธงชัย victory day, วันอธิบดี lordship day, วันอุบาทว์ misfortune day, วันโลกาวินาศ ruin day), the textbook lunar-day rules, your ทักษา weekday roles (your own วันกาลกิณี, misfortune weekday, is ruled out), วันพระ (Buddhist holy days) and other customs, and the Moon’s ฤกษ์ (lunar mansion group). The best time is the most fitting ยามอัฐกาล watch.',
  western: 'Electional astrology: the Moon’s sign and phase for the purpose, the Moon void of course (after its last aspect before it changes sign), Mercury, Venus and Mars retrograde, eclipses, and the day’s aspects to your natal Sun, Moon and Ascendant. The best time is a suitable planetary hour while the Moon is not void.',
  ninestar: 'The Japanese almanac: 六曜 (rokuyō; 大安 taian is best, 仏滅 butsumetsu is avoided, 友引 tomobiki suits weddings but never funerals), 天赦日 (heaven’s pardon), 一粒万倍日 (one grain, ten thousand fold), 不成就日 (days of no success), 三隣亡 (bad for building), the tiger and snake days, and the day’s Nine Star Ki against your main star and lucky directions.',
  saju: 'The Korean almanac: 손 없는 날 (days with no wandering spirit, the classic moving days), the 12직 day officers’ good-for and avoid lists, the day’s clash (충) with your day and year branches, leap-month (윤달) customs, your 삼재 (three-disaster) years and Korean holidays.',
  numerology: 'Your Personal Day number against the purpose (1 starts, 2 partnerships, 3 launches, 4 contracts and steady work, 5 travel and change, 6 home, marriage and moving, 7 study and healing, 8 money and business, 9 endings), then the Universal Day, with your Personal Year and Month as background. Numerology has no hour of the day.',
  flyingstars: 'Feng shui day choosing: the daily flying star, the day officer, the year and month breakers, and the directions held by 五黃 (Five Yellow), 二黑 (Two Black), 三煞 (Three Killings) and the breakers this year and month, which matter most when moving and building.',
  ziwei: 'Zi Wei Dou Shu: the palace the day falls in (流日) and the day stem’s 四化 (four transformations) against the palace that governs the purpose, then the double hour (流時) that lights that palace best. Needs a birth time.',
  vedic: 'Hindu muhurta: tithi (lunar day), a nakshatra suited to the activity, weekday, yoga and karana (avoiding Vishti, also called Bhadra), Tara Bala and Chandra Bala for your birth Moon, season bars on weddings and house-warming, and a time window clear of Rahu Kalam.',
}

/** ART_METHOD in Thai. */
const ART_METHOD_TH: Record<ArtId, string> = {
  bazi: 'จัดอันดับแต่ละวันตามปฏิทินจีน (สิ่งที่ควรทำและควรเลี่ยง เทพทางเหลืองและทางดำ เจ้าวันสิบสองตัว และดาวฤกษ์ 28 กลุ่ม) ถ้ามีดวง จะดูธาตุที่ให้คุณและการชงกับเสาในดวงของคุณด้วย วันที่ชงกิ่งวันของคุณ หรือวันที่ปฏิทินห้ามไว้ จะขึ้นว่าควรเลี่ยง',
  thai: 'ใช้วันกาลโยคของปีนี้ (วันธงชัย วันอธิบดี วันอุบาทว์ วันโลกาวินาศ) หลักดิถีตามตำราพื้นฐาน ทักษาประจำวันเกิดของคุณ (ตัดวันกาลกิณีของคุณออก) วันพระและธรรมเนียมอื่น ๆ และฤกษ์ของดวงจันทร์ เวลาดีที่สุดคือยามอัฐกาลที่เหมาะที่สุด',
  western: 'ใช้หลักเลือกฤกษ์ของโหราศาสตร์ตะวันตก ดูราศีและข้างขึ้นข้างแรมของดวงจันทร์ให้เข้ากับเรื่องที่จะทำ ช่วงดวงจันทร์ว่าง (หลังดวงจันทร์ทำมุมกับดาวครั้งสุดท้ายก่อนย้ายราศี) ดาวพุธ ดาวศุกร์ และดาวอังคารถอยหลัง สุริยุปราคาและจันทรุปราคา และมุมที่ดาววันนั้นทำกับดวงอาทิตย์ ดวงจันทร์ และลัคนาในดวงเกิดของคุณ เวลาดีที่สุดคือชั่วโมงดาวที่เหมาะ ในช่วงที่ดวงจันทร์ไม่ว่าง',
  ninestar: 'ใช้ปฏิทินญี่ปุ่น: 六曜 (大安 ดีที่สุด 仏滅 ควรเลี่ยง 友引 เหมาะกับงานแต่งแต่ห้ามงานศพ) 天赦日 (วันที่ฟ้าอภัยโทษ) 一粒万倍日 (วันเมล็ดเดียวงอกหมื่นเท่า) 不成就日 (วันทำอะไรไม่สำเร็จ) 三隣亡 (ไม่ดีกับการก่อสร้าง) วันเสือและวันงู และดาวเก้าดวงประจำวันเทียบกับดาวหลักและทิศมงคลของคุณ',
  saju: 'ใช้ปฏิทินเกาหลี: 손 없는 날 (วันที่ไม่มีวิญญาณเร่ร่อน วันย้ายบ้านตามธรรมเนียม) รายการควรทำและควรเลี่ยงของเจ้าวัน 12직 วันที่ชง (충) กับกิ่งวันและกิ่งปีเกิดของคุณ ธรรมเนียมเดือนอธิกมาส (윤달) ปี 삼재 (ปีเคราะห์สามภัย) ของคุณ และวันหยุดเกาหลี',
  numerology: 'ดูเลขวันส่วนตัวของคุณเทียบกับเรื่องที่จะทำ (1 เริ่มต้น 2 หุ้นส่วนและคู่ 3 เปิดตัว 4 สัญญาและงานที่ต้องสม่ำเสมอ 5 เดินทางและเปลี่ยนแปลง 6 บ้าน แต่งงาน และย้ายบ้าน 7 เรียนและรักษาตัว 8 เงินและธุรกิจ 9 ปิดฉากเรื่องเก่า) แล้วดูเลขวันสากล โดยมีเลขปีและเลขเดือนส่วนตัวเป็นพื้นหลัง เลขศาสตร์ไม่แบ่งชั่วโมงของวัน',
  flyingstars: 'เลือกวันแบบฮวงจุ้ย: ดาวเหินประจำวัน เจ้าวัน วันปะทะปีและปะทะเดือน และทิศที่ 五黃 (ห้าเหลือง) 二黑 (สองดำ) 三煞 (สามสังหาร) และทิศปะทะของปีกับเดือนนี้อยู่ ซึ่งสำคัญที่สุดเวลาย้ายบ้านและก่อสร้าง',
  ziwei: 'จื่อเวยโต้วซู่: ดูตำหนักที่วันนั้นตกอยู่ (流日) และ 四化 ของก้านวัน เทียบกับตำหนักที่ดูแลเรื่องนั้น แล้วหายาม (流時) ที่ส่องตำหนักนั้นได้ดีที่สุด ต้องมีเวลาเกิด',
  vedic: 'มุหูรตะแบบฮินดู: ดิถี (วันทางจันทรคติ) นักษัตรที่เหมาะกับเรื่องนั้น วันในสัปดาห์ โยคะและกรณะ (เลี่ยงวิษฏิ หรือภัทรา) ตาราพละและจันทรพละเทียบกับดวงจันทร์ตอนเกิดของคุณ ช่วงฤดูที่ห้ามแต่งงานและขึ้นบ้านใหม่ และช่วงเวลาที่พ้นราหูกาล',
}
const artMethod = (a: ArtId, lang: Lang) => (lang === 'th' ? ART_METHOD_TH[a] : ART_METHOD[a])

/** The plain words for the chosen arts, with each art's own terms under a Details toggle. */
function ArtMethods({ arts, lang }: { arts: ArtId[]; lang: Lang }) {
  const named = arts.length > 1
  return (
    <div className="small muted">
      {arts.map((a) => (
        <p key={a}>
          {named && <b>{artInGroup(a, lang)}: </b>}
          {tr(ART_PLAIN[a], lang)}
        </p>
      ))}
      <details className="tech">
        <summary>{tr({ en: 'Details: how each art decides, in its own terms', th: 'รายละเอียด: หลักของแต่ละศาสตร์ในศัพท์ของศาสตร์นั้น' }, lang)}</summary>
        {arts.map((a) => (
          <p key={a}>
            {named && <b>{artInGroup(a, lang)}: </b>}
            {artMethod(a, lang)}
          </p>
        ))}
      </details>
    </div>
  )
}

/** The day's pillar (干支) for the almanac details. */
const dayPillar = (iso: string) => {
  const [y, m, d] = iso.split('-').map(Number)
  return Solar.fromYmd(y, m, d).getLunar().getDayInGanZhi()
}

function ArtBlock({ a, iso, showName, waking, lang }: { a: ArtDay; iso: string; showName: boolean; waking: boolean; lang: Lang }) {
  const [open, setOpen] = useState(false)
  const al = a.almanac
  const th = lang === 'th'
  const words = (xs: string[]) => (th ? thaiList(xs.map((y) => `${y} ${activityWord(y, lang)}`)) : xs.map((y) => `${y} ${activityWord(y)}`).join(', '))
  return (
    <div className="gd-art">
      {showName && (
        <div className="gd-art-head">
          <b>{artInGroup(a.art, lang)}</b> <span className="small muted">{ART_NAMES[a.art].native}</span>{' '}
          <span className={`grade ${a.grade.toLowerCase()}`}>{gradeWord(a.grade, lang)}</span>
        </div>
      )}
      {a.best && (
        <div className="small">
          {tr({ en: 'Best time: ', th: 'เวลาดีที่สุด: ' }, lang)}
          <TermText s={a.best} />
        </div>
      )}
      <SlotTimeline slots={a.slots} note={a.slotsNote} waking={waking} />
      <ul className="small">
        {a.reasons.map((r) => (
          <li key={r} className="harmony">
            <TermText s={r} />
          </li>
        ))}
        {a.warnings.map((r) => (
          <li key={r} className="tension">
            <TermText s={r} />
          </li>
        ))}
      </ul>
      {al && (
        <>
          <button className="link-btn small" onClick={() => setOpen(!open)}>
            {open
              ? tr({ en: 'Hide the almanac details', th: 'ซ่อนรายละเอียดปฏิทินจีน' }, lang)
              : tr({ en: 'Details: the full Chinese almanac for this day', th: 'รายละเอียด: ปฏิทินจีนเต็มของวันนี้' }, lang)}
          </button>
          {open && th && (
            <div className="small almanac">
              <p>
                <b>ควรทำ 宜:</b> {words(al.yi)}
              </p>
              <p>
                <b>ควรเลี่ยง 忌:</b> {words(al.ji)}
              </p>
              <p>เสาวัน {dayPillar(iso)}</p>
              <p>
                เจ้าวัน {al.officer} {OFFICER_TH[al.officer] ?? ''} · {al.yellowPath ? 'วันทางเหลือง' : 'วันทางดำ'} เทพประจำวัน {al.god} · ดาวฤกษ์ {al.mansion} ({al.mansionLucky ? 'ดี' : 'ไม่ดี'}) · ชง {al.clashDesc} · ทิศอัปมงคล (煞) {al.shaDirection}
              </p>
              <p>
                เทพมงคลอยู่ทิศ{directionWord(al.directions.joy, lang)} · เทพโชคลาภอยู่ทิศ{directionWord(al.directions.wealth, lang)} · ผู้อุปถัมภ์อยู่ทิศ{directionWord(al.directions.nobleman, lang)}
              </p>
              <p>
                ดาวมงคล: {al.goodSpirits.join(' ')} · ดาวร้าย: {al.badSpirits.join(' ')}
              </p>
            </div>
          )}
          {open && !th && (
            <div className="small almanac">
              <p>
                <b>Suitable 宜:</b> {words(al.yi)}
              </p>
              <p>
                <b>Avoid 忌:</b> {words(al.ji)}
              </p>
              <p>Day pillar {dayPillar(iso)}</p>
              <p>
                Officer {al.officer} {al.officerEn} · {al.yellowPath ? 'Yellow' : 'Black'} Path god {al.god} · Mansion {al.mansion} (
                {al.mansionLucky ? 'lucky' : 'unlucky'}) · Clashes {al.clashDesc} · Sha {al.shaDirection}
              </p>
              <p>
                Joy god {al.directions.joy} · Wealth god {al.directions.wealth} · Nobleman {al.directions.nobleman}
              </p>
              <p>
                Good spirits: {al.goodSpirits.join(' ')} · Bad spirits: {al.badSpirits.join(' ')}
              </p>
            </div>
          )}
        </>
      )}
    </div>
  )
}

const MARK: Record<string, string> = { Excellent: '★', Good: '✓', Fair: '·', Avoid: '✗' }

function DayCard({ d, all, waking, picked, onPick, lang }: { d: DayResult; all: boolean; waking: boolean; picked: boolean; onPick: () => void; lang: Lang }) {
  const byGroup = GD_GROUPS.map((g) => ({ g, arts: d.arts.filter((a) => familyOf(groupOfArt(a.art)).id === g.id) })).filter((x) => x.arts.length)
  const [open, setOpen] = useState(false)
  return (
    <div className={`good-day grade-${d.grade.toLowerCase()}`}>
      <div className="gd-head" onClick={() => all && setOpen(!open)}>
        <label className="gd-pick" title={tr({ en: 'Tick to add this day to the calendar file', th: 'ติ๊กเพื่อใส่วันนี้ในไฟล์ปฏิทิน' }, lang)} onClick={(e) => e.stopPropagation()}>
          <input type="checkbox" checked={picked} onChange={onPick} aria-label={tr({ en: `Add ${d.iso} to the calendar file`, th: `ใส่วันที่ ${d.iso} ในไฟล์ปฏิทิน` }, lang)} />
        </label>
        <span className="gd-date">
          {d.iso} <span className="muted">{lang === 'th' ? WEEKDAY_TH[WEEK[d.weekday]] : WEEK[d.weekday]}</span>
        </span>
        <span className={`grade ${d.grade.toLowerCase()}`}>{gradeWord(d.grade, lang)}</span>
        {all ? (
          <span className="small muted">
            {tr(
              {
                en: `${d.agree} of ${d.arts.length} arts say good${d.against ? `, ${d.against} say avoid` : ''}`,
                th: `${d.agree} จาก ${d.arts.length} ศาสตร์ว่าดี${d.against ? ` อีก ${d.against} ศาสตร์ว่าควรเลี่ยง` : ''}`,
              },
              lang,
            )}
          </span>
        ) : (
          <span className="small muted">
            {tr({ en: 'score', th: 'คะแนน' }, lang)} {d.score > -50 ? d.score : '–'}
          </span>
        )}
      </div>
      {all ? (
        <>
          <div className="gd-chips">
            {byGroup.map(({ g, arts }) => (
              <span key={g.id} className="gd-chip-group">
                {arts.length > 1 && <span className="gd-chip-culture small muted">{tr(g.name, lang)}</span>}
                {arts.map((a) => (
                  <span key={a.art} className={`gd-chip ${a.grade.toLowerCase()}`} title={`${artName(a.art, lang)}: ${gradeWord(a.grade, lang)}`}>
                    {arts.length > 1 ? artInGroup(a.art, lang) : tr(g.name, lang)} <b>{MARK[a.grade]}</b>
                  </span>
                ))}
              </span>
            ))}
          </div>
          <button className="link-btn small" onClick={() => setOpen(!open)}>
            {open
              ? tr({ en: 'Hide each art’s reasons and times', th: 'ซ่อนเหตุผลและเวลาของแต่ละศาสตร์' }, lang)
              : tr({ en: 'Show each art’s reasons and good times', th: 'ดูเหตุผลและเวลาดีของแต่ละศาสตร์' }, lang)}
          </button>
          {open &&
            byGroup.map(({ g, arts }) => (
              <div key={g.id} className="gd-culture">
                {byGroup.length > 1 && (
                  <h4 className="gd-culture-name">
                    {tr(g.name, lang)} {g.native !== g.name.en && <span className="small muted">{g.native}</span>}
                  </h4>
                )}
                {arts.map((a) => (
                  <ArtBlock key={a.art} a={a} iso={d.iso} showName waking={waking} lang={lang} />
                ))}
              </div>
            ))}
        </>
      ) : (
        <ArtBlock a={d.arts[0]} iso={d.iso} showName={false} waking={waking} lang={lang} />
      )}
    </div>
  )
}

export default function GoodDaysView() {
  const who = usePerson()
  const [lang] = useLang()
  const T = tFor(lang)
  const [art, setArtState] = useState<Choice>(loadArt)
  const chosenGroup = art.startsWith('group:') ? (art.slice(6) as FamilyId) : null
  usePageArt(art === 'all' ? null : chosenGroup ? GROUP_THEME[familyInfo(chosenGroup).groups[0]] : (art as ArtId))
  const setArt = (a: Choice) => {
    setArtState(a)
    write(KEYS.goodDaysArt, a) // storage full or blocked: the choice still holds for this visit
  }
  const [purposeId, setPurposeId] = useState('contract')
  const [from, setFrom] = useState(today)
  // Kept as typed text, so the box can be emptied and retyped (a number state turned an empty box into 0).
  const [daysText, setDaysText] = useState('30')
  const days = Number(daysText) || 0
  const [sortBy, setSortBy] = useState<'score' | 'date'>('score')
  const [useChart, setUseChart] = useState(true)
  const [when, setWhen] = useState<'all' | 'weekdays' | 'weekends'>('all')
  const [daytime, setDaytime] = useState(true)
  const [showAll, setShowAll] = useState(false)
  const [placeChoice, setPlaceChoice] = useState<TimesChoice>('bangkok')
  const [town, setTown] = useState<Place | null>(null)
  const purpose = purposeById(purposeId) ?? PURPOSES[0]
  const place = timesPlace(placeChoice, town, who?.birthPlace ?? null)
  const placeName = place === BANGKOK ? T('Bangkok', 'กรุงเทพฯ') : place.name
  const arts = artsOf(art)
  const all = arts.length > 1
  const max = all ? MAX_ALL : MAX_ONE
  const span = Math.min(Math.max(days || 1, 1), max)
  const person = useChart && who ? who.views : null

  const results = useMemo(() => {
    const [y, m, d] = from.split('-').map(Number)
    if (!y || !m || !d) return []
    return findDays(artsOf(art), {
      purpose,
      from: { year: y, month: m, day: d },
      days: span,
      person,
      place,
      weekdaysOnly: when === 'weekdays',
      weekendsOnly: when === 'weekends',
      daytimeOnly: daytime,
      lang,
      plain: true,
    })
  }, [art, purpose, from, span, person, when, daytime, place, lang])

  const ranked = rankDays(results)
  const byDate = (list: DayResult[]) => [...list].sort((a, b) => a.iso.localeCompare(b.iso))
  const everyDay = sortBy === 'score' ? [...results].sort((a, b) => b.score - a.score || a.iso.localeCompare(b.iso)) : results
  const shown = showAll ? everyDay : sortBy === 'score' ? ranked.slice(0, 10) : byDate(ranked.slice(0, 10))
  const noZiwei = !!person && !person.ziwei
  const [picked, setPicked] = useState<Set<string>>(() => new Set())
  const [shape, setShape] = useState<EventShape>('best')
  const pick = (iso: string) =>
    setPicked((old) => {
      const next = new Set(old)
      if (next.has(iso)) next.delete(iso)
      else next.add(iso)
      return next
    })
  const tickedDays = results.filter((d) => picked.has(d.iso))
  const save = (list: DayResult[]) => {
    if (!list.length) return
    // The calendar file stays in English, like Export, and in the ordinary wording (the screen's plain
    // words carry term marks), so every day is worked out again for it.
    const inEnglish = list.map((r) => {
      const [y, m, d] = r.iso.split('-').map(Number)
      return findDays(artsOf(art), { purpose, from: { year: y, month: m, day: d }, days: 1, person, place, daytimeOnly: daytime })[0] ?? r
    })
    const events = dayEvents(byDate(inEnglish), { purpose, place, name: person ? who?.name : undefined, waking: daytime, shape, key: art.replace(':', '-') })
    downloadIcs(`good-days-${purpose.id}-${list.length === 1 ? list[0].iso : `${byDate(list)[0].iso}-on`}.ics`, toIcs(events, `Good days: ${purpose.en}`))
  }

  return (
    <div className="calendar good-days">
      <h2>{T('Good day finder 擇日', 'หาฤกษ์ 擇日')}</h2>
      <div className="gd-arts">
        <button className={`person-chip${art === 'all' ? ' active' : ''}`} onClick={() => setArt('all')}>
          {T('All cultures together', 'ทุกวัฒนธรรมรวมกัน')}
        </button>
      </div>
      <div className="gd-cultures">
        {GD_GROUPS.filter((g) => g.gdArts.length > 1).map((g) => (
          <div key={g.id} className={`gd-culture-row${chosenGroup === g.id || g.gdArts.includes(art as ArtId) ? ' active' : ''}`}>
            <button className={`person-chip${art === `group:${g.id}` ? ' active' : ''}`} onClick={() => setArt(`group:${g.id}`)}>
              {tr(g.name, lang)}
              {g.native !== g.name.en && <span className="small"> {g.native}</span>} · {T(`all ${g.gdArts.length}`, `ทั้ง ${g.gdArts.length} ศาสตร์`)}
            </button>
            {g.gdArts.map((a) => (
              <button key={a} className={`person-chip sub${art === a ? ' active' : ''}`} onClick={() => setArt(a)}>
                {artInGroup(a, lang)} <span className="small">{ART_NAMES[a].native}</span>
              </button>
            ))}
          </div>
        ))}
        <div className="gd-culture-row">
          {GD_GROUPS.filter((g) => g.gdArts.length === 1).map((g) => (
            <button key={g.id} className={`person-chip${art === g.gdArts[0] ? ' active' : ''}`} onClick={() => setArt(g.gdArts[0])}>
              {tr(g.name, lang)} <span className="small">{g.native}</span>
            </button>
          ))}
        </div>
      </div>
      {art === 'all' ? (
        <p className="small muted">
          {T(
              'Each art judges every day by its own classical day-choosing rules, grouped here by the culture it comes from. Days are ranked by how many arts call the day good, less how many say avoid. Open a day to see each art’s reasons and how its hours of the day rate. The arts often disagree; a day most of them accept is the safest choice.',
              'แต่ละศาสตร์ตัดสินทุกวันด้วยหลักเลือกวันแบบดั้งเดิมของตัวเอง และจัดกลุ่มตามวัฒนธรรมที่มา วันต่าง ๆ เรียงตามจำนวนศาสตร์ที่ว่าดี หักด้วยจำนวนที่ว่าควรเลี่ยง เปิดดูวันไหนก็ได้เพื่ออ่านเหตุผลของแต่ละศาสตร์และคะแนนของแต่ละช่วงเวลา ศาสตร์ต่าง ๆ มักเห็นไม่ตรงกัน วันที่ศาสตร์ส่วนใหญ่ยอมรับจึงปลอดภัยที่สุด',
          )}
        </p>
      ) : (
        <>
          {all && (
            <p className="small muted">
              {T(`The ${GD_GROUPS.find((x) => x.id === chosenGroup)?.name.en} arts, read together:`, `ศาสตร์กลุ่ม${(() => { const g = GD_GROUPS.find((x) => x.id === chosenGroup); return g ? tr(g.name, lang) : '' })()}อ่านรวมกัน:`)}
            </p>
          )}
          <ArtMethods arts={arts} lang={lang} />
        </>
      )}
      <div className="controls">
        <label>
          {T('What for', 'ทำอะไร')}
          <select value={purposeId} onChange={(e) => setPurposeId(e.target.value)}>
            <PurposeOptions />
          </select>
        </label>
        <label>
          {T('From', 'ตั้งแต่')} <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label>
          {T('Days to search', 'ค้นกี่วัน')} <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            size={5}
            value={daysText}
            onChange={(e) => setDaysText(e.target.value.replace(/\D/g, '').slice(0, 4))}
            onBlur={() => setDaysText(String(span))}
          />
        </label>
        <label>
          {T('Which days', 'วันไหนบ้าง')}
          <select value={when} onChange={(e) => setWhen(e.target.value as typeof when)}>
            <option value="all">{T('Any day', 'ทุกวัน')}</option>
            <option value="weekdays">{T('Weekdays only', 'เฉพาะวันธรรมดา')}</option>
            <option value="weekends">{T('Weekends only', 'เฉพาะเสาร์อาทิตย์')}</option>
          </select>
        </label>
        <label>
          {T('Sort by', 'เรียงตาม')}
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value as typeof sortBy)}>
            <option value="score">{T('Best score first, then date', 'คะแนนดีสุดก่อน แล้วตามวันที่')}</option>
            <option value="date">{T('Date', 'วันที่')}</option>
          </select>
        </label>
        <label>
          {T('Times for', 'ใช้เวลาของ')}
          <select value={placeChoice} onChange={(e) => setPlaceChoice(e.target.value as typeof placeChoice)}>
            <option value="bangkok">{T('Bangkok', 'กรุงเทพฯ')}</option>
            <option value="birth" disabled={!who?.birthPlace}>
              {T('Birth place', 'ที่เกิด')}
              {who?.birthPlace ? ` (${who.birthPlace.name})` : ''}
            </option>
            {town && <option value="town">{town.country ? `${town.name}, ${town.country}` : town.name}</option>}
            <option value="other">{T('Another town…', 'เมืองอื่น…')}</option>
          </select>
          {place !== BANGKOK && placeChoice !== 'other' && (
            <span className="small muted">
              {T(`Hours are local time in ${placeName}.`, `เวลาทั้งหมดเป็นเวลาท้องถิ่นที่ ${placeName}`)}
              <Note>{place.timeZone}</Note>
            </span>
          )}
        </label>
        {placeChoice === 'other' && (
          <div className="gd-town">
            <PlaceSearch
              label={T('Find a town', 'ค้นหาเมือง')}
              placeholder={T('Type a town name', 'พิมพ์ชื่อเมือง')}
              onPick={(p) => {
                setTown(p)
                setPlaceChoice('town')
              }}
            />
            <span className="small muted">
              {T(`Pick a town from the list. Until then, times are for ${placeName}.`, `เลือกเมืองจากรายการ ระหว่างนี้ใช้เวลาของ ${placeName} ไปก่อน`)}
            </span>
          </div>
        )}
        <label className="check">
          <input type="checkbox" checked={daytime} onChange={(e) => setDaytime(e.target.checked)} /> {T('Waking hours only (07:00–21:00): hide night-time slots', 'เฉพาะช่วงตื่น (07:00–21:00) ซ่อนช่วงกลางคืน')}
        </label>
        <label className="check">
          <input type="checkbox" checked={useChart} disabled={!who} onChange={(e) => setUseChart(e.target.checked)} /> {T('Use my chart', 'ใช้ดวงของฉัน')}
          {who ? T(` (${who.name}, born ${who.birth})`, ` (${who.name} เกิด ${who.birth})`) : ''}
        </label>
      </div>
      {days > max && (
        <p className="small">
          {all
            ? T(`All arts together searches up to ${MAX_ALL} days at a time.`, `ดูทุกศาสตร์รวมกันได้ครั้งละไม่เกิน ${MAX_ALL} วัน`)
            : T(`Searches up to ${MAX_ONE} days at a time.`, `ค้นได้ครั้งละไม่เกิน ${MAX_ONE} วัน`)}
        </p>
      )}
      {!who && (
        <p className="small">
          {T(
            'Enter birth details on the Birth details tab, and press "This person is me", to make the picks personal.',
            'กรอกข้อมูลเกิดในแท็บข้อมูลเกิด แล้วเลือกคนนั้นที่ช่อง “ดูดวงของ” ด้านบน ฤกษ์ที่ได้จะเป็นของคนนั้นโดยเฉพาะ',
          )}
        </p>
      )}
      {who && useChart && !who.isMe && (
        <p className="small muted">{T('No one is marked as "me", so this reads for the person on the reading page.', 'ยังไม่ได้ตั้งใครเป็น “ฉัน” จึงอ่านให้คนที่อยู่ในหน้าคำทำนาย')}</p>
      )}
      {!person && (
        <p className="small muted">
          {T(
            'Without a chart, the personal rules (your clashes, your weekday, your numbers, your birth Moon) are left out.',
            'ถ้าไม่ใช้ดวง จะข้ามหลักที่ดูเฉพาะตัวไป (การชงกับดวงของคุณ วันเกิดในสัปดาห์ ตัวเลขของคุณ และดวงจันทร์ตอนเกิด)',
          )}
        </p>
      )}
      {noZiwei && arts.includes('ziwei') && (
        <p className="small muted">{T('Zi Wei needs a birth time, so it is left out for this person.', 'จื่อเวยต้องใช้เวลาเกิด คนนี้ไม่มีเวลาเกิด จึงไม่ได้ดูจื่อเวยให้')}</p>
      )}
      <PurposeNote purpose={purpose} lang={lang} />
      {art === 'ziwei' && (
        <p className="small muted">
          {(() => {
            const palaces = forPurpose(PURPOSE_PALACE, purpose)
            const names = palaces.map((n) => (n.endsWith('宮') ? n : `${n}宮`))
            const plain = palaces.map((n) => (lang === 'th' ? PALACE_PLAIN_TH : PALACE_PLAIN)[n as keyof typeof PALACE_PLAIN] ?? n)
            return (
              <>
                {T(`For this, Zi Wei looks at the ${plain.join(' and ')} part of your chart.`, `สำหรับเรื่องนี้ จื่อเวยดูเรื่อง${thaiList(plain)}ในดวงของคุณ`)}{' '}
                <span className="gd-term-inline">{names.join(' ')}</span>
              </>
            )
          })()}
        </p>
      )}
      <p>
        {T(`${ranked.length} good or fair days found in ${results.length} searched.`, `พบวันดีหรือพอใช้ ${ranked.length} วัน จากที่ค้น ${results.length} วัน`)}{' '}
        <button className="link-btn" onClick={() => setShowAll(!showAll)}>
          {showAll
            ? T('Show the best 10', 'ดูแค่ 10 วันที่ดีที่สุด')
            : sortBy === 'score'
              ? T('Show every day, best first', 'ดูทุกวัน เรียงจากดีที่สุด')
              : T('Show every day in date order', 'ดูทุกวัน เรียงตามวันที่')}
        </button>
      </p>
      <div className="card gd-ics small">
        <b>{T('Add to your phone calendar.', 'เพิ่มลงปฏิทินในมือถือ')}</b> {T('Tick the days you want below, or take the best 10.', 'ติ๊กวันที่ต้องการด้านล่าง หรือเอา 10 วันที่ดีที่สุดไปเลย')}
        <div className="gd-ics-row">
          <label>
            {T('Each event covers', 'แต่ละนัดใช้')}{' '}
            <select value={shape} onChange={(e) => setShape(e.target.value as EventShape)}>
              <option value="best">{T('the day’s best time', 'เวลาดีที่สุดของวัน')}</option>
              <option value="day">{T('the whole day', 'ทั้งวัน')}</option>
            </select>
          </label>
          <button className="btn" disabled={!tickedDays.length} onClick={() => save(tickedDays)}>
            {T(
              `Download ${tickedDays.length || ''} ticked day${tickedDays.length === 1 ? '' : 's'}`,
              tickedDays.length ? `ดาวน์โหลด ${tickedDays.length} วันที่ติ๊กไว้` : 'ดาวน์โหลดวันที่ติ๊กไว้',
            )}
          </button>
          <button className="btn secondary" disabled={!ranked.length} onClick={() => save(ranked.slice(0, 10))}>
            {T(`Download the best ${Math.min(10, ranked.length) || 10}`, `ดาวน์โหลด ${Math.min(10, ranked.length) || 10} วันที่ดีที่สุด`)}
          </button>
        </div>
        {lang === 'th' ? (
          <p className="muted">
            ไฟล์ (.ics) เปิดได้ในแอปปฏิทินส่วนใหญ่ บน iPhone แตะไฟล์ที่ดาวน์โหลดแล้วกด Add All บน Android ปฏิทินของ Samsung และแอปปฏิทินส่วนใหญ่เปิดไฟล์ได้เลย
            ส่วน Google Calendar ต้องนำเข้าทางเว็บไซต์ ที่เมนู Settings แล้วเลือก Import &amp; export แต่ละนัดจะจดไว้ว่าแต่ละศาสตร์ว่าอย่างไร
            เวลาดีที่สุดคือช่วงยาวที่สุดที่{all ? 'ทุกศาสตร์ให้คะแนนดีตรงกัน' : 'ศาสตร์นี้ให้คะแนนดี'} ถ้าวันไหนไม่มีช่วงแบบนี้ นัดจะเป็นแบบทั้งวัน
          </p>
        ) : (
          <p className="muted">
            The file (.ics) opens in most calendar apps. On iPhone, tap the downloaded file and press Add All. On Android, Samsung Calendar and most
            other calendar apps open it directly; Google Calendar takes it on its website, under Settings, Import and export. Each event notes what
            every art said. The best time is the longest stretch {all ? 'the arts rate good together' : 'the art rates good'}; a day with none becomes an
            all-day event.
          </p>
        )}
      </div>
      {all && (
        <p className="small muted gd-legend">
          {T(
            'Each art’s mark: ★ excellent, ✓ good, · fair, ✗ avoid. Open a day to see why.',
            'เครื่องหมายของแต่ละศาสตร์: ★ ดีมาก ✓ ดี · พอใช้ ✗ ควรเลี่ยง เปิดดูวันไหนก็ได้เพื่ออ่านเหตุผล',
          )}
        </p>
      )}
      <div className="good-list">
        {shown.map((d) => (
          <DayCard key={`${art}-${d.iso}`} d={d} all={all} waking={daytime} picked={picked.has(d.iso)} onPick={() => pick(d.iso)} lang={lang} />
        ))}
      </div>
      {lang === 'th' ? (
        <div className="small muted">
          <p>ถ้าแต่ละสำนักว่าไว้ไม่ตรงกัน แอปใช้หลักที่คนใช้มากที่สุด การเลือกวันเป็นธรรมเนียมไว้ช่วยคิด ไม่ได้รับประกันว่าผลจะออกมาอย่างไร</p>
          <details className="tech">
            <summary>รายละเอียด: ใช้หลักของสำนักไหน</summary>
            <p>
              หลักไทยตามตำราพื้นฐาน ดวงจันทร์ว่างราศีนับจากมุมสุดท้ายที่ดวงจันทร์ทำกับดาวดวงใดก็ได้ตั้งแต่ดวงอาทิตย์ถึงดาวพลูโต ช่วงห้ามตามฤดูของฮินดู (ขรมาส จาตุรมาส) ใช้ตามธรรมเนียมอินเดียเหนือ
            </p>
          </details>
        </div>
      ) : (
        <div className="small muted">
          <p>Where schools differ, the app takes the most widely used rule. Choosing a day is a tradition to think with, not a promise of how things will go.</p>
          <details className="tech">
            <summary>Details: which school’s rules</summary>
            <p>
              Thai rules follow the standard textbook (ตำราพื้นฐาน); the Moon is void of course after its last aspect to any planet from the Sun to
              Pluto; Hindu season bars (Kharmas, Chaturmas) follow North Indian practice.
            </p>
          </details>
        </div>
      )}
    </div>
  )
}

/** What the chosen purpose is judged by: the almanac's own words for it, and the broader purpose other arts fall back on. */
function PurposeNote({ purpose, lang }: { purpose: Purpose; lang: Lang }) {
  const base = purpose.base ? purposeById(purpose.base) : undefined
  if (!purpose.terms.length && !base && !purpose.note) return null
  if (lang === 'th')
    return (
      <p className="small muted">
        {purpose.note && <>{purpose.note.th} </>}
        {purpose.terms.length > 0 && (
          <>
            ปฏิทินจีนดูว่าวันนั้นขึ้นว่าเหมาะกับ{thaiList(purpose.terms.map((t) => activityWord(t, lang)))}หรือไม่ <span className="gd-term-inline">{purpose.terms.join(' ')}</span>{' '}
          </>
        )}
        {base && <>ศาสตร์ที่ไม่มีหลักของตัวเองสำหรับเรื่องนี้ จะใช้หลักของเรื่อง “{base.th}”</>}
      </p>
    )
  return (
    <p className="small muted">
      {purpose.note && <>{purpose.note.en} </>}
      {purpose.terms.length > 0 && (
        <>
          The Chinese almanac looks for days it marks good for {purpose.terms.map((t) => activityWord(t).toLowerCase()).join(', ')}.{' '}
          <span className="gd-term-inline">{purpose.terms.join(' ')}</span>{' '}
        </>
      )}
      {base && <>Arts with no rule of their own for it use their rules for {base.en.toLowerCase()}.</>}
    </p>
  )
}
