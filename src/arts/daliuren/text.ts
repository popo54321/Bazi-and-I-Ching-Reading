// The 大六壬 board as plain text, for copying into a chat.
import { GENERAL_EN, METHOD_EN, leaning, type LiurenChart } from './daliuren.ts'
import { ORACLE_TONE_WORD } from '../../core/tone/index.ts'

export function liurenText(c: LiurenChart, question?: string): string {
  const l = leaning(c)
  return [
    `大六壬${question ? `: ${question}` : ''}`,
    c.label || `${c.day.stem}${c.day.branch}日 ${c.hour}時, general ${c.general}`,
    `${c.daytime ? 'Daytime' : 'Night-time'} noble; void ${c.voids.join('')}`,
    `Four lessons: ${c.lessons.map((x) => `${x.n}) ${x.upper} over ${x.lower} (${x.rel})`).join('; ')}`,
    `Method: ${c.method}${c.also.length ? ` (also ${c.also.join(', ')})` : ''}. ${METHOD_EN[c.method]}`,
    `Three transmissions: ${c.transmissions.map((t) => `${t.stem ?? '–'}${t.branch} ${t.general} ${GENERAL_EN[t.general].en} ${t.kin}${t.void ? ' void' : ''}`).join(' → ')}`,
    ...l.points.map((p) => `${p.weight > 0 ? '+' : p.weight < 0 ? '−' : '·'} ${p.text}`),
    `Overall: ${ORACLE_TONE_WORD[l.tone].en}.`,
  ].join('\n')
}
