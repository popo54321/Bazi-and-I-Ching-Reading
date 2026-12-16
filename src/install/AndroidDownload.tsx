// "Download for Android": the APK link, shown next to the install button on Android browsers.
import { CHANNEL } from '../core/channel/channel.ts'
import { useWords } from '../core/text/t.ts'
import { androidApkUrl, REAL_APK_RELEASED, showAndroidDownload } from './android.ts'
import { INSTALL_WORDS } from './words.ts'

function onAndroidBrowser(): boolean {
  if (typeof window === 'undefined') return false
  const nav = navigator as Navigator & { standalone?: boolean }
  return showAndroidDownload({
    userAgent: nav.userAgent,
    standalone: window.matchMedia?.('(display-mode: standalone)').matches || nav.standalone === true,
    referrer: document.referrer,
    channel: CHANNEL,
  })
}

export default function AndroidDownload({ show = onAndroidBrowser() }: { show?: boolean }) {
  const w = useWords(INSTALL_WORDS)
  if (!show) return null
  return (
    <div className="android-download">
      <a className="btn install-btn" href={androidApkUrl()} download>
        🤖 {w.downloadForAndroid}
      </a>
      <p className="small muted install-note">
        {w.allowUnknownApps} {w.updatesByItself}
        {!REAL_APK_RELEASED && <> {w.testVersionForNow}</>}
      </p>
    </div>
  )
}
