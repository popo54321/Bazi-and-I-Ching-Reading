import { fmtDeg } from '../../astro/ephemeris.ts'
import type { WesternChart } from './western.ts'

export const label = (k: string) => (k === 'Node' ? 'North Node' : k === 'Lilith' ? 'Lilith' : k)

export function westernText(c: WesternChart, name?: string): string {
  const lines = [`Western natal chart (tropical${c.houseSystem ? `, ${c.houseSystem} houses` : ''})${name ? ` for ${name}` : ''}`, `Birth (UTC): ${c.utc.toISOString().slice(0, 16).replace('T', ' ')}`]
  if (c.asc) lines.push(`Ascendant ${fmtDeg(c.asc)}; Midheaven ${fmtDeg(c.mc!)}`)
  for (const p of c.planets) lines.push(`${label(p.key)}: ${fmtDeg(p)}${p.retrograde && p.key !== 'Node' ? ' R' : ''}${p.house ? `, house ${p.house}` : ''}${p.dignity ? `, ${p.dignity}` : ''}`)
  if (c.cusps) lines.push('House cusps: ' + c.cusps.map((x, i) => `${i + 1} ${Math.floor(x % 30)}° ${['Ari', 'Tau', 'Gem', 'Can', 'Leo', 'Vir', 'Lib', 'Sco', 'Sag', 'Cap', 'Aqu', 'Pis'][Math.floor(x / 30)]}`).join(', '))
  lines.push('Aspects: ' + c.aspects.map((a) => `${label(a.a)} ${a.name} ${label(a.b)} (${a.orb}°)`).join('; '))
  return lines.join('\n')
}

