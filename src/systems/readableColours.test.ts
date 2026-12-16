// Readable colours, the fast check (Po, 16 December 2026: "Some text colour hard
// to read. Make sure this never happened again"). It reads the style sheets and
// checks the colours they give text against the colours they put behind it, for
// the atlas look and every art's theme: 4.5:1 or better (WCAG 2.1 AA). The full
// check, which looks at every page in a real browser, is `npm run contrast`
// (scripts/contrast.ts); HANDOVER.md, "Readable colours".
import { describe, expect, it } from 'vitest'
import { ATLAS, THEMES, contrast, mix, type ArtTheme } from './themes.ts'

// Every style sheet under src/, read from disk (a CSS import gives no text in tests). The
// module name is in a variable so the app's own types stay browser-only.
const fsName = 'node:fs'
const fs = (await import(/* @vite-ignore */ fsName)) as { readFileSync(p: URL, e: 'utf8'): string; readdirSync(p: URL, o: { recursive: true }): string[] }
const SRC = new URL('../', import.meta.url)
const sheets: Record<string, string> = Object.fromEntries(
  fs.readdirSync(SRC, { recursive: true }).filter((f) => f.endsWith('.css')).map((f) => ['../' + f.replaceAll('\\', '/'), fs.readFileSync(new URL(f, SRC), 'utf8')]),
)
const indexCss = sheets['../index.css']

/** The colours set on :root in index.css (--text, --muted, the five elements and the rest). */
const ROOT: Record<string, string> = {}
for (const m of (/:root\s*\{([^}]*)\}/.exec(indexCss)?.[1] ?? '').matchAll(/(--[\w-]+):\s*(#[0-9a-f]{6})\b/gi)) ROOT[m[1]] = m[2].toLowerCase()

const LOOKS: [string, ArtTheme][] = [['atlas', ATLAS], ...Object.entries(THEMES)]
/** A theme's colours under the names the style sheets use (themeStyle in themes.ts). */
const vars = (t: ArtTheme): Record<string, string> => ({ ...ROOT, '--accent': t.accent, '--gold': t.accent2, '--accent3': t.accent3, '--bg': t.paper, '--card': t.card, '--border': t.border, '--heading': t.heading })

const long = (h: string) => (h.length === 4 ? '#' + [...h.slice(1)].map((c) => c + c).join('') : h).toLowerCase()
const NAMED: Record<string, string> = { '#fff': '#ffffff', white: '#ffffff', '#000': '#000000', black: '#000000' }

/** A CSS colour as #rrggbb with these variables, or null when it cannot be known here (transparent, inherit, rgb() with alpha …). */
function resolve(v: string, vs: Record<string, string>): string | null {
  v = v.trim().replace(/\s*!important$/, '')
  if (NAMED[v]) return NAMED[v]
  if (/^#[0-9a-f]{3}$|^#[0-9a-f]{6}$/i.test(v)) return long(v)
  const varM = /^var\((--[\w-]+)(?:,\s*(.+))?\)$/.exec(v)
  if (varM) return vs[varM[1]] ?? (varM[2] ? resolve(varM[2], vs) : null)
  const mixM = /^color-mix\(in srgb,\s*(.+?)\s+(\d+)%,\s*(.+)\)$/.exec(v)
  if (mixM) {
    const [a, b] = [resolve(mixM[1], vs), resolve(mixM[3], vs)]
    return a && b ? mix(a, b, Number(mixM[2]) / 100) : null
  }
  return null
}

interface Rule { file: string; selector: string; color?: string; background?: string }
/** Every plain rule of every style sheet, with its text colour and its background colour. */
const RULES: Rule[] = Object.entries(sheets).flatMap(([file, css]) =>
  [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map(([, selector, body]) => {
    const get = (prop: string) => new RegExp(`(?:^|;)\\s*${prop}\\s*:\\s*([^;]+)`).exec(body)?.[1]
    const bg = get('background-color') ?? get('background')
    return { file: file.replace('../', 'src/'), selector: selector.trim().replace(/\s+/g, ' '), color: get('color'), background: bg && /gradient|url\(/.test(bg) ? undefined : bg }
  }),
)

describe('readable colours', () => {
  it('finds the colours on :root', () => {
    for (const k of ['--text', '--muted', '--wood', '--fire', '--earth', '--metal', '--water']) expect(ROOT[k], k).toMatch(/^#[0-9a-f]{6}$/)
  })

  // Text colours used anywhere, on the paper and the cards of every look, and on the
  // light tinted cells the style sheets paint without choosing their text colour (good
  // and bad days, chosen cells …), so any text may sit on them. The border colour is for
  // lines and empty bars, not for text, and is left out.
  const lightBackgrounds = [
    ...new Set(
      RULES.filter((r) => !r.color && !r.selector.includes('::'))
        .map((r) => r.background && resolve(r.background, ROOT))
        .filter((c): c is string => !!c && c !== ROOT['--border'] && contrast(c, '#000000') > 13),
    ),
  ]
  const TEXT_TOKENS = ['--text', '--muted', '--wood', '--fire', '--earth', '--metal', '--water']
  for (const [id, t] of LOOKS) {
    it(`text colours read on ${id}'s paper, cards and tinted cells`, () => {
      const vs = vars(t)
      const bad: string[] = []
      const goldText = mix(t.accent2, '#000000', 0.7) // gold as text: color-mix(in srgb, var(--gold) 70%, #000)
      const texts: [string, string][] = [...TEXT_TOKENS.map((k): [string, string] => [k, vs[k]]), ['--heading', t.heading], ['--accent', t.accent], ['gold as text', goldText]]
      for (const [name, fg] of texts)
        for (const bg of [t.paper, t.card, ...lightBackgrounds]) {
          const r = contrast(fg, bg)
          if (r < 4.5) bad.push(`${name} ${fg} on ${bg}: ${r.toFixed(2)}`)
        }
      expect(bad).toEqual([])
    })
  }

  it('every rule that sets both a text colour and a background reaches 4.5:1, in every look', () => {
    const bad: string[] = []
    for (const r of RULES) {
      if (!r.color || !r.background) continue
      for (const [id, t] of LOOKS) {
        const [fg, bg] = [resolve(r.color, vars(t)), resolve(r.background, vars(t))]
        if (!fg || !bg) continue
        const ratio = contrast(fg, bg)
        if (ratio < 4.5) bad.push(`${r.file}: ${r.selector} (${id}) ${fg} on ${bg}: ${ratio.toFixed(2)}`)
      }
    }
    expect([...new Set(bad)]).toEqual([])
  })

  it('every text colour set on its own reads on the paper and cards of every look', () => {
    const bad: string[] = []
    for (const r of RULES) {
      // Ornaments drawn with ::before and ::after (✦, ❀, ❦) are decoration, not words.
      if (!r.color || r.background || r.selector.includes('::')) continue
      // Light text belongs on a dark fill set by another rule; those pairs are checked above.
      const light = resolve(r.color, ROOT)
      if (!light || contrast(light, '#ffffff') < 3) continue
      for (const [id, t] of LOOKS) {
        const fg = resolve(r.color, vars(t))
        if (!fg) continue
        for (const bg of [t.paper, t.card]) {
          const ratio = contrast(fg, bg)
          if (ratio < 4.5) bad.push(`${r.file}: ${r.selector} (${id}) ${fg} on ${bg}: ${ratio.toFixed(2)}`)
        }
      }
    }
    expect([...new Set(bad)]).toEqual([])
  })

  // See-through text was the cause of most faint text: a colour that passes, then made
  // 55% transparent. Make minor text smaller or lighter in weight instead. Opacity is
  // fine on disabled controls and on lines and shapes with no words in them.
  it('no style sheet makes text see-through', () => {
    const allowed = /:disabled|\.disabled|\.locked|\b(path|line)\b|atlas-route/
    const bad: string[] = []
    for (const [file, css] of Object.entries(sheets))
      for (const [, selector, decls] of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
        const m = /(?:^|;)\s*opacity\s*:\s*([\d.]+)/.exec(decls)
        if (m && Number(m[1]) < 1 && !allowed.test(selector)) bad.push(`${file.replace('../', 'src/')}: ${selector.trim()} (opacity ${m[1]})`)
      }
    expect(bad).toEqual([])
  })
})
