// The Compatibility page: two saved people compared in every art, for a partner or for business.
import { useMemo, useState } from 'react'
import '../calendar/calendar.css'
import './match.css'
import { gdPerson } from '../calendar/gooddays/person'
import { activePerson, personLabel, usePeople, type Person } from '../people/people'
import { chartFor } from '../people/personChart'
import { useZiHourRule, type ZiHourRule } from '../shared/settings'
import { useNameEntry } from '../systems/numerology/names'
import { usePageArt } from '../systems/pageTheme'
import CopyText from '../systems/CopyText'
import { tr, useLang, type Lang } from '../i18n/lang'
import { thaiList } from '../i18n/thai'
import { compare, matchText, type Match } from './match'
import type { ArtMatch, MatchPerson, MatchTone, Purpose } from './types'

const KEY = 'bazi.match.v1'
interface Saved {
  a?: string
  b?: string
  purpose?: Purpose
}
const loadSaved = (): Saved => {
  try {
    return JSON.parse(globalThis.localStorage?.getItem(KEY) ?? '{}') ?? {}
  } catch {
    return {}
  }
}

const TONE_WORD: Record<MatchTone, { en: string; th: string }> = { good: { en: 'Good', th: 'ดี' }, mixed: { en: 'Mixed', th: 'กลาง ๆ' }, hard: { en: 'Hard', th: 'ยาก' } }
const OVERALL: Record<MatchTone, Record<Purpose, { en: string; th: string }>> = {
  good: {
    love: { en: 'On the whole, the arts favour this match.', th: 'โดยรวมแล้ว ศาสตร์ส่วนใหญ่เห็นว่าคู่นี้เข้ากันดี' },
    business: { en: 'On the whole, the arts favour working together.', th: 'โดยรวมแล้ว ศาสตร์ส่วนใหญ่เห็นว่าทำงานด้วยกันได้ดี' },
  },
  mixed: {
    love: { en: 'The arts are split: real ease in some places, work needed in others.', th: 'ศาสตร์ต่าง ๆ เห็นไม่ตรงกัน บางเรื่องเข้ากันง่าย บางเรื่องต้องออกแรง' },
    business: { en: 'The arts are split: it works best with clear roles and agreed rules.', th: 'ศาสตร์ต่าง ๆ เห็นไม่ตรงกัน จะไปได้ดีที่สุดเมื่อแบ่งหน้าที่ชัดและตกลงกติกากันไว้' },
  },
  hard: {
    love: { en: 'On the whole, the arts see more friction than ease. It calls for patience and care, and does not rule the match out.', th: 'โดยรวมแล้ว ศาสตร์ส่วนใหญ่เห็นเรื่องกระทบกระทั่งมากกว่าความราบรื่น ต้องใช้ความอดทนและใส่ใจกัน แต่ไม่ได้แปลว่าคู่นี้ไปด้วยกันไม่ได้' },
    business: { en: 'On the whole, the arts see friction in working together. Put roles and money in writing.', th: 'โดยรวมแล้ว ศาสตร์ส่วนใหญ่เห็นว่าทำงานด้วยกันแล้วมีเรื่องขัดกัน ควรเขียนหน้าที่และเรื่องเงินไว้เป็นลายลักษณ์อักษร' },
  },
}

function toMatchPerson(p: Person | undefined, label: string, zi: ZiHourRule, names: MatchPerson['names']): MatchPerson | null {
  if (!p) return null
  const { chart } = chartFor(p.form, zi)
  return chart ? { ...gdPerson(chart, label), names } : null
}

function ArtCard({ m, lang }: { m: ArtMatch; lang: Lang }) {
  const t = (en: string, th: string) => tr({ en, th }, lang)
  return (
    <div className={`card mt-art mt-${m.tone}`}>
      <h3>
        {m.name} <span className="muted">{m.native}</span> <span className={`mt-tone ${m.tone}`}>{tr(TONE_WORD[m.tone], lang)}</span>
        <span className="mt-score small muted"> {t(`${m.score} of 100`, `${m.score} จาก 100`)}</span>
      </h3>
      <p className="mt-headline">
        {lang === 'th' ? (
          <>
            <b>{m.headline}</b> <span className="small muted">ดูจาก {m.method}</span>
          </>
        ) : (
          <>
            <b>{m.headline}.</b> <span className="small muted">Compared: {m.method}.</span>
          </>
        )}
      </p>
      <ul className="mt-points">
        {m.points.map((p, k) => (
          <li key={k} className={p.tone}>
            <span className="mt-mark" aria-label={p.tone === 'good' ? t('helps', 'ช่วย') : p.tone === 'hard' ? t('strains', 'ถ่วง') : t('note', 'หมายเหตุ')}>
              {p.tone === 'good' ? '+' : p.tone === 'hard' ? '−' : '·'}
            </span>
            <span className="small">{p.text}</span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function Summary({ m, a, b, lang }: { m: Match; a: string; b: string; lang: Lang }) {
  const t = (en: string, th: string) => tr({ en, th }, lang)
  return (
    <div className={`card mt-summary mt-${m.tone}`}>
      <h3>
        {t(`${a} and ${b}:`, `${a} กับ ${b}`)} <span className={`mt-tone ${m.tone}`}>{tr(TONE_WORD[m.tone], lang)}</span>
      </h3>
      <p>
        {tr(OVERALL[m.tone][m.purpose], lang)}{' '}
        {t(
          `${m.good} of ${m.arts.length} arts say good${m.hard ? `, ${m.hard} hard` : ''}; the average score is ${m.score} of 100.`,
          `ศาสตร์ที่บอกว่าดีมี ${m.good} จาก ${m.arts.length} ศาสตร์${m.hard ? ` บอกว่ายาก ${m.hard} ศาสตร์` : ''} คะแนนเฉลี่ย ${m.score} จาก 100`,
        )}
      </p>
      <div className="mt-bars" aria-label={t('Score in each art', 'คะแนนของแต่ละศาสตร์')}>
        {m.arts.map((x) => (
          <div key={x.art} className="mt-bar-row">
            <span className="small">{x.name}</span>
            <span className="mt-bar">
              <span className={`mt-fill ${x.tone}`} style={{ width: `${x.score}%` }} />
            </span>
            <span className="small mt-num">{x.score}</span>
          </div>
        ))}
      </div>
      {m.strengths.length > 0 && (
        <>
          <p className="mt-sub">{t('Where you help each other most', 'เรื่องที่ช่วยกันได้มากที่สุด')}</p>
          <ul className="small">
            {m.strengths.map((p, k) => (
              <li key={k}>
                <b>{p.art}:</b> {p.text}
              </li>
            ))}
          </ul>
        </>
      )}
      {m.cautions.length > 0 && (
        <>
          <p className="mt-sub">{t('Where to take care', 'เรื่องที่ต้องระวัง')}</p>
          <ul className="small">
            {m.cautions.map((p, k) => (
              <li key={k}>
                <b>{p.art}:</b> {p.text}
              </li>
            ))}
          </ul>
        </>
      )}
      {m.skipped.length > 0 && (
        <p className="small muted">
          {lang === 'th' ? `ไม่ได้นำมาคิด: ${thaiList(m.skipped.map((s) => `${s.name} (${s.why})`))}` : `Left out: ${m.skipped.map((s) => `${s.name} (${s.why})`).join('; ')}.`}
        </p>
      )}
    </div>
  )
}

export default function MatchPage() {
  usePageArt(null)
  const [lang] = useLang()
  const t = (en: string, th: string) => tr({ en, th }, lang)
  const s = usePeople()
  const [zi] = useZiHourRule()
  const [saved, setSaved] = useState<Saved>(loadSaved)
  const update = (x: Saved) => {
    const next = { ...saved, ...x }
    setSaved(next)
    try {
      globalThis.localStorage?.setItem(KEY, JSON.stringify(next))
    } catch {
      /* storage full or blocked */
    }
  }
  const people = s.people
  const pa = activePerson(s)
  const pb = people.find((p) => p.id === saved.b && p.id !== pa?.id) ?? people.find((p) => p.id !== pa?.id)
  const purpose: Purpose = saved.purpose ?? 'love'
  const namesA = useNameEntry(pa?.id)
  const namesB = useNameEntry(pb?.id)
  const nA = JSON.stringify(namesA)
  const nB = JSON.stringify(namesB)
  const result = useMemo(() => {
    const label = (p: Person | undefined) => (p ? personLabel(p, people.indexOf(p)) : '')
    const a = toMatchPerson(pa, label(pa), zi, JSON.parse(nA))
    const b = toMatchPerson(pb, label(pb), zi, JSON.parse(nB))
    if (!a || !b) return null
    const m = compare(a, b, purpose, undefined, lang)
    // The text for an AI chat stays English, whatever the page shows.
    const en = lang === 'en' ? m : compare(a, b, purpose, undefined, 'en')
    return { a, b, m, en }
  }, [people, pa, pb, zi, purpose, nA, nB, lang])

  const pick = (which: 'a' | 'b', value: string, other?: Person) => (
    <select value={value} onChange={(e) => update({ [which]: e.target.value })}>
      {people.map((p, i) =>
        p.id === other?.id ? null : (
          <option key={p.id} value={p.id}>
            {personLabel(p, i)} · {p.form.date}
          </option>
        ),
      )}
    </select>
  )

  return (
    <div className="calendar match-page">
      <h2>{t('Compatibility', 'ดวงสมพงษ์')} 合婚</h2>
      <p className="muted">
        {t(
          'Two saved people, compared in each art the way that art matches couples or partners. Every art has its own method, so they will not always agree.',
          'เทียบดวงสองคนที่บันทึกไว้ในแต่ละศาสตร์ ตามวิธีที่ศาสตร์นั้นใช้ดูคู่ครองหรือหุ้นส่วน แต่ละศาสตร์มีวิธีของตัวเอง ผลจึงไม่ตรงกันเสมอไป',
        )}
      </p>
      {people.length < 2 || !pa || !pb ? (
        <p className="card">{t('Compatibility needs two people. Add a second person on the Birth details tab, then come back here.', 'ต้องมีสองคนจึงจะดูดวงสมพงษ์ได้ เพิ่มคนที่สองในแท็บข้อมูลเกิดแล้วกลับมาที่นี่')}</p>
      ) : (
        <>
          <div className="controls">
            <p className="small">
              {t('First person:', 'คนแรก:')} <b>{personLabel(pa, people.indexOf(pa))}</b> <span className="muted">{t('(change at the top of the page)', '(เปลี่ยนได้ที่ด้านบนของหน้า)')}</span>
            </p>
            <label>
              {t('Second person', 'คนที่สอง')} {pick('b', pb.id, pa)}
            </label>
            <label>
              {t('Match for', 'ดูคู่แบบ')}
              <select value={purpose} onChange={(e) => update({ purpose: e.target.value as Purpose })}>
                <option value="love">{t('Partner or marriage', 'คู่ครองหรือคู่แต่งงาน')}</option>
                <option value="business">{t('Business or work', 'ธุรกิจหรือการงาน')}</option>
              </select>
            </label>
          </div>
          {!result ? (
            <p className="card">{t('One of these people has incomplete birth details. Check them on the Birth details tab.', 'ข้อมูลเกิดของคนใดคนหนึ่งยังไม่ครบ ตรวจดูได้ในแท็บข้อมูลเกิด')}</p>
          ) : (
            <>
              <Summary m={result.m} a={result.a.name} b={result.b.name} lang={lang} />
              {result.m.arts.map((x) => (
                <ArtCard key={x.art} m={x} lang={lang} />
              ))}
              <CopyText text={matchText(result.en, result.a, result.b)} label={t('Copy the comparison', 'คัดลอกผลเทียบดวง')} />
              <details className="small muted mt-how">
                <summary>{t('How the scores work', 'คะแนนคิดอย่างไร')}</summary>
                <ul>
                  <li>{t('Each art starts at 50 of 100. What helps the match adds points and what strains it takes them away. An art scoring 60 or more says good, 40 or less says hard, and anything between is mixed.', 'ทุกศาสตร์เริ่มที่ 50 จาก 100 เรื่องที่ช่วยให้เข้ากันได้จะบวกคะแนน เรื่องที่ถ่วงจะหักคะแนน ศาสตร์ที่ได้ 60 ขึ้นไปถือว่าดี 40 ลงมาถือว่ายาก ส่วนที่อยู่ระหว่างนั้นถือว่ากลาง ๆ')}</li>
                  <li>{t('In each art’s list, + is something that helps the match, − is something that strains it, and · is background with no effect on the score.', 'ในรายการของแต่ละศาสตร์ + คือเรื่องที่ช่วย − คือเรื่องที่ถ่วง และ · คือข้อมูลประกอบที่ไม่มีผลต่อคะแนน')}</li>
                  <li>{t('The Hindu score is the Ashtakoota total out of 36, read on Drik Panchang’s scale: 21 or more is good, 17 to 20 middling. A Nadi dosha or a one-sided Mangal dosha holds a good result down to mixed.', 'คะแนนดวงฮินดูคือผลรวมอัษฏกูฏจาก 36 คะแนน อ่านตามเกณฑ์ของ Drik Panchang ได้ 21 ขึ้นไปถือว่าดี 17 ถึง 20 พอใช้ ถ้ามีนาฑีโทษ หรือมีมังคลิกโทษฝ่ายเดียว ผลที่ดีจะลดลงเหลือกลาง ๆ')}</li>
                  <li>{t('Overall, the match is called good or hard when clearly more arts lean that way, by at least a third of them.', 'ผลรวมจะบอกว่าดีหรือยากก็ต่อเมื่อศาสตร์ที่เอียงไปทางนั้นมีมากกว่าอีกฝั่งอย่างน้อยหนึ่งในสามของทั้งหมด')}</li>
                  <li>{t('Zi Wei needs a birth time for at least one person. With no birth time, Western and Thai leave out the rising sign.', 'จื่อเวยต้องรู้เวลาเกิดอย่างน้อยหนึ่งคน ถ้าไม่รู้เวลาเกิด โหราศาสตร์ตะวันตกและดวงไทยจะไม่ดูลัคนา')}</li>
                  <li>{t('For two men, two women or a business match, the arts that read a bride and a groom put the first person on the groom’s side.', 'ถ้าเป็นชายสองคน หญิงสองคน หรือดูคู่ธุรกิจ ศาสตร์ที่อ่านแบบเจ้าบ่าวเจ้าสาวจะให้คนแรกเป็นฝ่ายเจ้าบ่าว')}</li>
                </ul>
              </details>
            </>
          )}
        </>
      )}
    </div>
  )
}
