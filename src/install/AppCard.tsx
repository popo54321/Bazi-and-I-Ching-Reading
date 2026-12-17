// "App and updates" (bottom of the home page, on every device): which version this is, a
// check for a new one, the update history, and the Android and iPhone downloads with the
// steps for each. Built like the same card in Po's Money Tracking and Tally apps.
import { useEffect, useState } from 'react'
import { CHANNEL } from '../core/channel/channel.ts'
import { pick, useLang } from '../i18n/lang.ts'
import { ANDROID_RELEASES_PAGE, LIVE_WEB_APP, androidApkUrl, REAL_APK_RELEASED, showAndroidDownload } from './android.ts'
import { CHANGELOG } from './changelog.ts'
import { applyUpdate, BUILD, buildDate, checkForUpdate, currentAppKind, type AppKind, type UpdateCheck } from './updates.ts'
import { INSTALL_WORDS as W } from './words.ts'
import { isNative } from './native.ts'
import type { NativeUpdateState } from './androidUpdate.ts'

/** The card's id, for the "Get the app" link near the top of the home page. */
export const APP_CARD_ID = 'app-and-updates'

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

interface Props {
  /** For tests: how the page is running, and whether it is an Android browser. */
  kind?: AppKind
  androidBrowser?: boolean
}

/** The Android app's update state, for the card. Nothing on the web. */
function useNativeUpdate(): { state: NativeUpdateState; percent: number; updated: boolean } {
  const [v, setV] = useState<{ state: NativeUpdateState; percent: number; updated: boolean }>({ state: 'none', percent: 0, updated: false })
  useEffect(() => {
    if (!isNative()) return
    let off = () => {}
    void import('./androidUpdate.ts').then((m) => {
      const read = (updated: boolean) => {
        const { state, progress } = m.nativeUpdateState()
        setV((old) => ({ state, percent: progress ? Math.round((100 * progress.done) / progress.total) : 0, updated: updated || old.updated }))
      }
      read(m.takeUpdatedNote())
      off = m.onNativeUpdate(() => read(false))
    })
    return () => off()
  }, [])
  return v
}

export default function AppCard({ kind = currentAppKind(), androidBrowser = onAndroidBrowser() }: Props) {
  const [lang] = useLang()
  const w = pick(W, lang)
  const [check, setCheck] = useState<UpdateCheck | 'busy' | null>(null)
  const [history, setHistory] = useState(false)
  const kindText = kind === 'android' ? w.kindAndroid : kind === 'homeScreen' ? w.kindHomeScreen : w.kindWebsite
  const native = useNativeUpdate()
  const runCheck = async () => {
    setCheck('busy')
    if (isNative()) {
      const m = await import('./androidUpdate.ts')
      const s = await m.checkNativeUpdate(true)
      setCheck(s === 'none' ? 'latest' : s === 'error' ? 'failed' : null)
      return
    }
    setCheck(await checkForUpdate())
  }

  return (
    <section id={APP_CARD_ID} className="card app-card">
      <h2>📲 {w.appAndUpdates}</h2>
      <p className="small">{w.youHave(buildDate(BUILD, lang), kindText)}</p>
      <p className="small muted">{w.updatesArriveByThemselves}</p>
      <div className="app-card-row">
        <button className="btn" onClick={() => void runCheck()} disabled={check === 'busy'}>
          🔍 {check === 'busy' ? w.checking : w.checkForNewVersion}
        </button>
        <button className="btn secondary" onClick={() => setHistory(!history)} aria-expanded={history}>
          📜 {history ? w.hideUpdateHistory : w.updateHistory}
        </button>
      </div>
      {check === 'new' && (
        <p className="small app-card-status">
          {w.newVersionReady}{' '}
          <button className="btn" onClick={() => void applyUpdate()}>
            ✨ {w.updateNow}
          </button>
        </p>
      )}
      {native.updated && <p className="small app-card-status">✨ {w.justUpdated}</p>}
      {native.state === 'downloading' && (
        <p className="small app-card-status" role="status">
          {w.downloadingUpdate(native.percent)}
        </p>
      )}
      {native.state === 'ready' && (
        <p className="small app-card-status">
          {w.newVersionReady}{' '}
          <button className="btn" onClick={() => void import('./androidUpdate.ts').then((m) => m.tryApplyNative(true))}>
            ✨ {w.updateNow}
          </button>
        </p>
      )}
      {native.state === 'needsApk' && <p className="small app-card-status">{w.newAndroidAppNeeded}</p>}
      {check === 'latest' && <p className="small app-card-status">✅ {w.youHaveTheNewest}</p>}
      {check === 'failed' && <p className="small app-card-status">{w.couldNotCheck}</p>}
      {history && (
        <ol className="app-card-history">
          {CHANGELOG.map((c, i) => {
            const t = c[lang]
            return (
              <li key={i}>
                <strong>{t.title}</strong> <span className="small muted">{buildDate({ time: `${c.date}T12:00:00+07:00`, commit: '' }, lang)}</span>
                <ul className="small">
                  {t.notes.map((n) => (
                    <li key={n}>{n}</li>
                  ))}
                </ul>
              </li>
            )
          })}
        </ol>
      )}

      <h3>{w.getTheApp}</h3>
      <div className="app-card-row">
        <a className={`btn${androidBrowser ? '' : ' secondary'}`} href={androidApkUrl()} download>
          🤖 {w.downloadForAndroid}
        </a>
        <a className="btn secondary" href={ANDROID_RELEASES_PAGE} target="_blank" rel="noreferrer">
          {w.androidPage} ↗
        </a>
        <a className="btn secondary" href={LIVE_WEB_APP} target="_blank" rel="noreferrer">
          {w.iphoneWebApp} ↗
        </a>
      </div>
      <p className="small muted">
        {w.androidSteps}
        {!REAL_APK_RELEASED && <> {w.testVersionForNow}</>}
      </p>
      {!isNative() && <p className="small muted">{w.movingFromOldApp}</p>}
      <p className="small muted">{w.iphoneSteps}</p>
    </section>
  )
}
