// Shared checks for the plain-words tests of the Thai, Vedic and Western chart cards.

/** Table cells whose text, once the small grey term notes are taken out, is empty or still uses an art term. */
export function jargonCells(html: string, terms: string[]): string[] {
  const bad: string[] = []
  for (const m of html.matchAll(/<t([dh])[^>]*>([\s\S]*?)<\/t\1>/g)) {
    const inner = m[2]
    const all = inner.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()
    if (!all || all === '–') continue
    const plain = inner
      .replace(/<span class="small muted(?: plain-term)?">[\s\S]*?<\/span>/g, '')
      .replace(/<[^>]+>/g, '')
      .replace(/\s+/g, ' ')
      .trim()
    const word = plain.toLowerCase()
    if (!plain || terms.some((t) => word.includes(t.toLowerCase()))) bad.push(all)
  }
  return bad
}

export const TERMS_EN = ['lagna', 'nakshatra', 'dasha', 'pada', 'graha', 'bhava', 'navamsa', 'house', 'exalted', 'debilitated', 'retrograde', 'domicile', 'detriment', 'ascendant', 'midheaven']
export const TERMS_TH = ['ลัคนา', 'ภพ', 'เรือนที่', 'ฤกษ์', 'บาท', 'อุจ', 'นิจ', 'เกษตร', 'พักร์', 'กาลกิณี', 'ทักษา', 'ตนุเศษ', 'ทศา']
