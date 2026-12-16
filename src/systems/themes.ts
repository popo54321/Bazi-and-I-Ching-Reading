// A light theme for each art, applied to its section on the group page and to
// its calendar. Each theme sets CSS custom properties that the existing styles
// already use (--accent, --gold, --bg, --card, --border), plus a heading colour
// and heading font. Light backgrounds only. Contrast is checked in themes.test.ts.
import type { CSSProperties } from 'react'
import type { GroupId } from './groups'
import type { SystemId } from './systems'

export interface ArtTheme {
  /** Main accent: buttons, links, active chips, rules. Text on it is near-white. */
  accent: string
  /** Second accent: borders, highlights, today rings (decorative, 3:1 or better). */
  accent2: string
  /** Third accent for the section's top band (Korean 오방색 uses three). */
  accent3: string
  /** Section background. */
  paper: string
  /** Card background inside the section. */
  card: string
  /** Card and table borders. */
  border: string
  /** Heading colour. */
  heading: string
  /** Heading font stack, from fonts already on most systems (nothing downloaded). */
  font: string
  /** The palette in one plain line, for whoever edits the themes. */
  look: string
}

const CHINESE_SERIF = "'Noto Serif SC', 'Noto Serif TC', 'Songti SC', 'SimSun', serif"

export const THEMES: Record<SystemId, ArtTheme> = {
  bazi: {
    accent: '#a8281e',
    accent2: '#a87a1f',
    accent3: '#a87a1f',
    paper: '#f4ecdc',
    card: '#fbf6ec',
    border: '#d9c9a8',
    heading: '#a8281e',
    font: `'Noto Serif', Georgia, ${CHINESE_SERIF}`,
    look: 'Cinnabar seal red and gold leaf on rice paper (the app’s own look).',
  },
  ziwei: {
    accent: '#5b2a86',
    accent2: '#9a7419',
    accent3: '#9a7419',
    paper: '#f4eff6',
    card: '#fcfafd',
    border: '#d6c8df',
    heading: '#4a1f70',
    font: "'Palatino Linotype', Palatino, 'Book Antiqua', 'Noto Serif TC', 'Songti TC', 'PMingLiU', 'MingLiU', serif",
    look: 'Imperial purple (紫, the colour of the Pole Star’s palace) and gold.',
  },
  flyingstars: {
    accent: '#1f6b52',
    accent2: '#8a682c',
    accent3: '#8a682c',
    paper: '#edf2ea',
    card: '#fafcf7',
    border: '#c2d2bd',
    heading: '#195843',
    font: "'Hoefler Text', Georgia, 'Kaiti TC', 'STKaiti', 'KaiTi', 'BiauKai', 'Noto Serif TC', serif",
    look: 'Jade green and the bronze of a luopan compass.',
  },
  ninestar: {
    accent: '#2b3a6b',
    accent2: '#c0442a',
    accent3: '#c0442a',
    paper: '#f4f1e8',
    card: '#fdfbf6',
    border: '#d4cdbc',
    heading: '#24315c',
    font: "'Iowan Old Style', Georgia, 'Hiragino Mincho ProN', 'Yu Mincho', 'YuMincho', 'Noto Serif JP', 'MS PMincho', serif",
    look: 'Indigo (藍) and vermilion (朱) on washi paper.',
  },
  saju: {
    accent: '#1f4e8c',
    accent2: '#b3261e',
    accent3: '#b08300',
    paper: '#f9f7f1',
    card: '#fffefa',
    border: '#dcd5c4',
    heading: '#1f4e8c',
    font: "Georgia, 'Nanum Myeongjo', 'AppleMyungjo', 'Batang', 'Noto Serif KR', serif",
    look: '오방색 blue (청), red (적) and yellow (황) on hanji white.',
  },
  thai: {
    accent: '#1e5b3a',
    accent2: '#a07a17',
    accent3: '#a07a17',
    paper: '#f3f0e2',
    card: '#fcfbf3',
    border: '#d4cdab',
    heading: '#184a2f',
    font: "'Noto Serif', Georgia, 'Noto Serif Thai', 'Sukhumvit Set', 'Leelawadee UI', 'Thonburi', 'Tahoma', serif",
    look: 'Deep green and temple gold.',
  },
  vedic: {
    accent: '#7b1e2e',
    accent2: '#c25e0a',
    accent3: '#c25e0a',
    paper: '#fbf2e4',
    card: '#fffaf1',
    border: '#e5cdab',
    heading: '#7b1e2e',
    font: "'Palatino Linotype', Palatino, 'Book Antiqua', 'Noto Serif Devanagari', 'Kohinoor Devanagari', 'Nirmala UI', 'Mangal', serif",
    look: 'Saffron and maroon.',
  },
  western: {
    accent: '#1f2f5c',
    accent2: '#3a73ad',
    accent3: '#3a73ad',
    paper: '#f5efe0',
    card: '#fdf9ef',
    border: '#d6caab',
    heading: '#1f2f5c',
    font: "Garamond, 'EB Garamond', Baskerville, 'Baskerville Old Face', 'Hoefler Text', Georgia, serif",
    look: 'Navy and celestial blue on parchment.',
  },
  numerology: {
    accent: '#1b5d87',
    accent2: '#b0502c',
    accent3: '#b0502c',
    paper: '#f6f2ea',
    card: '#fffcf6',
    border: '#dad0bf',
    heading: '#164c70',
    font: "Optima, Candara, 'Gill Sans', 'Gill Sans MT', 'Segoe UI', sans-serif",
    look: 'Aegean blue and terracotta, after Greek pottery.',
  },
}

/**
 * The app's own look, for every shared page (Atlas, Today, Birth details, Good
 * days and the rest): ink blue and brass on map paper, like an old atlas. The
 * arts' own sections keep their themes and styles (artStyles.css).
 */
export const ATLAS: ArtTheme = {
  accent: '#2a4365',
  accent2: '#9a6f24',
  accent3: '#9a6f24',
  paper: '#f3efe6',
  card: '#fffdf8',
  border: '#dcd2bf',
  heading: '#22375a',
  font: "'Noto Serif', 'Noto Serif Thai', Georgia, serif",
  look: 'Ink blue and brass on map paper, like an old atlas.',
}

/** A group page header takes the colours of its first art. */
export const GROUP_THEME: Record<GroupId, SystemId> = {
  chinese: 'bazi',
  japanese: 'ninestar',
  korean: 'saju',
  thai: 'thai',
  indian: 'vedic',
  western: 'western',
}

/** CSS custom properties for a theme, to put on a wrapper's style. */
export function themeStyle(id: SystemId): CSSProperties {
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
export function hexRgb(hex: string): [number, number, number] {
  const h = hex.replace('#', '')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)) as [number, number, number]
}
export function luminance(hex: string): number {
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
