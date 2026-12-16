# Handover: Destiny Atlas

Updated 15 December 2026. This file is the single source of truth for whoever (person or Claude) picks the project up next. Read it before changing anything.

Owner: Po (GitHub `popo54321`), based in Bangkok (UTC+7). Po prefers plain, direct British English, and wants every page readable by anyone who can read English: explain each term the first time it appears.

Live site: https://popo54321.github.io/Destiny-Atlas/ (GitHub Pages, deployed on every push to `main`). Repository: `popo54321/Destiny-Atlas` (renamed from `Bazi-and-I-Ching-Reading` on 15 December 2026; GitHub redirects the old repository address). Saved data lives in the browser under the same `popo54321.github.io` site, so it carried over; the storage keys still start with `bazi.` and must stay that way.

Name: **Destiny Atlas** (Po's choice, 15 December 2026), tagline "Your chart and your good days, from six traditions". The first tab is the atlas: an old adventure map with a compass, where each culture is a place to tap (`src/home/`). Oracle Isle on the map opens the Fortune telling tab.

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
| Korean Saju 사주팔자 | The Bazi pillars read the Korean way: 십성, 지장간 with 월률분야 days and the ruling stem at birth (사령), 12운성 (봉법 and 자좌), 득령·득지·득세, 신강/신약, 용신 by 억부 and 조후 (궁통보감), 합충형파해 and 원진, 12신살 from year and day branch, special 신살, 공망, 대운 with 만 나이 and 세는나이, 세운, 삼재, full profile reading | Korean almanac (만세력): Korean lunar dates computed in KST, 일진, 24절기, 12직, 손 없는 날, Korean holidays, days that clash (충) with your day branch | `src/systems/saju/` |
| Plum Blossom I Ching 梅花易數 | Own tab: cast by time or numbers; main, nuclear and changed hexagrams; body and use, season strength, outcome and timing for ten kinds of question; the classic judgement of all 64 hexagrams; history kept in the browser | none | `src/iching/` |

Other parts:

- `src/people/`: saved people, the "me" person used by calendars, download and load of the people file (`bazi-iching-people` format).
- Gender is male or female only (Po's call, December 2026), so luck pillars, 大運/대운, 大限 and the Gua number always compute. Older saved people, the saved "my chart" and imported people files with `'unspecified'` or no gender load as male (`normaliseForm` in `people.ts`, `normaliseGender` in `chart.ts`); the old Flying Stars per-person count choice (`bazi.flyingstars.gender.v1`) is deleted on load.
- `src/systems/systems.ts` and `SystemsPage.tsx`: the picking page with each art's origin, how it works, strengths and limits, laid out by group.
- `src/systems/groups.ts`, `GroupPage.tsx`, `together.ts`, `TogetherCard.tsx`, `themes.ts`, `themes.css`: the Readings tab by tradition, the "Read together" summary and the per-art themes (see "Groups and themes" below).
- `src/shared/settings.ts`: the one 23:00 day rule shared by chart and calendar.
- `src/export/`: the Bazi `bazi-chart/v1` text export (see `docs/claude-export.md`).
- `src/export/calendar/`: the **Export 匯出** tab, one Markdown document for Claude with profiles, periods and a day-by-day calendar across any of the nine arts (see "Export 匯出 for Claude" below).
- `docs/decisions.md`: rules and defaults chosen for Bazi, and why.

Libraries: Vite 8, React 19, TypeScript, Vitest, oxlint, `lunar-typescript` (Chinese calendar), `astronomy-engine` (Western positions), `suriyayatra` (Thai สุริยยาตร์ calculations; Po approved it for accuracy).

## Korean Saju (`src/systems/saju/`)

- `saju.ts` takes the shared `ChartResult` and never recomputes pillars. It adds the Korean layer: 지장간 by 월률분야 (`korean.ts`, e.g. 辰 = 乙9 癸3 戊18), the ruling stem at birth from days since the month's 절 (astronomy-engine), 12운성 (양순음역), 득령/득지/득세, 용신, relations, 12신살, special 신살, 대운 and 세운 verdicts (via `shared/flow.ts` with the 용신/희신 as favourable and 기신/구신 as unfavourable).
- 용신: 억부 comes from the shared strength result; 조후 from the 窮通寶鑑 table (`JOHU_ROWS`). Rule: in 巳午未 or 亥子丑 months 조후 decides, otherwise 억부; then 희신 feeds the 용신, 기신 attacks it, 구신 feeds the 기신, 한신 is the rest.
- `almanac.ts` builds the Korean lunar calendar itself from new moons and solar terms in KST (UTC+9), because lunar-typescript uses Beijing time and Korean dates differ in some years (설날 2027: 7 Feb in Korea, 6 Feb in China). It also gives 일진, 12직 (month branch from the 절 in KST), 손 없는 날, 한식 (동지 + 105 days) and holidays. Calendar range 1900 to 2100.
- Verified (sources in `saju.test.ts`): 설날 2027 (kholidayz.com), 지장간 days and the 12운성 장생 row (Daum cafe 2040 table), 12신살 겁살 per group and order and 삼재 groups (tools.devcomma.com), 조후 cells (窮通寶鑑 table excerpt), 윤2월 2023, 윤6월 2025, 추석 2026, 한식 2025 and 2026, 12직 against lunar-typescript for December 2026.
- Po: 신미 일주, 신강 (득령 and 득지, not 득세), 용신 목 by 억부 (조후 壬甲 agrees), 희신 수, 기신 금; 대운 forward, 대운수 7, now 辛未 대운 (2021 to 2030, 복음 with the day pillar); 삼재 2028 to 2030; 신살 백호살 (月), 현침살, 귀문관살 and 원진살 (戌巳), yin-stem 양인; 공망 戌亥 hits the year branch.
- School choices: mainstream 자평 school; 12신살 shown from both year and day branch; 양인 for yin stems shown with a caution; 괴강 = 경진 경술 임진 임술 무술 on the day pillar; 현침 counted when in the day pillar or twice; 천을귀인 from the day stem, with the year stem as a secondary base; 삼재 counted from 입춘.
- Known limits: Korea used UTC+8:30 for its calendar in 1954 to 1961; the almanac uses UTC+9 throughout, so lunar dates in those years may differ by a day from KASI's. Substitute holidays (대체공휴일) and one-off holidays are not listed. The 대운 verdicts are a rule-of-thumb score, not a master's judgement of every combination.

## Groups and themes (Readings and Calendar tabs)

Po asked to read the arts of one tradition together, since many overlap, and for each reading to have its own look.

- Groups are defined once in `src/systems/groups.ts`: Chinese 中國 (Bazi, Zi Wei Dou Shu, Flying Stars; the group page links to the I Ching tab), Japanese 日本 (Nine Star Ki), Korean 한국 (Saju), Thai ไทย (Thai astrology), Indian भारत (Vedic), Western (Western astrology, Numerology). A new art must be added to one group; `groups.test.ts` fails otherwise.
- Readings tab: pick a group or "All systems". A group page (`GroupPage.tsx`) shows the group's origin, a "Read together" card, a sticky jump bar (groups of two or more) and each art's full existing view as a section that can be hidden. Hidden sections are remembered in `bazi.groupOpen.v1`; the chosen group in `bazi.group.v1` (`all` for the picking page). An old saved art (`bazi.system.v1`) still opens: it maps to its group and scrolls to that art once.
- "Read together" (`together.ts`) only calls the arts' own calculation and reading modules. It shows each art's headline and key facts, then notes where they agree or differ. Chinese: Bazi useful elements turned into directions (Wood east and south-east, Fire south, Earth south-west and north-east, Metal west and north-west, Water north) against the Gua good and bad directions; the Gua trigram's element against the useful elements; the elements of the Zi Wei 命宮 main stars (or the borrowed ones) against the useful elements; the Bazi luck pillar beside the Zi Wei 大限 palace and this year's 化忌. Japanese: main star element against the Bazi Day Master, and this year's Nine Star Ki directions against the Gua directions. Korean: 용신 against Bazi useful elements, 대운 verdict against the Bazi luck pillar verdict. Thai and Indian: rising and Moon signs compared between the two sidereal charts. Western: Cheiro's planet for the Life Path (and the birth number when different) placed in the Western chart, and whether it rules the Sun sign, is the chart ruler or is dignified.
- Calendar tab: group pills, then the group's calendars (each calendar component unchanged), shown in that art's theme. The saved calendar stays in `bazi.calendarArt`.
- Themes (`themes.ts`, applied as CSS custom properties; `themes.css`): each art sets `--accent`, `--gold` (second accent), `--accent3`, `--bg` (paper), `--card`, `--border`, `--heading` and `--heading-font` (system fonts only, nothing downloaded). Existing per-art CSS already reads these, so it follows the theme. Light papers only. `groups.test.ts` checks WCAG AA: heading, accent, body and muted text at 4.5:1 on paper and card, light text on the accent at 4.5:1, second and third accents at 3:1 (decorative). Palettes: Bazi cinnabar and gold on rice paper; Zi Wei imperial purple and gold; Flying Stars jade and bronze; Nine Star Ki indigo and vermilion on washi; Saju 오방색 blue, red and yellow on hanji white; Thai deep green and temple gold; Vedic maroon and saffron; Western navy and celestial blue on parchment; Numerology Aegean blue and terracotta. The group page header and pills take the colours of the group's first art.
- `render.test.tsx` renders every group page, the All systems page and every calendar with react-dom/server (in-memory localStorage) to catch errors.

## 3. How each calculation was checked

- Bazi: Po's chart (15 April 1994, 09:31, Bangkok, male: 甲戌 戊辰 辛未 癸巳) compared with bazi.fengshuix.com.
- Thai: Po's chart gives a Friday birth, Taurus rising, Sun in Aries, Saturn kaset, ขึ้น 5 ค่ำ เดือน 5, ปีจอ.
- Nine Star Ki: December 2026 matches a published Japanese calendar for 六曜 and every special day; the day star on 16 December 2026 is 一白, as Japanese almanacs give. Po: 六白金星, month 三碧, 艮宮傾斜.
- Korean Saju: see the Korean Saju section above.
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
npm test           # Vitest, all tests (450 at the last count)
npm run lint       # oxlint, must show 0 warnings
npm run build      # type check and production build
```

Workflow used so far: one branch per change (`claude/<name>`), a draft pull request with a Before / After / How description, wait for the "build" check, then squash-merge. The "deploy" check runs only on `main`.

## 5. Known limits and open choices

- Nine Star Ki day stars switch at the 甲子 day nearest each solstice. In the rare years where the gap between switches is 240 days, Japanese schools handle the jump differently; this app applies no special rule.
- Nine Star Ki tilt palace is left out when both main and month star are 五黄, because schools disagree.
- The Western returns list is not grouped by year.
- The Good days finder covers all nine arts (see "Good days 擇日 across every art" below); its limits are listed there.
- Plum Blossom timing (應期) is the tradition's guide (helpful element and trigram numbers), not a single date.
- The Bazi open questions in `docs/decisions.md` still stand where Po has not answered them.

## 6. Future plan

- **Thai translation ภาษาไทย:** done (see "Languages: English and Thai").
- **Chinese translation 中文:** Po scrapped it on 15 December 2026.
- **A wider app, working name "Magic is Real"** (Po asked, 16 December 2026; ROADMAP step 13, after everything else): sections by type (spellcraft, herbs and plants, witchcraft, pagan traditions, local beliefs about magic, fortune telling, and today's charts and readings), each breaking down into its arts. The final name is chosen with Po later. The step 12 rebuild should make a new section one folder plus one registry entry. Also planned there: a feng shui compass (羅盤) that reads the phone's compass for a house reading with the existing Flying Stars.

## 6b. Ideas for more arts (for Po to choose)

- **Zi Wei Dou Shu 紫微斗數**: the other great Chinese birth-chart system, with twelve palaces and over 100 stars. Pairs well with Bazi.
- **Vedic astrology (Jyotish)**: Indian sidereal astrology with dashas and divisional charts; close to Thai astrology, so much of the maths is shared.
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
## Feng shui Flying Stars 玄空飛星 (added December 2026)

Code: `src/systems/flyingstars/`. `flyingstars.ts` has the 24 mountains, the natal chart (下卦 and 替卦), formations, yearly and monthly overlays, 太歲 / 歲破 / 三煞, and the Ming Gua with the Eight Mansions directions. `home.ts` reads each sector and stores homes in localStorage (`bazi.flyingstars.homes.v1`, keyed by person id; several homes per person). `calendarDays.ts` builds the calendar from the daily star (reused from `ninestar.ts`) and the Bazi almanac's 建除 officer and 宜忌 lists. The year, month and day star code is imported from `src/systems/ninestar/ninestar.ts` unchanged.

Verified (see `flyingstars.test.ts`):
- All 24 Period 9 normal charts match Wikibooks "Flying Star Feng Shui/Period 9"; Period 8 壬山丙向 matches the Skillon calculator; Period 9 has no 旺山旺向 (Master Sean Chan); the Period 8 旺山旺向, 上山下水, 三般卦 and 合十 charts match the classic lists.
- Replacement charts match 陳益峰's worked examples (163.com), fengshuied.com's substitute-star example and aqioo.com's Period 7 example. The replacement verse table is checked mountain by mountain.
- Gua numbers agree with the Bazi `mingGua` for every year from 1920 to 2039; the eight directions follow the 大遊年歌.
- Po: Gua 6 乾, West group; 生氣 west, 天醫 north-east, 延年 south-west, 伏位 north-west; 絕命 south.

School choices: Shen school (沈氏玄空). Five borrows the period's palace for its flight. 替卦 is used when the facing is more than 4.5° from the middle of its mountain (any 兼, inside or across a palace); the replacement star flies by the original mountain's yin or yang; five is never replaced. Within 1.5° of a mountain line the chart is flagged 空亡 (大 between palaces, 小 inside one). The Gua 5 rule is male 2, female 8. A star is 當旺 in its period, 生氣 for the next two, 退氣 for the one before.

Known limits: no hourly stars; no 城門訣, 七星打劫 or 收山出煞; the outside landforms (mountain and water) are only mentioned in words; the calendar's move / build / start verdicts come from the almanac's 宜忌 and the officer, not a full 擇日 system against the home's chart.
## Zi Wei Dou Shu 紫微斗數

- Code: `src/systems/ziwei/` (`ziwei.ts` maths, `patterns.ts` 格局, `texts.ts`, `reading.ts`, `Board.tsx` ring board, `ZiweiView.tsx`, `ZiweiCalendar.tsx`, `ziwei.test.ts`).
- Chart: 三合 school as used by most modern software. 命宮 and 身宮, palace stems by 五虎遁, 五行局 from the 命宮 納音, 紫微 by the 起紫微訣, all 14 main stars, 左輔 右弼 文昌 文曲 天魁 天鉞, 擎羊 陀羅 火星 鈴星 地空 地劫, 祿存 天馬, birth-year 四化, brightness (廟旺得利平不陷), 長生 and 博士 cycles, 命主 and 身主, and about 35 minor stars (紅鸞 天喜 天刑 天姚 解神 天巫 天月 陰煞 三台 八座 恩光 天貴 台輔 封誥 天官 天福 天廚 天哭 天虛 龍池 鳳閣 孤辰 寡宿 華蓋 咸池 天才 天壽 破碎 蜚廉 天德 月德 天空 截路 空亡 旬空 天傷 天使).
- Timing: 大限 from the bureau number, clockwise for yang-year men and yin-year women; 童限 before it; 小限 from 辰/戌/未/丑 by year branch, men clockwise and women anticlockwise; 流年 palace and 流年四化; 流月 by the 斗君 rule; 流日 from the month palace. Ages are nominal (虚歲) and years run from Chinese New Year.
- School choices (stated in the app): the year starts at Chinese New Year (not 立春); days 1 to 15 of a leap month count as that month and days 16 on as the next; 庚 stem 四化 is 太陽 武曲 太陰 天同 (陽武陰同); 天魁天鉞 follow 甲戊庚牛羊; 火星鈴星 count forward by hour; brightness follows the table used by the open-source iztro library. The birth hour comes from `ChartResult.usedLocalTime`, so the sun-time and 23:00 settings apply as for Bazi (next-day rule moves a 23:00 birth to the next lunar day).
- Verified: two worked examples by TokyoCat on vocus.cc (甲 year 5/10 酉 hour; 乙 year 5th month 寅 hour) match 命宮, 身宮, 五行局, 紫微 and all 14 main stars, plus the 乙 四化; the 起紫微訣 and 火鈴 examples from iztro's documentation. Po: 命宮 乙亥 (empty, borrows 廉貞 貪狼 from 巳), 身宮 酉 in the Spouse palace, 火六局, 紫微 in 丑, 府相朝垣; 大限 26 to 35 in 福德 (丑); 2026 丙午 year palace 疾厄 (午).
- Limits: the calendar's good and caution marks are a simple guide built on the day stem's 四化 and the 流日 palace, not a full 擇日 method. Patterns cover about 30 well-known 格局; 破格 is noted in general terms rather than pattern by pattern. 流月 uses the 斗君 rule only (some schools start the month palace elsewhere). Brightness tables differ between books.

## Good days 擇日 across every art (added December 2026)

The Good days tab (`src/calendar/GoodDaysView.tsx`) now reads by any of the nine arts, or by **All arts together** (the default; the choice is kept in `localStorage` key `bazi.goodDaysArt`). The code is in `src/calendar/gooddays/`: one scorer per art (`chinese.ts`, `thai.ts`, `western.ts`, `japanese.ts`, `korean.ts`, `numerology.ts`, `flyingstars.ts`, `ziwei.ts`, `vedic.ts`), `person.ts` (each art's view of one birth chart), `finder.ts` (`findDays`, `combine`, `rankDays`) and `types.ts`. `src/calendar/goodDays.ts` (the Chinese finder) is unchanged and is wrapped by `chinese.ts`. It reads for the person chosen in the header, and gives times for Bangkok or the birth place.

Each scorer returns an `ArtDay`: a score, a grade (Excellent, Good, Fair, Avoid), plain-English reasons and warnings, and a best time where the art has one. A rule that the art treats as a ban (for example วันอุบาทว์ for a wedding, 不成就日 for a start, 歲破日, 化忌 on the purpose's own palace, Naidhana tara) makes the day Avoid outright. "All arts together" counts the arts that say Good or Excellent less those that say Avoid: Excellent when two-thirds agree with at most one against, Good when the net is at least a third of the arts, Fair when it is not negative. Ties are broken by the grade points. "All arts" searches up to 120 days (about 0.7 s for 30 days); a single art up to 400.

What each art weighs:
- **Chinese**: the existing finder (almanac 宜/忌, Yellow/Black Path, 建除, 28 Mansions, the person's useful elements and clashes). Its Avoid is shown as Fair unless the day is ruled out or clearly poor.
- **Thai**: the year's กาลโยค (ธงชัย, อธิบดี, อุบาทว์, โลกาวินาศ from suriyayatra), textbook ดิถี rules and bans, ดิถีอัคนิโรธ only when it names this kind of undertaking, the person's ทักษา weekday (กาลกิณี bans), customs from Silpa Wattanatham (no wedding on Wednesday, no move on Saturday, no haircut on Wednesday, no funeral on Friday, วันพระ), the Moon's ฤกษ์ group at 09:00, and the best ยามอัฐกาล watch.
- **Western**: Moon sign, dignity and phase, Moon void of course, Mercury/Venus/Mars retrograde, eclipses within 3.5 days, transits to the natal Sun, Moon and Ascendant; best time is a fitting planetary hour while the Moon is not void.
- **Japanese**: 六曜 (with its time windows), 天赦日, 一粒万倍日, 不成就日, 三隣亡, 寅の日, 巳の日, the day star against the main Nine Star Ki star, lucky directions for travel and (year, month and day together) moving.
- **Korean**: 손 없는 날, 12직 lists (破 bans), 충 with the day branch (ban) and year branch, 삼재, 윤달 customs, holidays.
- **Numerology**: Personal Day against the purpose, Universal Day at half weight, Personal Year and Month notes. No hour.
- **Flying Stars**: daily star, day officer, 歲破日 and the person's year clash, afflicted directions (year and month 五黃, 二黑, 三煞, breakers) and clear Ming Gua directions.
- **Zi Wei**: 流日 palace and the day stem's 四化 against the palace for the purpose (夫妻 for weddings, 田宅 for moving…), best 流時 hour. Needs a birth time.
- **Vedic**: tithi, nakshatra class (Muhurta Chintamani), weekday, yoga, Vishti, Tara and Chandra Bala, Kharmas, Chaturmas, Adhika masa, combust Venus or Jupiter, Panchaka, and a window clear of Rahu Kalam, Yamaganda, Gulika and Vishti (Abhijit preferred, not on Wednesday).

School choices (one sentence of these shows in the app):
- Thai: the standard textbook (ตำราพื้นฐาน) as suriyayatra codes it. In 2569 Monday is both วันธงชัย and วันโลกาวินาศ; the ban wins, as the textbook puts misfortune days first.
- Western: the Moon is void of course after its last Ptolemaic aspect to any body from the Sun to Pluto (the modern majority; Lilly used only the seven planets).
- Vedic: season bars (Kharmas, Chaturmas) follow North Indian practice; the South often does not apply Chaturmas to house-warming.
- Korean 손 없는 날 counts by the lunar day ending in 9 or 0 (the common rule).

Checked against sources (tests in `src/calendar/gooddays/gooddays.test.ts`):
- Western void-of-course Moon: all 14 periods of December 2026 match Cafe Astrology's table within a minute; Mercury retrograde 9 Feb – 3 Mar 2027 (almanac.com).
- Thai กาลโยค 2569: ธงชัย Monday, อธิบดี Saturday, อุบาทว์ Sunday, โลกาวินาศ Monday (ennxo.com).
- Japanese: 大安 15 Dec, 天赦日 16 Dec, 不成就日 13 Dec 2026 (the published calendar already in ninestar.test).
- Korean 손 없는 날 January 2027: 6, 7, 16, 17, 26, 27 (dallyeok.com).
- Vedic: Bhadra on Holika Dahan 2026 starts 17:56 IST (goodreturns.in gives 17:55).
- Numerology: Po's Personal Day 6 on 2 January 2027 by hand.

What for (purposes, `src/calendar/purposes.ts`, widened 15 December 2026): 115 purposes in 14 menu sections (General, Love and marriage, Children and family, Home and building, Work and career, Business and money, Study and skills, Health and looks, Travel, Faith and merit, Garden and animals, Games, luck and online, Law and paperwork, Funerals and graves). Each carries its own Chinese almanac terms, used by the Chinese art directly. A narrower purpose names a `base` (a flight is based on travel, a wedding banquet on wedding); an art looks up its own table by the purpose's id first, then the base, then `any` (`forPurpose`, `ruleId`). Own rules so far: Thai ดิถีอัคนิโรธ warns only the purposes it names (car, boat, hiking, ordination, house-warming, first pillar, spirit house and so on); numerology numbers for resigning, proposing, naming, exams, creative work, moving abroad, diets, hiring, repaying and separating; Zi Wei palaces for the children's rites, hiring, resigning, debts, cars, moving abroad and others; Vedic nakshatra lists for naming, first food, vehicles and jewellery, plus the Tuesday custom on loans (avoid) and repayments (good); Japanese 一粒万倍日 warns against loans; Korean 破 day is good for demolition, 除 for cleaning and cleansing, 收 for collecting debts and stocking up; Western keeps the Full Moon surgery warning to surgery, dental and cosmetic work. Old purpose ids are unchanged, so saved choices still work. Tests: `gooddays/purposes.test.ts`.

Games, luck and online (added 16 December 2026, ROADMAP 8e): 11 purposes in their own section (group `modern`): `gaming`, `ranked`, `competition`, `challenge`, `gacha`, `lottery`, `posting`, `stream`, `firstdate`, `collectibles`, `sidehustle`. No classical almanac names any of them, so each borrows the nearest old purpose as its `base` and gets its own entries only where an art has a real rule for it. Where the choice is a judgement call, the purpose carries a one-line `note` (English and Thai), which `PurposeNote` on Good days shows above the almanac terms. The reasoning:
- **Lottery and gacha**: base `money`, Chinese 求财 (and 纳财 for lottery), Bazi helps Wealth (偏財 is a Wealth star). Every art reads them exactly as it reads seeking money and has no rule of its own for gambling, as Po asked (no invented rules). This already matches real custom: Japanese buyers pick 一粒万倍日, 寅の日 and 巳の日 for lottery tickets, and those are the money marks the Japanese art uses.
- **Competition and ranked matches**: base `lawsuit` (a contest with a winner and a loser). Bazi helps Influence (七殺, the fighting spirit) and Companion (比劫, rivals). This gives Thai อธิบดี and เดช, Hindu's allowance of the fierce nakshatras (the muhurta books give them for battle) and Feng shui's warning on the quarrel star 3. Own rules: Western uses Mars hours and Mars's signs, with Mars retrograde counting hard; numerology 1 and 8. The Korean "offices are closed on a public holiday" warning is skipped for them (`NO_OFFICE` in `korean.ts`), since contests are often held on holidays. The Chinese almanac has no term for a contest, so it judges the day in general (no 词讼, which means going to law).
- **Taking on a challenge**: base `launch` (starting something hard, so Japanese 不成就日 and the Hindu start rules apply). Own rules: Thai อุตสาหะ and เดช places with ราชาฤกษ์, Western Mars, Saturn and Sun hours with the Moon in Aries, Capricorn, Leo or Scorpio, numerology 1 and 4, Zi Wei 命宮 and 官祿.
- **Playing games**: base `any`, no almanac term, Bazi helps Output (食神, enjoyment). Own rules only where the art has a rule for fun: Western fifth-house matters (Moon in Leo, Sagittarius, Gemini or Libra, Sun, Venus and Mercury hours, void Moon not counted), numerology 3 and 5, Zi Wei 福德 (hobbies and enjoyment), Thai ศรี and บริวาร places with เทวีฤกษ์ (the ฤกษ์ for festivities).
- **A first date from an app**: base `any`, not `engagement`, so the wedding customs (no wedding on Wednesday, วันพระ, the Korean leap month, Hindu season bars) stay out. Chinese 会亲友 and 问名 (the match-making step of the six marriage rites), Bazi helps Wealth and Influence as for a wedding. Own rules: Thai as for an engagement, Western Venus (Venus retrograde counts hard), numerology 2 and 6, Zi Wei 夫妻, and Feng shui's day star 4 (the romance star) counts as good for it.
- **Collectibles and trading cards**: base `money`, Chinese 交易 and 纳财, read like buying gold: Hindu uses the jewellery nakshatras, Zi Wei 財帛 and 福德.
- **Posting content, starting a stream or channel**: base `launch`, as a big announcement already is (Chinese 开市, and 挂匾 for a channel's name board). **Side hustle**: base `business` (开市, 纳财, 交易).
Hours: every art with an hour system gives these purposes rated hours, and every art that names a best time names one in a fortnight; the test also uses a second chart for Zi Wei, because no daytime hour stem reaches Po's 命宮, 官祿 or 財帛 (true of `any`, `money` and `business` too). The Today golden lists the menu, so it gained the new section and nothing else.

Limits: no Korean 생기복덕 (personal lucky days by age); Flying Stars has no hourly stars; numerology has no time of day; the Thai customs are folk rules and vary by region; the Chinese art keeps its own scale, so its grades are mapped rather than recomputed.

## Export 匯出 for Claude (added December 2026)

Po asked for one page that exports a person's calendar so Claude can read the whole period together with the profiles. The Export tab (`#export`, `src/export/calendar/ExportPage.tsx`) builds one Markdown document:

- **Choices**: any saved person (default the active one) and an optional second person for compatibility; any of the nine arts, with shortcuts per group, All and None; presets (today, this week Monday to Sunday, this month, next 30 days, next 3 months, this year, next 12 months) or custom dates, at most 366 days; calendar times for the birth place or Bangkok; what to include (profile chart data, profile readings, periods, day-by-day lines, Good days verdicts for one purpose). Choices are kept in `localStorage` key `bazi.calendarExport.v1`; the person is not.
- **Document**: header and birth details, one line of school choices per art, then per art its timing note, profile, periods in the range and one line per day with the fields listed once above the lines (ISO dates, 24-hour times), then optional Good days, then an editable suggested prompt. The second person gets birth details, profiles and periods; day lines are for the first person only.
- **Code**: `document.ts` (`exportTasks`, `buildExport`, `checkRequest`, `estimateChars`), `range.ts` (presets, day lists), `context.ts` (place, time helpers), and one `ArtExport` per art in `arts/` (`chinese.ts`, `eastAsia.ts`, `south.ts`, `west.ts`). Each reuses the art's own month calendar, chart and text functions (the "Copy chart data" text is the profile); nothing is recalculated. The page runs the tasks one at a time with a progress bar and a Stop button; the preview shows each art in its theme colours, with Copy and Download .md.
- **Size and speed** (Po, all arts, profiles, periods and days, Bangkok): 7 days about 45,000 characters, 30 days about 98,000, built in roughly 0.5 s and 1 s in tests. The size estimate uses per-art averages measured on these exports. Past 300,000 characters the page suggests attaching the file instead of pasting.
- **Older export**: the Bazi "Copy for Claude" (`bazi-chart/v1`, `docs/claude-export.md`) is unchanged; the new page links to it for its machine-readable block, which the new profile text leaves out.
- **Fixed on the way**: the Thai calendar showed the Moon's นักษัตร one step late (suriyayatra numbers them from 1; `ThaiCalendar.tsx` read the list from 0), so 18 December 2026 said เรวตี where the Moon is in อุตตรภัททะ. The ฤกษ์ group was already right.
- **Limits**: the Thai calendar always uses Thai time and the Korean one Korean time, whatever place is chosen; the Chinese solar-term times use the place's UTC offset at the start of each month, so a daylight-saving change inside a month shifts later times by an hour; Western planetary hours and Thai planet sign changes are not listed; Zi Wei has no day lines without a birth time.
- **Tests**: `src/export/calendar/export.test.tsx` (every art section and seven day lines for Po over 15 to 21 December 2026, spot checks against the arts' own tests, ranges, the cap, options and the page rendered with `react-dom/server`).

## Today 今日 (added 15 December 2026)

The Today tab (`#today`, `src/today/`) reads the current day for the person chosen in the header (with no usable birth details it gives a general reading), using the Good days scorers for every art with the purpose "Any important matter" by default.

- `today.ts`: `nowIn(timeZone)` gives the date and minute at the chosen place (Bangkok or the birth place); `combinedSlots(arts)` lays every art's rated time slots over each other, rates each piece by (good − poor) ÷ arts with hours (good at a third or more, poor at minus a third or less) and joins neighbouring pieces of the same rating; `nextGood` finds the good stretch running now or next.
- `TodayPage.tsx`: today's overall grade (the same `combine` rule as Good days), "Right now" from the combined bar, the next good stretch, each art's slot right now, and each art's own bar with a "now" line, grouped by culture. The clock refreshes every 30 seconds; the arts are recomputed on each tick (about 25 ms). Choices (purpose, place, waking hours) are kept in `localStorage` key `bazi.today.v1`.
- `SlotTimeline` takes an optional `now` (minutes after midnight) to draw the line and mark the current slot. `useGdPerson` (`src/calendar/gooddays/useGdPerson.ts`) is the person hook shared by Good days and Today.
- Limits: numerology has no hours, so it counts for the day's grade but not the hour bar; Zi Wei needs a birth time.

## Install as an app, offline (added 15 December 2026)

Destiny Atlas is a progressive web app: it can be added to a phone or computer home screen, opens full screen and works with no connection after the first visit.

- `public/manifest.webmanifest`: name, colours, `start_url` and `scope` `./` (so it works under `/Destiny-Atlas/` or any other path), icons and shortcuts to Today and Good days. Icons in `public/icons/` are drawn by `scripts/make-icons.py` from the compass in `favicon.svg` (192 and 512 px, a 512 px maskable one with a paper background, and a 180 px Apple touch icon).
- `public/sw.js`: the service worker, registered in production only (`setUpInstall` in `src/install/install.ts`, called from `main.tsx`). On install it fetches the page, stores it and every same-origin file it links to, and drops built files the new page no longer uses. The page is network-first (updates arrive when online), built files and Google Fonts are cache-first. Change `CACHE` in `sw.js` only to throw the whole cache away.
- `src/install/InstallButton.tsx` (on the atlas page): uses the browser's install prompt where there is one (Chrome, Edge, Samsung Internet), shows Safari's Share, then Add to Home Screen steps on iPhone and iPad, and general steps elsewhere. Hidden text says "Installed" when the app is already running from the home screen.
- Saved people stay in the browser's storage for the site, which the installed app shares with the browser on Android and computers. On iPhone, the home-screen app has its own storage, so people saved in Safari need to be downloaded and loaded into the app once (Birth details, download and load).

## Year ahead 流年 (added 15 December 2026)

Twelve months for the person chosen in the header, read by every art that has a monthly cycle, plus the dates in the window when something bigger turns over. `src/yearahead/yearAhead.ts` does the sums; `YearAheadPage.tsx` is the page, `yearahead.css` the styling, tab `year` in `src/App.tsx`.

- Each month, each art reads the 15th at noon Bangkok time and returns a tone (good, mixed, hard or neutral), a title and a plain line:
  - **Bazi**: the Chinese month pillar (`getMonthInGanZhiExact`) through `assessPillar` against the person's chart; theme words from `ROLE_PLAIN`.
  - **Hindu (Vedic)**: the current dasha and sub-period (`currentDasha`), toned by each lord's `strength`.
  - **Western**: slow planets (Jupiter to Pluto) aspecting the Sun, Moon, inner planets and angles (`transits`); harmony counts good, tension hard, a conjunction good for Jupiter and hard for Saturn or Pluto.
  - **Nine Star Ki**: where the main star sits on the month's board (`monthPeriod`), toned by `PALACE_THEME`, worded from `PERIOD_PLAIN`.
  - **Zi Wei** (only when the birth time is known): the month palace and its good-versus-careful day count (`flowMonth`).
  - **Numerology**: the Personal Month number (`personalMonth`), always neutral.
  - **Thai**: moving-planet triggers on the birth chart (`upcomingTransits`), grouped by month, always neutral.
- A month is marked good or hard only when the net (good minus hard) reaches a third of the arts with a view; otherwise mixed. Numerology and Thai give a theme and do not count towards the mark.
- Key dates in the window, in order: the new Chinese year and luck-pillar changes (立春), dasha and sub-period starts, Saturn and Jupiter returns, the solar-return birthday, Mercury retrograde spells, the new Nine Star year, Lunar New Year's year palace, the Personal Year, and Korean 삼재 (three-disaster) years.
- Feng shui Flying Stars is left out, because it reads a home rather than a person.
- Every art read is wrapped so one art failing cannot blank the page. Tests: `yearahead/yearahead.test.tsx`.

## Compatibility 合婚 (added 15 December 2026)

Two saved people compared in every art, for a partner or for business. `src/match/`: `types.ts` (shared types, the 50-point start and `finish`), `east.ts` (Bazi, Korean, Nine Star Ki, Zi Wei, feng shui), `south.ts` (Thai, Hindu), `west.ts` (Western, numerology), `match.ts` (`compare`, `overallTone`, `matchText`), `MatchPage.tsx`, `match.css`, tab `match` in `src/App.tsx`. Choices (the two people, partner or business) are kept in `localStorage` key `bazi.match.v1`.

- Each art starts at 50 of 100 and adds or takes away points; 60 or more is good, 40 or less hard. Overall uses the Year ahead rule: good or hard when the net reaches a third of the arts. The summary shows the strongest help and the strongest strain, one per art.
- **Bazi**: day-master 五合 or clash; the Ten God each day master is to the other (for a partner, 正財/偏財 to a man and 正官/七殺 to a woman are the spouse stars); whether each chart's strongest element is the other's useful or unhelpful element; day branches (spouse palace) and year branches by 六合, 三合, 六沖, 害, 刑, 破.
- **Korean**: 겉궁합 by the year animals (원진 counted, as Korean practice does), 속궁합 by the day stems (천간합) and day branches, and each chart's strongest element against the other's 용신, 희신, 기신 and 구신.
- **Nine Star Ki**: 相生, 比和 or 相剋 between the main stars, and the month stars at lower weight.
- **Zi Wei** (合盤): each person's birth-year 四化 flying into the other's palaces (化祿 into a key palace helps, 化忌 into 命宮 or a key palace strains), and whether one's 命宮 sits on the other's 夫妻 (partner) or 官祿/財帛/交友 (business) palace. Needs at least one birth time; with one, it reads one way.
- **Feng shui**: the Eight Mansions star the two Gua numbers form (延年 best for a partner, 生氣 for business, 絕命 worst), East or West group, and the directions good for both.
- **Thai**: the birth-day planets as a Thai pair (คู่มิตร, คู่สมพล, คู่ธาตุ, คู่ศัตรู from suriyayatra), each one's birth day in the other's ทักษา (ศรี and มนตรี best, กาลกิณี worst), and the rising signs (Moon signs without both times) by กุม, ตรีโกณ, โยค, เล็ง or the 6/8 and 2/12 angles.
- **Hindu**: Ashtakoota (Guna Milan, 36 points) from the two Moons, with Mangal dosha. Tables for Vashya, Yoni, Graha Maitri, Gana, Bhakoot and Nadi are the North Indian ones as coded in the open-source PyJHora (after saravali.de); Varna and the Vashya sign groups (Sagittarius and Capricorn split at 15°) follow Drik Panchang. Tara uses the classic count, the 3rd, 5th and 7th stars scoring nothing; PyJHora scores those the other way round, so it was not copied. Read on Drik Panchang's scale: 21 or more good, 17 to 20 middling, the stricter scale when Bhakoot fails; a Nadi dosha or a one-sided Mangal dosha holds a good result at mixed. The tradition reads a groom and a bride: the man takes the groom's side whichever person comes first; for two men, two women or business, the first person does. For business only Tara, Graha Maitri, Gana and Bhakoot count (out of 21).
- **Western**: synastry aspects between the two charts, weighted by pair (Sun–Moon, Venus–Mars and so on for a partner; Mercury, Jupiter, Saturn and the Midheaven for business), tighter orbs counting more; Venus–Mars tension counts as spark for a partner; plus Sun and Moon elements.
- **Numerology**: Life Path and birthday numbers by number family (1-5-7, 2-4-8, 3-6-9), Expression and (for a partner) Soul Urge when both full birth names are saved on the Numerology page, and whether this year's Personal Years match.
- Checked in `match/match.test.tsx`: Rohini groom with Swati bride gives 1, 0.5, 1.5, 1, 5, 6, 0, 0 = 15 of 36 (worked by hand from the tables), Tara, Bhakoot, Varna, Graha Maitri and Vashya edge cases, branch relations, Po with a sample partner in all nine arts, business weighting, Zi Wei left out only with no birth time, and the page rendered with one and two people.
- Limits: Bhakoot and Nadi cancellations are mentioned, not worked out; the Ashtakoota has no published worked example in the tests (none of the sources read had one); the weights inside each art are this app's own judgement of what the art's books stress, not a master's full reading.

## How each art counts the birth time (added 15 December 2026)

Po asked for the birth-time choices to work for every art, not only Bazi. Set on Birth details, under "How to count the birth time" and then "Each art's own way". The choices are saved with each person (`FormState.artTime`, copied to `ChartInput.artTime`), so they travel in the people file. A missing value means the default, and the defaults keep every art as it was.

- Code: `src/chart/engine/artTime.ts` (`ArtTime`, `DEFAULT_ART_TIME`, `artTimeOf`, `resolvedTime`, `chartForArt`). `chartForArt(chart, 'saju' | 'ziwei')` returns the Bazi chart itself when the art follows Bazi, or else works the pillars out again with the art's own sun-time and 23:00 choices (cached per chart in a WeakMap).
- **Korean Saju**: sun time (same as Bazi, on or off) and 야자시 (same as Bazi, next day or same day). `sajuChart` calls `chartForArt` first, so every page that reads Saju follows it: the Saju view, Read together, Export, Year ahead and Compatibility. Good days reads the Korean day branch from `GdPerson.sajuDayBranch`.
- **Zi Wei**: the same two choices. `ziweiChart` calls `chartForArt` first.
- **Thai**: the birth day (วันเกิด, ทักษา) starts at 06:00 (ตำราพื้นฐาน, the default), at sunrise at the birth place (suriyayatra's `sunriseMinute`, moved from its UTC+06:42 clock to the birth clock; 06:00 is used when there is no place), or at midnight. It is worked out in `thaiDayStart` in `thai.ts`, stored as `ThaiChart.dayStart` and passed to `birthWeekday`. Wednesday after 18:00 is ราหู under every rule.
- **No choice**: Western, Hindu and Nine Star Ki read the exact moment of birth (the Hindu vara already runs from sunrise), and feng shui and numerology use the date.
- The form shows, for the birth being edited, what the Korean and Zi Wei choices give when they differ from Bazi, and the Thai birth day under each of the three rules (`timeNotes` in `personChart.ts`).
- Tests: `src/chart/engine/artTime.test.ts`.

## About the arts (added 15 December 2026)

The `learn` tab (`src/learn/`). Each art has one article in `src/learn/articles/<id>.ts`, shaped by `Article` in `src/learn/types.ts`: a summary, sections of paragraphs (with an optional list), terms and further reading. `articles/index.ts` sets the order of the buttons. The page remembers the last art read in `bazi.learn.v1` and takes that art's colours (the I Ching uses the Bazi look).

Every article has an "In Destiny Atlas" section. When a feature changes, update that section in the same pull request so the article never promises something the app does not do. `learn.test.tsx` checks that every art in `SYSTEMS` has an article, that each is long enough, and that the text avoids the usual AI filler words.

## Calendar files (.ics) (added 15 December 2026)

`src/calendar/ics.ts` writes iCalendar files by hand (no library): `toIcs` with CRLF line ends, text escaping and folding at 75 bytes (Thai text is several bytes a letter, so folding counts bytes, not letters). Timed events are written in UTC: `zonedTime` turns a local date and minute at an IANA zone into a moment, checking the offset twice so a clock-change day comes out right. All-day events use `VALUE=DATE` and are marked free time (`TRANSP:TRANSPARENT`).

`src/calendar/gooddays/calendarFile.ts` turns results into events. `dayEvents` (Good days): one event per ticked day, at the day's longest good stretch (across the arts with `combinedSlots`, or the one art's own slots; cut to 07:00–21:00 when waking hours are on) or all day when the user chooses it or no stretch is good. `todayEvents` (Today): one event per good stretch still ahead. Each event's notes list every art's grade, best time and first reasons. Each event has a fixed UID made from the date, purpose and art choice, so opening a file again updates the events rather than doubling them. Tests: `src/calendar/__tests__/ics.test.ts`.

## Plum Blossom casting methods (added 15 December 2026)

`src/iching/cast.ts` takes six inputs: `time` (year branch + lunar month + lunar day, then + hour), `numbers` (two numbers, hour added for the moving line), `three-numbers`, `count` (物數占 and 聲音占: the count gives the upper trigram, count + hour the lower trigram and the moving line), `sign` (外應: a sign from `src/iching/signs.ts` gives the upper trigram by the 說卦傳 images, its direction the lower trigram by the Later Heaven 後天 compass, and sign + direction + hour the moving line) and `word` (字占: the classic counts strokes of Chinese characters; the app counts letters, splitting the words in two with fewer on top, or one word down the middle). Inputs are stored in the cast history as they are, so old casts still open.

## 六爻 three coins (added 15 December 2026)

The Fortune telling tab now has a button per art (`src/fortune/FortunePage.tsx`, choice kept in `bazi.fortune.art.v1`). `src/fortune/liuyao/liuyao.ts` holds the method: coins (heads 3, tails 2, so 0–3 heads give 6–9), 納甲 for each trigram, the eight palaces built by changing lines 1–5, then line 4 back (游魂), then the lower trigram back (歸魂), the world and response lines, 六親 from the palace element, 六神 from the day stem, 旬空 from the day pillar, and the moving lines' changed 納甲. `judge` picks the key line (用神) for the question (`YAO_TOPICS`), or the hidden line (伏神) in the palace's pure hexagram when it is missing, and weighs month strength (旺相休囚死, 月破), the day (feeds, controls, clash), void, 回頭生/克, other moving lines feeding or attacking it, and for some questions the world and response lines. The weights are the app's own simple sum; `liuyao.test.ts` checks palaces, 納甲, void and a full chart (地火明夷 → 雷火豐). Casts are kept in `bazi.liuyao.history.v1` (last 20).

## 小六壬 finger reckoning (added 15 December 2026)

`src/fortune/xiaoliuren/xiaoliuren.ts`: six places 大安 留連 速喜 赤口 小吉 空亡. The count starts at 大安 for lunar month 1, then each count (month, lunar day, double hour with 子 = 1) starts from where the last one stopped, so the answer is place (month + day + hour − 3) mod 6. Three numbers can stand in for month, day and hour. Each place has its verse as commonly printed (the text says the wording varies), a plain meaning and short answers for six kinds of question. Nothing is saved.

## 大六壬 Great Six Ren (added 15 December 2026)

`src/fortune/daliuren/daliuren.ts`. The monthly general (月將) comes from the last 中氣 (`GENERAL_BY_QI`, keyed by lunar-typescript's simplified term names) and is put over the hour branch to turn the heaven plate. Four lessons from the stem's lodging (`LODGE`, 寄宮) and the day branch; lesson 1's lower is the day stem's own element. `chooseTransmissions` runs the nine methods in order: 伏吟 (identity plate; start from any harm, else 干上 on yang days and 支上 on yin days, then 刑 with the usual fall-backs), 賊剋 → 比用 → 涉害 (short rule: 孟, then 仲, then 季; tie goes to the stem's lessons on yang days and the branch's on yin days), 返吟 with no harm (驛馬, 支上, 干上), 遙剋 (蒿矢 before 彈射), 八專 (stem lodges on the day branch), 別責 (fewer than four distinct lessons), 昂星. Twelve generals from the noble (貴人) by stem, day = 卯–申 hours, clockwise when the noble stands over 亥 to 辰. `leaning` is the app's own rough sum. Tests check the 甲子 伏吟 (寅巳申) and 返吟 (寅申寅) boards and that all 8,640 day–hour–general boards build, reaching all nine methods. Nothing is saved.

## Languages: English and Thai (started 15 December 2026)

The header has an English | ไทย switch. The choice is stored under `bazi.lang.v1` (`src/i18n/lang.ts`). Thai is the default until someone chooses (Po, 16 December 2026). Under the tests (`import.meta.env.MODE === 'test'`) the default stays English, so the snapshots and golden files are unchanged. Every page and art has Thai (finished 16 December 2026, ROADMAP step 10). Anything new must come with its Thai. `<main>` is keyed by the language, so switching remounts the page and every component reads the new language.

- **Interface text:** `tr({ en: '…', th: '…' })` for a label or a line of help. `useLang()` gives `[lang, setLang]` in a component; `getLang()` works outside React.
- **Readings (one art at a time):** the rules stay in `reading.ts`, and every word moves into a word set. Nine Star Ki is the pattern:
  - `words.ts` defines the `NineStarWords` interface, holds the English `EN`, and exports `NINESTAR_WORDS = { en, th }`;
  - `words.th.ts` holds `TH` in the same shape;
  - the old English tables (`texts.ts`, `plainTexts.ts`) stay where they are, and `EN` points at them, so the Year ahead and Export code that imports them keeps working;
  - sentences are functions that take the facts (`main: (o) => …`). Anything that cut English apart, such as `.split('.')[0]` for a first sentence, becomes its own entry (`natureBrief`, `palaceBrief`), because Thai has no full stops;
  - rules such as a palace's tone live outside the word set (`PALACE_TONE`).
- **Proof that English did not change:** `src/reading/snapshot.test.ts` writes every reading, detailed and plain, for three people plus one Plum Blossom cast, to `src/reading/__snapshots__/readings.txt`. Moving words must leave this file unchanged. If a wording change is meant, run the test with `-u` and check the diff.
- **Thai checks:** `plainProblems(reading, banned, 'th')` checks Thai plain mode: no Chinese, Japanese, Korean or Devanagari script, no percentages, no "undefined", and no run of more than 160 characters without a break. Each translated art has a `thai.test.ts` that reads many charts in Thai and fails on English words left behind.
- **Thai style:**
  - `thaiList` in `src/i18n/thai.ts` joins lists ("ก ข และค", with commas when the items have spaces);
  - years stay in the Western count (2026), except in the Thai art, which already uses พ.ศ.;
  - the arts' own terms stay in their script in the detailed reading (本命星, 五黄殺), as in English;
  - all Thai goes through the write-like-a-human-thai skill.
- **Shared pages:** the same pattern covers Compatibility (`src/match/words*.ts`), Good days reasons (`src/calendar/gooddays/words*.ts`, `findDays({ lang })`), Year ahead (`src/yearahead/words*.ts`), the calendars (`src/calendar/words.th.ts`, `activityWord` in `almanac.ts`), Read together (`src/systems/togetherWords*.ts`), the art and culture texts (`systems.th.ts`, `groups.th.ts`) and the About articles (`src/learn/articles/*.th.ts`, `articlesFor(lang)`).
- **Tests and the language hook:** `renderToString` always reads English from `useLang()`, so a page test in Thai sets `bazi.lang.v1` and mocks `useLang`.
- **Calendar files stay English** like Export: Today and Good days work the days out again in English before writing an `.ics` file.
- **Export stays English.** The documents for Claude (`*Text` functions and `src/export/`) are read by an AI, not a person, and stay in English.

## Lucky colours and numbers (added 16 December 2026)

`src/lucky/lucky.ts` holds one rule function per art, each returning an `ArtLuck`: occasion rows with colours (swatch and name in English and Thai), numbers and a short reason. `forPerson.ts` gathers them for a person (`personLuck`, shown in Readings under its own pill) and for a day (`dayLuck`, shown on Today). Only arts with their own tradition appear:

- **Thai:** ทักษา counted from the birth planet (Readings) or the day's planet (Today, the newspaper chart). Each place takes its planet's colour and number (Sun 1 to Rahu 8). The person's own กาลกิณี colour is added on Today.
- **Chinese:** the favourable elements from the strength reading, and each Ten God's element for its occasion. Wealth is for money, Influence for career, Resource for study, Output for speaking, and the spouse star for love. When an occasion's element works against the chart, the row points back to the best element. Numbers are the 河圖 pairs.
- **Hindu:** the lords of the lagna (or the Moon's sign without a birth time), of the 5th and 9th, the 10th, the 2nd and 11th, and the 7th plus Venus. Lords of the 6th, 8th and 12th are avoided unless they also rule the 1st, 5th or 9th. Numbers are the planets' numbers in Indian numerology. Today shows the weekday lord's colour.
- **Western:** the traditional rulers of the Sun and rising signs, plus Venus for love and Jupiter for money. No numbers, because the tradition has none.
- **Nine Star Ki:** the main star's colour and number, and the stars that feed it.
- **Numerology:** Life Path and Birthday numbers, with the usual number colours (marked as a modern custom).

Po asked for colours and numbers only, so no clothing materials.

**Today is fully personal** (Po, 16 December 2026). `dayLuck` with a person:
- **Thai** (`thaiPersonDayLuck`): the person's own ทักษา, with the place today's planet falls on (for example "today's Moon sits in your ศรี"). Any colour that is today's กาลกิณี (counted from the day's planet) is set aside, and both the person's own กาลกิณี and the day's are listed to avoid.
- **Chinese** (`chineseDayLuck`): today's stem element against the person's favourable and unfavourable elements.
- **Hindu** (`vedicPersonDayLuck`): the weekday planet judged by the houses it rules from the person's lagna (or Moon sign). Lord of the 1st, 5th or 9th: wear it. Lord only of the 6th, 8th or 12th: set it aside and wear the lagna lord. Otherwise: the lagna lord.
- **Numerology** (`numerologyDayLuck`): the personal day number's colour.

With no person, Today falls back to the general Thai newspaper chart and the Hindu weekday colour, and says so.

The Today page also has an art filter (saved in `bazi.today.v1` as `hidden`), which applies to the whole page. Every hour row says what that kind of hour is good for (`TimeSlot.use`, an English and Thai pair). The words live in `src/calendar/gooddays/hourUse.ts`, and each art's slot builder attaches them; `SlotTimeline` shows them above "Why this rating".

## One person for every page

The header has a "Reading for" list (`src/people/PersonSwitch.tsx`). It sets the active person (`activeId` in `bazi.people.v1`), and every page reads that person: Readings, Today, Year ahead, Good days, the Calendar views, Export (the main person) and Compatibility (the first person; only the second is picked on the page). `useSyncMe` keeps the calendar's saved chart in step with the active person. The "me" mark (`meId`) is now only a label in the list. Every Calendar view reads the active person too.

## Three families of cultures

The six cultures (`GROUPS` in `src/systems/groups.ts`) sit in three families (`FAMILIES`): East Asian (Chinese, Korean, Japanese), Indian and Thai, and Western. Readings, Calendar, Good days, Today and Export show the families; inside a family each culture keeps its own look, summary and arts (`FamilyPage.tsx` stacks one `GroupPage` per culture). The saved Readings choice (`bazi.group.v1`) still holds a culture id, so the atlas map can open a family at the right culture. Good days saves a family as `group:east`, `group:south` or `group:west` in `bazi.goodDaysArt`; an older culture value falls back to all arts.

## Looks: one for the shared pages, one per art

The shared pages (header, tabs, Today, Birth details, Good days and the rest) always wear the atlas look: ink blue and brass on map paper (`ATLAS` in `src/systems/themes.ts`, the root variables in `src/index.css`). `usePageArt` no longer re-themes the whole page; it is kept so pages need no change. Each art's own sections (its section on Readings, its calendar, its culture header and summary) carry `data-art` and that art's colours, and `src/systems/artStyles.css` gives each art a style of its own: Bazi a seal and ink frame, Zi Wei a field of stars, Feng shui luopan rings, Nine Star Ki washi hairlines and a red sun, Saju 단청 stripes, Thai a gold frame with ลายกนก corners, Hindu a temple arch with lotus marks, Western an engraved double rule with small capitals, and Numerology graph paper with numbered steps.

## Entertainment notice

Po asked on 16 December 2026 that the app say plainly it is for entertainment only and cannot predict the future. The footer of every page (`App.tsx`) and the map home (`.atlas-fun` in `AtlasHome.tsx`) say so in both languages. Keep it on any new section.

## Rebuild plan (step 12)

The full review and plan are in `docs/architecture.md` (16 December 2026, at commit `2f572d5`). In short:

- **What is wrong:**
  - Each art's code sits in many folders. Bazi has no folder of its own, and pages group the arts in different ways.
  - Helpers are copied many times: list joiners 13 times, the `t(en, th)` helper 12, days-in-month 10.
  - There are 9 person hooks and 4 person pickers.
  - The two `ganzhi` modules and three relation finders differ slightly.
  - About 30 lists of the arts use 4 type names and 6 orders.
  - Two fortune files import each other at run time, and about 20 exports are never used.
- **Target:**
  - `src/core/`: shared building blocks.
  - `src/arts/<id>/`: one folder per art, exporting one registry entry.
  - `src/pages/`: pages that read only the registry.
  - `src/sections/`: a section list above the arts, so step 13's sections are one folder each.
- **Order:** PR 0 adds golden-output files for every page in both languages. PRs 1 to 6 bring in the shared building blocks, PR 7 adds the registry, PRs 8 to 16 move one art each (Bazi last), and PRs 17 to 21 cover the fortune arts, pages, sections, words and a final tidy.
- **Golden files (PR 0):** `src/golden/*.test.ts(x)` write 57 files to `src/golden/__snapshots__/` (about 12 MB). They cover all nine calendars and their pages, Good days (all arts together and each art alone), Today, Year ahead, Compatibility, Export, lucky colours, Read together, every reading in Thai, fixed fortune casts and the CLI text, in English and Thai. The clock is fixed at 2026-12-15 05:00 UTC with `TZ=UTC`. Never run them with `-u` during the rebuild: a difference means behaviour changed. `node scripts/calendar.ts 2027 --month 1 --chart "庚午 戊寅 甲子 丙寅" | diff - src/golden/__snapshots__/cli.txt` checks the CLI itself.
- **Progress:** PR 0 golden files (#67). PR 1 text helpers in `src/core/text/` (`andList`, `dashList`, `safe`, `safeOr`, `tFor`/`useT`, `download`) (#68). PR 2 dates, zones and places in `src/core/time/` (`YMD`, `pad2`, `isoOf`, `daysInMonth`, `addDays`, `dateAtOffset`, `hhmm`, `nowIn`, `Place`, `BANGKOK`, `WAKING`) (#69). Its files use `.ts` import endings because the plain-Node CLI loads `date.ts`. PR 3 stems, branches and relations in `src/core/ganzhi/`: `tables.ts` (the old `shared/ganzhi.ts` and `calendar/ganzhi.ts`, now deleted), `relations.ts` (every relation table, including Saju's `WONJIN` and `GWIMUN`, one pair finder `pairRelations`/`chartPairs`, `findFrames` and `fullPunishments`) and `interact.ts` (the old `calendar/interactions.ts`, also deleted). `natalInteractions`, Saju's `relationsOf` and `interact` keep their own words and order, liuyao's `combines` reads `SIX_COMBINE`, and the export's `tenGod` maps the shared one to its traditional labels. `shared/` no longer imports from `calendar/` (#77). PR 4 stores in `src/core/store/`: `keys.ts` (every `localStorage` key as a named constant, 34 of them, since `bazi.yearahead.v1` came in with #75 after the review), `storage.ts` (`read`, `write`, `remove`, `readJson`, `writeJson`, always `globalThis.localStorage?` inside try/catch), `createStore.ts` (used by the 7 hand-written stores) and `hooks.ts` (`useStore`, and `useMonthState` for the 8 art calendars). `keys.ts` and `storage.ts` have no React, and `shared/settings.ts` imports them with `.ts` endings. `store.test.ts` checks the key list against a written-out copy. The unused `useSystem` is gone, and `groups.ts` still reads `bazi.system.v1`.
- **Rules while moving:**
  - Behaviour must not change: the reading snapshot, the golden files and the CLI output stay byte for byte.
  - Storage keys never change: 34 keys (`core/store/keys.ts`), 33 starting with `bazi.` and one called `bazi-calendar-settings`.
  - Each page keeps its own order and names for the arts. Making them the same everywhere would change what users see, so ask Po once the rebuild is done.

## Readings page filters and birth-time choices (16 December 2026)

- **Filters, not jumps:** on a family page the culture buttons and on a culture page the art buttons now filter (`FamilyPage` `only`, `GroupPage` `show`) instead of scrolling down a long page. "All" brings everything back. Choosing an art also narrows the family page to that art's culture. An art opened from the All systems page (`focus`) starts filtered to that art.
- **Birth-time choices for Saju and Zi Wei** (`ArtTimeChoices` in `ChartForm.tsx`): each option names its rule, and the art's usual one is marked: for Saju, sun time and the same day (야자시); for Zi Wei, clock time and the next day. "As set for Bazi above" shows Bazi's current setting in brackets. A line under each art says what it uses now and, when that differs, the art's common way. The stored values (`bazi`, `on`, `off`, `next-day`, `same-day`) and their defaults are unchanged, so no one's chart moves.

## Tab order (16 December 2026)

- The tabs run by what people come to do: Atlas (the map) and Today first, then about you (Readings, Year ahead, Compatibility), then planning (Good days, Calendar), then asking a question (Fortune telling), then learning (About the arts), and last the setup and tools (Birth details, Export). The order lives in `ALL_TABS` in `src/App.tsx`; the atlas page's links follow it. Tab ids and links such as `#chart` and `#iching` are unchanged.

## Plain words (ROADMAP 8e)

- **Readings, Nine Star Ki, Flying Stars and numerology:** each art's cards lead with everyday words and keep the art's terms in small grey type, with the wording in `plainView.ts` beside each art (`PLAIN_NS_VIEW`, `PLAIN_FS_VIEW` with `cellKind`, `PLAIN_NU_VIEW`). A flying-star square says what that part of the home is good for, a Nine Star square says best, good, avoid or you (`Board`'s `plain` prop; the calendar keeps the old board), and the yearly visitors are worded from `visitKinds` in `home.ts`. The reading texts themselves did not change, because Export prints the English detail text.
- **Readings, Bazi, Saju and Zi Wei:** the analysis cards under the four pillars (`ChartAnalysisView`, words in `src/chart/plainAnalysis.ts`), the Saju chart card (`saju/plainView.ts`) and the Zi Wei board, centre and box details (`ziwei/plainView.ts`) lead with everyday words; the art's terms sit after them in small grey type, in tooltips, or under "Details for … readers". In "Full detail" mode `ReadingView` now shows the plain headline first and the traditional one under it in small grey. `src/systems/readingViews.test.tsx` fails if any cell or board box is Chinese or Korean only, or if English is left in the Thai Saju and Zi Wei cards.
- **Readings, Thai, Vedic and Western:** each chart card leads with everyday words and puts the art's term after them in small grey type (`src/systems/PlainTerm.tsx`; words in each art's `plainView.ts`, English and Thai), the method notes sit under a "Details for … readers" toggle, the planet tables turn into one small card per planet below 560 px, and `src/systems/plainLed.ts` shows each reading part under its everyday title with the art's title as the note, without changing the reading itself, so Export and "Copy for Claude" keep their English.
- **Today:** the page opens with what the day means for the chosen purpose and what to do (`dayAdvice`), each art has a one-line verdict (`artDayLine`), and every hour leads with what it is good for. The words live in `src/today/plainToday.ts`. Today draws its own hour list (`TodayTimeline.tsx`, the same bar and classes as `SlotTimeline`, which Good days keeps). The hour's own name (戊午 Horse hour, Abhijit muhurta), its reasons, each art's best-time reasons (`splitBest`) and the method notes sit in small grey type (`.today-term`) or under "Why this rating?" and "Details". `plainUse` takes the art terms out of the shared hour words (化忌, กาลกิณี becomes "unlucky" or ดาวอับ) on the Today side only. Lucky colours gained `lead` (a plain sentence on what the day means), `term` on a card (ทักษา, 五行) and `term` on a row (ศรี, กาลกิณี), shown by `LuckCard` in small grey type. The ทักษา rows also lost their bracketed term in the Readings lucky card. `src/today/plain.test.tsx` checks that no text outside a grey note on Today is a bare term.
- **Calendar, every art's day cells and day detail:** each cell leads with a short everyday word (what the day is for, "Good day", "No new starts", "Good for you") and keeps the art's terms (day pillar, lunar day, 六曜, 일진, tithi, palace) as a small grey `cal-term` note with a tooltip. Each day detail opens with what the day suits and what to avoid; the terms sit in small grey type or under a closed "Details for … readers" toggle (`src/calendar/Tech.tsx`). The twelve officers 建除 share one set of short words in `src/calendar/plainDay.ts` (`officerWord`, also the Chinese almanac's day wording `CN_DAY`); the longer "good for / avoid" lines reuse the Korean almanac's `OFFICERS` and `OFFICER_TH`, the hours reuse `godUse` from `hourUse.ts`, and the person's line reuses `plainFacts` and `PLAIN_LUCK` (which gained `events`). Each art's own words are in `plainCalendar.ts` beside its calendar. The Zi Wei ring board and the Thai ฤกษ์ list moved under "Details"; the Nine Star day board uses its plain mode. `src/calendar/__tests__/plainCalendar.test.tsx` fails if a cell or detail line shows Chinese, Korean, Japanese or Sanskrit script with no English or Thai beside it outside the notes. Export, `.ics`, "Copy for Claude" and the CLI are unchanged; only the `page-calendar-*` golden files moved.
- **Good days page:** the screen asks `findDays` for `plain: true`, and each scorer picks its words with `gdWords(lang, plain)` from `gooddays/wordSet.ts`. The plain sets are `PLAIN_EN` (`words.plain.ts`) and `PLAIN_TH` (`words.plain.th.ts`). They spread the normal word sets and override what the screen shows. A plain string is everyday words, then U+2063, then the art's own term (`gooddays/term.ts`: `withTerm`, `splitTerm`, the `pt` template, at most one mark per string). `TermText` shows the term in small grey type. The normal sets are unchanged, so `.ics`, Export, Today and the old goldens give the same text as before. `save()` still builds the `.ics` in English without the flag. Each art's method text and the full almanac sit under "Details" toggles. `plainWords.test.ts` checks that no reason, warning or hour on screen is a bare term, and `gooddays-plain.txt` is the golden for the plain words.
- **Year ahead:** every month row and date now has a `title` and `text` in everyday words and a `term` with the art's own words, which the page shows under them in small grey type (`Said` in `YearAheadPage.tsx`, `.ya-term`). The words are in `src/yearahead/words.ts` and `words.th.ts` and reuse the arts' plain sets: `PLAIN_LUCK` for the Chinese year and ten-year stretch, `planetPlain` for the Hindu periods, `plainTransit` and `plainPoint` for Western, `PERIOD_PLAIN` for Nine Star Ki. Nothing else reads `yearAhead()` (Export does not), so the data itself changed; the `yearahead-*.txt` goldens changed only in `title`, `text` and `term`. `src/yearahead/plain.test.tsx` fails if a title or text holds Chinese, Korean or Devanagari script or an art term such as dasha, palace, transit, ทศา or ตำหนัก.
- **Compatibility:** each point on an art card now leads with what it means for the two people, and the art's term follows on its own line in small grey type (`plain` and `term` on `MatchPoint`, added with `say()` in `types.ts`; words in `src/match/plainView.ts` and `plainView.th.ts`). The card heading gives the usual verdict for the bond and what the art looks at in plain words, with the art's own headline (the Hindu "15 of 36 gunas") in grey, and "Details for … readers" holds the art's method and the full traditional lines. `text` did not change, so "Copy for Claude" is byte for byte the same. The Bazi Ten God lines in `words.ts` are now tails that `godText` joins to the head, so the plain line can reuse them. The Hindu Thai words follow the Vedic set: ดาวจันทร์, the suriyayatra ฤกษ์ names, the `TARA_TH` names, เทวคณะ and the other คณะ from `GANA_TH`, โยนิ, and กุชโทษ (มังคลิกโทษ). `src/match/plain.test.tsx` fails if a point has no plain line, or if a plain line or anything the page shows outside the grey notes and "Details" holds Chinese, Korean or Devanagari or a bare term from either language's list.
- **Fortune telling (六爻, 小六壬, 大六壬, Plum Blossom):** each answer comes first, with what to do, then the detail. 六爻 lines say what they stand for ("money and things"), their mood ("good news") and the marks You, Them, Changing and Not yet. The art's terms (六親, 六神, 世, 應, 空) sit in small grey type, and the palace, stage and void are under "Details for 六爻 readers". 大六壬 reads as "How it starts, turns and ends" plus four pairs named by animal sign, with the board and method under "Details". The judgement and leaning take an optional words set: the page passes the everyday ones (`LIUYAO_PLAIN`, `LIUREN_PLAIN` in each art's `plainWords.ts`). The Thai sets in `words.th.ts` are now everyday Thai, since Thai is only shown on screen. The classic English words stay for "Copy the cast" and "Copy the board", so the copied text has not changed. `src/fortune/plainWords.test.tsx` fails if a bare Chinese term shows outside the notes, the toggles and the quoted classic text, or if English is left in the Thai.
- **Birth details:** every label, option and help line on the birth form (`ChartForm.tsx`, `ArtTimeChoices`) and the profile page leads with everyday words, and the art's term sits after it in small grey type (`.form-term`): "Count by the sun at the birth place, not the clock" with true solar time 真太陽時 as the note, the 23:00 choice with the Rat hour rule 子時 (早子 / 晚子) as the note, "How far east or west" with longitude as the note. Select options can't hold grey type, so they put the plain words first and the rule name in brackets after them, and still mark each art's usual choice ("the same day (usual in Korea, the 야자시 rule)"). New help lines say why the form asks for gender (ten-year periods, Zi Wei's boxes, the feng shui personal number), how the place search works (offline, only the built-in cities come up) and that summer time comes from the time zone. `timeNotes` in `personChart.ts` now returns `{ text, term }`: the text says which two-hour slot and which day the birth falls in, and the pillars (辛未 day, 癸巳 hour) go in the grey note. In English the Thai birth day is named in English with the Thai name as the note. The profile's mini pillars show the element and animal under each pillar. Stored values, keys, defaults and the people file did not change, and no golden file moved. `src/people/plainForm.test.tsx` fails if a label, legend, option, summary or note on the page leads with Chinese or Korean script or a listed term outside a grey note.
- **About the arts:** every article now puts everyday words before the art's own words. A section can carry a `term` that shows in small grey type under its heading ("Marriage matching" with 궁합 under it). A list item can be a `ListItem` (`lead`, `term`, `text`): the bold lead says what the part is and the term follows in grey, as in the nine stars, the Saju reading steps, the Nine Star bad directions, the Western aspects and the numerology core numbers. Each entry in "Words to know" gained a `plain` label shown before the grey term. The paragraphs were reworded so each term follows plain words or a gloss, and runs of bare terms became plain lists with the terms in brackets. Book titles stay in their own script. Types are in `src/learn/types.ts` (`itemText` joins a list item's parts for tests). `src/learn/plain.test.ts` fails if a heading, list label, word-to-know label or paragraph opening starts with a term in another script (Chinese, Japanese, Korean or Devanagari, and Thai script in the English articles), or if a label just repeats its term. The storage key `bazi.learn.v1` is unchanged, and no golden file moved.
- **Calendar, "Reset to defaults":** a button on the Bazi calendar (`CalendarView.tsx`, logic in `src/calendar/calendarSettings.ts`) puts back this month, the device's time zone, 23:00 as the next day and an empty chart box (so your saved chart is used). It removes `bazi-calendar-settings`, as on a first visit, and writes `next-day` to `bazi.shared.v1` through `setSharedSettings`; neither key nor format changed. The button is greyed out when there is nothing to reset. When the reset throws away a typed chart, or a "same day" 23:00 rule (which also moves the charts on other pages), a small "Undo" link brings the old settings back. Tests: `src/calendar/__tests__/calendarReset.test.tsx`.
- **Good days, "Times for" any town:** the town search from Birth details is now its own component, `src/chart/PlaceSearch.tsx` (styles in `placeSearch.css`), used by `ChartForm` and by Good days. In the "Times for" list, Bangkok and the birth place stay as quick choices; "Another town…" opens the search, and the town picked joins the list as "Tokyo, Japan" with a line saying the hours are local time there (the time zone as a grey note). `timesPlace` in `gooddays/timesPlace.ts` picks the place. The hours and the `.ics` file follow the town's time zone, as they already did for the birth place. The town is not remembered between visits: no existing key fits, and no key was added. Tests: `src/calendar/__tests__/goodDaysTown.test.tsx`.
- **Thai life chapter (ดาวเสวยอายุ, ROADMAP 8d):** `mahaNowNext(chart)` in `src/systems/thai/thai.ts` gives the chapter now, the next one and each chapter's end age, from `mahaRound` (suriyayatra's `mahaTaksa`, 360-day years, so whole years land on the birthday). `LifeChapter` in `ThaiView.tsx` shows it at the foot of the Thai chart card: the chapter now in plain words with its dates and ages, the tip, the next chapter, and a bar of all eight with the current one ringed. The planet sits in a grey note. Words are `THAI_VIEW[lang].chapter`. The reading text did not change, because Export prints it. `lifeChapter.test.tsx` checks a Wednesday birth worked out by hand.
- **Nine Star nine-year round (ROADMAP 8d):** `nineYearCycle(chart, solarYear)` in `src/systems/ninestar/ninestar.ts` gives the nine years of the round that holds a year. A round opens with the year the person's star sits in the north (the resting year) and runs N, SW, E, SE, C, NW, W, NE, S. `CYCLE_KIND` sorts the squares into good years (E, SE, NW, W, as `PALACE_THEME` calls them favourable), resting years (N, SW) and years of change (C, NE, S), and `CYCLE_JA` keeps the Japanese names (停滞運 and the rest) for the grey notes. `nextCycleYear` finds the next good or resting year. `NineYearStrip` in `NineStarView.tsx` draws the strip under the boards, with this year ringed and its `PERIOD_PLAIN` words under it. Words are `PLAIN_NS_VIEW[lang].cycle`. `cycle.test.tsx` checks Po's round (2026 to 2034) worked out by hand.
- **Life periods (ROADMAP 8d):** `src/lifeperiods/`. `lifePeriods(chart, today, lang)` gathers each art's long stretches from the art's own code (Thai `mahaRound`, Bazi `chart.luck`, Saju `daeun`, Zi Wei palace `decade`s, Vedic `dasha.mahas`, numerology `pinnacles`, the progressed Sun's sign changes from `progressed`, and Nine Star years from `CYCLE_KIND`), puts them in decimal years from birth to 90 years on, and marks the one in force today and the next one (for Nine Star Ki, the next good year). Each stretch has a short plain theme and the art's term. The themes reuse Bazi's `godShort` (stem half, then branch half), Vedic `planetPlain.short`, numerology `shortTheme` and Nine Star `PERIOD_PLAIN`; Zi Wei's `focus`, Thai `maha` and the Western `sign` moods are in `words.ts` and `words.th.ts`. Tones come from the arts' own verdicts (Bazi and Saju `verdict`, Vedic planet strength, the Nine Star kinds); the others stay neutral. `LifePeriodsView` draws one timeline at 10 px a year inside its own sliding box, opened at today, with sticky lane names and a gold "now" line, then one line per art: what the stretch now means, its years, a tone tag, the term in grey, and the next stretch. It sits on the Readings page behind a "Life periods" button beside "Lucky colours and numbers", because like that view it reads one person across every art. No storage key: the choice is page state, as the lucky view's is. Zi Wei says it needs a birth time when there is none. `lifePeriods.test.tsx` checks Po's stretches and the Thai and English pages.
