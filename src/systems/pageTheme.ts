// The whole page takes the theme of the art being looked at: background,
// header, tabs, buttons and fonts, not only the art's own cards. Pages say
// which art they show with usePageArt; App applies its colours to the root.
import { createContext, useContext, useEffect } from 'react'
import { THEMES } from './themes'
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

/** Root CSS variables for a theme, or the Bazi look when none is chosen. */
export function rootVars(id: SystemId | null): Record<string, string> {
  const t = THEMES[id ?? 'bazi']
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
  root.dataset.art = id ?? 'bazi'
  const meta = doc.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', THEMES[id ?? 'bazi'].accent)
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
