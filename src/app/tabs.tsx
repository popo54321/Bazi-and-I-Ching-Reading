// The header's tabs: the shell's own (the atlas, About the arts, Birth details)
// and every section's, in TAB_ORDER, and which tab an address opens.
import { lazyPage } from '../core/ui/lazyPage'
import { tr, useLang } from '../i18n/lang'
import { SECTIONS, TAB_ORDER } from '../sections/registry'
import type { SectionModule, TabEntry, TabProps } from '../sections/types'
import type { PageLook } from '../systems/pageTheme'
import { ATLAS_LOOK } from '../systems/pageTheme'

/** The shell's own tabs, which belong to no section. They wear the atlas look. */
export const SHELL_TABS: readonly TabEntry[] = [
  {
    id: 'home',
    label: { en: 'Atlas', th: 'แผนที่' },
    icon: '🧭',
    note: { en: 'The map of every tradition', th: 'แผนที่ของทุกศาสตร์' },
    onHome: false,
    Page: lazyPage(() =>
      import('../pages/home/AtlasHome').then(({ default: AtlasHome }) => ({
        default: function AtlasTab({ go, tabs }: TabProps) {
          const [lang] = useLang()
          const links = tabs.filter((t) => t.onHome !== false).map(({ id, label, note, icon }) => ({ id, label: tr(label, lang), note: tr(note, lang), icon }))
          return <AtlasHome links={links} onGo={go} />
        },
      })),
    ),
  },
  { id: 'learn', label: { en: 'About the arts', th: 'เกี่ยวกับศาสตร์' }, icon: '📚', note: { en: 'Where each art comes from and how it works', th: 'แต่ละศาสตร์มาจากไหนและทำงานอย่างไร' }, Page: lazyPage(() => import('../pages/learn/LearnPage')) },
  {
    id: 'people',
    label: { en: 'Birth details', th: 'ข้อมูลเกิด' },
    icon: '✍️',
    note: { en: 'Enter and save the people you read for', th: 'กรอกและบันทึกข้อมูลของคนที่จะดูดวงให้' },
    Page: lazyPage(() =>
      import('../people/ProfilePage').then(({ default: ProfilePage }) => ({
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
