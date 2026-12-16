// The Fortune telling tab: one button per art, each with its own page.
import { useState } from 'react'
import { tr, useLang } from '../i18n/lang'
import PlumPage from '../iching/PlumPage'
import LiuYaoPage from './liuyao/LiuYaoPage'
import XiaoLiuRenPage from './xiaoliuren/XiaoLiuRenPage'
import DaLiuRenPage from './daliuren/DaLiuRenPage'
import { KEYS, read, write } from '../core/store'
import '../people/people.css'

const ARTS = [
  { id: 'plum', name: { en: 'Plum Blossom 梅花易數', th: 'ดอกเหมย 梅花易數' }, page: PlumPage },
  { id: 'liuyao', name: { en: 'Three coins 六爻', th: 'โยนเหรียญ 六爻' }, page: LiuYaoPage },
  { id: 'xiaoliuren', name: { en: 'Finger counting 小六壬', th: 'นับนิ้ว 小六壬' }, page: XiaoLiuRenPage },
  { id: 'daliuren', name: { en: 'Great Six Ren 大六壬', th: 'ต้าลิ่วเหริน 大六壬' }, page: DaLiuRenPage },
] as const
/** The fortune arts (oracles), apart from the chart arts' ArtId. */
type OracleId = (typeof ARTS)[number]['id']

function saved(): OracleId {
  const v = read(KEYS.fortuneArt)
  return ARTS.find((a) => a.id === v)?.id ?? 'plum'
}

export default function FortunePage() {
  const [lang] = useLang()
  const [art, setArt] = useState<OracleId>(saved)
  const choose = (a: OracleId) => {
    setArt(a)
    write(KEYS.fortuneArt, a) // storage blocked: the choice holds for this visit
  }
  const Page = (ARTS.find((a) => a.id === art) ?? ARTS[0]).page
  return (
    <div className="fortune-page">
      <div className="system-pills fortune-pills" role="tablist" aria-label={tr({ en: 'Fortune-telling arts', th: 'ศาสตร์เสี่ยงทาย' }, lang)}>
        {ARTS.map((a) => (
          <button key={a.id} role="tab" aria-selected={a.id === art} className={`person-chip${a.id === art ? ' active' : ''}`} onClick={() => choose(a.id)}>
            {tr(a.name, lang)}
          </button>
        ))}
      </div>
      <Page />
    </div>
  )
}
