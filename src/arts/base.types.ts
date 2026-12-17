// The light part of each art, as types only: names, culture and look. Kept
// apart from types.ts so the art's base.ts files and the pages' lists need nothing heavier.
import type { Tr } from '../i18n/lang.ts'
import type { TraditionId } from '../core/agree/types.ts'
import type { ArtId, CultureId } from './ids.ts'

/** An art's colours and heading font (its section on the group page and its calendar). */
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

/** Names kept per page, so no page's wording changes when it reads the registry. */
interface ArtNames {
  /** Good days and Today: the short name ("Korean", "Feng shui", "Hindu"), English and Thai. */
  short: Tr
  /** Good days and Today: the native name shown in grey ("택일", "मुहूर्त"). */
  native: string
  /** Good days: the method in a few words, English (the Export and the .ics file use it). */
  method: string
  /** The seal for the art's pages. */
  seal: string
  /** The Calendar tab's button: name and native name. */
  calendar: { name: Tr; native: string }
  /** The Export tab's tick: English label and native name ("Saju", "사주"). */
  exportLabel: [string, string]
  /** The Export tab's tick in Thai ("ซาจู"). */
  exportTh: string
}

/** The light part of an art: what pages show about it, with no art code. */
export interface ArtBase {
  id: ArtId
  culture: CultureId
  /**
   * The tradition the art is averaged in when the arts are combined (core/agree): Chinese (Bazi,
   * Zi Wei, Flying Stars), Japanese (Nine Star Ki with 六曜), Korean (Saju), Thai and Indian (Thai,
   * Vedic), Western (Western astrology, numerology). Japanese has its own tradition so a person who
   * follows Japanese customs can choose it (Po, 17 December 2026), though its methods came from China.
   */
  tradition: TraditionId
  names: ArtNames
  /** The art's colours and heading font. */
  theme: ArtTheme
}
