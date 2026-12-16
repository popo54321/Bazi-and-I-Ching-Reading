// The Compatibility page: two saved people compared in every art, for a couple, work, friends or family.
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
import { tr, useLang, type Lang, getLang } from '../i18n/lang'
import { tFor } from '../core/text'
import { thaiList } from '../i18n/thai'
import { compare, matchText, type Match } from './match'
import { adviceText, matchAdvice, type Advice } from './advice'
import { ADVICE_WORDS } from './advice.words'
import { MATCH_PLAIN } from './plainView'
import { MATCH_WORDS } from './words'
import { bondOf, isPurpose, PURPOSES, type ArtMatch, type MatchPerson, type MatchTone, type Purpose } from './types'
import { KEYS, readJson, writeJson } from '../core/store'

const PURPOSE_LABEL: Record<Purpose, { en: string; th: string }> = {
  love: { en: 'Partner or marriage', th: 'คู่ครองหรือคู่แต่งงาน' },
  business: { en: 'Business partners', th: 'หุ้นส่วนธุรกิจ' },
  coworker: { en: 'Coworker or boss', th: 'เพื่อนร่วมงานหรือหัวหน้า' },
  friend: { en: 'Friends', th: 'เพื่อน' },
  parent: { en: 'Parent and child', th: 'พ่อแม่กับลูก' },
  siblings: { en: 'Brothers and sisters', th: 'พี่น้อง' },
}

interface Saved {
  a?: string
  b?: string
  purpose?: Purpose
}
const loadSaved = (): Saved => {
  return readJson<Saved | null>(KEYS.match, {}) ?? {}
}

const TONE_WORD: Record<MatchTone, { en: string; th: string }> = { good: { en: 'Good', th: 'ดี' }, mixed: { en: 'Mixed', th: 'กลาง ๆ' }, hard: { en: 'Hard', th: 'ยาก' } }
const OVERALL: Record<MatchTone, Record<Purpose, { en: string; th: string }>> = {
  good: {
    love: { en: 'On the whole, the arts favour this match.', th: 'โดยรวมแล้ว ศาสตร์ส่วนใหญ่เห็นว่าคู่นี้เข้ากันดี' },
    business: { en: 'On the whole, the arts favour working together.', th: 'โดยรวมแล้ว ศาสตร์ส่วนใหญ่เห็นว่าทำงานด้วยกันได้ดี' },
    coworker: { en: 'On the whole, the arts favour working side by side.', th: 'โดยรวมแล้ว ศาสตร์ส่วนใหญ่เห็นว่าทำงานข้างกันได้ดี' },
    friend: { en: 'On the whole, the arts favour this friendship.', th: 'โดยรวมแล้ว ศาสตร์ส่วนใหญ่เห็นว่าเป็นเพื่อนกันได้ดี' },
    parent: { en: 'On the whole, the arts see a warm bond between parent and child.', th: 'โดยรวมแล้ว ศาสตร์ส่วนใหญ่เห็นว่าพ่อแม่กับลูกคู่นี้ผูกพันกันดี' },
    siblings: { en: 'On the whole, the arts see siblings who get on well.', th: 'โดยรวมแล้ว ศาสตร์ส่วนใหญ่เห็นว่าพี่น้องคู่นี้เข้ากันดี' },
  },
  mixed: {
    love: { en: 'The arts are split: real ease in some places, work needed in others.', th: 'ศาสตร์ต่าง ๆ เห็นไม่ตรงกัน บางเรื่องเข้ากันง่าย บางเรื่องต้องออกแรง' },
    business: { en: 'The arts are split: it works best with clear roles and agreed rules.', th: 'ศาสตร์ต่าง ๆ เห็นไม่ตรงกัน จะไปได้ดีที่สุดเมื่อแบ่งหน้าที่ชัดและตกลงกติกากันไว้' },
    coworker: { en: 'The arts are split: it goes best when each of you knows your part.', th: 'ศาสตร์ต่าง ๆ เห็นไม่ตรงกัน จะไปได้ดีที่สุดเมื่อแต่ละคนรู้หน้าที่ของตัวเอง' },
    friend: { en: 'The arts are split: a good friendship, with some give and take.', th: 'ศาสตร์ต่าง ๆ เห็นไม่ตรงกัน เป็นเพื่อนที่ดีได้ แต่ต้องรู้จักให้และรับ' },
    parent: { en: 'The arts are split: a loving bond with some friction to handle.', th: 'ศาสตร์ต่าง ๆ เห็นไม่ตรงกัน รักกันดี แต่มีเรื่องกระทบกระทั่งที่ต้องดูแล' },
    siblings: { en: 'The arts are split: close, with the usual rivalry.', th: 'ศาสตร์ต่าง ๆ เห็นไม่ตรงกัน สนิทกัน แต่ก็แข่งกันบ้างตามประสาพี่น้อง' },
  },
  hard: {
    love: { en: 'On the whole, the arts see more friction than ease. It calls for patience and care, and does not rule the match out.', th: 'โดยรวมแล้ว ศาสตร์ส่วนใหญ่เห็นเรื่องกระทบกระทั่งมากกว่าความราบรื่น ต้องใช้ความอดทนและใส่ใจกัน แต่ไม่ได้แปลว่าคู่นี้ไปด้วยกันไม่ได้' },
    business: { en: 'On the whole, the arts see friction in working together. Put roles and money in writing.', th: 'โดยรวมแล้ว ศาสตร์ส่วนใหญ่เห็นว่าทำงานด้วยกันแล้วมีเรื่องขัดกัน ควรเขียนหน้าที่และเรื่องเงินไว้เป็นลายลักษณ์อักษร' },
    coworker: { en: 'On the whole, the arts see friction in working side by side. Clear roles and written decisions help most.', th: 'โดยรวมแล้ว ศาสตร์ส่วนใหญ่เห็นว่าทำงานข้างกันแล้วมีเรื่องขัดกัน การแบ่งหน้าที่ให้ชัดและจดสิ่งที่ตกลงไว้ช่วยได้มากที่สุด' },
    friend: { en: 'On the whole, the arts see a friendship that takes effort. It can still last with patience on both sides.', th: 'โดยรวมแล้ว ศาสตร์ส่วนใหญ่เห็นว่ามิตรภาพนี้ต้องออกแรงรักษา แต่ถ้าอดทนกันทั้งสองฝ่ายก็อยู่ได้นาน' },
    parent: { en: 'On the whole, the arts see a bond that takes patience. It shows where friction comes from, not a lack of love.', th: 'โดยรวมแล้ว ศาสตร์ส่วนใหญ่เห็นว่าความสัมพันธ์นี้ต้องใช้ความอดทน ผลนี้บอกว่าความขัดแย้งมาจากไหน ไม่ได้บอกว่ารักกันน้อย' },
    siblings: { en: 'On the whole, the arts see siblings who clash easily. Knowing where helps you avoid it.', th: 'โดยรวมแล้ว ศาสตร์ส่วนใหญ่เห็นว่าพี่น้องคู่นี้ขัดกันง่าย รู้ว่าขัดกันเรื่องไหนจะช่วยให้เลี่ยงได้' },
  },
}

function toMatchPerson(p: Person | undefined, label: string, zi: ZiHourRule, names: MatchPerson['names']): MatchPerson | null {
  if (!p) return null
  const { chart } = chartFor(p.form, zi)
  return chart ? { ...gdPerson(chart, label), names } : null
}

function ArtCard({ m, purpose, lang }: { m: ArtMatch; purpose: Purpose; lang: Lang }) {
  const aw = ADVICE_WORDS[lang === 'th' ? 'th' : 'en']
  const pw = MATCH_PLAIN[lang === 'th' ? 'th' : 'en']
  const t = tFor(lang)
  // Everyday words first: the usual verdict for this bond, and what the art looks at. The art's own
  // headline (the Hindu "15 of 36 gunas") and method follow in small grey type and under Details.
  const head = MATCH_WORDS[lang === 'th' ? 'th' : 'en'].headline[m.tone][purpose]
  const bond = bondOf(purpose)
  const methodKey = m.art === 'vedic' || m.art === 'western' ? (purpose === 'love' ? m.art : bond === 'work' ? (`${m.art}Work` as const) : (`${m.art}Kin` as const)) : (m.art as keyof typeof pw.method)
  return (
    <div className={`card mt-art mt-${m.tone}`}>
      <h3>
        {m.name} <span className="muted">{m.native}</span> <span className={`mt-tone ${m.tone}`}>{tr(TONE_WORD[m.tone], lang)}</span>
        <span className="mt-score small muted"> {t(`${m.score} of 100`, `${m.score} จาก 100`)}</span>
      </h3>
      <p className="mt-headline">
        <b>
          {head}
          {lang === 'th' ? '' : '.'}
        </b>
        {head !== m.headline && <span className="small muted"> {lang === 'th' ? m.headline : `${m.headline}.`}</span>} <span className="small muted mt-looks">{pw.looksAt(pw.method[methodKey])}</span>
      </p>
      <ul className="mt-points">
        {m.points.map((p, k) => {
          const tip = p.topic && m.points.findIndex((q) => q.topic === p.topic) === k ? aw.tip[p.topic][bond] : null
          return (
            <li key={k} className={p.tone}>
              <span className="mt-mark" aria-label={p.tone === 'good' ? t('helps', 'ช่วย') : p.tone === 'hard' ? t('strains', 'ถ่วง') : t('note', 'หมายเหตุ')}>
                {p.tone === 'good' ? '+' : p.tone === 'hard' ? '−' : '·'}
              </span>
              <span className="small">
                {p.plain ?? p.text}
                {p.term && <span className="muted mt-term">{p.term}</span>}
                {tip && (
                  <span className="mt-tip">
                    <b>{aw.whatToDo}</b> {tip}
                  </span>
                )}
              </span>
            </li>
          )
        })}
      </ul>
      <details className="small muted mt-tech">
        <summary>{pw.details(m.name)}</summary>
        <p>{pw.compared(m.method)}</p>
        <ul>
          {m.points.map((p, k) => (
            <li key={k}>{p.text}</li>
          ))}
        </ul>
      </details>
    </div>
  )
}

function AdviceBlock({ v, lang }: { v: Advice; lang: Lang }) {
  const w = ADVICE_WORDS[lang === 'th' ? 'th' : 'en']
  const roles = v.roles.flatMap((r) => r.roles.map((x) => ({ name: r.name, ...x })))
  return (
    <>
      {v.works.length > 0 && (
        <>
          <p className="mt-sub">{w.works}</p>
          <ul className="small">
            {v.works.map((p, k) => (
              <li key={k}>
                <b>{p.art}:</b> {p.plain ?? p.text}
              </li>
            ))}
          </ul>
        </>
      )}
      {v.watch.length > 0 && (
        <>
          <p className="mt-sub">{w.watch}</p>
          <ul className="small mt-watch">
            {v.watch.map((x) => (
              <li key={x.topic}>
                <b>{x.title}</b> <span className="muted">({x.arts.join(', ')})</span>
                <span className="mt-tip">
                  <b>{w.whatToDo}</b> {x.tip}
                </span>
              </li>
            ))}
          </ul>
        </>
      )}
      {(roles.length > 0 || v.roleNotes.length > 0) && (
        <>
          <p className="mt-sub">{w.roles}</p>
          <ul className="small">
            {roles.map((x, k) => (
              <li key={k}>
                <b>{x.name}</b> {x.text} <span className="muted">({x.arts.join(', ')})</span>
              </li>
            ))}
            {v.roleNotes.map((n, k) => (
              <li key={`n${k}`}>{n}</li>
            ))}
          </ul>
        </>
      )}
    </>
  )
}

function Summary({ m, v, a, b, lang }: { m: Match; v: Advice; a: string; b: string; lang: Lang }) {
  const t = tFor(lang)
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
      <AdviceBlock v={v} lang={lang} />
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
  const t = tFor(lang)
  const s = usePeople()
  const [zi] = useZiHourRule()
  const [saved, setSaved] = useState<Saved>(loadSaved)
  const update = (x: Saved) => {
    const next = { ...saved, ...x }
    setSaved(next)
    writeJson(KEYS.match, next) // storage full or blocked: skipped
  }
  const people = s.people
  const pa = activePerson(s)
  const pb = people.find((p) => p.id === saved.b && p.id !== pa?.id) ?? people.find((p) => p.id !== pa?.id)
  const purpose: Purpose = isPurpose(saved.purpose) ? saved.purpose : 'love'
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
    return { a, b, m, en, v: matchAdvice(m, a, b, lang), vEn: matchAdvice(en, a, b, 'en') }
  }, [people, pa, pb, zi, purpose, nA, nB, lang])

  const pick = (which: 'a' | 'b', value: string, other?: Person) => (
    <select value={value} onChange={(e) => update({ [which]: e.target.value })}>
      {people.map((p, i) =>
        p.id === other?.id ? null : (
          <option key={p.id} value={p.id}>
            {personLabel(p, i, getLang())} · {p.form.date}
          </option>
        ),
      )}
    </select>
  )

  return (
    <div className="calendar match-page">
      <h2>
        {t('Compatibility', 'ดวงสมพงษ์')} <span className="muted">合婚</span>
      </h2>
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
              {t('First person:', 'คนแรก:')} <b>{personLabel(pa, people.indexOf(pa), getLang())}</b> <span className="muted">{t('(change at the top of the page)', '(เปลี่ยนได้ที่ด้านบนของหน้า)')}</span>
            </p>
            <label>
              {t('Second person', 'คนที่สอง')} {pick('b', pb.id, pa)}
            </label>
            <label>
              {t('Match for', 'ดูคู่แบบ')}
              <select value={purpose} onChange={(e) => update({ purpose: e.target.value as Purpose })}>
                {PURPOSES.map((p) => (
                  <option key={p} value={p}>
                    {tr(PURPOSE_LABEL[p], lang)}
                  </option>
                ))}
              </select>
            </label>
          </div>
          {!result ? (
            <p className="card">{t('One of these people has incomplete birth details. Check them on the Birth details tab.', 'ข้อมูลเกิดของคนใดคนหนึ่งยังไม่ครบ ตรวจดูได้ในแท็บข้อมูลเกิด')}</p>
          ) : (
            <>
              <Summary m={result.m} v={result.v} a={result.a.name} b={result.b.name} lang={lang} />
              {result.m.arts.map((x) => (
                <ArtCard key={x.art} m={x} purpose={purpose} lang={lang} />
              ))}
              <CopyText text={matchText(result.en, result.a, result.b, adviceText(result.vEn))} label={t('Copy the comparison', 'คัดลอกผลเทียบดวง')} />
              <details className="small muted mt-how">
                <summary>{t('How the scores work', 'คะแนนคิดอย่างไร')}</summary>
                <ul>
                  <li>{t('Each art starts at 50 of 100. What helps the match adds points and what strains it takes them away. An art scoring 60 or more says good, 40 or less says hard, and anything between is mixed.', 'ทุกศาสตร์เริ่มที่ 50 จาก 100 เรื่องที่ช่วยให้เข้ากันได้จะบวกคะแนน เรื่องที่ถ่วงจะหักคะแนน ศาสตร์ที่ได้ 60 ขึ้นไปถือว่าดี 40 ลงมาถือว่ายาก ส่วนที่อยู่ระหว่างนั้นถือว่ากลาง ๆ')}</li>
                  <li>{t('In each art’s list, + is something that helps the match, − is something that strains it, and · is background with no effect on the score. The small grey words after each line are the art’s own terms; open “Details” under a card for the full traditional reading.', 'ในรายการของแต่ละศาสตร์ + คือเรื่องที่ช่วย − คือเรื่องที่ถ่วง และ · คือข้อมูลประกอบที่ไม่มีผลต่อคะแนน ตัวเล็กสีเทาท้ายแต่ละข้อคือศัพท์ของศาสตร์นั้น ถ้าอยากอ่านแบบตำราเต็ม ๆ ให้เปิด “รายละเอียด” ใต้การ์ด')}</li>
                  <li>
                    {t(
                      'The Hindu score adds up eight checks on where your Moons were at birth, out of 36 points: 21 or more is good and 17 to 20 is middling. If both Moons fall in the same group, or only one of you has the Mars mark that the old rules check before marriage, a good result drops to mixed.',
                      'คะแนนดวงฮินดูคือผลรวมการเทียบดาวจันทร์ตอนเกิดแปดข้อ เต็ม 36 คะแนน ได้ 21 ขึ้นไปถือว่าดี 17 ถึง 20 พอใช้ ถ้าดาวจันทร์ของทั้งคู่อยู่กลุ่มเดียวกัน หรือมีโทษดาวอังคารที่ตำราดูก่อนแต่งงานแค่ฝ่ายเดียว ผลที่ดีจะลดลงเหลือกลาง ๆ',
                    )}{' '}
                    <span className="muted">{t('(Ashtakoota on Drik Panchang’s scale; Nadi dosha; Mangal dosha)', '(อัษฏกูฏ ตามเกณฑ์ของ Drik Panchang นาฑีโทษ และกุชโทษ)')}</span>
                  </li>
                  <li>{t('Overall, the match is called good or hard when clearly more arts lean that way, by at least a third of them.', 'ผลรวมจะบอกว่าดีหรือยากก็ต่อเมื่อศาสตร์ที่เอียงไปทางนั้นมีมากกว่าอีกฝั่งอย่างน้อยหนึ่งในสามของทั้งหมด')}</li>
                  <li>{t('Zi Wei needs a birth time for at least one person. With no birth time, Western and Thai leave out how you come across (the rising sign).', 'จื่อเวยต้องรู้เวลาเกิดอย่างน้อยหนึ่งคน ถ้าไม่รู้เวลาเกิด โหราศาสตร์ตะวันตกและดวงไทยจะไม่ดูบุคลิกที่คนอื่นเห็น (ลัคนา)')}</li>
                  <li>{t('For two men, two women or any match other than a couple, the arts that read a bride and a groom put the first person on the groom’s side.', 'ถ้าเป็นชายสองคน หญิงสองคน หรือดูคู่แบบอื่นที่ไม่ใช่คู่ครอง ศาสตร์ที่อ่านแบบเจ้าบ่าวเจ้าสาวจะให้คนแรกเป็นฝ่ายเจ้าบ่าว')}</li>
                </ul>
              </details>
            </>
          )}
        </>
      )}
    </div>
  )
}
