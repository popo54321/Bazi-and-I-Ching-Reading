// The first page: an old adventure map of the traditions. Each culture is a
// place on the map; tap one to read your chart the way that culture does.
import InstallButton from '../install/InstallButton'
import '../install/install.css'
import type { KeyboardEvent } from 'react'
import { GROUPS, groupText, saveGroupChoice, type GroupId } from '../systems/groups'
import { tr, useLang, type Tr } from '../i18n/lang'
import { usePageArt } from '../systems/pageTheme'
import { activePerson, usePeople } from '../people/people'
import { DEFAULT_FORM } from '../chart/formState'
import './atlas.css'

interface Place {
  group: GroupId
  x: number
  y: number
  /** Label position relative to the pin. */
  lx: number
  ly: number
  title: Tr
  native: Tr
}

const PLACES: Place[] = [
  { group: 'western', x: 160, y: 205, lx: 0, ly: -46, title: { en: 'The West', th: 'ตะวันตก' }, native: { en: 'Astrology · Numerology', th: 'โหราศาสตร์ · เลขศาสตร์' } },
  { group: 'indian', x: 492, y: 405, lx: -10, ly: 58, title: { en: 'India', th: 'อินเดีย' }, native: { en: 'भारत · Jyotish', th: 'भारत · โชฺยติษ' } },
  { group: 'thai', x: 628, y: 420, lx: 16, ly: 62, title: { en: 'Siam', th: 'สยาม' }, native: { en: 'ไทย · โหราศาสตร์' } },
  { group: 'chinese', x: 680, y: 262, lx: -30, ly: -46, title: { en: 'The Middle Kingdom', th: 'แผ่นดินจีน' }, native: { en: '中國 · 八字 紫微 風水' } },
  { group: 'korean', x: 803, y: 262, lx: 10, ly: 60, title: { en: 'Korea', th: 'เกาหลี' }, native: { en: '한국 · 사주' } },
  { group: 'japanese', x: 892, y: 232, lx: 18, ly: -50, title: { en: 'Japan', th: 'ญี่ปุ่น' }, native: { en: '日本 · 九星' } },
]

/** The red travel line, through the places in order of the dashes. */
const ROUTE =
  'M160 205 Q 300 260 400 330 T 492 405 Q 560 450 628 420 Q 640 330 680 262 Q 740 230 803 262 Q 850 215 892 232'

const LAND =
  'M72 248 Q 58 205 66 176 Q 86 150 112 152 Q 104 128 126 112 Q 150 86 176 92 Q 172 60 204 46 Q 236 36 250 62 ' +
  'Q 300 52 360 56 Q 460 40 560 52 Q 680 38 780 54 Q 880 50 934 78 Q 952 110 926 128 Q 896 140 884 168 ' +
  'Q 860 188 836 196 Q 824 214 820 236 Q 818 268 806 292 Q 792 300 786 288 Q 784 262 792 236 Q 776 232 764 246 ' +
  'Q 774 270 768 296 Q 760 330 740 352 Q 716 380 700 398 Q 702 432 690 458 Q 676 494 664 524 Q 654 530 650 512 ' +
  'Q 652 482 640 462 Q 632 440 622 430 Q 608 440 600 452 Q 590 420 588 392 Q 570 372 552 358 Q 540 388 532 420 ' +
  'Q 516 462 500 494 Q 490 498 484 482 Q 470 446 462 410 Q 456 380 448 352 Q 420 344 396 346 Q 370 352 350 372 ' +
  'Q 330 400 312 412 Q 300 380 290 350 Q 282 330 262 318 Q 240 300 220 296 Q 196 290 172 286 Q 150 282 128 276 ' +
  'Q 100 272 72 248 Z'

const JAPAN = 'M872 196 Q 888 178 900 186 Q 912 210 902 242 Q 890 272 872 296 Q 858 316 846 318 Q 838 306 850 292 Q 868 262 874 232 Q 876 212 872 196 Z'
const BRITAIN = 'M92 102 Q 104 86 112 96 Q 118 116 108 132 Q 96 138 92 126 Q 88 114 92 102 Z'
const LANKA = 'M512 500 Q 522 496 524 510 Q 520 524 512 520 Q 506 510 512 500 Z'
const TAIWAN = 'M758 352 Q 766 346 768 358 Q 764 372 758 368 Q 754 360 758 352 Z'
const ISLE = 'M300 520 Q 318 494 350 500 Q 382 498 392 522 Q 396 548 370 560 Q 338 572 314 560 Q 290 546 300 520 Z'

const MOUNTAINS: [number, number][] = [
  [520, 210], [545, 200], [570, 214], [596, 206], [560, 236], [430, 150], [455, 142], [300, 170], [250, 196], [700, 140], [730, 150],
]

const go = (fn: () => void) => (e: KeyboardEvent) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault()
    fn()
  }
}

export interface AtlasLink {
  id: string
  label: string
  note: string
  icon: string
}

export default function AtlasHome({ links, onGo }: { links: AtlasLink[]; onGo: (tab: string) => void }) {
  usePageArt(null)
  const [lang] = useLang()
  const t = (x: Tr) => tr(x, lang)
  const s = usePeople()
  const person = activePerson(s)
  const hasPerson = JSON.stringify(person.form) !== JSON.stringify(DEFAULT_FORM)
  const name = person.form.name.trim()
  const openGroup = (g: GroupId) => {
    saveGroupChoice(g)
    onGo('read')
  }
  const oracle = links.find((l) => l.id === 'fortune')

  return (
    <div className="atlas">
      <div className="atlas-intro">
        <p className="atlas-kicker">{t({ en: 'An atlas of fate', th: 'แผนที่แห่งชะตา' })}</p>
        <p>
          {hasPerson
            ? t({
                en: `Choose where to travel${name ? `, ${name}` : ''}. Each land reads your birth the way its own masters do.`,
                th: `${name ? `${name} ` : ''}เลือกดินแดนที่อยากไป แต่ละแห่งอ่านดวงของคุณตามแบบที่ครูของที่นั่นอ่าน`,
              })
            : t({
                en: 'Start by giving your birth details, then choose a land on the map to read your chart its way.',
                th: 'เริ่มจากใส่ข้อมูลวันเกิด แล้วเลือกดินแดนบนแผนที่ เพื่ออ่านดวงตามแบบของที่นั่น',
              })}
        </p>
        <p className="atlas-fun small">
          {t({
            en: 'For entertainment only: these are the old arts’ own rules, worked out for you. They cannot tell what will happen.',
            th: 'เพื่อความบันเทิงเท่านั้น ทุกอย่างคำนวณจากกฎของศาสตร์ดั้งเดิม แต่บอกไม่ได้ว่าอะไรจะเกิดขึ้นจริง',
          })}
        </p>
        {!hasPerson && (
          <button className="btn" onClick={() => onGo('people')}>
            {t({ en: 'Enter birth details', th: 'ใส่ข้อมูลวันเกิด' })}
          </button>
        )}
        <InstallButton />
      </div>

      <div className="atlas-map-wrap">
        <svg className="atlas-map" viewBox="0 0 1000 640" role="img" aria-labelledby="atlas-title">
          <title id="atlas-title">
            {t({
              en: 'Map of the traditions: the West, India, Siam, the Middle Kingdom, Korea and Japan',
              th: 'แผนที่สายศาสตร์ ตะวันตก อินเดีย สยาม แผ่นดินจีน เกาหลี และญี่ปุ่น',
            })}
          </title>
          <defs>
            <radialGradient id="paper" cx="50%" cy="45%" r="75%">
              <stop offset="0" stopColor="#f6e7c4" />
              <stop offset="0.7" stopColor="#ead39f" />
              <stop offset="1" stopColor="#c99a5b" />
            </radialGradient>
            <filter id="rough" x="-5%" y="-5%" width="110%" height="110%">
              <feTurbulence type="fractalNoise" baseFrequency="0.035" numOctaves="3" seed="7" />
              <feDisplacementMap in="SourceGraphic" scale="9" />
            </filter>
            <filter id="grain">
              <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="n" />
              <feColorMatrix in="n" type="matrix" values="0 0 0 0 0.35  0 0 0 0 0.22  0 0 0 0 0.08  0 0 0 0.16 0" />
              <feComposite in2="SourceGraphic" operator="in" />
            </filter>
            <pattern id="sea-lines" width="22" height="12" patternUnits="userSpaceOnUse">
              <path d="M0 8 Q 5.5 3 11 8 T 22 8" fill="none" stroke="#8a6a3c" strokeOpacity="0.28" strokeWidth="1" />
            </pattern>
          </defs>

          {/* Paper, stains and the sea */}
          <rect x="6" y="6" width="988" height="628" rx="14" fill="url(#paper)" filter="url(#rough)" />
          <rect x="6" y="6" width="988" height="628" rx="14" fill="url(#sea-lines)" filter="url(#rough)" />
          <circle cx="880" cy="560" r="70" fill="#8a5a2b" opacity="0.08" />
          <circle cx="90" cy="70" r="46" fill="#8a5a2b" opacity="0.07" />

          {/* Grid of the old charts */}
          <g className="atlas-grid">
            {[160, 320, 480, 640, 800].map((x) => <line key={x} x1={x} y1="20" x2={x} y2="620" />)}
            {[160, 320, 480].map((y) => <line key={y} x1="20" y1={y} x2="980" y2={y} />)}
          </g>

          {/* Land */}
          <g className="atlas-land" filter="url(#rough)">
            {[LAND, JAPAN, BRITAIN, LANKA, TAIWAN].map((d) => (
              <path key={d.slice(0, 12)} d={d} />
            ))}
          </g>
          <g className="atlas-coast" filter="url(#rough)">
            {[LAND, JAPAN, BRITAIN].map((d) => (
              <path key={d.slice(0, 12)} d={d} transform="translate(0 6)" />
            ))}
          </g>
          <g className="atlas-mountains">
            {MOUNTAINS.map(([x, y]) => (
              <path key={`${x}-${y}`} d={`M${x - 12} ${y + 8} L${x} ${y - 10} L${x + 12} ${y + 8}`} />
            ))}
          </g>

          {/* Oracle Isle: the fortune-telling arts */}
          <g
            className={`atlas-place atlas-isle${oracle ? '' : ' disabled'}`}
            role={oracle ? 'button' : undefined}
            tabIndex={oracle ? 0 : undefined}
            aria-label={oracle ? t({ en: 'Oracle Isle: fortune telling', th: 'เกาะเสี่ยงทาย: ศาสตร์เสี่ยงทาย' }) : undefined}
            onClick={oracle ? () => onGo('fortune') : undefined}
            onKeyDown={oracle ? go(() => onGo('fortune')) : undefined}
          >
            <path d={ISLE} className="atlas-island" filter="url(#rough)" />
            <text x="346" y="536" className="atlas-isle-mark">☯</text>
            <text x="346" y="596" className="atlas-label-title">{t({ en: 'Oracle Isle', th: 'เกาะเสี่ยงทาย' })}</text>
            <text x="346" y="618" className="atlas-label-native">{t({ en: 'Fortune telling 易', th: 'เสี่ยงทาย 易' })}</text>
          </g>

          {/* Sea legends */}
          <text x="250" y="470" className="atlas-sea">{t({ en: 'Mare Fortunae', th: 'ทะเลโชคชะตา' })}</text>
          <text x="760" y="470" className="atlas-sea">{t({ en: 'Sea of Heaven 天海', th: 'ทะเลสวรรค์ 天海' })}</text>
          <text x="560" y="600" className="atlas-sea small">{t({ en: 'here the stars are read', th: 'ที่นี่มีคนอ่านดวงดาว' })}</text>

          {/* The route */}
          <path d={ROUTE} className="atlas-route" />

          {/* Places */}
          {PLACES.map((p) => {
            const g = groupText(GROUPS.find((x) => x.id === p.group)!, lang)
            return (
              <g
                key={p.group}
                className="atlas-place"
                role="button"
                tabIndex={0}
                aria-label={t({ en: `${p.title.en}: ${g.name} readings`, th: `${t(p.title)}: อ่านดวงแบบ${g.name}` })}
                onClick={() => openGroup(p.group)}
                onKeyDown={go(() => openGroup(p.group))}
              >
                <circle cx={p.x} cy={p.y} r="34" className="atlas-hit" />
                <path d={`M${p.x - 9} ${p.y - 9} L${p.x + 9} ${p.y + 9} M${p.x + 9} ${p.y - 9} L${p.x - 9} ${p.y + 9}`} className="atlas-x" />
                <g transform={`translate(${p.x + p.lx} ${p.y + p.ly})`}>
                  <rect x="-92" y="-22" width="184" height="44" rx="4" className="atlas-banner" />
                  <text y="-3" className="atlas-label-title">{t(p.title)}</text>
                  <text y="14" className="atlas-label-native">{t(p.native)}</text>
                </g>
              </g>
            )
          })}

          {/* Compass rose */}
          <g className="atlas-compass" transform="translate(118 520)">
            <circle r="74" className="ring" />
            <circle r="62" className="ring thin" />
            {Array.from({ length: 32 }, (_, i) => (
              <line key={i} y1="-62" y2={i % 4 === 0 ? -52 : -57} transform={`rotate(${i * 11.25})`} className="tick" />
            ))}
            <g className="points-minor">
              {[45, 135, 225, 315].map((a) => (
                <path key={a} d="M0 -46 L8 0 L0 8 L-8 0 Z" transform={`rotate(${a})`} />
              ))}
            </g>
            <g className="points-major">
              {[0, 90, 180, 270].map((a) => (
                <g key={a} transform={`rotate(${a})`}>
                  <path d="M0 -70 L10 0 L0 0 Z" className="dark" />
                  <path d="M0 -70 L-10 0 L0 0 Z" className={a === 0 ? 'north' : 'light'} />
                </g>
              ))}
            </g>
            <circle r="6" className="hub" />
            <text y="-80" className="dir">N 北</text>
            <text x="86" y="5" className="dir">E</text>
            <text y="94" className="dir">S</text>
            <text x="-86" y="5" className="dir">W</text>
          </g>

          {/* Title cartouche */}
          <g className="atlas-cartouche" transform="translate(500 92)">
            <rect x="-150" y="-40" width="300" height="70" rx="6" />
            <rect x="-142" y="-32" width="284" height="54" rx="3" className="inner" />
            <text y="-6" className="atlas-title">Destiny Atlas</text>
            <text y="14" className="atlas-sub">{t({ en: 'charts of fate from six traditions', th: 'ดวงชะตาจากหกสายศาสตร์' })}</text>
          </g>

          <rect x="6" y="6" width="988" height="628" rx="14" filter="url(#grain)" fill="#000" opacity="0.6" pointerEvents="none" />
        </svg>
      </div>

      <div className="atlas-places">
        {PLACES.map((p) => (
          <button key={p.group} className="atlas-place-btn" onClick={() => openGroup(p.group)}>
            <strong>{t(p.title)}</strong>
            <span>{t(p.native)}</span>
          </button>
        ))}
      </div>

      {links.length > 0 && (
        <>
          <h2 className="atlas-h">{t({ en: 'Where to next', th: 'ไปไหนต่อดี' })}</h2>
          <div className="atlas-links">
            {links.map((l) => (
              <button key={l.id} className="atlas-link card" onClick={() => onGo(l.id)}>
                <span className="atlas-link-icon" aria-hidden="true">
                  {l.icon}
                </span>
                <span>
                  <strong>{l.label}</strong>
                  <span className="small muted">{l.note}</span>
                </span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
