import { Component, type ReactNode } from 'react'

export default class ErrorBoundary extends Component<{ children: ReactNode }, { error: Error | null }> {
  state = { error: null as Error | null }
  static getDerivedStateFromError(error: Error) { return { error } }
  render() {
    if (!this.state.error) return this.props.children
    return (
      <section className="page">
        <h1>Algo salió mal</h1>
        <p className="sub">La app tuvo un error inesperado. Tus canciones siguen guardadas.</p>
        <button className="cta small" onClick={() => location.reload()}>Recargar</button>
      </section>
    )
  }
}
