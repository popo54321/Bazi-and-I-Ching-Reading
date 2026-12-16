// "Install the app" button with the steps each kind of phone needs.
import { useState } from 'react'
import { useLang, pick } from '../i18n/lang.ts'
import { promptInstall, useInstallState } from './install.ts'
import { INSTALL_WORDS as W } from './words.ts'
import AndroidDownload from './AndroidDownload.tsx'

export default function InstallButton({ compact = false }: { compact?: boolean }) {
  const state = useInstallState()
  const [help, setHelp] = useState(false)
  const [lang] = useLang()
  const w = pick(W, lang)
  const th = lang === 'th'
  if (state === 'installed')
    return compact ? null : <p className="small muted install-note">{w.installedAsAnApp}</p>
  return (
    <div className="install">
      <button className="btn install-btn" onClick={() => (state === 'prompt' ? void promptInstall() : setHelp(!help))}>
        📲 {w.installTheApp}
      </button>
      {!compact && <span className="small muted"> {w.itOpensFullScreen}</span>}
      {help && state === 'ios' && (
        <ol className="small install-steps">
          {th ? (
            <>
              <li>
                เปิดหน้านี้ใน <b>Safari</b>
              </li>
              <li>
                แตะ <b>แชร์</b> (รูปสี่เหลี่ยมที่มีลูกศรชี้ขึ้น)
              </li>
              <li>
                แตะ <b>เพิ่มไปยังหน้าจอโฮม</b> แล้วแตะ <b>เพิ่ม</b>
              </li>
            </>
          ) : (
            <>
              <li>
                Open this page in <b>Safari</b>.
              </li>
              <li>
                Tap <b>Share</b> (the square with an arrow).
              </li>
              <li>
                Tap <b>Add to Home Screen</b>, then <b>Add</b>.
              </li>
            </>
          )}
        </ol>
      )}
      {help && state === 'manual' && (
        <ol className="small install-steps">
          {th ? (
            <>
              <li>
                <b>Android:</b> เปิดหน้านี้ใน Chrome แตะเมนู <b>⋮</b> แล้วเลือก <b>เพิ่มลงในหน้าจอหลัก</b> หรือ <b>ติดตั้งแอป</b>
              </li>
              <li>
                <b>Samsung Internet:</b> แตะเมนู <b>☰</b> แล้วเลือก <b>เพิ่มหน้าไปยัง</b> และ <b>หน้าจอหลัก</b>
              </li>
              <li>
                <b>คอมพิวเตอร์:</b> ใน Chrome หรือ Edge กดไอคอนติดตั้งที่ด้านขวาของช่องที่อยู่เว็บ
              </li>
              <li>
                <b>iPhone หรือ iPad:</b> เปิดใน Safari แตะ <b>แชร์</b> แล้วเลือก <b>เพิ่มไปยังหน้าจอโฮม</b>
              </li>
            </>
          ) : (
            <>
              <li>
                <b>Android:</b> open this page in Chrome, tap the <b>⋮</b> menu, then <b>Add to Home screen</b> or <b>Install app</b>.
              </li>
              <li>
                <b>Samsung Internet:</b> tap the <b>☰</b> menu, then <b>Add page to</b> and <b>Home screen</b>.
              </li>
              <li>
                <b>Computer:</b> in Chrome or Edge, use the install icon at the right of the address bar.
              </li>
              <li>
                <b>iPhone or iPad:</b> open it in Safari, tap <b>Share</b>, then <b>Add to Home Screen</b>.
              </li>
            </>
          )}
        </ol>
      )}
      {!compact && <AndroidDownload />}
    </div>
  )
}
