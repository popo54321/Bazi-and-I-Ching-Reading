# Handover: Bazi and I Ching Reading

Updated 15 December 2026. This file is the single source of truth for whoever (person or Claude) picks the project up next. Read it before changing anything.

Owner: Po (GitHub `popo54321`), based in Bangkok (UTC+7). Po prefers plain, direct British English, and wants every page readable by anyone who can read English: explain each term the first time it appears.

Live site: https://popo54321.github.io/Bazi-and-I-Ching-Reading/ (GitHub Pages, deployed on every push to `main`).

## 1. The goal

A self-contained web app that reads a person through several traditional arts, as thoroughly as the greatest master of each art would. Everything runs in the browser: no server, no paid AI, no MCP connector (Po asked to cut the Claude connector idea). Each art has:

- a **chart** and a rule-based **profile reading** written in plain English,
- a **Copy chart data** button, so the user can paste the chart into any AI chat for deeper questions,
- its own **calendar** where the art has one.

Birth details are entered once on the first tab and shared by every art. Several people can be saved, downloaded as a file and loaded back.

## 2. What is built (all merged to `main`)

| Art | Reading | Calendar | Key files |
|---|---|---|---|
| Bazi 八字 | Four pillars, Ten Gods, hidden stems, strength, useful elements, pattern, stars, palaces, luck pillars, yearly pillars, full profile reading | Chinese almanac (萬年曆): day pillars, solar terms, 建除, clashes, the day against your chart; plus the **Good days 擇日** finder | `src/chart/`, `src/reading/`, `src/calendar/`, `src/systems/bazi/` |
| Western astrology | Wheel, houses, aspects, dignities, patterns, returns, transits, profile reading | Moon sign each day, Moon phases, sign changes, stations, retrogrades, eclipses, planetary hours | `src/astro/ephemeris.ts`, `src/systems/western/` |
| Thai astrology โหราศาสตร์ไทย | Rasi chart (สุริยยาตร์, sidereal), ลัคนา, planets, dignities, ตนุเศษ, ทักษา, มหาทักษา life periods, transits, profile reading | Thai lunar dates, วันพระ, กาลโยค, ดิถี rules, ฤกษ์, ยามอัฐกาล, your ทักษา days, Buddhist holy days | `src/systems/thai/` |
| Nine Star Ki 九星気学 | Main, month and day stars, tilt palace, year and month boards with lucky and unlucky directions, compatibility, year and month outlook, profile reading | Day stars, 六曜, 天赦日, 一粒万倍日, 不成就日, 寅の日, 巳の日, 三隣亡, your month and day directions | `src/systems/ninestar/` |
| Plum Blossom I Ching 梅花易數 | Own tab: cast by time or numbers; main, nuclear and changed hexagrams; body and use, season strength, outcome and timing for ten kinds of question; the classic judgement of all 64 hexagrams; history kept in the browser | none | `src/iching/` |

Other parts:

- `src/people/`: saved people, the "me" person used by calendars, download and load of the people file (`bazi-iching-people` format).
- `src/systems/systems.ts` and `SystemsPage.tsx`: the picking page with each art's origin, how it works, strengths and limits.
- `src/shared/settings.ts`: the one 23:00 day rule shared by chart and calendar.
- `src/export/`: the Bazi `bazi-chart/v1` text export (see `docs/claude-export.md`).
- `docs/decisions.md`: rules and defaults chosen for Bazi, and why.

Libraries: Vite 8, React 19, TypeScript, Vitest, oxlint, `lunar-typescript` (Chinese calendar), `astronomy-engine` (Western positions), `suriyayatra` (Thai สุริยยาตร์ calculations; Po approved it for accuracy).

## 3. How each calculation was checked

- Bazi: Po's chart (15 April 1994, 09:31, Bangkok, male: 甲戌 戊辰 辛未 癸巳) compared with bazi.fengshuix.com.
- Thai: Po's chart gives a Friday birth, Taurus rising, Sun in Aries, Saturn kaset, ขึ้น 5 ค่ำ เดือน 5, ปีจอ.
- Nine Star Ki: December 2026 matches a published Japanese calendar for 六曜 and every special day; the day star on 16 December 2026 is 一白, as Japanese almanacs give. Po: 六白金星, month 三碧, 艮宮傾斜.
- Plum Blossom: reproduces Shao Yong's plum-watching example (觀梅占): 澤火革, moving line 1, nuclear 天風姤, changed 澤山咸.

### Vedic astrology (Jyotish) ज्योतिष

- Code: `src/systems/vedic/`. `vedic.ts` (Lahiri ayanamsa, sidereal positions, lagna, whole-sign houses, D9, D10, nakshatras, dignities, combustion, Vimshottari dasha, birth panchang), `yogas.ts` (yogas, doshas, Sade Sati), `panchang.ts` (daily panchang for the calendar, Tara Bala, Chandra Bala), `texts.ts`, `reading.ts`, `Charts.tsx` (North and South Indian drawings), `VedicView.tsx`, `VedicCalendar.tsx`, tests in `vedic.test.ts`.
- Ayanamsa: Swiss Ephemeris "Lahiri" (23°15′00.658″ true at 21 March 1956, IAU 2006 precession), applied to astronomy-engine's true-of-date positions. Matches swetest (astro.com, version 3.01.01) to under 1″ for the ayanamsa and within 20″ for every planet and the lagna, for 1935 and 1994.
- Verified: the 14th Dalai Lama's chart as published by Saravali (Moon 20°37′ Leo, Purva Phalguni pada 3, Venus dasha balance, Sun dasha from 1 Aug 1944, Moon dasha from 1 Aug 1950; ours are within 3 days because Saravali used the older Swiss Ephemeris Lahiri constant, 16″ different); Drik Panchang for Bangkok on 15 December 2026 (sunrise, sunset, tithi, nakshatra, yoga and karana with their ending times, all within 2 minutes; amanta month Margashirsha).
- School choices (most widely used): Lahiri ayanamsa; mean nodes; whole-sign houses; dasha year of 365.25 days; Rahu exalted in Taurus and Ketu in Scorpio; compound (panchadha) friendship for dignity; Kuja dosha counted from the 1st, 2nd, 4th, 7th, 8th and 12th houses from the lagna (also shown from the Moon and Venus) with the common cancellations; Ekadashi by the sunrise (Smarta) rule; amanta lunar months, with the purnimanta name shown in the dark half.
- Po: Taurus (Vrishabha) lagna 24°27′; Moon in Taurus (moolatrikona) in Rohini pada 2; Sun exalted in Aries; Saturn moolatrikona in the 10th, giving Sasa yoga and making it the yogakaraka; Mercury debilitated; Jupiter mahadasha from 1 March 2025 to 1 March 2041; next Sade Sati from June 2027 to July 2034.
- Known limits: no shadbala or ashtakavarga yet; only D1, D9 and D10 are drawn; Vaishnava Ekadashi rules and regional festival calendars are not modelled; with no birth time the Moon's sign is used as the first house (Chandra lagna).

## 4. How to run and work

```bash
npm install
npm run dev        # local dev server
npm test           # Vitest, all tests (294 at the last count)
npm run lint       # oxlint, must show 0 warnings
npm run build      # type check and production build
```

Workflow used so far: one branch per change (`claude/<name>`), a draft pull request with a Before / After / How description, wait for the "build" check, then squash-merge. The "deploy" check runs only on `main`.

## 5. Known limits and open choices

- Nine Star Ki day stars switch at the 甲子 day nearest each solstice. In the rare years where the gap between switches is 240 days, Japanese schools handle the jump differently; this app applies no special rule.
- Nine Star Ki tilt palace is left out when both main and month star are 五黄, because schools disagree.
- The Western returns list is not grouped by year.
- The Good days finder covers Bazi only; it could take in Thai, Western and Japanese day rules.
- Plum Blossom timing (應期) is the tradition's guide (helpful element and trigram numbers), not a single date.
- The Bazi open questions in `docs/decisions.md` still stand where Po has not answered them.

## 6. Ideas for more arts (for Po to choose)

- **Zi Wei Dou Shu 紫微斗數**: the other great Chinese birth-chart system, with twelve palaces and over 100 stars. Pairs well with Bazi.
- **Vedic astrology (Jyotish)**: Indian sidereal astrology with dashas and divisional charts; close to Thai astrology, so much of the maths is shared.
- **Korean Saju 사주**: the Korean form of Bazi; mostly a Korean-language layer on the existing engine.
- **Numerology**: Pythagorean life path and name numbers; simple, popular, needs no birth time.
- **Mayan Tzolk'in day sign**: a 260-day calendar sign; light but popular.
- **Feng Shui Flying Stars 玄空飛星** for a home, reusing the Nine Star boards already built.

## 7. Picking this up

Paste or attach this file into a Claude chat or Claude Code session and say what you want to work on. For a reading rather than development, use any art's Copy chart data button and paste the result into the chat.
