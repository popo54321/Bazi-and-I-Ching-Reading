import { describe, expect, it } from 'vitest'
import { computeChart } from '../../chart/engine/chart.ts'
import { BANGKOK, amantaMonth, chandraBala, panchangMonth, taraOf } from './panchang.ts'
import { vedicExtras, vedicFromChart, vedicReading, vedicText } from './reading.ts'
import {
  ayanamsa,
  currentDasha,
  dasamsaSign,
  fmtTime,
  g,
  karanaName,
  navamsaSign,
  nakshatraOf,
  NAKSHATRAS,
  siderealAscendant,
  siderealLon,
  tithiName,
  vedicChart,
  vimshottari,
  YOGAS,
} from './vedic.ts'
import { findYogas, kaalSarp, kemadruma, kujaDosha, saturnPhases } from './yogas.ts'

const arcsec = (a: number, b: number) => Math.abs(((a - b + 540) % 360) - 180) * 3600

// Reference 1: Swiss Ephemeris swetest on astro.com (www.astro.com/cgi/swetest.cgi),
// version 3.01.01, options -sid1 (Lahiri) -house<long,lat>,W, fetched 15 Dec 2026.
// 15 Apr 1994 02:31 UT, 100.5°E 13.75°N (Po's birth):
//   ayanamsa 23°46'51.5290", Asc 54.4599846, Sun 1.1227297, Moon 45.4972512,
//   Mars 336.4940094, Jupiter 197.8990231, Saturn 314.9916912, mean Node 211.8026978.
// 6 Jul 1935 05:38:16 UT, 91.6833°E 29.7167°N (the 14th Dalai Lama, see below):
//   ayanamsa 22°57'39.2666", Asc 165.3608839, Moon 140.6123894, Sun 80.2730625, mean Node 269.4290493.
const PO_UT = Date.UTC(1994, 3, 15, 2, 31)
const DL_UT = Date.UTC(1935, 6, 6, 5, 38, 16)

describe('positions match Swiss Ephemeris Lahiri', () => {
  it('ayanamsa', () => {
    expect(arcsec(ayanamsa(PO_UT).true, 23 + 46 / 60 + 51.529 / 3600)).toBeLessThan(2)
    expect(arcsec(ayanamsa(DL_UT).true, 22 + 57 / 60 + 39.2666 / 3600)).toBeLessThan(2)
  })
  it('lagna, Sun, Moon, Mars, Jupiter, Saturn and Rahu', () => {
    expect(arcsec(siderealAscendant(PO_UT, 13.75, 100.5), 54.4599846)).toBeLessThan(10)
    expect(arcsec(siderealAscendant(DL_UT, 29.7167, 91.6833), 165.3608839)).toBeLessThan(10)
    const ref: [Parameters<typeof siderealLon>[0], number, number][] = [
      ['Sun', PO_UT, 1.1227297], ['Moon', PO_UT, 45.4972512], ['Mars', PO_UT, 336.4940094], ['Jupiter', PO_UT, 197.8990231],
      ['Saturn', PO_UT, 314.9916912], ['Rahu', PO_UT, 211.8026978], ['Moon', DL_UT, 140.6123894], ['Sun', DL_UT, 80.2730625], ['Rahu', DL_UT, 269.4290493],
    ]
    for (const [p, t, lon] of ref) expect(arcsec(siderealLon(p, t), lon)).toBeLessThan(20)
  })
})

describe('published chart: the 14th Dalai Lama', () => {
  // Saravali (saravali.github.io/astrology/aya_examples.html and dasa_balance.html):
  // 6 July 1935, 11:45 local mean time, 91°41'E 29°43'N (UT 05:38:16).
  // Lahiri: Moon 20°37' Leo, Purva Phalguni pada 3; Vimshottari balance Venus 9y 0m 26–27d;
  // Sun dasha from 1 Aug 1944, Moon dasha from 1 Aug 1950.
  const c = vedicChart({ utcMillis: DL_UT, timeKnown: true, latitude: 29.7167, longitude: 91.6833, timeZone: 'Asia/Shanghai', offsetMinutes: 367 })
  it('Moon nakshatra and lagna', () => {
    const moon = g(c, 'Moon')
    expect(moon.sign).toBe(4) // Leo
    expect(Math.abs(moon.deg - (20 + 37 / 60))).toBeLessThan(0.01)
    expect(NAKSHATRAS[moon.nak]).toBe('Purva Phalguni')
    expect(moon.pada).toBe(3)
    expect(c.lagna.sign).toBe(5) // Virgo, 15°22' by swetest
  })
  it('dasha dates', () => {
    expect(c.dasha.balance.lord).toBe('Venus')
    // Our Moon is 15" behind Saravali's (it used the older Swiss Ephemeris Lahiri constant), about two days of Venus dasha.
    const sun = c.dasha.mahas[1]
    expect(sun.lord).toBe('Sun')
    expect(Math.abs(sun.start - Date.UTC(1944, 7, 1))).toBeLessThan(4 * 86400000)
    expect(Math.abs(c.dasha.mahas[2].start - Date.UTC(1950, 7, 1))).toBeLessThan(4 * 86400000)
    // With Saravali's own Moon (20°37'00" Leo) the arithmetic gives its dates exactly.
    // (Saravali counts the year slightly differently, so allow a day and a half.)
    const d = vimshottari(4 * 30 + 20 + 37 / 60, DL_UT)
    expect(Math.abs(d.mahas[1].start - Date.UTC(1944, 7, 1, 4, 52))).toBeLessThan(1.5 * 86400000)
    expect(Math.abs(d.mahas[2].start - Date.UTC(1950, 7, 1, 12))).toBeLessThan(1.5 * 86400000)
    expect(d.balance.years).toBeCloseTo(9.075, 3)
  })
})

describe('panchang', () => {
  // Drik Panchang, Bangkok, Tuesday 15 December 2026 (drikpanchang.com, geoname-id 1609350):
  // sunrise 06:33, sunset 17:53; Shashthi until 22:49; Dhanishtha until 13:22; Harshana until 15:08;
  // Kaulava until 09:51 then Taitila until 22:49; Amanta month Margashirsha.
  const days = panchangMonth(2026, 12, BANGKOK)
  const d = days[14]
  const near = (ms: number | null, hhmm: string) => {
    const [h, m] = hhmm.split(':').map(Number)
    const [H, M] = fmtTime(ms!, 'Asia/Bangkok').split(':').map(Number)
    expect(Math.abs(H * 60 + M - (h * 60 + m))).toBeLessThanOrEqual(2)
  }
  it('matches a published day', () => {
    near(d.sunrise, '06:33')
    near(d.sunset, '17:53')
    expect(tithiName(d.tithis[0].index)).toBe('Shashthi')
    near(d.tithis[0].ends, '22:49')
    expect(NAKSHATRAS[d.nakshatras[0].index]).toBe('Dhanishtha')
    near(d.nakshatras[0].ends, '13:22')
    expect(YOGAS[d.yogas[0].index]).toBe('Harshana')
    near(d.yogas[0].ends, '15:08')
    expect(d.karanas.map((k) => karanaName(k.index)).slice(0, 2)).toEqual(['Kaulava', 'Taitila'])
    near(d.karanas[0].ends, '09:51')
    expect(d.amanta.month).toBe(8) // Margashirsha
    expect(d.weekday).toBe(2)
  })
  it('Rahu Kalam is the 7th eighth of a Tuesday', () => {
    const len = (d.sunset - d.sunrise) / 8
    expect(d.rahuKalam[0]).toBeCloseTo(d.sunrise + 6 * len, -3)
  })
  it('marks Ekadashi, Purnima and Amavasya once each per fortnight', () => {
    expect(days.filter((x) => x.special.includes('Purnima')).length).toBe(1)
    expect(days.filter((x) => x.special.includes('Amavasya')).length).toBe(1)
    expect(days.filter((x) => x.special.includes('Ekadashi')).length).toBe(2)
  })
  it('names lunar months', () => {
    // Chaitra begins at the new moon before the Sun enters sidereal Aries.
    expect(amantaMonth(Date.UTC(2026, 3, 1)).month).toBe(0)
  })
  it('counts Tara Bala and Chandra Bala', () => {
    expect(taraOf(3, 3)).toBe(0)
    expect(taraOf(3, 4)).toBe(1)
    expect(taraOf(3, 9)).toBe(6)
    expect(chandraBala(1, 8).house).toBe(8)
    expect(chandraBala(1, 8).good).toBe(false)
  })
})

describe('divisional charts and nakshatras', () => {
  it('navamsa and dasamsa', () => {
    expect(navamsaSign(0)).toBe(0) // Aries 0° → Aries
    expect(navamsaSign(30)).toBe(9) // Taurus 0° → Capricorn
    expect(navamsaSign(60 + 29.9)).toBe(2) // Gemini end → Gemini
    expect(dasamsaSign(0)).toBe(0) // Aries → from Aries
    expect(dasamsaSign(30)).toBe(9) // Taurus → from the 9th, Capricorn
    expect(dasamsaSign(30 + 29)).toBe(6)
  })
  it('nakshatra and pada', () => {
    expect(nakshatraOf(0).index).toBe(0)
    expect(nakshatraOf(13.34).index).toBe(1)
    expect(nakshatraOf(359.9).pada).toBe(4)
  })
})

describe("Po's chart", () => {
  const base = computeChart({
    date: { year: 1994, month: 4, day: 15 }, time: { hour: 9, minute: 31 }, timeZone: 'Asia/Bangkok', longitude: 100.5, latitude: 13.75,
    gender: 'male', useTrueSolarTime: false, ziHourRule: 'next-day',
  })
  const c = vedicFromChart(base)
  it('has Taurus lagna, Moon in Taurus in Rohini, Sun in Aries', () => {
    expect(c.lagna.sign).toBe(1)
    expect(g(c, 'Moon').sign).toBe(1)
    expect(NAKSHATRAS[g(c, 'Moon').nak]).toBe('Rohini')
    expect(g(c, 'Moon').dignity).toBe('moolatrikona')
    expect(g(c, 'Sun').dignity).toBe('exalted')
    expect(g(c, 'Jupiter').retro).toBe(true)
    expect(g(c, 'Venus').house).toBe(12)
    expect(c.panchang.vara).toBe(5) // Friday
    // The Moon was 44° ahead of the Sun: the 4th tithi. (The Thai civil lunar date, ขึ้น 5 ค่ำ, counts calendar days instead.)
    expect(tithiName(c.panchang.tithi)).toBe('Chaturthi')
  })
  it('writes the reading and chart text', () => {
    const r = vedicReading(c, { gender: 'male', today: new Date(Date.UTC(2026, 11, 15)) })
    expect(r.headline).toContain('Vrishabha lagna')
    expect(r.sections.length).toBeGreaterThan(12)
    for (const s of r.sections) for (const p of [...s.paragraphs, ...(s.bullets ?? [])]) {
      expect(p.length).toBeGreaterThan(10)
      expect(p).not.toMatch(/undefined|NaN/)
    }
    const t = vedicText(c, 'Po', new Date(Date.UTC(2026, 11, 15)))
    expect(t).toContain('Lagna')
    expect(t).not.toMatch(/undefined|NaN/)
  })
  it('runs Vimshottari from Rohini (Moon dasha first)', () => {
    expect(c.dasha.balance.lord).toBe('Moon')
    const now = currentDasha(c, Date.UTC(2026, 11, 15))!
    expect(now.maha.antars).toHaveLength(9)
    expect(now.maha.antars[0].lord).toBe(now.maha.lord)
  })
  it('works without a birth time', () => {
    const nb = vedicFromChart(computeChart({ ...base.input, time: null }))
    expect(nb.lagnaKnown).toBe(false)
    expect(nb.lagna.sign).toBe(g(nb, 'Moon').sign)
    expect(vedicReading(nb).sections.length).toBeGreaterThan(10)
  })
})

describe('yogas and doshas', () => {
  const c = vedicChart({ utcMillis: PO_UT, timeKnown: true, latitude: 13.75, longitude: 100.5, timeZone: 'Asia/Bangkok', offsetMinutes: 420 })
  it('returns consistent results', () => {
    const ys = findYogas(c)
    for (const y of ys) expect(y.formedBy.length).toBeGreaterThan(5)
    expect(['present', 'cancelled', 'absent']).toContain(kujaDosha(c).status)
    expect(['present', 'partial', 'absent']).toContain(kaalSarp(c).status)
    expect(['present', 'cancelled', 'absent']).toContain(kemadruma(c).status)
  })
  it('finds Sade Sati about every 30 years, each about 7.5 years', () => {
    const moon = g(c, 'Moon').sign
    const ss = saturnPhases(moon, Date.UTC(1990, 0, 1), Date.UTC(2080, 0, 1)).filter((p) => p.kind === 'sade-sati')
    expect(ss.length).toBeGreaterThanOrEqual(2)
    for (const p of ss.slice(0, -1)) {
      const yrs = (p.end - p.start) / (365.25 * 86400000)
      if (p.start > Date.UTC(1990, 0, 2)) expect(yrs).toBeGreaterThan(6.5)
      expect(yrs).toBeLessThan(9)
    }
  })
})

describe('many charts', () => {
  it('reads 20 varied births without gaps', { timeout: 30000 }, () => {
    let seed = 7
    const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647
    for (let i = 0; i < 20; i++) {
      const ms = Date.UTC(1900 + Math.floor(rnd() * 130), Math.floor(rnd() * 12), 1 + Math.floor(rnd() * 28), Math.floor(rnd() * 24), Math.floor(rnd() * 60))
      const lat = -50 + rnd() * 110
      const c = vedicChart({ utcMillis: ms, timeKnown: rnd() > 0.2, latitude: lat, longitude: -180 + rnd() * 360, timeZone: 'UTC', offsetMinutes: 0 })
      const today = new Date(Date.UTC(2026, 11, 15))
      const extras = vedicExtras(c, today)
      const r = vedicReading(c, { today, extras })
      for (const s of r.sections) for (const p of [...s.paragraphs, ...(s.bullets ?? [])]) expect(p).not.toMatch(/undefined|NaN|\$\{/)
      expect(vedicText(c, undefined, today, extras)).not.toMatch(/undefined|NaN/)
    }
  })
})
