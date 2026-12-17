# Destiny Atlas

Before any work, read `ROADMAP.md` (what to do next, in order) and `HANDOVER.md` (how the app is built). Do the job Po names from the job board in `ROADMAP.md`, or else the first open one there (claim it first, as the board says), and mark it Done there, in the same pull request. When a job is done, end with the reply the job board asks for: what was done, which jobs can start now, what is still waiting, and how many jobs are left.

## Keep the roadmap up to date (Po's rule, 17 December 2026)

Po: "Always keep update roadmap." Every pull request that changes the app or the plan also updates `ROADMAP.md` in the same pull request, whether it is a job from the board or something Po asked for in chat: the job board's status, and a line under "Where things stand" saying what changed, with the pull request number.

## Only `main` (Po's rule, 17 December 2026)

Holy Moo is settled, so there is no test version any more. All work branches off `main` and merges into `main`; the branch `next`, its workflow and the /next/ address are gone. Ignore older notes that send work to `next`.

## Web app and Android app (Po's rule, 17 December 2026)

Po: "from now on Holy Moo need to work and update on both web app + app". Every change must work in the web app (browser and iPhone home screen) and in the Android app, and must reach both. Check downloads, printing and outside links in both (HANDOVER "Android app"). Web changes reach the Android app through its own updates; a change to `android/`, `capacitor.config.ts` or a Capacitor plugin also needs `version` and `config.minNativeVersion` raised in `package.json`, which publishes a new APK.

## Writing (Po's rule, 15 December 2026)

Every piece of text a person reads (readings, notes, labels, help, README, pull request descriptions) goes through the matching skill before it is merged: **write-like-a-human-english** for English text and **write-like-a-human-thai** for Thai text. Keep technical terms, the arts' own words (八字, ทักษา, नक्षत्र and the like) and quoted classical text as they are.

**No jargon on its own.** Po's rule (16 Dec 2026): "Nothing will just be jargon, everything need to be able to understand for everyone who use it." Every label, table cell and reading must make sense to someone who knows nothing about the art. Say it in everyday words first (what it means for the person and what to do). Technical terms may follow, as a small note, a tooltip or under a "Details" toggle, never as the only text.
