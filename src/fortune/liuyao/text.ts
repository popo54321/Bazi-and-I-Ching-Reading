// The 六爻 cast as plain text, and the words for its verdict.
import type { YaoCast, YaoJudgement } from './liuyao'

export const TONE_WORD = { good: 'Leans good', mixed: 'Mixed', poor: 'Leans poor' }

/** The whole cast as plain text, for copying into a chat. */
export function yaoText(c: YaoCast, j: YaoJudgement, question?: string): string {
  const out = [`六爻 cast${question ? `: ${question}` : ''}`, `${c.label}; void ${c.voids.join('')}`, `${c.main.fullZh} (${c.palace.zh} palace, ${c.stage})${c.changed ? ` → ${c.changed.fullZh}` : ', no moving lines'}`, '']
  for (const l of [...c.lines].reverse()) {
    out.push(
      `${l.pos} ${l.spirit} ${l.relative} ${l.stem}${l.branch} ${l.element}${l.yang ? ' ⚊' : ' ⚋'}${l.moving ? (l.yang ? ' ○' : ' ×') : ''}${l.world ? ' 世' : ''}${l.response ? ' 應' : ''}${l.void ? ' 空' : ''}${l.changed ? ` → ${l.changed.relative} ${l.changed.stem}${l.changed.branch}` : ''}`,
    )
  }
  out.push('', `Question: ${j.topic.en}; key line ${j.topic.use} (${j.topic.why}).`, ...j.points.map((p) => `${p.weight > 0 ? '+' : p.weight < 0 ? '−' : '·'} ${p.text}`), `Overall: ${TONE_WORD[j.tone]}.`)
  return out.join('\n')
}

