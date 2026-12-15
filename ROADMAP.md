# Roadmap: Destiny Atlas

Updated 15 December 2026, 22:15 Bangkok time. This is the to-do list. Work from the top down: the first step that is not ticked is the next job. `HANDOVER.md` explains how the app is built; this file says what to do next.

## How to pick this up in a new chat

1. Open a new Claude Code session (or Claude Duet task) with the repository `popo54321/Destiny-Atlas` attached.
2. Say: "Read ROADMAP.md and HANDOVER.md, then carry on from the first open step."
3. After each step, tick it here (`[x]`), add one line on what was done and the pull request number, and merge that change with the work, so this file is always up to date.

Po has given full authority to decide details and keep going until everything is done, and wants a short progress report after each step. Ask Po first only for anything that costs money, reaches other people, or needs a Po-only action such as a GitHub setting or a signing key.

## Where things stand

- Live site: https://popo54321.github.io/Destiny-Atlas/ (deploys on every push to `main`).
- Repository renamed from `Bazi-and-I-Ching-Reading` to `Destiny-Atlas` by Po on 15 December 2026. The build uses relative paths (`base: './'`), so the new address works with no change. Saved people stay in the browser under keys that start with `bazi.`; never rename those keys.
- Merged and live (last: #33): nine arts (Bazi, Zi Wei Dou Shu, Flying Stars, Nine Star Ki, Korean Saju, Thai, Vedic, Western astrology, numerology) grouped by culture with "Read together"; a calendar per art; Good days for every art with rated time slots per art, grouped by culture, and a waking-hours switch; Plum Blossom I Ching; Export tab for Claude; a plain-English mode on every reading; a theme per art across the whole page; a lock on each saved person; every page fits a phone screen.

## Steps

### 1. Finish the work already built on branch `claude/atlas-home` (commit `b2e2cca`): merged

Done in #35 (15 December 2026). It held:

- the rename to **Destiny Atlas** (title, header, favicon, README, HANDOVER), tagline "Your chart and your good days, from six traditions";
- the first tab as an old pulp-adventure map with a compass, each culture a place to tap (`src/home/AtlasHome.tsx`, `atlas.css`); "Oracle Isle" opens the Fortune telling tab;
- Good days: the "Days to search" box can now be emptied and retyped (it used to stick at 0, which Po reported with a screenshot);
- Good days: sorted by best score first, then by date, with a "Sort by" choice;
- Thai and Chinese translation added to the future plan in HANDOVER section 6;
- empty placeholder pages for Today, Year ahead and Compatibility (their tabs are hidden with `ready: false` in `src/App.tsx` until built), and a Fortune telling tab that holds Plum Blossom for now.

To do:
- [x] Merge `main` into the branch, run `npm test`, `npm run lint` (0 warnings) and `npm run build`: 611 tests pass.
- [x] Open a draft pull request (Before / After / How), wait for the "build" check, squash-merge: #35.
- [ ] Check the map page and Good days at phone width on the live site (moved into step 9; this session's browser can't open the live site).

### 2. Today page: merged

- [x] Opens on today for the "me" person: good and poor times across every art, with a marker for right now, built from the Good days time slots that already exist. Show its tab (`ready: true`) and make it reachable from the map. Done in #36: see HANDOVER "Today 今日".

### 3. Install as a phone app that works offline

- [ ] Web app manifest, icons, and a service worker that caches the built files, so it can be added to a phone home screen, opens full screen and works with no connection. Add an "Install" button that uses the browser's install prompt where the browser offers one, and short steps for iPhone (Share, then Add to Home Screen).

### 4. Year ahead

- [ ] A plain-English outlook for the next 12 months, month by month, combining Bazi luck and yearly pillars, the Vedic dasha periods and Western planet cycles (returns and big transits), and other arts where they give a year view.

### 5. Compatibility

- [ ] Compare two saved people in each art (Bazi, Saju, Nine Star Ki, Zi Wei, Thai, Vedic matching, Western synastry, numerology), for a partner or a business match, with a plain-English summary.

### 6. Add good days to a phone calendar

- [ ] From Good days and Today, download chosen days and times as an `.ics` file that a phone calendar can open.

### 7. Android install button and a downloadable APK (Po asked)

- [ ] Step 3's install button covers Android in Chrome.
- [ ] For a real APK: wrap the web app as a Trusted Web Activity (for example with Bubblewrap), build it in GitHub Actions and attach the APK to a GitHub release, with a "Download for Android" link in the app. This needs a signing key kept as a GitHub secret, which only Po can add, so ask Po before this part. Installing needs "install unknown apps" allowed on the phone; say so next to the link.

### 8. Fortune telling tab: more Plum Blossom methods and other arts (Po asked)

Po's words: there are many ways to form the trigrams in Plum Blossom, even from things around you, and wants "the deep root of this art"; also other fortune-telling arts in the same tab, now called Fortune telling.

- [ ] More Plum Blossom casting methods, each with its source: from what you see or hear around you (外應: an object, colour, direction, animal or person mapped to a trigram by the 八卦類象 lists), by counting sounds, by the strokes or characters of a word or name, by a person's position or direction, by the time a question arrives (already built) and by numbers (already built).
- [ ] Other arts in the same tab. Proposed first: 六爻 three-coin casting, 小六壬 finger reckoning, and temple fortune sticks (求籤 / เซียมซี). Check with Po which ones before building more than one.

### 9. Check everything at phone width on the live site

- [ ] Every tab, every art, both on a narrow phone width and a tablet width.

### 10. Thai and Chinese translation (future plan, Po asked)

- [ ] Move every reading text into per-language text files, so rules and words are kept apart. This is the biggest job.
- [ ] Thai ภาษาไทย for the whole app, plain-English mode included, with a language switch. Thai terms the Thai art already uses stay as they are.
- [ ] Chinese 中文 beside it. Ask Po first: traditional or simplified characters (the app uses traditional for the Chinese arts today).

## Working rules (from HANDOVER section 4)

- One branch per change (`claude/<name>`), a draft pull request, wait for the "build" check, then squash-merge. Several branches at once can conflict in `src/App.tsx`; merge them one by one, merging `main` back in each time.
- `npm test`, `npm run lint` (must be 0 warnings) and `npm run build` must pass before merging.
- Plain British English; explain each term the first time it appears.
- Everything runs in the browser: no server, no paid AI, no MCP connector.
