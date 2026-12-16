// The Fortune telling tab: one button per art, each with its own page.
import { useState } from 'react'
import { tr, useLang } from '../i18n/lang'
import PlumPage from '../iching/PlumPage'
import LiuYaoPage from './liuyao/LiuYaoPage'
import XiaoLiuRenPage from './xiaoliuren/XiaoLiuRenPage'
import DaLiuRenPage from './daliuren/DaLiuRenPage'
import '../people/people.css'

const ARTS = [
  { id: 'plum', name: { en: 'Plum Blossom 梅花易數', th: 'เหมยฮัวอี้ชู่ 梅花易數' }, page: PlumPage },
  { id: 'liuyao', name: { en: 'Three coins 六爻', th: 'ลิ่วเหยา 六爻' }, page: LiuYaoPage },
  { id: 'xiaoliuren', name: { en: 'Finger reckoning 小六壬', th: 'เสี่ยวลิ่วเหริน 小六壬' }, page: XiaoLiuRenPage },
  { id: 'daliuren', name: { en: 'Great Six Ren 大六壬', th: 'ต้าลิ่วเหริน 大六壬' }, page: DaLiuRenPage },
] as const
type ArtKey = (typeof ARTS)[number]['id']
const KEY = 'bazi.fortune.art.v1'

function saved(): ArtKey {
  try {
    const v = localStorage.getItem(KEY)
    return ARTS.find((a) => a.id === v)?.id ?? 'plum'
  } catch {
    return 'plum'
  }
}

export default function FortunePage() {
  const [lang] = useLang()
  const [art, setArt] = useState<ArtKey>(saved)
  const choose = (a: ArtKey) => {
    setArt(a)
    try {
      localStorage.setItem(KEY, a)
    } catch {
      // storage blocked: the choice holds for this visit
    }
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
