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

## Numerology (Pythagorean, Chaldean, Thai เลขศาสตร์)

- Code: `src/systems/numerology/`. `numerology.ts` (Pythagorean and Chaldean maths, cycles, transits), `thaiNumbers.ts` (Thai letter table, name sum, กาลกิณี check, phone and plate check), `texts.ts` and `thaiTexts.ts` (meanings), `reading.ts` (profile reading and copy text), `names.ts` (full birth name, name used now, Thai name and Y setting, kept in localStorage `bazi.numerologyNames.v1` per person id), `calendarDays.ts` and `NumerologyCalendar.tsx` (Personal Day calendar for the "me" person). `ReadPage` passes `personId` to the view.
- Method: Hans Decoz's procedures. Month, day and year are reduced separately for the Life Path; each name is reduced on its own for Expression, Soul Urge and Personality; 11, 22 and 33 are kept; karmic debt is any 13, 14, 16 or 19 met on the way down. Pinnacles: first ends at 36 minus the single-digit Life Path, then 9, 9, rest; challenges are differences of single digits. Personal Year runs 1 January to 31 December. Transits: first name Physical, middle names strung together Mental, last name Spiritual; no middle name means the last name gives both Mental and Spiritual. Chaldean: Cheiro's table, the name in use, totals over 52 reduced by digit sum, Cheiro compounds 10 to 52.
- Y rule: a vowel unless a vowel comes just before it, or it opens the name before a vowel (the user can override). W is a consonant.
- Verified in `numerology.test.ts`: Decoz's Life Path examples (12 Aug 1990 → 3; 22 Nov 1983 → 11 + 22 + 3 = 36/9; 15 Oct 1998 → 16/7), his pinnacle example (15 May 1949 → 11, 11, 22, 1), his Tom Cruise workshop example (Thomas Cruise Mapother: 22 + 3 + 6 = 31/4, Balance 9, no Karmic Lessons, Hidden Passion 1, transits A I H at 20 with Essence 18/9, karmic 19 at 22 and 23), Thai name examples from sinsae.com (ปิยปราชญ์ 36 + วัจนะประสิทธิ์ 64 = 100) and boonbaramee.com (มิลิน 24 + ถิ่นไทใจดี 41 = 65), plate examples from sinsae.com, and a phone example from muutelu.com.
- Thai letter table: agreed by sinsae.com, s-momclub.com and programcalculator.com. ไม้ตรี is missing from those; 7 is used. ฅ, ฦ, ๅ, ๆ have no agreed value and are listed as not counted. Thai total meanings follow Sanook Horoscope's 1 to 100 list (other teachers grade some totals differently); phone pairs follow simdeedonjai.com, checked against muutelu.com.
- Known limits: Thai names must be romanised for the Pythagorean numbers (the user chooses the spelling). Calendar "test" days (red) are this app's own simple rule: Personal Day equal to the current Challenge number. Rational Thought and Planes of Expression are not shown.
