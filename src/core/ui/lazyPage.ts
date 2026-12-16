// A page that loads when its tab is first opened, so the first screen downloads
// less JavaScript. The style sheets are not split with the pages: src/styles.ts
// loads them all up front, in one fixed order.
import { lazy, type ComponentType, type LazyExoticComponent } from 'react'

/** sessionStorage, not localStorage: it only lives as long as the browser tab. */
const RELOAD_KEY = 'atlas-page-reload'

/**
 * A tab left open across a deploy asks for page files that no longer exist.
 * Reload once to fetch the new version; a second failure shows the error box.
 */
export function reloadOnce<T>(load: () => Promise<T>): Promise<T> {
  return load().then(
    (m) => {
      sessionStorage.removeItem(RELOAD_KEY)
      return m
    },
    (e: unknown) => {
      if (!sessionStorage.getItem(RELOAD_KEY)) {
        sessionStorage.setItem(RELOAD_KEY, '1')
        location.reload()
        return new Promise<T>(() => {})
      }
      throw e
    },
  )
}

/** React.lazy with the reload-once rule above. */
export function lazyPage<P extends object>(load: () => Promise<{ default: ComponentType<P> }>): LazyExoticComponent<ComponentType<P>> {
  return lazy(() => reloadOnce(load))
}
