// The page frame (background, header, tabs, buttons) always wears the app's
// own atlas look. Each art's own sections carry that art's theme and style on
// their wrappers (themeStyle and data-art), so only they change.
import { createContext, useContext, useEffect } from 'react'
import { ATLAS, THEMES } from './themes'
import type { SystemId } from './systems'

/** The seal in the header, per art (the Bazi seal is the app's own). */
export const SEALS: Record<SystemId, string> = {
  bazi: '八字',
  ziwei: '紫微',
  flyingstars: '飛星',
  ninestar: '九星',
  saju: '사주',
  thai: 'โหร',
  vedic: 'ज्यो',
  western: '☉',
  numerology: 'Nº',
}

/** Root CSS variables for a theme, or the atlas look when none is chosen. */
export function rootVars(id: SystemId | null): Record<string, string> {
  const t = id ? THEMES[id] : ATLAS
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

/** Put a theme on the whole document. */
export function applyPageTheme(id: SystemId | null, doc: Document = document): void {
  const root = doc.documentElement
  for (const [k, v] of Object.entries(rootVars(id))) root.style.setProperty(k, v)
  root.dataset.look = id ?? 'atlas'
  const meta = doc.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', (id ? THEMES[id] : ATLAS).accent)
}

export const PageArtContext = createContext<(id: SystemId | null) => void>(() => {})

/** Call from a page with the art it shows (null for the app's own look). */
export function usePageArt(id: SystemId | null): void {
  const set = useContext(PageArtContext)
  useEffect(() => {
    set(id)
    return () => set(null)
  }, [id, set])
}
