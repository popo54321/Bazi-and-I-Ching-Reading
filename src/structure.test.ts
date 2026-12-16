// Guards for the folder layout (step 12): which folders may import which.
// - Pages (src/pages/) reach an art only through the registry files at the top of src/arts/
//   (registry.ts, views.ts, personData.ts and the rest), never a file inside an art's own folder.
// - Shared blocks (src/core/) stand on their own: nothing from src/pages/, src/arts/ or src/sections/.
// Tests are left out: they may check an art's own files against the shared blocks.
// Import loops are caught by oxlint's import/no-cycle rule (.oxlintrc.json).
import { describe, expect, it } from 'vitest'

// The text of every source file under pages/ and core/, keyed by its path from here ('./pages/…').
const glob = (files: Record<string, string>) => Object.entries(files).filter(([f]) => !/\.test\.tsx?$/.test(f))
const PAGES = glob(import.meta.glob<string>('./pages/**/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true }))
const CORE = glob(import.meta.glob<string>('./core/**/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true }))

const IMPORT = /(?:\bfrom|\bimport|\bimport\s*\()\s*['"](\.{1,2}\/[^'"]+)['"]/g

/** A relative import from `file`, as the folders under src/ it points to. */
function target(file: string, spec: string): string[] {
  const parts = file.split('/').slice(1, -1)
  for (const s of spec.split('/')) {
    if (s === '..') parts.pop()
    else if (s !== '.') parts.push(s)
  }
  return parts
}

function breaks(files: [string, string][], bad: (parts: string[]) => boolean): string[] {
  return files.flatMap(([file, text]) =>
    [...text.matchAll(IMPORT)]
      .filter((m) => bad(target(file, m[1])))
      .map((m) => `${file.slice(2)} imports ${m[1]}`),
  )
}

/** A file inside one art's folder (src/arts/<id>/…), not a registry file at the top of src/arts/. */
const insideAnArt = (parts: string[]) => parts[0] === 'arts' && parts.length > 2

describe('folder layout', () => {
  it('finds the source files', () => {
    expect(PAGES.length).toBeGreaterThan(20)
    expect(CORE.length).toBeGreaterThan(20)
  })

  it('pages reach the arts only through the registry files', () => {
    expect(breaks(PAGES, insideAnArt)).toEqual([])
  })

  it('shared blocks import nothing from pages, arts or sections', () => {
    expect(breaks(CORE, (p) => ['pages', 'arts', 'sections'].includes(p[0]))).toEqual([])
  })
})
