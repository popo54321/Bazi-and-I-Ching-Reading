// "Install the app" button with the steps each kind of phone needs.
import { useState } from 'react'
import { promptInstall, useInstallState } from './install'

export default function InstallButton({ compact = false }: { compact?: boolean }) {
  const state = useInstallState()
  const [help, setHelp] = useState(false)
  if (state === 'installed') return compact ? null : <p className="small muted install-note">Installed as an app on this device. It works with no connection.</p>
  return (
    <div className="install">
      <button className="btn install-btn" onClick={() => (state === 'prompt' ? void promptInstall() : setHelp(!help))}>
        📲 Install the app
      </button>
      {!compact && <span className="small muted"> It opens full screen from your home screen and works with no connection.</span>}
      {help && state === 'ios' && (
        <ol className="small install-steps">
          <li>
            Open this page in <b>Safari</b>.
          </li>
          <li>
            Tap <b>Share</b> (the square with an arrow).
          </li>
          <li>
            Tap <b>Add to Home Screen</b>, then <b>Add</b>.
          </li>
        </ol>
      )}
      {help && state === 'manual' && (
        <ol className="small install-steps">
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
        </ol>
      )}
    </div>
  )
}
