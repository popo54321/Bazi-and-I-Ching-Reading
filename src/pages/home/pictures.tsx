// A small picture for each section's tile on the home page, drawn as inline SVG
// in the Holy Moo colours, or the cow in the section's own pose. A section with
// no picture of its own gets the cow's face.
import type { JSX } from 'react'
import { Cow, CowFace } from '../../mascot/Cow.tsx'

const LINE = '#4a3838'

/** Destiny (the chart arts): a sun, a crescent moon and stars on a pink round. */
function DestinyPicture() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="#fde3ea" />
      <circle cx="40" cy="44" r="17" fill="#f6d77a" stroke={LINE} strokeWidth="2.5" />
      {Array.from({ length: 8 }, (_, i) => (
        <line key={i} x1="40" y1="20" x2="40" y2="14" transform={`rotate(${i * 45} 40 44)`} stroke="#e0a82e" strokeWidth="3.5" strokeLinecap="round" />
      ))}
      <path d="M74 52 A16 16 0 1 0 74 80 A12 12 0 1 1 74 52 Z" fill="#fffdf8" stroke={LINE} strokeWidth="2.5" strokeLinejoin="round" transform="translate(-6 -4)" />
      <path d="M78 22 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2 Z" fill="#e0a82e" />
      <path d="M26 74 l1.6 4 4 1.6 -4 1.6 -1.6 4 -1.6 -4 -4 -1.6 4 -1.6 Z" fill="#e0a82e" />
    </svg>
  )
}

/** Festivals and offerings: a red Chinese lantern with a gold tassel beside a small clay lamp, on a pink round. */
function FestivalsPicture() {
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="46" fill="#fde3ea" />
      <line x1="44" y1="10" x2="44" y2="20" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
      <rect x="34" y="19" width="20" height="6" rx="2" fill="#e0a82e" stroke={LINE} strokeWidth="2" />
      <ellipse cx="44" cy="44" rx="22" ry="20" fill="#e0504a" stroke={LINE} strokeWidth="2.5" />
      <path d="M44 24 C34 32 34 56 44 64 M44 24 C54 32 54 56 44 64" fill="none" stroke="#a8302c" strokeWidth="2" />
      <rect x="34" y="63" width="20" height="6" rx="2" fill="#e0a82e" stroke={LINE} strokeWidth="2" />
      <path d="M40 69 v10 M44 69 v12 M48 69 v10" stroke="#e0a82e" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M62 78 Q74 88 86 78 Z" fill="#c9764a" stroke={LINE} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M74 76 C70 70 74 64 74 60 C78 66 80 70 74 76 Z" fill="#f6d77a" stroke="#e0a82e" strokeWidth="1.5" />
    </svg>
  )
}

const PICTURES: Record<string, () => JSX.Element> = {
  charts: DestinyPicture,
  charms: () => <Cow pose="bracelet" size={88} />,
  pray: () => <Cow pose="wai" size={88} />,
  dreams: () => <Cow pose="dream" size={88} />,
  festivals: FestivalsPicture,
}

export function SectionPicture({ id }: { id: string }) {
  const Picture = PICTURES[id]
  return <span className="moo-tile-picture">{Picture ? <Picture /> : <CowFace />}</span>
}
