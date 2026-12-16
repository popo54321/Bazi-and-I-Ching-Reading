// The page frame (background, header, tabs, buttons) always wears the app's
// own atlas look. Each art's own sections carry that art's theme and style on
// their wrappers (themeStyle and data-art), so only they change.
import { createContext, useContext, useEffect } from 'react'
import { ATLAS, THEMES, type ArtTheme } from './themes.ts'
import { ART_BASE, ORDER } from '../arts/base.ts'
import type { ArtId } from '../arts/types.ts'

/** The seal in the header, per art (the Bazi seal is the app's own). */
export const SEALS = Object.fromEntries(ORDER.culture.map((id) => [id, ART_BASE[id].names.seal])) as Record<ArtId, string>

/** Root CSS variables for a theme. */
export function themeVars(t: ArtTheme): Record<string, string> {
  return {
    '--accent': t.accent,
    '--gold': t.accent2,
    '--accent3': t.accent3,
    '--bg': t.paper,
    '--card': t.card,
    '--border': t.border,
    '--heading': t.heading,
    '--heading-font': t.font,
    '--serif': t.font,
  }
}

/** Root CSS variables for an art's theme, or the atlas look when none is chosen. */
export function rootVars(id: ArtId | null): Record<string, string> {
  return themeVars(id ? THEMES[id] : ATLAS)
}

/** A look for the whole page: its name (the root's `data-look`) and its colours. */
export interface PageLook {
  id: string
  theme: ArtTheme
}

/** The app's own look, worn by the shell's tabs and by both sections today. */
export const ATLAS_LOOK: PageLook = { id: 'atlas', theme: ATLAS }

/** Put a look on the whole document. */
export function applyLook(look: PageLook, doc: Document = document): void {
  const root = doc.documentElement
  for (const [k, v] of Object.entries(themeVars(look.theme))) root.style.setProperty(k, v)
  root.dataset.look = look.id
  const meta = doc.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', look.theme.accent)
}

/** Put an art's theme on the whole document, or the atlas look for null. */
export function applyPageTheme(id: ArtId | null, doc: Document = document): void {
  applyLook(id ? { id, theme: THEMES[id] } : ATLAS_LOOK, doc)
}

export const PageArtContext = createContext<(id: ArtId | null) => void>(() => {})

/** Call from a page with the art it shows (null for the app's own look). */
export function usePageArt(id: ArtId | null): void {
  const set = useContext(PageArtContext)
  useEffect(() => {
    set(id)
    return () => set(null)
  }, [id, set])
}
