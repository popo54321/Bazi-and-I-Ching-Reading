# Roadmap: Destiny Atlas

Updated 17 December 2026 (evening), Bangkok time. This is the to-do list. Work from the top down: the first step that is not ticked is the next job. `HANDOVER.md` explains how the app is built; this file says what to do next.

## How to pick this up in a new chat

1. Open a new Claude Code session (or Claude Duet task) with the repository `popo54321/Destiny-Atlas` attached.
2. Say: "Read ROADMAP.md and HANDOVER.md, then do job J<number>" (see the job board below), or "carry on from the first open job".
3. After each step, tick it here (`[x]`), add one line on what was done and the pull request number, and merge that change with the work, so this file is always up to date.

Po has given full authority to decide details and keep going until everything is done, and wants a short progress report after each step. Ask Po first only for anything that costs money, reaches other people, or needs a Po-only action such as a GitHub setting or a signing key.

## Job board (17 December 2026)

This is the project's pipeline: the remaining work, split into separate jobs, each done in its own chat. The table says which jobs can start now and what each of the rest is waiting for. The details under it say what to build in each job.

| Job | What | Where | Needs first | Status |
|---|---|---|---|---|
| J1 | Charms: stones and gems | `main` | Po's yes on the first list of stones (the job's first step asks) | Taken, 17 December 2026 |
| J2 | Charms: make your own lucky bracelet | `main` | J1 | Waiting for J1 |
| J3 | Places to pray: add Po's research | `main` | Po's Deep Research file | Done (#128) |
| J4 | Dream meanings (ทำนายฝัน) | `main` | Nothing | Open |
| J5 | Signs and everyday beliefs (ลางบอกเหตุ) | `main` | Nothing | Taken, 17 December 2026 |
| J6 | Lucky names and numbers (ชื่อมงคล เบอร์มงคล ทะเบียนรถ) | `main` | Nothing | Taken, 17 December 2026 |
| J7 | Home (บ้านมงคล) | `main` | Nothing | Done (#148) |
| J8 | Festivals and offerings | `main` | Nothing | Taken, 17 December 2026 |
| J9 | Feng shui compass (羅盤) | `main` | Nothing | Open |
| J10 | Faster long exports | `main` | Nothing | Open |
| J11 | Tidy old notes | `main` | Nothing | Open |
| J12 | Make Holy Moo the live app | `next` → `main` | Po's word (given 17 December 2026) | Done (#129) |
| J13 | Buttons inside the art pages | either | Po's decision (given 17 December 2026: Holy Moo look) | Done (#132) |
| J14 | Check on a real phone | Po | Po's phone; best after J12 | Waiting for Po |
| J15 | Your year in plain words: month grid, element guide, Print my year | `main` | Nothing | Done (#125) |

Status is one of: **Open** (anyone can take it), **Taken, <date>** (a chat is working on it), **Waiting for …**, or **Done (#<pull request>)**. The number of jobs marked Taken is the number of chats working on the project right now.

**How to take a job**

1. In a new chat, say: "Read ROADMAP.md and HANDOVER.md, then do job J<number>." If Po names no job, take the first one marked Open.
2. Claim it before anything else: set its status to "Taken, <date>" and push that one-line change on its own in a small pull request into `main`. Another chat then won't take the same job. Don't take a job that is Taken, Done or Waiting.
3. Work on a branch of your own, `claude/<job-name>`, made from `main`. Open a draft pull request into `main`, wait for the "build" check, then squash-merge. The push to `main` deploys the app. (Until 17 December 2026 some jobs went to the test branch `next`; it is retired, so every job is on `main`.)
4. Before merging, run these checks: `npm test`, `npm run lint` (0 warnings) and `npm run build`. Run every text a person reads through the writing skills (CLAUDE.md).
5. When the job is done, set its status to "Done (#<pull request>)" in the same pull request as the work. Change any job that was waiting only for this one to Open.
6. Finish with this reply to Po, filled in from the table as it now stands:

   > **Done:** J<n>, <what it did in one line> (#<pull request>).
   > **Can start now:** the Open jobs, by number and name.
   > **Still waiting:** each Waiting job and what it waits for.
   > **Left:** <how many> of 15 jobs not done.

Several chats can work at once. Two section jobs can both touch `src/sections/registry.ts`, `src/sections/planned/index.tsx` and the home page, so merge `main` into your branch just before you merge.

**New sections (J1–J8)**

- **J1 Charms: stones and gems.** Po hasn't yet chosen which stones come first, so start by proposing a first list to Po and wait for a yes. Suggested list: about 30 of the stones best known in Thai, Chinese and Western crystal beliefs, such as rose quartz, amethyst, citrine, tiger's eye, jade, black obsidian, the nine gems of นพรัตน์, and the colour and stone for each birth weekday. Then fill `src/sections/charms/data.ts`. For each stone give what each tradition says it brings, which zodiac sign, weekday or element it goes with, how to care for it and how to cleanse it, and its sources, keeping belief apart from fact as the places did. The section's types, page, filters and empty state are already built (HANDOVER "Sections on next").
- **J2 Charms: make your own lucky bracelet.** Do this after J1. Write a step-by-step guide that picks stones and colours from the person's chart (the app already works out lucky colours and elements, step 8c), with metric bead sizes and lengths, and what each tradition says about which wrist and when to wear it.
- **J3 Places to pray: add Po's research.** Done (#128), 17 December 2026, from Po's Deep Research file "Sacred Prayer Sites Across Asia" (251 places). Every source page the file cites was opened again; a place went in only if its own source names it and says what people ask for there.
  - 68 new places, so 133 in all: 23 in Bangkok and the centre (`thailandCentral.ts`), 17 in the east (`thailandEast.ts`), 15 in the north, Isan and the south (`thailandRegions.ts`), 13 in Vietnam, Singapore, Indonesia, China, Hong Kong, Macau, Taiwan, Japan and Korea (`asiaMore.ts`). Macau is a new country. One of the 68, Wat Khao Mai Daeng in Sriracha (blessing land deeds for sale), comes from a 2023 Pattaya Mail report rather than the file.
  - Three new topics: house and land, visas and going abroad, and charm and being liked (เมตตามหานิยม). Ten Bangkok temples and shrines now list visas, from two New Step pages for work-and-travel students.
  - 40 of the old places gained the file's sources and a street address, and the map link now searches for the address when there is no checked position. The CentralWorld shrine now says that some guides call its figure Sadashiva and point to Empire Tower for the Trimurti.
  - Left out, for a later pass if Po wants: 139 places in the file whose pages don't name them or don't say what people ask for (mostly sights such as Borobudur or the White Temple, listed only for "merit"); the house-and-land places that only a Pantip thread names (Wat Saket's city navel, Guan Yu at Khlong San, Chao Pho Khao Yai on Ko Si Chang, the Erawan Museum), because Pantip couldn't be opened from here; and exact map positions, which the file doesn't give (only Angkor Wat, which was left out).
- **J4 Dream meanings (ทำนายฝัน).** Turn the placeholder into a real section: one folder in `src/sections/`, then take it out of `planned`. Cover common dreams and what Thai, Chinese and Western dream books say each one means, plus the lucky numbers Thai books give. Name each book. Keep it in plain words, with no fear-mongering.
- **J5 Signs and everyday beliefs (ลางบอกเหตุ).** Turn the placeholder into a real section. Cover everyday omens (a twitching eye, a lizard's call, a crow, a sneeze and so on) and what each tradition says, with sources, plus what people do to undo a bad sign.
- **J6 Lucky names and numbers (ชื่อมงคล เบอร์มงคล ทะเบียนรถ).** Turn the placeholder into a real section.
  - Check a name's letters against the ทักษา for the birth weekday. The Thai art already knows the weekday.
  - Score a phone number and a car number plate by the common Thai methods (the digit sum and the pairs of digits). Name the method each score comes from.
  - Everything runs in the browser.
- **J7 Home (บ้านมงคล).** Done (#148), 17 December 2026. The section is called "Lucky home" in English, because the header already has a "Home" button; the tab is `#house`, with a header button after Places to pray. It has 31 tips, each with what people believe, what to do, what to avoid, the practical side where there is one, and its sources (63 pages, each opened while writing):
  - 15 Thai: where to put the spirit house, looking after it, the grandparent spirits' shrine, setting one up or taking one down, the Buddha shelf, which way the house faces, which way to sleep, not sleeping under a beam, the first pillar, moving in, an odd number of stairs, lucky trees for each side, trees people avoid, a house at a T-junction, ground not to build on.
  - 16 Chinese feng shui, led by the Qing book 《陽宅三要》 (door, bedroom, stove): a road aimed at the door, a straight line through the house, stairs at the door, not seeing the stove from the door, a solid wall behind the stove, the sink and fridge apart from the stove, the bed head against a solid wall, feet not to the door, no mirror facing the bed, the toilet in the middle of the house, lid down and door shut, a house that suits you (Eight Mansions), Flying Stars, square plots and missing corners, sharp corners.
  - At the top: "Your good directions" for the person chosen in the header, from the Flying Stars art's own Eight Mansions working, with what to use each direction for, and a button to the Flying Stars house chart; and "Moving day", which opens Good days on House-warming. Tips about the first pillar, moving in, the stove and the bed open Good days on their own purpose.
  - Left out because no source could be opened for them: which way stairs should not face, trees right next to a spirit house, a toilet on the floor above the stove or the Buddha shelf, and the claim that the Buddha lay with his head to the south.
- **J8 Festivals and offerings.** Turn the placeholder into a real section: the main Thai, Chinese, Indian and Japanese festivals of the year, with the dates worked out for each year, what to offer and what each festival is for. Link each festival to Good days where it fits.

**Other jobs on `main`**

- **J9 Feng shui compass (羅盤).** This is step 13's compass item: read the direction from the phone's compass, give a house reading with the Flying Stars, and let the user type the direction in by hand. See step 13 below for the full description. When it is built, link it from Lucky home: the line "A compass inside this app is coming later" (`dirHowToFace` in `src/pages/house/words.ts` and `words.th.ts`) and the "Your good directions" card in `src/pages/house/Directions.tsx`.
- **J10 Faster long exports.** A 10-year export with every art and Good days takes about 3½ minutes on a fast computer, and some steps stop the page for up to 7 seconds. Move the export into a Web Worker, so the page never stops, and add a Cancel button. Measure 1 year and 10 years before and after, using the timing method in the #121 description.
- **J15 Your year in plain words** (Po asked, 17 December 2026, after seeing an advert for a printed personal year planner). Three parts: on the Calendar, a "For you, in plain words" month grid with a theme word, a one-line tip and a clash mark on every day; on Readings, a "Using your elements" card (colours, directions, places, objects and work for each helpful element, and what to use less); on Year ahead, a "Print my year" button that puts the year outlook, the element guide and the 12 month grids into one page to print or save as a PDF.
- **J11 Tidy old notes.** `docs/architecture.md` still lists fortune telling and herbs as planned. Mark it as history, or update it, and check HANDOVER for anything else that is out of date.

**Waiting on Po (don't start these without Po's word)**

- **J12 Make Holy Moo the live app.** When Po says so, `next` replaces `main` (HANDOVER "Test version (next)"). Rename the Android app's label to Holy Moo without changing its package id `io.github.popo54321.destinyatlas`, and make a new signed release.
- **J13 Buttons inside the art pages.** Done (#132), 17 December 2026. Po chose the Holy Moo look, so every button and choice chip inside an art's section is now a berry pink pill like the rest of the app. The art's frame, headings and cards keep its own style.
- **J14 Check on a real phone.** Po installs the web app and the Android app and checks them on their own phone.

## Where things stand

- **Now (17 December 2026, evening): Holy Moo is the live app** at https://popo54321.github.io/Destiny-Atlas/ (deploys on every push to `main`). The Android app is called Holy Moo too (release `android-v2`, same package id).
- 17 December 2026, at Po's request ("I want it to be proper app"): the Android app is rebuilt as a real Capacitor app, like Money Tracking, with no browser bar, offline from the first launch, and its own updates without reinstalling. Version 2.0.0, release `android-v2.0.0` (#138). Po's rule since then: every change works and updates on both the web app and the Android app.
- 17 December 2026, Po: Holy Moo is settled, so all work is on `main` from now on. The test branch `next`, its workflow (`next.yml`) and the /next/ address are retired, and every job on the board is a `main` job (#137).
- Done on 17 December 2026: J15 your year in plain words (#125), J3 places to pray from Po's research (#128), J12 Holy Moo goes live (#129), J13 Holy Moo look for the buttons inside the arts (#132). Also at Po's request: every calendar week starts on Sunday, and each art's calendar has Previous / Next month buttons (#131).
- 17 December 2026, at Po's request: an "App and updates" card at the bottom of the home page, like Money Tracking's and Tally's, with the Android download, the Android download page, the iPhone web app, the version, Check for a new version and Update history (#136). The Android download used to show only in an Android browser.
- 17 December 2026: J7 Lucky home (บ้านมงคล) is built, the first of the planned sections to get real content: 31 Thai and Chinese tips for the home, the person's good directions, and links to the Flying Stars house chart and Good days (#148).
- Po's rule from 17 December 2026: every pull request updates this file too (CLAUDE.md, "Keep the roadmap up to date").
- Left: 10 of 15 jobs. Taken by other chats: J1, J5, J6 and J8. Open: J4, J9, J10, J11. Waiting: J2 for J1, and J14 for Po to check the web app and the Android app on a real phone.
- Repository renamed from `Bazi-and-I-Ching-Reading` to `Destiny-Atlas` by Po on 15 December 2026. The build uses relative paths (`base: './'`), so the new address works with no change. Saved people stay in the browser under keys that start with `bazi.`; never rename those keys.
- 16 December 2026: every step up to 12 is done (last: #115). Step 7 and 11's Android app is out (`android-v1`), and step 12's rebuild is finished (#94–#113). Only step 13 is open, and it waits for Po to say go. On `next` (16 December 2026): fortune telling removed, three sections prepared and waiting for content (herbs and remedies, charms, places to pray), five more as placeholders. Herbs and remedies filled in on `next` the same day (44 herbs, 12 remedies; then 68 herbs and 22 remedies after the European folk herbs), then places to pray (65 places, by topic); charms still wait for content. `main`'s combined arts (step 8f) and its fortune-telling removal were merged into `next` the same day. Next: ask Po which stones come first.
- 17 December 2026: herbs and remedies scrapped on `next` at Po's request ("I want it to be 100% สายมู"), so the test version is only about fortune and faith: Destiny, Charms, Places to pray and the five planned sections.
- Merged and live (as of #33): nine arts (Bazi, Zi Wei Dou Shu, Flying Stars, Nine Star Ki, Korean Saju, Thai, Vedic, Western astrology, numerology) grouped by culture with "Read together"; a calendar per art; Good days for every art with rated time slots per art, grouped by culture, and a waking-hours switch; Plum Blossom I Ching; Export tab for Claude; a plain-English mode on every reading; a theme per art across the whole page; a lock on each saved person; every page fits a phone screen.

## Steps

### 1. Finish the work already built on branch `claude/atlas-home` (commit `b2e2cca`): merged

Done in #35 (15 December 2026). It held:

- the rename to **Destiny Atlas** (title, header, favicon, README, HANDOVER), tagline "Your chart and your good days, from six traditions";
- the first tab as an old pulp-adventure map with a compass, each culture a place to tap (`src/pages/home/AtlasHome.tsx`, `atlas.css`); "Oracle Isle" opens the Fortune telling tab;
- Good days: the "Days to search" box can now be emptied and retyped (it used to stick at 0, which Po reported with a screenshot);
- Good days: sorted by best score first, then by date, with a "Sort by" choice;
- Thai and Chinese translation added to the future plan in HANDOVER section 6;
- empty placeholder pages for Today, Year ahead and Compatibility (their tabs are hidden with `ready: false` in `src/App.tsx` until built), and a Fortune telling tab that holds Plum Blossom for now.

To do:
- [x] Merge `main` into the branch, run `npm test`, `npm run lint` (0 warnings) and `npm run build`: 611 tests pass.
- [x] Open a draft pull request (Before / After / How), wait for the "build" check, squash-merge: #35.
- [x] Check the map page and Good days at phone width on the live site (done in step 9).

### 2. Today page: merged

- [x] Opens on today for the "me" person: good and poor times across every art, with a marker for right now, built from the Good days time slots that already exist. Show its tab (`ready: true`) and make it reachable from the map. Done in #36: see HANDOVER "Today 今日".

### 3. Install as a phone app that works offline: merged

- [x] Web app manifest, icons, and a service worker that caches the built files, so it can be added to a phone home screen, opens full screen and works with no connection. Add an "Install" button that uses the browser's install prompt where the browser offers one, and short steps for iPhone (Share, then Add to Home Screen). Done in #37: see HANDOVER "Install as an app, offline". Check on a real phone in step 9.

### 3b. More purposes in Good days "What for" (Po asked, 15 December 2026)

- [x] (#38) Add as many purposes as the arts' own day-choosing books cover, as detailed as possible (for example: proposal, wedding banquet, bridal bed, house-warming, ground-breaking, roof beam, opening a door or gate, kitchen and stove, signing a lease, buying a car, collecting debts, applying for a loan, hiring staff, resigning, surgery, dental work, starting medicine, cosmetic work, cutting a baby's hair, naming a baby, travel by air or sea, emigrating, exams, enrolment, ordination and merit-making, buying gold or jewellery, starting a diet or training, first day of a project, product launch online, posting a big announcement, court hearing, burial and cremation). Map each to the Chinese almanac terms (宜 and 忌), the Thai, Japanese, Korean, Hindu and Western rules and the Zi Wei palace, so every art judges it its own way. Group the list into sections in the menu.

### 4. Year ahead: merged (#40)

- [x] A plain-English outlook for the next 12 months, month by month, combining Bazi luck and yearly pillars, the Vedic dasha periods and Western planet cycles (returns and big transits), and other arts where they give a year view.

### 5. Compatibility: built

- [x] Compare two saved people in each art (Bazi, Saju, Nine Star Ki, Zi Wei, Thai, Vedic matching, Western synastry, numerology), for a partner or a business match, with a plain-English summary. Done in #43: all nine arts (feng shui's Gua match added), see HANDOVER "Compatibility 合婚".

### 5b. Each art's own way of counting the birth time (Po asked, 15 December 2026): built

- [x] Sun time and the 23:00 rule used to be set once for Bazi, and Korean Saju and Zi Wei silently followed them. Now Korean Saju and Zi Wei each have their own choice of both, set to "same as Bazi" by default. Thai has its own choice of when the birth day starts: 06:00 (the textbook rule, the default), sunrise at the birth place, or midnight. Western, Hindu, Nine Star Ki, feng shui and numerology have nothing to choose, and the form says why. Done in #43: see HANDOVER "How each art counts the birth time".

### 5c. About the arts page (Po asked, 15 December 2026): built

- [x] A tab with one long article per art (the nine chart arts and the I Ching), switched with buttons: history, what people use it for, how it works, schools, limits, what the app does for it, words to know and further reading. Also in this round: the Year ahead "Theme" mark became "Not rated", with a key to all the marks (#44). See HANDOVER "About the arts".

### 6. Add good days to a phone calendar: built

- [x] From Good days and Today, download chosen days and times as an `.ics` file that a phone calendar can open. Good days has a tick on each day, "Download ticked days" and "Download the best 10", each event covering the day's best time or the whole day; Today adds the good stretches still ahead. See HANDOVER "Calendar files".

### 7. Android install button and a downloadable APK (Po asked): done (#114, #115)

Po decided on 15 December 2026: the APK waits until after step 12, together with step 11. Do the APK bullet below and step 11 as the very last work.

- [x] Step 3's install button covers Android in Chrome (Chrome's own install prompt), with written steps for other Android browsers; Samsung Internet's steps added 15 December 2026.
- [x] (After step 12.) The web app wrapped as a Trusted Web Activity with Bubblewrap, built in GitHub Actions (`.github/workflows/android.yml`) and put on a GitHub release, with a "Download for Android" link in the app and the "install unknown apps" note next to it. Until Po adds the signing key, each build is a test build on the prerelease "Android test build". See HANDOVER "Android app".
- [x] Po added the two secrets on 16 December 2026. The first real release, `android-v1`, was built and signed with Po's key (#114), and the button now gives the real app (`REAL_APK_RELEASED` is `true`).

### 8. Fortune telling tab: more Plum Blossom methods and other arts (Po asked)

Po's words: there are many ways to form the trigrams in Plum Blossom, even from things around you, and wants "the deep root of this art"; also other fortune-telling arts in the same tab, now called Fortune telling.

- [x] More Plum Blossom casting methods, each with its source (done: a sign you notice with its direction, a count of things or sounds, a word or name; see HANDOVER "Plum Blossom casting methods"): from what you see or hear around you (外應: an object, colour, direction, animal or person mapped to a trigram by the 八卦類象 lists), by counting sounds, by the strokes or characters of a word or name, by a person's position or direction, by the time a question arrives (already built) and by numbers (already built).
- [x] Other arts in the same tab (built: 六爻, 小六壬 and 大六壬 on the Fortune telling page). Po chose (15 December 2026): 六爻 three-coin casting with 納甲, 小六壬 finger reckoning, and 大六壬 (the big one, build it last). Po did not pick fortune sticks, Tarot or 測字.
  - [x] 六爻 three coins (see HANDOVER "六爻 three coins")
  - [x] 小六壬 finger reckoning (see HANDOVER "小六壬 finger reckoning")
  - [x] 大六壬 (see HANDOVER "大六壬 Great Six Ren")
- [x] Removed (16 December 2026). Po asked: "Just remove fortune telling even in production page." The Fortune telling tab, its four arts and the I Ching article are gone from the live app; `#fortune` and `#iching` open the atlas (the home page on `next`). See HANDOVER "Fortune telling removed".

### 8b. Refine the wording of the whole app (Po asked, 15 December 2026)

- [x] Go over every English text in the app (readings, plain-English mode, notes under each art, Good days reasons, help) with the write-like-a-human-english skill: cut filler and inflated words, keep the facts and the arts' own terms.
- [x] Go over every Thai text the same way with the write-like-a-human-thai skill (Thai labels, purposes, Thai art notes). Do this again for the Thai translation in step 10.
- Done in seven parts, one per area of the app: about 120 strings changed in 38 files. The existing Thai labels already read naturally, so none changed. One fact was also fixed: 天赦日 comes round several times a year, so it is no longer called "the best day of the year".

### 8c. Lucky colours and numbers, and a clearer Today page (Po asked, 16 December 2026)

- [x] Today: lucky colours and numbers for each occasion today (the Thai day chart from ทักษา, the Chinese day against your chart, the Hindu weekday colour).
- [x] Readings: a "Lucky colours and numbers" page for the person, art by art (Thai ทักษา, Chinese five elements, Hindu house lords, Western ruling planets, Nine Star Ki, numerology). Arts with no such tradition are left out. Po dropped lucky clothing materials: colours and numbers only.
- [x] Today: under each art, what its hours are good for; and a filter to show only the arts chosen.
- [x] Today's colours and numbers worked out for the person in every art (Thai ทักษา against today's planet, Chinese element, Hindu house lords, numerology personal day), with the general chart only when no one is chosen (Po asked, 16 December 2026, #71).
- [x] Calendar: tap any day in any art's calendar to read it the way the Today tab reads today (how good the day is, every art's hours with the filter, lucky colours and numbers), under the calendar's own day detail, with a Close button (Po asked, 16 December 2026). See HANDOVER "Today 今日".

### 8d. Long life periods for every art that has them (Po asked, 16 December 2026)

Bazi 大運, Saju 대운, Zi Wei 大限, the Hindu dashas, numerology's pinnacles and challenges, and Western progressions are already in the readings.

- [x] Thai: ดาวเสวยอายุ (มหาทักษา), the planet ruling each stretch of life from birth (Sun 6 years, Moon 15, Mars 8, Mercury 17, Saturn 10, Jupiter 19, Rahu 12, Venus 21, 108 years in all). The Thai chart card now shows the planet now, the years it covers and the next one, with all eight on a bar (#93). The old start on branch `claude/life-periods-thai-ninestar` is folded in, so that branch can go.
- [x] Nine Star Ki: where the person stands in the 9-year cycle (which square their star sits in each year, with the good years and the resting years), as a 9-year strip on the Nine Star chart card (#93).
- [x] A "Life periods" view that lines up every art's long periods side by side for the person: a "Life periods" button on the Readings page, beside "Lucky colours and numbers", with a timeline that slides sideways and a list of where the person is now in each art (#93).
- [x] Also on the readings page (16 December 2026): culture and art buttons now filter instead of jumping down a long page, the Saju and Zi Wei birth-time choices name their rules and mark each art's usual one, and Thai is the default language (#70).

### 8e. Po's asks on 16 December 2026 (do these next, in this order)

- [x] Readings crash "Cannot read properties of undefined (reading 'name')": a name with only vowels or only consonants gave a name number of 0 (#73).
- [x] Compatibility: more kinds of bond (coworker or boss, friends, parent and child, brothers and sisters, next to partner and business) and fuller advice: what works, what to watch with a tip for each, and who does what in the relationship (#74).
- [x] Year ahead: a filter to choose which arts show (#75).
- [x] Plain words, part 1: the chart page (four pillars grid, ten-year periods, year table) leads with everyday words, and the terms sit in small type or under "Details" (#76). Po's rule, also in CLAUDE.md: "Nothing will just be jargon, everything need to be able to understand for everyone who use it."
- [x] Plain words, part 2 (#78, #79, #80, #82, #83, #84, #85, #86, #87, #88, #89): go through every other page the same way, one PR per page: Readings (each art's detail mode), Calendar (day cells and day detail: officer, Na Yin, spirits, 黃道/黑道 hours), Good days, Today, Year ahead, Compatibility (art cards), Fortune telling, About the arts, Birth details. Every label, table cell and note must make sense to someone who knows nothing about the art. Keep the art's own terms only as small notes, tooltips or under a "Details" toggle. Thai is the default language, so check the Thai first.
- [x] Calendar: a "Reset to defaults" button that puts the year and month back to today, the time zone back to the device's, the 23:00 rule back to "the next day" and the chart box back to empty (your saved chart). The settings live in `bazi-calendar-settings` (keep the key) and the 23:00 rule in `bazi.shared.v1`. (#90)
- [x] Good days: let the "Times for" box search any town, with the same place search as Birth details, so the hours come out in that town's time zone (today it offers only Bangkok and the birth place). (#90)
- [x] (#92) Good days: modern purposes with the best hours, as their own group in "What for": gaming, ranked matches and tournaments, a competition, taking on a challenge, opening a gacha or loot box, buying lottery or lucky draw tickets, posting content, starting a stream or a channel, a first date from an app, buying collectibles or trading cards, launching a side hustle. Map each to the nearest almanac terms so every art judges it its own way.

### 8f. How the arts are combined (Po asked, 16 December 2026)

- [x] Each art scores each topic (work, money, love, health, travel, study, home and family; for a match: talking, money, family, passion and overall). The arts are grouped into four traditions (Chinese, Korean, Thai and Indian, Western), and the traditions are combined with double weight for those known for the purpose and for the user's own tradition. Results are Very good, Good, Mixed, Split or Avoid with "N of M traditions agree"; a firm rule always shows, and caps a topic at Mixed when two traditions (or the user's own) give one. A split is settled by the user's own tradition, or shown side by side with the nearest agreed day and "Follow …" buttons. On Today, Good days, the Calendar's day panel, Year ahead and Compatibility, plus the setting "Which tradition do you follow most?" (`bazi.tradition.v1`) and the article "How we combine the arts". The old net rules are gone (`core/agree`, HANDOVER "How the arts are combined"). Calibrated on every day of 2027 so that good days still turn up: a tradition with no view is left out of the average, firm rules cap only when two traditions (or the user's own) give one, and the nearest agreed day looks 60 days ahead.

### 9. Check everything at phone width on the live site

- [x] Every tab, every art, both on a narrow phone width and a tablet width.
- Done on 15 December 2026 with a script that opened every tab, every art pill and every calendar art on the live site at 390 px and 820 px (and 320 px for small phones), looking for anything wider than the screen and for page errors. There were no page errors. Six things ran off the right edge on a phone: the Bazi four-pillars table, the Thai, Indian and Western month grids, a long select on Export, a select on the finger-reckoning page, and the two-column cards on Readings at 320 px. All are fixed: grid columns can now shrink below their content, long words hyphenate, and selects never grow wider than their box. Installing on a real phone still needs Po's own phone.

### 10. Thai translation (Po asked): merged

- [x] Move every reading text into per-language text files, so rules and words are kept apart. This is the biggest job. Done in #56 to #65: each art and shared page has `words.ts` (English) and `words.th.ts` (Thai).
- [x] Thai ภาษาไทย for the whole app, plain-English mode included, with a language switch. Thai terms the Thai art already uses stay as they are. Done in #56 to #65. Export documents, calendar files and "Copy for Claude" text stay English, because an AI or another app reads them.
- [x] ~~Chinese 中文 beside it.~~ Po scrapped the Chinese translation on 15 December 2026.

### 11. Self-updating Android app (Po asked, 15 December 2026; after step 12, with step 7's APK): done (#114)

Po's words: it "just need to be able to auto update the way tally and money tracking is. But on install for the first time the button basically let you download the whole APK." Po also said it is not about getting around any Google check. Look at Po's Tally and money tracking apps for how they do it.

- [x] A "Download for Android" button that gives the full APK on first install (builds on step 7's APK and GitHub release). For now it gives the test build; it switches to the real app with step 7's last item.
- [x] After that, the app updates itself with no reinstall: the APK is a thin shell that opens the live site, and the service worker keeps the pages on the phone so it opens fast and works offline, fetching each new version when online.
- [x] Ask Po before the signing-key part, as in step 7. Po decided on 16 December 2026: two secrets (a PKCS12 keystore and its password), no second repository, and a thin address bar accepted. Adding the secrets is step 7's last item.

### 12. Rebuild the inside of the app to a clean structure (Po asked, 15 December 2026; the very last step): done (#94–#113)

Po's words: the app should "look the same, work the same", but the inside should be neat, with no technical debt, so that any software engineer would call it a masterpiece of coding, design and structure. Nothing a user sees or saves may change.

- [x] Review first and write the findings into HANDOVER before moving code (done: full review and the 22-PR plan in `docs/architecture.md`, summary in HANDOVER "Rebuild plan (step 12)"): how the folders are split, repeated code (each page has its own person picker, `safe` helper, date maths, Bangkok-time sums, tone words and `list` helper), the two `interactions` and `ganzhi` modules, mixed `.ts` import styles, files over about 500 lines, and the three ways arts are listed (`systems.ts`, `groups.ts`, `ART_NAMES`).
- [x] One registry per art: each art in one folder that exports its chart, reading, calendar, good-days scorer, year-ahead reader, compatibility reader and export, so adding an art means adding one folder (#96–#107; a test now checks that pages reach the arts only through the registry, PR 21).
- [x] Shared building blocks in one place: dates and time zones, the person hook (used by Good days, Today, Year ahead, Compatibility and Export), stores in `localStorage` (keys unchanged: 32 start with `bazi.` and one is `bazi-calendar-settings`), tones and grades, small text helpers. Now all in `src/core/` (#68–#95); 34 keys in the end, as `bazi.yearahead.v1` came later.
- [x] Words apart from rules, so it lines up with the translation work in step 10 (#112; PR 21 gave the words keys short, meaningful names).
- [x] (Golden files added in PR 0, #67: `src/golden/`.) Keep the behaviour fixed while moving code: before starting, save the output of every reading, calendar, Good days list, Year ahead, Compatibility and Export for Po and two other test people, and check after each move that nothing changed. Every existing test must still pass.
- [x] Do it in small pull requests, one area at a time, never one huge change (23 pull requests, #67–#112 and PR 21).
- [x] Leave room for step 13 (Po asked, 16 December 2026, done in #111). Arts sit under a top level of sections, so a new section such as spellcraft can be added later as one more folder plus one registry entry, with nothing else rewritten. The home page, the header tabs, the language words and the looks read their lists from that registry. Build only the structure here, not the new sections.

### 13. A wider app: Holy Moo (Po asked, 16 December 2026; later, after every step above)

Po wants the app to grow past birth charts and day charts into practice and belief. Finish the steps above first: this is not the priority.

- [x] Give the app a new name. Po chose **Holy Moo**, with a cow as its mascot (มู as in มูเตลู), on 16 December 2026; we found no app of that name. It replaces the working name "Magic is Real". The storage keys keep their `bazi.` start.
- [x] A test version to build it in: all of step 13 happens on the branch `next`, shown at https://popo54321.github.io/Destiny-Atlas/next/ with its own saved data, its own offline copy and a "Test version" badge, while `main` stays the live app. When Po says so, `next` replaces `main` (HANDOVER "Test version (next)").
- [x] The rename itself and the new look, on `next`: the name, the cow mascot, the page design, the web manifest and every text that says Destiny Atlas. Done 16 December 2026: Holy Moo everywhere the app names itself, a cartoon cow with a gold halo drawn in four poses, new icons drawn from it, a cream, pink and gold look with the Mitr font, and a home page where the cow gives today's luck and each section has its own tile. The chart section is now called Destiny (ดวงชะตา). Storage keys, file names and the Android app are unchanged (HANDOVER "Holy Moo look and mascot").
- [x] Ask Po which sections come first. Po's order (16 December 2026), which replaces the earlier list of spellcraft, witchcraft and pagan traditions:
  1. **The charts section that exists now** (birth charts, day charts, calendars, good days). Its name is still to choose.
  2. ~~**Potions and remedies**: herbs and plants from East to West and what each is good for, then traditional remedies made from them.~~ Scrapped on 17 December 2026 (see below).
  3. **Charms**: stones and gems, and how to make your own lucky bracelet or charm.
  4. **Places to pray**: which temple or shrine to visit to ask for what (love, work, money, health and so on), and how to pray there. Start with Thailand, then the rest of Asia.
- [x] Fortune telling (Plum Blossom, 六爻, 小六壬, 大六壬): Po found the readings too general without an online AI, and on 16 December 2026 said to scrap it. Removed on `next`: the tab, the page, the four arts, their article and golden files. `#fortune` and `#iching` open the home page; the storage keys and the people file did not change (HANDOVER "Sections on next"). `main` took it out the same day (step 8), and that removal was merged into `next`.
- [x] Each new section is one folder in `src/sections/` plus one line in `SECTIONS` (see HANDOVER "How to add a section"). It uses the same plain words as the rest of the app, names each tradition's own sources, and points out where a herb or remedy can be unsafe (pregnancy, medicines, allergies). Done for the three sections on 16 December 2026 (Po: "Just prepare section for everything we planned"): Herbs and remedies, Charms and Places to pray each have their tab, home tile, cow, data types, an empty-state page with filters, cards and an entry view, and their notice. They hold at most two checked sample entries each (turmeric and ginger, rose quartz, the Erawan Shrine) and wait for content (HANDOVER "Sections on next").
- [x] Five more sections as placeholders (Po asked, 16 December 2026: "Also the one you proposed to me. But mark it as place holder"): Dream meanings (ทำนายฝัน), Signs and everyday beliefs (ลางบอกเหตุ), Lucky names and numbers (ชื่อมงคล เบอร์มงคล ทะเบียนรถ), Home (บ้านมงคล) and Festivals and offerings. Each has a home tile under "Coming later" and a page saying "Planned, not started yet" and what it will hold, but no header tab and no content.
- [x] **Herbs and remedies filled in** (16 December 2026, Po: "just complete the herb section first then stop"): 44 herbs from Thailand to the Americas and 12 home remedies with metric amounts and steps. Each herb keeps what tradition uses it for apart from what studies show (`known`), with safety notes for pregnancy, medicines and allergies, and named sources only (NCCIH, MedlinePlus, EMA, Thailand's National List of Essential Medicines, the WHO monographs, the Chinese and Ayurvedic pharmacopoeias, Wikipedia for names and everyday use). The filters are now a search box and two drop-downs, and the places' country filter lists only countries that have places (HANDOVER "Sections on next").
- [x] **European folk herbs** (16 December 2026, Po: "Too many Asia but lack European green witch remedies and herb knowledge"): 24 hedgerow and cottage-garden herbs (yarrow, nettle, calendula, mugwort, dandelion, plantain, comfrey, hawthorn, dog rose, mullein, meadowsweet, burdock, marshmallow, vervain, rowan, bay, hops, lady's mantle, feverfew, juniper, linden, horsetail, wild garlic, angelica), elder now with elderflower, ten European folk remedies, and a "Folk beliefs" box (`lore`), now on 62 of the 68 herbs (Po: "Add folk beliefs for all the herbs too"). Europe now has 43 herbs and 13 remedies (HANDOVER "Sections on next").
- [x] **Places to pray filled in** (16 December 2026, Po: "Add ที่ขอพร. Focus on Thai + SEA + East Asia. Split by topic"): 65 temples and shrines, 38 in Thailand and 27 across South-East and East Asia, browsed by what you want to ask for (ten topics, from love to court cases) with the country as a second filter. Each has how to pray, offerings, dress and manners, a check-before-you-go note, a map link and the sources it was written from (HANDOVER "Sections on next").
- [x] **Herbs and remedies scrapped** (17 December 2026, Po: "I want it to be 100% สายมู and remove something like herb and remedies. Scrap it. Everything else keep."): the section, its tab, page, data, home tile and the cow's herbs pose are gone from `next`, so the test version is 100% สายมู, about fortune and faith only. An old `#herbs` link opens the home page; no storage key changed; everything else stays as it was (HANDOVER "Sections on next"). The two herbs steps above are kept as history.
- [ ] **Next:** ask Po which stones come first, then add them to the charms' `data.ts` with their sources.
- [ ] A feng shui compass, like the 羅盤 (luopan) a ซินแส uses (Po asked, 16 December 2026). The phone's own compass reads which way the door or the house faces, and the app turns that into a house reading with the Flying Stars it already works out: the facing and sitting directions, the 24 mountains, and the house's star chart for its period. Point out that metal and magnets near the phone throw the reading off, and let the user type a direction in by hand when the phone has no compass. iPhone browsers ask permission before giving the direction.
- [ ] Aim: the most complete app for spiritual beliefs and superstitions, built one section at a time.
- [x] A notice that the app is for entertainment only and cannot predict the future: in the footer of every page and on the map home (Po asked, 16 December 2026, #65). Keep it on every new section.

## Working rules (from HANDOVER section 4)

- One branch per change (`claude/<name>`), a draft pull request, wait for the "build" check, then squash-merge. Several branches at once can conflict in `src/App.tsx`; merge them one by one, merging `main` back in each time.
- `npm test`, `npm run lint` (must be 0 warnings) and `npm run build` must pass before merging.
- Plain British English; explain each term the first time it appears.
- Po's rule (15 December 2026): refine English text with the write-like-a-human-english skill and Thai text with the write-like-a-human-thai skill before merging. See CLAUDE.md.
- Everything runs in the browser: no server, no paid AI, no MCP connector.
