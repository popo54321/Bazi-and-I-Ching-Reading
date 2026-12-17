// Catches a crash inside one tab, so the rest of the app stays on screen and the
// person sees what went wrong instead of a blank page.
import { Component, type ReactNode } from 'react'
import { pick } from '../i18n/lang.ts'
import { KEYS, remove } from '../core/store/index.ts'
import { PAGE_GUARD_WORDS as W } from './pageGuardWords.ts'

/** Saved choices for how a page looks. Clearing them never touches saved people. */
const VIEW_KEYS = [KEYS.group, KEYS.system, KEYS.groupOpen, KEYS.readingMode]

interface Props {
  page: string
  children: ReactNode
}
interface State {
  error: Error | null
  copied: boolean
}

export default class PageGuard extends Component<Props, State> {
  state: State = { error: null, copied: false }

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { error }
  }

  componentDidCatch(error: Error, info: { componentStack?: string | null }) {
    console.error(`Page "${this.props.page}" crashed`, error, info.componentStack)
    // A part of the app that failed to load (an update half-arrived): fetch good files instead of showing the error.
    void import('../install/androidUpdate.ts').then((m) => (m.isMissingFileError(error) ? m.repairMissingFiles() : false))
  }

  private details(): string {
    const e = this.state.error
    return [`Page: ${this.props.page}`, `Error: ${e?.message ?? ''}`, e?.stack?.split('\n').slice(0, 6).join('\n') ?? ''].join('\n')
  }

  private copy = () => {
    navigator.clipboard?.writeText(this.details()).then(
      () => this.setState({ copied: true }),
      () => {},
    )
  }

  private resetView = () => {
    for (const k of VIEW_KEYS) remove(k)
    this.setState({ error: null, copied: false })
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="card error page-guard" role="alert">
        <h2>{pick(W).pageError}</h2>
        <p>
          {pick(W).theOtherTabsStill}
        </p>
        <p className="small muted">{this.state.error.message}</p>
        <div className="page-guard-actions">
          <button onClick={() => this.setState({ error: null, copied: false })}>{pick(W).tryAgain}</button>
          <button onClick={this.resetView}>{pick(W).resetThisPageS}</button>
          <button onClick={this.copy}>{this.state.copied ? pick(W).copied : pick(W).copyTheError}</button>
        </div>
      </div>
    )
  }
}
