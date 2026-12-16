// Catches a crash inside one tab, so the rest of the app stays on screen and the
// person sees what went wrong instead of a blank page.
import { Component, type ReactNode } from 'react'
import { tr } from '../i18n/lang'

/** Saved choices for how a page looks. Clearing them never touches saved people. */
const VIEW_KEYS = ['bazi.group.v1', 'bazi.system.v1', 'bazi.groupOpen.v1', 'bazi.readingMode.v1']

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
    for (const k of VIEW_KEYS) {
      try {
        globalThis.localStorage?.removeItem(k)
      } catch {
        /* storage blocked */
      }
    }
    this.setState({ error: null, copied: false })
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <div className="card error page-guard" role="alert">
        <h2>{tr({ en: 'This page hit an error', th: 'หน้านี้มีข้อผิดพลาด' })}</h2>
        <p>
          {tr({
            en: 'The other tabs still work, and your saved people are safe. Try again first. If the page stays broken, copy the error and send it to whoever looks after the app.',
            th: 'แท็บอื่นยังใช้ได้ และข้อมูลคนที่บันทึกไว้ไม่หาย ลองใหม่ก่อน ถ้ายังเสียอยู่ ให้คัดลอกข้อผิดพลาดแล้วส่งให้คนที่ดูแลแอป',
          })}
        </p>
        <p className="small muted">{this.state.error.message}</p>
        <div className="page-guard-actions">
          <button onClick={() => this.setState({ error: null, copied: false })}>{tr({ en: 'Try again', th: 'ลองใหม่' })}</button>
          <button onClick={this.resetView}>{tr({ en: 'Reset this page’s view and try again', th: 'ล้างการตั้งค่าการแสดงผลแล้วลองใหม่' })}</button>
          <button onClick={this.copy}>{this.state.copied ? tr({ en: 'Copied', th: 'คัดลอกแล้ว' }) : tr({ en: 'Copy the error', th: 'คัดลอกข้อผิดพลาด' })}</button>
        </div>
      </div>
    )
  }
}
