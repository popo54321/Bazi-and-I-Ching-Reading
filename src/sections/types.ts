// The shape of a section: a top level above the arts (docs/architecture.md,
// section 8). Today there are two, the chart arts and the fortune arts; step 13
// adds more (spellcraft and the rest), each as one folder plus one line in
// registry.ts. Types only, so any file may import this.
import type { ComponentType, LazyExoticComponent } from 'react'
import type { Tr } from '../i18n/lang.ts'
import type { PageLook } from '../systems/pageTheme.ts'

/** The sections. Step 13 adds its own ids here. */
export type SectionId = 'charts' | 'fortune'

/** What the shell gives every tab's page. */
export interface TabProps {
  /** Open another tab by its id (an unknown id does nothing). */
  go: (tab: string) => void
  /** Every tab in header order, for pages that link to the others (the atlas). */
  tabs: readonly TabEntry[]
}

/** One tab in the header. */
export interface TabEntry {
  /** The id in the address (#today); never change one, as people keep links to them. */
  id: string
  /** The tab's button, English and Thai. */
  label: Tr
  /** The line under the tab's link on the atlas page. */
  note: Tr
  /** The icon beside the tab's link on the atlas page. */
  icon: string
  /** The page, loaded when the tab is first opened. */
  Page: LazyExoticComponent<ComponentType<TabProps>>
  /** Old addresses that still open this tab: '#chart' opens Readings, '#iching' Fortune telling. */
  aliases?: readonly string[]
  /** False to leave the tab off the atlas page's links (the atlas itself, Readings). */
  onHome?: boolean
  /** False while the page is still being built: the tab stays hidden. */
  ready?: boolean
}

/** One section in the registry. */
export interface SectionModule {
  id: SectionId
  /** The section's name, English and Thai. */
  name: Tr
  /** The ids of the arts in the section, in its own order. Ids only, so no art code loads with the shell. */
  arts: readonly string[]
  /** The tabs the section adds to the header. */
  tabs: readonly TabEntry[]
  /** The look its tabs wear; the arts inside keep their own. Both sections today wear the atlas look. */
  look: PageLook
}
