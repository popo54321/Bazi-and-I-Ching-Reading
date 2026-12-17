// The Holy Moo cow: a round, friendly cartoon cow with a small gold halo, drawn
// by hand as inline SVG (no image files). One body, three poses:
//   greet     waving hello (home, loading, empty pages)
//   bracelet  showing off a beaded bracelet (the charms section, to come)
//   wai       hooves joined in a ไหว้ (the places to pray section, to come)
//   dream     a thought cloud with a moon and stars (the dream meanings section)
// CowFace is the head alone, for the header; public/favicon.svg and the app
// icons are drawn from the same shapes (scripts/make-icons.ts).
import type { ReactNode } from 'react'
import { COW } from './colours.ts'

export type CowPose = 'greet' | 'bracelet' | 'wai' | 'dream'

const stroke = { stroke: COW.line, strokeWidth: 3, strokeLinejoin: 'round', strokeLinecap: 'round' } as const

/** The gold halo, floating over the head. */
function Halo() {
  return (
    <g>
      <ellipse cx="100" cy="30" rx="38" ry="9" fill="none" stroke={COW.halo} strokeWidth="7" />
      <ellipse cx="100" cy="30" rx="38" ry="9" fill="none" stroke={COW.haloLight} strokeWidth="2" />
    </g>
  )
}

/** The head: horns, ears, face, patch, eyes, cheeks and the pink muzzle. Centred on (100, 95). */
export function CowHead() {
  return (
    <g>
      {/* horns, drawn first so the head covers their roots */}
      <ellipse cx="72" cy="52" rx="7" ry="12" transform="rotate(-18 72 52)" fill={COW.horn} {...stroke} />
      <ellipse cx="128" cy="52" rx="7" ry="12" transform="rotate(18 128 52)" fill={COW.horn} {...stroke} />
      {/* ears */}
      <ellipse cx="40" cy="80" rx="22" ry="12" transform="rotate(-22 40 80)" fill={COW.white} {...stroke} />
      <ellipse cx="42" cy="81" rx="13" ry="6" transform="rotate(-22 42 81)" fill={COW.pinkDeep} />
      <ellipse cx="160" cy="80" rx="22" ry="12" transform="rotate(22 160 80)" fill={COW.white} {...stroke} />
      <ellipse cx="158" cy="81" rx="13" ry="6" transform="rotate(22 158 81)" fill={COW.pinkDeep} />
      {/* face */}
      <ellipse cx="100" cy="95" rx="58" ry="50" fill={COW.white} {...stroke} />
      {/* black patch over the left eye and a little one on the right */}
      <path d="M50 88 Q44 60 70 52 Q92 48 92 68 Q92 90 74 98 Q56 104 50 88 Z" fill={COW.patch} />
      <path d="M132 50 Q150 52 152 66 Q144 70 134 64 Q126 58 132 50 Z" fill={COW.patch} />
      {/* eyes: a white ring keeps the left one visible on its patch */}
      <circle cx="76" cy="88" r="9" fill={COW.white} />
      <circle cx="76" cy="88" r="6" fill={COW.patch} />
      <circle cx="78" cy="86" r="2.2" fill={COW.white} />
      <circle cx="124" cy="88" r="6" fill={COW.patch} />
      <circle cx="126" cy="86" r="2.2" fill={COW.white} />
      {/* cheeks */}
      <ellipse cx="60" cy="110" rx="9" ry="6" fill={COW.pinkDeep} />
      <ellipse cx="140" cy="110" rx="9" ry="6" fill={COW.pinkDeep} />
      {/* muzzle, nostrils and a smile */}
      <ellipse cx="100" cy="121" rx="36" ry="22" fill={COW.pink} {...stroke} />
      <ellipse cx="88" cy="116" rx="4" ry="5.5" fill={COW.nostril} />
      <ellipse cx="112" cy="116" rx="4" ry="5.5" fill={COW.nostril} />
      <path d="M90 130 Q100 138 110 130" fill="none" {...stroke} strokeWidth={2.5} />
    </g>
  )
}

/** A hoof-tipped arm: an oval, rotated about its centre, with a dark tip at the far end. */
function Arm({ x, y, angle }: { x: number; y: number; angle: number }) {
  return (
    <g transform={`rotate(${angle} ${x} ${y})`}>
      <ellipse cx={x} cy={y} rx="11" ry="20" fill={COW.white} {...stroke} />
      <path d={`M${x - 9} ${y - 12} Q${x} ${y - 24} ${x + 9} ${y - 12} Q${x} ${y - 16} ${x - 9} ${y - 12} Z`} fill={COW.hoof} />
    </g>
  )
}

/** The body, the feet and the belly patch, under the head. */
function Body() {
  return (
    <g>
      <ellipse cx="80" cy="209" rx="13" ry="7" fill={COW.hoof} {...stroke} />
      <ellipse cx="120" cy="209" rx="13" ry="7" fill={COW.hoof} {...stroke} />
      <ellipse cx="100" cy="176" rx="52" ry="34" fill={COW.white} {...stroke} />
      <path d="M118 160 Q140 156 144 174 Q146 190 130 192 Q116 190 116 176 Q114 166 118 160 Z" fill={COW.patch} />
      <ellipse cx="96" cy="188" rx="16" ry="9" fill={COW.pink} />
    </g>
  )
}

/** A bracelet of round beads around the raised wrist. */
function Bracelet() {
  const colours = [COW.halo, COW.pinkDeep, COW.leafLight, '#9b7fd1', COW.halo, COW.pinkDeep, COW.leafLight]
  return (
    <g transform="rotate(20 165 124)">
      {colours.map((c, i) => {
        const t = (Math.PI * i) / (colours.length - 1)
        return <circle key={i} cx={165 + 14 * Math.cos(t)} cy={124 + 6 * Math.sin(t)} r="5.5" fill={c} stroke={COW.line} strokeWidth="1.5" />
      })}
    </g>
  )
}

/** Little gold sparkles around a pose. */
function Sparkle({ x, y, s = 1 }: { x: number; y: number; s?: number }) {
  return <path d={`M${x} ${y - 8 * s} L${x + 2.5 * s} ${y - 2.5 * s} L${x + 8 * s} ${y} L${x + 2.5 * s} ${y + 2.5 * s} L${x} ${y + 8 * s} L${x - 2.5 * s} ${y + 2.5 * s} L${x - 8 * s} ${y} L${x - 2.5 * s} ${y - 2.5 * s} Z`} fill={COW.halo} />
}

/** A thought cloud over the right ear, with a crescent moon and a star in it, and the little puffs that lead to it. */
function DreamCloud() {
  return (
    <g transform="translate(-8 4)">
      <circle cx="150" cy="44" r="3.5" fill={COW.white} stroke={COW.line} strokeWidth="2" />
      <circle cx="158" cy="33" r="5" fill={COW.white} stroke={COW.line} strokeWidth="2" />
      <path d="M162 22 Q160 8 174 8 Q180 -2 192 6 Q204 4 202 18 Q208 30 194 32 Q186 40 174 34 Q160 36 162 22 Z" fill={COW.white} stroke={COW.line} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M180 12 A9 9 0 1 0 186 28 A7 7 0 1 1 180 12 Z" fill={COW.haloLight} stroke={COW.halo} strokeWidth="1.5" />
      <Sparkle x={193} y={18} s={0.55} />
    </g>
  )
}

/** What each pose adds: drawn before the head (behind it) and after it (in front). */
const POSES: Record<CowPose, { behind?: ReactNode; front: ReactNode }> = {
  greet: {
    front: (
      <>
        <Arm x={56} y={178} angle={200} />
        <Arm x={160} y={132} angle={35} />
        <path d="M180 104 Q188 112 186 122 M188 98 Q198 108 196 122" fill="none" stroke={COW.halo} strokeWidth="3" strokeLinecap="round" />
      </>
    ),
  },
  bracelet: {
    front: (
      <>
        <Arm x={56} y={178} angle={200} />
        <Arm x={162} y={132} angle={20} />
        <Bracelet />
        <Sparkle x={186} y={110} s={0.9} />
      </>
    ),
  },
  wai: {
    front: (
      <>
        <Arm x={93} y={160} angle={14} />
        <Arm x={107} y={160} angle={-14} />
        <Sparkle x={36} y={140} s={0.8} />
        <Sparkle x={168} y={136} s={0.8} />
      </>
    ),
  },
  dream: {
    front: (
      <>
        <Arm x={56} y={178} angle={200} />
        <Arm x={144} y={178} angle={160} />
        <DreamCloud />
      </>
    ),
  },
}

interface CowProps {
  pose?: CowPose
  /** Width in pixels; the height follows. */
  size?: number
  /** Read out by screen readers. Leave it out when the cow is only decoration. */
  title?: string
  className?: string
}

/** The whole cow in one pose. */
export function Cow({ pose = 'greet', size = 120, title, className }: CowProps) {
  const p = POSES[pose]
  return (
    <svg
      className={`moo-cow${className ? ` ${className}` : ''}`}
      viewBox="0 0 200 222"
      width={size}
      height={Math.round((size * 222) / 200)}
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      data-pose={pose}
    >
      {title && <title>{title}</title>}
      <Halo />
      <Body />
      {p.behind}
      <CowHead />
      {p.front}
    </svg>
  )
}

export const CowGreeting = (props: Omit<CowProps, 'pose'>) => <Cow {...props} pose="greet" />
export const CowBracelet = (props: Omit<CowProps, 'pose'>) => <Cow {...props} pose="bracelet" />
export const CowWai = (props: Omit<CowProps, 'pose'>) => <Cow {...props} pose="wai" />
export const CowDream = (props: Omit<CowProps, 'pose'>) => <Cow {...props} pose="dream" />

/** The head and halo alone, for the header (the same drawing as the app icon). */
export function CowFace({ size = 48, title, className }: Omit<CowProps, 'pose'>) {
  return (
    <svg className={`moo-face${className ? ` ${className}` : ''}`} viewBox="10 14 180 136" width={size} height={Math.round((size * 136) / 180)} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true}>
      {title && <title>{title}</title>}
      <Halo />
      <CowHead />
    </svg>
  )
}
