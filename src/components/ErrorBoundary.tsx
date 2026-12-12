import { Component, type ReactNode } from 'react'

type Props = { children: ReactNode }
type State = { error: Error | null }

/**
 * Catches a crash in one screen so the app does not turn into a blank page.
 * Rendered with key={pathname}, so moving to another screen resets it.
 */
export default class ErrorBoundary extends Component<Props, State> {
  state: State = { error: null }

  static getDerivedStateFromError(error: Error): State {
    return { error }
  }

  componentDidCatch(error: Error) {
    console.error('[Bloom] screen crashed:', error)
  }

  render() {
    if (!this.state.error) return this.props.children
    return (
      <section className="empty-state" role="alert">
        <h2 className="empty-state__title">Da ist etwas schiefgelaufen</h2>
        <p className="empty-state__text">
          Diese Seite konnte nicht angezeigt werden. Deine Pflanzen und Einträge sind sicher auf dem Gerät gespeichert.
        </p>
        <div className="empty-state__actions">
          <button type="button" className="button button--primary" onClick={() => window.location.reload()}>Neu laden</button>
          <a href="#/heute" className="button button--ghost" onClick={() => this.setState({ error: null })}>Zu Heute</a>
        </div>
        <p className="muted small error-detail">{this.state.error.message}</p>
      </section>
    )
  }
}
