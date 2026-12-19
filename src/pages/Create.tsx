import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { COST, useStore } from '../store'
import { ENGINES } from '../engines'
import { toast } from '../ui'

const IDEAS = [
  'Un opening épico de anime sobre un héroe que rompe sus cadenas',
  'Synthwave nocturno para conducir por una ciudad cyberpunk',
  'Lofi tranquilo para estudiar mientras llueve',
  'Rock enérgico para pelear contra el jefe final',
  'Pop alegre de videojuego retro con melodía pegadiza',
  'Tema ambiental para viajar entre estrellas',
]
const PRESETS = ['synthwave', 'anime opening', 'lofi chill', 'rock', 'edm', 'pop', 'epic orquestal', 'ambient', 'voz femenina', 'voz masculina', '140 bpm', 'guitarra eléctrica']
const TEMPLATE = '[Verso 1]\n\n[Pre-coro]\n\n[Coro]\n\n[Verso 2]\n\n[Puente]\n\n[Coro final]'
const tokens = (s: string) => s.split(',').map((x) => x.trim()).filter(Boolean)

export default function Create() {
  const nav = useNavigate()
  const { createSong, credits, settings } = useStore()
  const [mode, setMode] = useState<'simple' | 'custom'>('simple')
  const [prompt, setPrompt] = useState('')
  const [lyrics, setLyrics] = useState('')
  const [style, setStyle] = useState('')
  const [title, setTitle] = useState('')
  const [instrumental, setInstrumental] = useState(false)
  const [busy, setBusy] = useState(false)
  const engine = ENGINES.find((e) => e.id === settings.engine)!

  const hasInput = mode === 'simple' ? prompt.trim() : style.trim() || lyrics.trim()
  const enough = credits >= COST
  const togglePreset = (g: string) => {
    const t = tokens(style)
    setStyle((t.includes(g) ? t.filter((x) => x !== g) : [...t, g]).join(', '))
  }

  const submit = async () => {
    if (busy) return
    setBusy(true)
    const id = await createSong({
      title,
      prompt: mode === 'simple' ? prompt.trim() : style.trim(),
      style: mode === 'simple' ? prompt.trim() : style.trim(),
      lyrics: mode === 'custom' ? lyrics : '',
      instrumental,
    })
    setBusy(false)
    if (id) { toast('Creando tu canción…'); nav('/library') }
  }

  return (
    <section className="page">
      <h1>Crear</h1>
      <div className="seg" role="tablist">
        <button role="tab" aria-selected={mode === 'simple'} className={mode === 'simple' ? 'on' : ''} onClick={() => setMode('simple')}>Simple</button>
        <button role="tab" aria-selected={mode === 'custom'} className={mode === 'custom' ? 'on' : ''} onClick={() => setMode('custom')}>Personalizado</button>
      </div>

      {mode === 'simple' ? (
        <>
          <label className="field">
            <span className="flabel">Describe tu canción <small>{prompt.length}/500</small></span>
            <textarea rows={5} maxLength={500} value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder={IDEAS[0] + '…'} />
          </label>
          <button className="chip" onClick={() => setPrompt(IDEAS[Math.floor(Math.random() * IDEAS.length)])}>🎲 Sorpréndeme</button>
        </>
      ) : (
        <>
          <label className="field">
            <span className="flabel">Letra <small>{lyrics.length}/3000</small></span>
            <textarea rows={8} maxLength={3000} disabled={instrumental} value={lyrics} onChange={(e) => setLyrics(e.target.value)} placeholder={'[Verso]\nEscribe tu letra aquí…\n[Coro]\n…'} />
          </label>
          {!instrumental && !lyrics && <button className="chip" onClick={() => setLyrics(TEMPLATE)}>＋ Insertar estructura</button>}
          <label className="field top">
            <span className="flabel">Estilos de música <small>{style.length}/200</small></span>
            <input maxLength={200} value={style} onChange={(e) => setStyle(e.target.value)} placeholder="synthwave, voz femenina, 140 bpm" />
          </label>
          <div className="chips">
            {PRESETS.map((g) => (
              <button key={g} className={`chip ${tokens(style).includes(g) ? 'on' : ''}`} aria-pressed={tokens(style).includes(g)} onClick={() => togglePreset(g)}>{g}</button>
            ))}
          </div>
          <label className="field">
            Título
            <input maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Opcional" />
          </label>
        </>
      )}

      <label className="check">
        <input type="checkbox" checked={instrumental} onChange={(e) => setInstrumental(e.target.checked)} />
        Instrumental (sin voz)
      </label>

      <div className="enginebox">Motor: <strong>{engine.label}</strong> · Créditos: <strong>{credits}</strong> ({COST} por canción)</div>
      {!enough && <p className="error">No tienes créditos suficientes para crear otra canción.</p>}
      <button className="cta" disabled={!hasInput || !enough || busy} onClick={submit}>{busy ? 'Creando…' : '⚡ Crear canción'}</button>
    </section>
  )
}
