import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'
import { useUi, toast } from '../ui'
import { deleteCloudData, supabase } from '../cloud'
import { ENGINES } from '../engines'

export default function Settings() {
  const { settings, setSettings, credits, user, clearLocal } = useStore()
  const recovery = useUi((s) => s.recovery)
  const setRecovery = useUi((s) => s.setRecovery)
  const [email, setEmail] = useState('')
  const [pass, setPass] = useState('')
  const [newPass, setNewPass] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  const auth = async (mode: 'in' | 'up') => {
    if (!supabase || busy) return
    if (!email || pass.length < 6) return setMsg('Escribe tu correo y una contraseña de al menos 6 caracteres.')
    setBusy(true); setMsg('')
    const r = mode === 'in' ? await supabase.auth.signInWithPassword({ email, password: pass }) : await supabase.auth.signUp({ email, password: pass })
    setBusy(false)
    if (r.error) setMsg(r.error.message)
    else if (mode === 'up' && !r.data.session) setMsg('Revisa tu correo para confirmar la cuenta.')
  }
  const forgot = async () => {
    if (!supabase) return
    if (!email) return setMsg('Escribe tu correo arriba y vuelve a tocar «Olvidé mi contraseña».')
    const r = await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${location.origin}${import.meta.env.BASE_URL}` })
    setMsg(r.error ? r.error.message : 'Te enviamos un correo para restablecer tu contraseña.')
  }
  const savePass = async () => {
    if (!supabase || newPass.length < 6) return setMsg('La contraseña debe tener al menos 6 caracteres.')
    const r = await supabase.auth.updateUser({ password: newPass })
    if (r.error) setMsg(r.error.message)
    else { setRecovery(false); setNewPass(''); setMsg(''); toast('Contraseña actualizada', 'ok') }
  }
  const wipeCloud = async () => {
    if (!confirm('¿Borrar TODAS tus canciones y listas de la nube? No se puede deshacer.')) return
    toast((await deleteCloudData()) ? 'Datos de la nube borrados' : 'No se pudo borrar', 'info')
  }
  const wipeLocal = () => {
    if (!confirm('¿Borrar las canciones y listas guardadas en este dispositivo?')) return
    clearLocal(); toast('Datos locales borrados', 'ok')
  }

  return (
    <section className="page">
      <h1>Perfil y ajustes</h1>

      <div className="card">
        <h2>Cuenta y nube</h2>
        {!supabase && <p className="sub">Modo local: tus canciones se guardan solo en este dispositivo.</p>}
        {supabase && recovery && (
          <>
            <p className="sub">Elige tu nueva contraseña.</p>
            <label className="field">Nueva contraseña<input type="password" autoComplete="new-password" value={newPass} onChange={(e) => setNewPass(e.target.value)} /></label>
            <button className="cta small" onClick={savePass}>Guardar contraseña</button>
          </>
        )}
        {supabase && user && !recovery && (
          <>
            <p className="sub">Sesión iniciada como <strong>{user.email}</strong>. Tus canciones y listas se sincronizan.</p>
            <div className="actions"><button className="chip" onClick={() => supabase?.auth.signOut()}>Cerrar sesión</button><button className="chip" onClick={wipeCloud}>Borrar mis datos de la nube</button></div>
          </>
        )}
        {supabase && !user && !recovery && (
          <>
            <label className="field">Correo<input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@correo.com" /></label>
            <label className="field">Contraseña<input type="password" autoComplete="current-password" value={pass} onChange={(e) => setPass(e.target.value)} /></label>
            <div className="actions"><button className="cta small" disabled={busy} onClick={() => auth('in')}>Entrar</button><button className="chip" disabled={busy} onClick={() => auth('up')}>Crear cuenta</button><button className="chip" onClick={forgot}>Olvidé mi contraseña</button></div>
          </>
        )}
        {msg && <p className="error" role="alert">{msg}</p>}
      </div>

      <div className="card"><h2>Créditos</h2><p className="big">{credits}</p><p className="sub">{user ? 'Saldo de tu cuenta.' : 'Saldo local. Inicia sesión para tener un saldo de cuenta.'}</p></div>

      <div className="card">
        <h2>Motor de música</h2>
        {ENGINES.map((e) => (
          <label key={e.id} className={`opt ${settings.engine === e.id ? 'on' : ''}`}>
            <input type="radio" name="engine" checked={settings.engine === e.id} onChange={() => setSettings({ engine: e.id })} />
            <span><strong>{e.label}</strong><small>{e.desc}</small></span>
          </label>
        ))}
        {settings.engine === 'open' && (
          <label className="field">URL de tu servidor<input value={settings.openUrl} onChange={(e) => setSettings({ openUrl: e.target.value })} placeholder="https://mi-servidor.com" /></label>
        )}
        {settings.engine === 'api' && (
          <>
            <label className="field">URL de la API<input value={settings.apiUrl} onChange={(e) => setSettings({ apiUrl: e.target.value })} placeholder="https://tu-backend.com/music" /></label>
            <label className="field">Clave (opcional)<input type="password" value={settings.apiKey} onChange={(e) => setSettings({ apiKey: e.target.value })} /></label>
            <p className="sub">Por seguridad, lo ideal es que la clave viva en tu backend y no en el navegador.</p>
          </>
        )}
        <label className="field">Duración: {settings.duration} s<input type="range" min={15} max={120} step={5} value={settings.duration} onChange={(e) => setSettings({ duration: +e.target.value })} /></label>
      </div>

      <div className="card">
        <h2>Legal y datos</h2>
        <p className="links"><Link to="/legal/terminos">Términos de uso</Link> · <Link to="/legal/privacidad">Privacidad</Link> · <Link to="/legal/ia">Aviso de contenido con IA</Link></p>
        <button className="chip" onClick={wipeLocal}>Borrar datos de este dispositivo</button>
      </div>
      <p className="sub">NeonWave 1.0</p>
    </section>
  )
}
