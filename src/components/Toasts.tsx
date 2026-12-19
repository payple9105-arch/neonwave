import { useUi } from '../ui'

export default function Toasts() {
  const { toasts, dismiss } = useUi()
  return (
    <div className="toasts" role="status" aria-live="polite">
      {toasts.map((t) => (
        <button key={t.id} className={`toast ${t.kind}`} onClick={() => dismiss(t.id)}>{t.msg}</button>
      ))}
    </div>
  )
}
