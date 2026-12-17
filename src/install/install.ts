// Installing Holy Moo as a phone or computer app.
// Chrome, Edge and Samsung Internet offer an install prompt (the
// beforeinstallprompt event); Safari on iPhone and iPad does not, so there the
// app shows the Share, then Add to Home Screen steps instead.
import { CHANNEL, type Channel } from '../core/channel/channel.ts'
import { createStore, useStore } from '../core/store/index.ts'
import { isNative } from './native.ts'

interface InstallPromptEvent extends Event {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let deferred: InstallPromptEvent | null = null
let installed = false

/** Called once at start-up: keeps the browser's install prompt for the button, and registers the offline worker. */
export function setUpInstall(win: Window = window): void {
  win.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault()
    deferred = e as InstallPromptEvent
    store.notify()
  })
  win.addEventListener('appinstalled', () => {
    installed = true
    deferred = null
    store.notify()
  })
  if (import.meta.env.PROD && 'serviceWorker' in navigator) {
    win.addEventListener('load', () => {
      navigator.serviceWorker.register(serviceWorkerUrl(CHANNEL)).catch(() => {
        // No offline copy, but the app still works online.
      })
    })
  }
}

/**
 * The offline worker's address. The test version, served at /Destiny-Atlas/next/, registers
 * its own copy of sw.js there (so its scope is /Destiny-Atlas/next/) and tells it, with
 * ?channel=next, to keep its own cache. The live app's worker leaves /next/ alone (sw.js).
 */
export function serviceWorkerUrl(channel: Channel): string {
  return channel === 'next' ? './sw.js?channel=next' : './sw.js'
}

export type InstallState = 'installed' | 'prompt' | 'ios' | 'manual'

/** Which kind of help to show, from what the browser says about itself. */
export function installState(opts: { standalone: boolean; hasPrompt: boolean; userAgent: string; touchMac: boolean; installed?: boolean }): InstallState {
  if (opts.standalone || opts.installed) return 'installed'
  if (opts.hasPrompt) return 'prompt'
  if (/iPhone|iPad|iPod/.test(opts.userAgent) || opts.touchMac) return 'ios'
  return 'manual'
}

function current(): InstallState {
  if (typeof window === 'undefined') return 'manual'
  if (isNative()) return 'installed'
  const nav = navigator as Navigator & { standalone?: boolean }
  return installState({
    standalone: window.matchMedia?.('(display-mode: standalone)').matches || nav.standalone === true,
    hasPrompt: !!deferred,
    userAgent: nav.userAgent,
    touchMac: /Macintosh/.test(nav.userAgent) && nav.maxTouchPoints > 1,
    installed,
  })
}

const store = createStore(current)

export function useInstallState(): InstallState {
  return useStore(store, () => 'manual')
}

/** Shows the browser's own install prompt. */
export async function promptInstall(): Promise<boolean> {
  if (!deferred) return false
  const e = deferred
  deferred = null
  await e.prompt()
  const { outcome } = await e.userChoice
  store.notify()
  return outcome === 'accepted'
}
