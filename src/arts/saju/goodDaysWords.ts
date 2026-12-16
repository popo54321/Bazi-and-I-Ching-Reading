// The words Korean Saju's Good days scorer (goodDays.ts) writes: 손 없는 날, the 12직, clashes (충)
// with the person, 삼재, 윤달, Korean holidays and the twelve 시 with their notes, in English. The
// Thai is in goodDaysWords.th.ts and the plain screen words in goodDaysWords.plain(.th).ts.
// src/calendar/gooddays/words.ts puts these in GoodDaysWords as its korean part, so the text is
// exactly as before.
import { BRANCH_INFO, type Branch } from '../../core/ganzhi/index.ts'
import type { Holiday, Officer } from './almanac.ts'

/** The twelve 시 by branch, in Korean. */
export const SI_KO = ['자', '축', '인', '묘', '진', '사', '오', '미', '신', '유', '술', '해']

export interface SajuGdWords {
  officer: (o: Officer) => string
  sonMove: (day: number) => string
  sonHouse: (day: number) => string
  sonPlain: (day: number) => string
  notSon: (day: number, dir: string) => string
  breakDemolition: (o: Officer) => string
  breakFuneral: (o: Officer) => string
  breakBlock: (o: Officer) => string
  officerAvoid: (o: Officer) => string
  officerGood: (o: Officer) => string
  goodOfficer: (o: Officer) => string
  closingOfficer: (o: Officer) => string
  clashDayRite: (gz: string, mine: Branch) => string
  clashDayBlock: (gz: string, mine: Branch) => string
  clashYear: (b: Branch, mine: Branch) => string
  samjae: (name: string) => string
  leapGood: string
  leapWedding: string
  holidayClosed: (h: Holiday) => string
  holidayFamily: (h: Holiday) => string
  holidayRite: (h: Holiday) => string
  slotsNote: (shift: number, person: boolean) => string
  god: (g: { ko: string; hanja: string; en: string; yellow: boolean }) => string
  gwiin: string
  clashDay: (b: Branch) => string
  clashMyDay: (b: Branch) => string
  clashMyYear: (b: Branch) => string
  hourLabel: (i: number, gz: string, branch: Branch, part: -1 | 0 | 1) => string
}

export const SAJU_GD_EN: SajuGdWords = {
  officer: (o) => `12직 ${o.ko} ${o.hanja} (${o.en})`,
  sonMove: (day) => `손 없는 날 (lunar day ${day}): the wandering spirit 손 is away, the day Koreans choose for moving (expect moving firms to be busy and dearer).`,
  sonHouse: (day) => `손 없는 날 (lunar day ${day}): no 손 about, good for work on the house.`,
  sonPlain: (day) => `손 없는 날 (lunar day ${day}).`,
  notSon: (day, dir) => `Not a 손 없는 날: on lunar day ${day} the spirit 손 is in the ${dir}, so do not move or work towards the ${dir}.`,
  breakDemolition: (o) => `${SAJU_GD_EN.officer(o)}: the breaking day, avoided for almost everything but good for demolition.`,
  breakFuneral: (o) => `${SAJU_GD_EN.officer(o)}: good only for demolition.`,
  breakBlock: (o) => `${SAJU_GD_EN.officer(o)}: the month's breaking day, avoided for almost everything.`,
  officerAvoid: (o) => `${SAJU_GD_EN.officer(o)}: avoid ${o.avoid}.`,
  officerGood: (o) => `${SAJU_GD_EN.officer(o)}: good for ${o.goodFor}.`,
  goodOfficer: (o) => `${SAJU_GD_EN.officer(o)} is a good officer (good for ${o.goodFor}).`,
  closingOfficer: (o) => `${SAJU_GD_EN.officer(o)} is a closing officer (avoid ${o.avoid}).`,
  clashDayRite: (gz, mine) => `The day ${gz} clashes (충) with your day branch ${mine}.`,
  clashDayBlock: (gz, mine) => `The day ${gz} clashes (충) with your day branch ${mine}: avoid big personal decisions, signing or moving.`,
  clashYear: (b, mine) => `The day branch ${b} clashes (충) with your year branch ${mine} (your animal).`,
  samjae: (name) => `${name}: you are in your 삼재 (three hard years); keep big starts modest and well prepared.`,
  leapGood: '윤달 (leap month): custom holds it free of spirits’ watch, good for moving, repairs, graves and preparing burial clothes.',
  leapWedding: '윤달 (leap month): custom avoids weddings in a leap month.',
  holidayClosed: (h) => `${h.ko} ${h.en}: a public holiday in Korea, offices are closed.`,
  holidayFamily: (h) => `${h.ko} ${h.en}: a family holiday, not used for weddings or moves.`,
  holidayRite: (h) => `${h.ko} ${h.en}: a traditional day for rites.`,
  slotsNote: (shift, person) =>
    `The day's twelve 시 (double hours) by local solar time, so each starts ${Math.abs(shift)} minutes ${shift >= 0 ? 'after' : 'before'} the odd clock hour here (Korean almanacs shift them 30 minutes for Seoul), rated by 황도시 and 흑도시, the 귀인시 of the day stem and clashes${person ? ' with the day and your chart' : ' with the day'}.`,
  god: (g) => `${g.yellow ? '황도시' : '흑도시'} ${g.ko} ${g.hanja} (${g.en})`,
  gwiin: '귀인시 (nobleman hour of the day stem)',
  clashDay: (b) => `clashes the day ${b} (일파)`,
  clashMyDay: (b) => `clashes (충) your day branch ${b}`,
  clashMyYear: (b) => `clashes (충) your year branch ${b}`,
  hourLabel: (i, gz, branch, part) => {
    const name = `${SI_KO[i]}시 ${gz}時 (${BRANCH_INFO[branch].animal} hour)`
    return branch === '子' ? (part === 1 ? `야자시 夜子時, late ${name}` : `조자시 朝子時, early ${name}`) : name
  },
}
