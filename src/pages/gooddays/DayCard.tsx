import { useState } from 'react'
import type { DayResult } from '../../calendar/gooddays/finder'
import { familyOf, groupOfArt } from '../../systems/groups'
import { tr, type Lang } from '../../i18n/lang'
import { WEEKDAY_TH } from '../../calendar/words.th'
import ArtBlock from './ArtBlock'
import { GD_GROUPS, WEEK, artInGroup, artName, gradeWord } from './choices'

const MARK: Record<string, string> = { Excellent: '★', Good: '✓', Fair: '·', Avoid: '✗' }

/** One day in the list: its grade, each art's mark and, opened, each art's reasons and hours. */
export default function DayCard({ d, all, waking, picked, onPick, lang }: { d: DayResult; all: boolean; waking: boolean; picked: boolean; onPick: () => void; lang: Lang }) {
  const byGroup = GD_GROUPS.map((g) => ({ g, arts: d.arts.filter((a) => familyOf(groupOfArt(a.art)).id === g.id) })).filter((x) => x.arts.length)
  const [open, setOpen] = useState(false)
  return (
    <div className={`good-day grade-${d.grade.toLowerCase()}`}>
      <div className="gd-head" onClick={() => all && setOpen(!open)}>
        <label className="gd-pick" title={tr({ en: 'Tick to add this day to the calendar file', th: 'ติ๊กเพื่อใส่วันนี้ในไฟล์ปฏิทิน' }, lang)} onClick={(e) => e.stopPropagation()}>
          <input type="checkbox" checked={picked} onChange={onPick} aria-label={tr({ en: `Add ${d.iso} to the calendar file`, th: `ใส่วันที่ ${d.iso} ในไฟล์ปฏิทิน` }, lang)} />
        </label>
        <span className="gd-date">
          {d.iso} <span className="muted">{lang === 'th' ? WEEKDAY_TH[WEEK[d.weekday]] : WEEK[d.weekday]}</span>
        </span>
        <span className={`grade ${d.grade.toLowerCase()}`}>{gradeWord(d.grade, lang)}</span>
        {all ? (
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
            {tr({ en: 'score', th: 'คะแนน' }, lang)} {d.score > -50 ? d.score : '–'}
          </span>
        )}
      </div>
      {all ? (
        <>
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
              ? tr({ en: 'Hide each art’s reasons and times', th: 'ซ่อนเหตุผลและเวลาของแต่ละศาสตร์' }, lang)
              : tr({ en: 'Show each art’s reasons and good times', th: 'ดูเหตุผลและเวลาดีของแต่ละศาสตร์' }, lang)}
          </button>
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
