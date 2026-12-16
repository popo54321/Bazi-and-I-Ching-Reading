// The header's tabs: the shell's own (the atlas, About the arts, Birth details)
// and every section's, in TAB_ORDER, and which tab an address opens.
import { lazyPage } from '../core/ui/lazyPage.ts'
import { tr, useLang } from '../i18n/lang.ts'
import { SECTIONS, TAB_ORDER } from '../sections/registry.ts'
import type { SectionModule, TabEntry, TabProps } from '../sections/types.ts'
import type { PageLook } from '../systems/pageTheme.ts'
import { ATLAS_LOOK } from '../systems/pageTheme.ts'
import { APP_WORDS as W } from './words.ts'

/** The shell's own tabs, which belong to no section. They wear the atlas look. */
export const SHELL_TABS: readonly TabEntry[] = [
  {
    id: 'home',
    label: { en: W.en.atlas, th: W.th.atlas },
    icon: '🧭',
    note: { en: W.en.theMapOfEvery, th: W.th.theMapOfEvery },
    onHome: false,
    Page: lazyPage(() =>
      import('../pages/home/AtlasHome.tsx').then(({ default: AtlasHome }) => ({
        default: function AtlasTab({ go, tabs }: TabProps) {
          const [lang] = useLang()
          const links = tabs.filter((t) => t.onHome !== false).map(({ id, label, note, icon }) => ({ id, label: tr(label, lang), note: tr(note, lang), icon }))
          return <AtlasHome links={links} onGo={go} />
        },
      })),
    ),
  },
  { id: 'learn', label: { en: W.en.aboutTheArts, th: W.th.aboutTheArts }, icon: '📚', note: { en: W.en.whereEachArtComes, th: W.th.whereEachArtComes }, Page: lazyPage(() => import('../pages/learn/LearnPage.tsx')) },
  {
    id: 'people',
    label: { en: W.en.birthDetails, th: W.th.birthDetails },
    icon: '✍️',
    note: { en: W.en.enterAndSaveThe, th: W.th.enterAndSaveThe },
    Page: lazyPage(() =>
      import('../people/ProfilePage.tsx').then(({ default: ProfilePage }) => ({
        default: ({ go }: TabProps) => <ProfilePage onRead={() => go('read')} />,
      })),
    ),
  },
]

/** The first tab, opened by an empty or unknown address. */
export const HOME = 'home'

/** A tab with the look it wears. */
export interface Tab extends TabEntry {
  look: PageLook
}

/** Every ready tab, the shell's and the sections', in TAB_ORDER; tabs not listed there go last, section by section. */
export function buildTabs(sections: readonly SectionModule[] = SECTIONS): Tab[] {
  const all: Tab[] = [
    ...SHELL_TABS.map((t) => ({ ...t, look: ATLAS_LOOK })),
    ...sections.flatMap((s) => s.tabs.map((t) => ({ ...t, look: s.look }))),
  ]
  const rank = (id: string) => {
    const i = TAB_ORDER.indexOf(id)
    return i < 0 ? TAB_ORDER.length : i
  }
  return all.filter((t) => t.ready !== false).sort((a, b) => rank(a.id) - rank(b.id))
}

export const TABS: readonly Tab[] = buildTabs()

/** The tab an address opens: a tab's own id or one of its old aliases, else the atlas. */
export function tabOf(hash: string, tabs: readonly Tab[] = TABS): Tab {
  const h = hash.replace(/^#/, '')
  return tabs.find((t) => t.id === h) ?? tabs.find((t) => t.aliases?.includes(h)) ?? tabs.find((t) => t.id === HOME)!
}
