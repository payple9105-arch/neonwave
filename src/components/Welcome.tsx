import { useState } from 'react'

const KEY = 'nw-welcomed'
export default function Welcome() {
  const [show, setShow] = useState(() => { try { return !localStorage.getItem(KEY) } catch { return false } })
  if (!show) return null
  const close = () => { try { localStorage.setItem(KEY, '1') } catch { /* sin almacenamiento */ } setShow(false) }
  return (
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="wtitle">
      <div className="modalbox">
        <div className="logo big">NEON<span>WAVE</span></div>
        <h2 id="wtitle">Crea música con IA</h2>
        <ul className="welcome">
          <li><b>⚡ Describe</b> una canción o escribe tu propia letra.</li>
          <li><b>♫ Guarda</b> todo en tu biblioteca y organízalo en listas.</li>
          <li><b>☁ Crea una cuenta</b> en Perfil para sincronizar tus canciones entre dispositivos.</li>
        </ul>
        <p className="sub">La música se genera con inteligencia artificial. Revisa el aviso de uso en Perfil.</p>
        <button className="cta" onClick={close}>Empezar</button>
      </div>
    </div>
  )
}
