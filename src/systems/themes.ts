// A light theme for each art, applied to its section on the group page and to
// its calendar. Each theme sets CSS custom properties that the existing styles
// already use (--accent, --gold, --bg, --card, --border), plus a heading colour
// and heading font. Light backgrounds only. Contrast is checked in themes.test.ts.
import type { CSSProperties } from 'react'
import type { GroupId } from './groups.ts'
import { ART_BASE, ORDER } from '../arts/base.ts'
import type { ArtId } from '../arts/ids.ts'
import type { ArtTheme } from '../arts/base.types.ts'

export type { ArtTheme }

/** Each art's theme, from the registry, culture by culture. */
export const THEMES = Object.fromEntries(ORDER.culture.map((id) => [id, ART_BASE[id].theme])) as Record<ArtId, ArtTheme>

/**
 * The app's own look, the Holy Moo look, for every shared page (home, Today,
 * Birth details, Good days and the rest): warm cream paper, berry pink for
 * buttons and links, gold for luck and fresh green for herbs. The headings use
 * the friendly Mitr font (--display in index.css); `font` stays a serif because
 * it is also the root --serif, which some art pieces use for numbers and dates.
 * The arts' own sections keep their themes and styles (artStyles.css). The name
 * ATLAS is kept from the old atlas look, so nothing else had to change.
 */
export const ATLAS: ArtTheme = {
  accent: '#a3325f',
  accent2: '#9a6f24',
  accent3: '#2f7d4f',
  paper: '#fff7ea',
  card: '#fffdf8',
  border: '#f0d6cc',
  heading: '#6b2440',
  font: "'Noto Serif', 'Noto Serif Thai', Georgia, serif",
  look: 'Holy Moo: cream paper, berry pink, lucky gold and herb green, with round cards.',
}

/** A group page header takes the colours of its first art. */
export const GROUP_THEME: Record<GroupId, ArtId> = {
  chinese: 'bazi',
  japanese: 'ninestar',
  korean: 'saju',
  thai: 'thai',
  indian: 'vedic',
  western: 'western',
}

/** CSS custom properties for a theme, to put on a wrapper's style. */
export function themeStyle(id: ArtId): CSSProperties {
  const t = THEMES[id]
  return {
    '--accent': t.accent,
    '--gold': t.accent2,
    '--accent3': t.accent3,
    '--bg': t.paper,
    '--card': t.card,
    '--border': t.border,
    '--heading': t.heading,
    '--heading-font': t.font,
  } as CSSProperties
}

export const groupThemeStyle = (g: GroupId): CSSProperties => themeStyle(GROUP_THEME[g])

// ---------- WCAG contrast (used by the tests) ----------

const channel = (c: number) => {
  const s = c / 255
  return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4
}
function hexRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number]
}
function luminance(hex: string): number {
  const [r, g, b] = hexRgb(hex)
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b)
}
export function contrast(a: string, b: string): number {
  const [x, y] = [luminance(a), luminance(b)].sort((p, q) => q - p)
  return (x + 0.05) / (y + 0.05)
}
/** Mix two colours in sRGB, as CSS color-mix(in srgb, a p%, b) does. */
export function mix(a: string, b: string, p: number): string {
  const [x, y] = [hexRgb(a), hexRgb(b)]
  return '#' + x.map((v, i) => Math.round(v * p + y[i] * (1 - p)).toString(16).padStart(2, '0')).join('')
}
