// Everyday-English wording for the Western reading's plain mode: no astrology
// terms beyond the star-sign names everyone knows.
import type { Point, Sign } from '../../astro/ephemeris.ts'

type Key = Point | 'Ascendant' | 'Midheaven'

/** Each planet or point as the side of the person it stands for. */
export const PLAIN_POINT: Record<Key, string> = {
  Sun: 'core self',
  Moon: 'feelings',
  Mercury: 'thinking',
  Venus: 'love life',
  Mars: 'drive',
  Jupiter: 'optimism',
  Saturn: 'self-discipline',
  Uranus: 'independent streak',
  Neptune: 'dreamy side',
  Pluto: 'inner strength',
  Node: 'life direction',
  Lilith: 'untamed side',
  Ascendant: 'first impression',
  Midheaven: 'public image',
}

/** What helps each Moon sign feel at ease. */
export const PLAIN_MOON_NEED: Record<Sign, string> = {
  Aries: 'you need action and room to move',
  Taurus: 'you need comfort and a steady routine',
  Gemini: 'you need conversation and variety',
  Cancer: 'you need home and the people closest to you',
  Leo: 'you need warmth and to feel appreciated',
  Virgo: 'you need order and to feel useful',
  Libra: 'you need harmony and good company',
  Scorpio: 'you need trust and real closeness',
  Sagittarius: 'you need freedom and something to look forward to',
  Capricorn: 'you need a plan and solid ground under your feet',
  Aquarius: 'you need space and friends who understand you',
  Pisces: 'you need quiet, kindness and time to dream',
}

export const PLAIN_ELEMENT: Record<string, { high: string; low: string; streak: string }> = {
  Fire: { streak: 'get-up-and-go', high: 'You have plenty of get-up-and-go: enthusiasm, courage and the urge to act.', low: 'Natural spark is in shorter supply, so build confidence on purpose and let others light the fire sometimes.' },
  Earth: { streak: 'practical good sense', high: 'You are very down to earth: practical, grounded and focused on real results.', low: 'Practical things like routines, budgets and rest need deliberate attention.' },
  Air: { streak: 'ideas and conversation', high: 'You live a lot in your head: ideas, conversation and bringing people together.', low: 'Stepping back to see the big picture, and putting feelings into words, takes conscious effort.' },
  Water: { streak: 'deep feeling', high: 'You feel things deeply: intuition and empathy run strong in you.', low: 'Feelings can be hard to read, so make time to feel things rather than fix them.' },
}

export const PLAIN_MODE: Record<string, string> = {
  Cardinal: 'You like to start things and take the lead.',
  Fixed: 'You stick with things, see them through and hold your ground.',
  Mutable: 'You adapt easily and change course when you need to.',
}

export const PLAIN_PHASE: Record<string, string> = {
  'New Moon': 'You were born at a new moon, linked with people who start things on instinct.',
  'Waxing Crescent': 'You were born as the moon was growing, linked with people who push past the old to build something new.',
  'First Quarter': 'You were born at a half moon, linked with builders who do well with challenges and decisions.',
  'Waxing Gibbous': 'You were born as the moon was nearly full, linked with people who keep improving things.',
  'Full Moon': 'You were born at a full moon, linked with people who see both sides and live through their relationships.',
  'Waning Gibbous': 'You were born just after a full moon, linked with people who share what they have learned.',
  'Last Quarter': 'You were born at a waning half moon, linked with people who question old ways and rethink their beliefs.',
  'Waning Crescent': 'You were born as the moon was nearly dark, linked with people who finish cycles and prepare for the future.',
}

/** How two sides of a person get along, by the angle between them. */
export const PLAIN_LINK: Record<string, string> = {
  Conjunction: 'act together as one strong force',
  Opposition: 'pull in opposite directions, so you balance them through awareness and other people',
  Trine: 'flow together easily, a natural talent you may take for granted',
  Square: 'clash, which gives you drive but takes effort',
  Sextile: 'support each other whenever you make the effort',
  Quincunx: 'need constant small adjustments to get along',
}

/** The slow planets as passing seasons of life. */
export const PLAIN_FORCE: Record<string, string> = {
  Jupiter: 'A season of growth and luck',
  Saturn: 'A season of hard work and responsibility',
  Uranus: 'A wave of sudden change',
  Neptune: 'A dreamy, uncertain spell',
  Pluto: 'A time of deep change',
  Node: 'A pull towards your life direction',
}

export const PLAIN_TRANSIT_VERB: Record<string, string> = {
  Conjunction: 'is landing right on',
  Opposition: 'is testing, often through other people,',
  Square: 'is putting pressure on',
  Trine: 'is easing and supporting',
  Sextile: 'is opening chances for',
}
