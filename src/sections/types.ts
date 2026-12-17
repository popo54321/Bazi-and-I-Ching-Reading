// The shape of a section: a top level above the arts (docs/architecture.md,
// section 8). Destiny (the chart arts), Charms and Places to pray,
// then five planned sections that are placeholders for now (ROADMAP step
// 13). Each is one folder plus one line in registry.ts. Types only, so any file
// may import this.
import type { ComponentType, LazyExoticComponent } from 'react'
import type { Tr } from '../i18n/lang.ts'
import type { PageLook } from '../systems/pageTheme.ts'

/** The sections. 'fortune' (fortune telling) was removed on 16 December 2026 and 'herbs' (herbs and remedies) on 17 December 2026; never reuse either. */
type SectionId = 'charts' | 'charms' | 'pray' | 'names' | 'dreams' | 'signs' | 'house' | 'festivals'

/** What the shell gives every tab's page. */
export interface TabProps {
  /** Open another tab by its id (an unknown id does nothing). */
  go: (tab: string) => void
  /** Every tab in header order, for pages that link to the others. */
  tabs: readonly TabEntry[]
}

/** One tab in the header. */
export interface TabEntry {
  /** The id in the address (#today); never change one, as people keep links to them. */
  id: string
  /** The tab's button, English and Thai. */
  label: Tr
  /** The line under the tab's link on the home page. */
  note: Tr
  /** The icon beside the tab's link on the home page. */
  icon: string
  /** The page, loaded when the tab is first opened. */
  Page: LazyExoticComponent<ComponentType<TabProps>>
  /** Old addresses that still open this tab: '#chart' opens Readings. */
  aliases?: readonly string[]
  /** False for a tab that is not a link of its own (the home page itself). */
  onHome?: boolean
  /** False while the page is still being built: the tab stays hidden. */
  ready?: boolean
  /** False for a page that has no button in the header but still opens from its address and its home tile (the planned sections). */
  header?: boolean
}

/** One section in the registry. */
export interface SectionModule {
  id: SectionId
  /** The section's name, English and Thai: the title of its tile on the home page. */
  name: Tr
  /** One line under the name on the home page: what the section holds. */
  note: Tr
  /** The ids of the arts in the section, in its own order. Ids only, so no art code loads with the shell. */
  arts: readonly string[]
  /** The tabs the section adds to the header. */
  tabs: readonly TabEntry[]
  /** The look its tabs wear; the arts inside keep their own. Every section today wears the app's own look. */
  look: PageLook
  /** True for a planned section with no content yet: its home tile is drawn as a placeholder. */
  placeholder?: boolean
}
