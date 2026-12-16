// "Install the app" button with the steps each kind of phone needs.
import { useState } from 'react'
import { tr, useLang } from '../i18n/lang'
import { promptInstall, useInstallState } from './install'

export default function InstallButton({ compact = false }: { compact?: boolean }) {
  const state = useInstallState()
  const [help, setHelp] = useState(false)
  const [lang] = useLang()
  const t = (en: string, th: string) => tr({ en, th }, lang)
  const th = lang === 'th'
  if (state === 'installed')
    return compact ? null : <p className="small muted install-note">{t('Installed as an app on this device. It works with no connection.', 'ติดตั้งเป็นแอปในเครื่องนี้แล้ว ใช้ได้แม้ไม่มีอินเทอร์เน็ต')}</p>
  return (
    <div className="install">
      <button className="btn install-btn" onClick={() => (state === 'prompt' ? void promptInstall() : setHelp(!help))}>
        📲 {t('Install the app', 'ติดตั้งแอป')}
      </button>
      {!compact && <span className="small muted"> {t('It opens full screen from your home screen and works with no connection.', 'เปิดจากหน้าจอหลักได้แบบเต็มจอ และใช้ได้แม้ไม่มีอินเทอร์เน็ต')}</span>}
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
    </div>
  )
}
