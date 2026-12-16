import { useState } from 'react'
import type { DayResult } from '../../calendar/gooddays/finder.ts'
import { splitTopics, withTopics } from '../../calendar/gooddays/agree.ts'
import type { DayCtx } from '../../calendar/gooddays/types.ts'
import { AGREE_WORDS, type TraditionId } from '../../core/agree/index.ts'
import { AgreeHeadline, AgreeRows, VerdictBadge } from '../../shared/agree/AgreeBlock.tsx'
import { dayRows, daySentence } from '../../shared/agree/rows.ts'
import { memoBy } from '../../shared/agree/memo.ts'
import { familyOf, groupOfArt } from '../../systems/groups.ts'
import { tr, type Lang } from '../../i18n/lang.ts'
import { WEEKDAY_TH } from '../../calendar/words.th.ts'
import ArtBlock from './ArtBlock.tsx'
import { GD_GROUPS, WEEK, artInGroup, artName, gradeWord } from './choices.ts'
import { GOODDAYS_PAGE_WORDS as W } from './words.ts'
import { pick as pickWords } from '../../i18n/lang.ts'

const MARK: Record<string, string> = { Excellent: '★', Good: '✓', Fair: '·', Avoid: '✗' }

/** One day in the list: its grade, each art's mark and, opened, each art's reasons and hours. */
export default function DayCard({ d, all, waking, picked, onPick, lang, ctx, own }: { d: DayResult; all: boolean; waking: boolean; picked: boolean; onPick: () => void; lang: Lang; ctx: DayCtx; own: TraditionId | null }) {
  const byGroup = GD_GROUPS.map((g) => ({ g, arts: d.arts.filter((a) => familyOf(groupOfArt(a.art)).id === g.id) })).filter((x) => x.arts.length)
  const [open, setOpen] = useState(false)
  // The topics the purpose does not cover, for the "split on love" line: read once per shown day.
  const ag = d.together ? memoBy(d.together, `topics|${own}`, () => withTopics(d.together!, ctx, d.arts, { own })) : null
  const splitOn = ag && ag.purpose ? splitTopics(ag) : []
  const aw = AGREE_WORDS[lang === 'th' ? 'th' : 'en']
  return (
    <div className={`good-day grade-${d.grade.toLowerCase()}`}>
      <div className="gd-head" onClick={() => all && setOpen(!open)}>
        <label className="gd-pick" title={pickWords(W, lang).tickToAdd} onClick={(e) => e.stopPropagation()}>
          <input type="checkbox" checked={picked} onChange={onPick} aria-label={pickWords(W, lang).addToTheCalendar(d.iso)} />
        </label>
        <span className="gd-date">
          {d.iso} <span className="muted">{lang === 'th' ? WEEKDAY_TH[WEEK[d.weekday]] : WEEK[d.weekday]}</span>
        </span>
        {ag ? <VerdictBadge v={ag.head.verdict} lang={lang} /> : <span className={`grade ${d.grade.toLowerCase()}`}>{gradeWord(d.grade, lang)}</span>}
        {ag ? (
          <span className="small muted">
            {ag.head.total > 0 && ag.head.verdict !== 'split' ? aw.agreeCount(ag.head.agree, ag.head.total) : ''}
            {splitOn.length > 0 && <span className="gd-split-on"> · {aw.splitOn(splitOn.map((t) => aw.topicIn[t]))}</span>}
          </span>
        ) : all ? (
          <span className="small muted">
            {tr(
              {
                en: `${d.agree} of ${d.arts.length} arts say good${d.against ? `, ${d.against} say avoid` : ''}`,
                th: `${d.agree} จาก ${d.arts.length} ศาสตร์ว่าดี${d.against ? ` อีก ${d.against} ศาสตร์ว่าควรเลี่ยง` : ''}`,
              },
              lang,
            )}
          </span>
        ) : (
          <span className="small muted">
            {pickWords(W, lang).score} {d.score > -50 ? d.score : '–'}
          </span>
        )}
      </div>
      {all ? (
        <>
          {ag &&
            (open ? (
              <AgreeHeadline r={ag.head} sentence={daySentence(ag, lang)} lang={lang} />
            ) : (
              // Closed, one line: the sentence, and the firm rule flagged (opened, it is spelt out).
              <p className="small agree-card-line">
                {daySentence(ag, lang)}
                {ag.head.firm.length > 0 && <span className="agree-row-firm-inline"> ⚠ {aw.firmHead}</span>}
              </p>
            ))}
          <div className="gd-chips">
            {byGroup.map(({ g, arts }) => (
              <span key={g.id} className="gd-chip-group">
                {arts.length > 1 && <span className="gd-chip-culture small muted">{tr(g.name, lang)}</span>}
                {arts.map((a) => (
                  <span key={a.art} className={`gd-chip ${a.grade.toLowerCase()}`} title={`${artName(a.art, lang)}: ${gradeWord(a.grade, lang)}`}>
                    {arts.length > 1 ? artInGroup(a.art, lang) : tr(g.name, lang)} <b>{MARK[a.grade]}</b>
                  </span>
                ))}
              </span>
            ))}
          </div>
          <button className="link-btn small" onClick={() => setOpen(!open)}>
            {open
              ? pickWords(W, lang).hideEachArtS
              : pickWords(W, lang).showEachArtS}
          </button>
          {open && ag && <AgreeRows rows={dayRows(ag, lang)} lang={lang} />}
          {open &&
            byGroup.map(({ g, arts }) => (
              <div key={g.id} className="gd-culture">
                {byGroup.length > 1 && (
                  <h4 className="gd-culture-name">
                    {tr(g.name, lang)} {g.native !== g.name.en && <span className="small muted">{g.native}</span>}
                  </h4>
                )}
                {arts.map((a) => (
                  <ArtBlock key={a.art} a={a} iso={d.iso} showName waking={waking} lang={lang} />
                ))}
              </div>
            ))}
        </>
      ) : (
        <ArtBlock a={d.arts[0]} iso={d.iso} showName={false} waking={waking} lang={lang} />
      )}
    </div>
  )
}
