import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { COST, useStore } from '../store'
import { ENGINES } from '../engines'
import { toast } from '../ui'
import Picker from '../components/Picker'
import { DEFAULT_PARAMS, GENRE_COUNT, GENRE_FAMILIES, INSTRUMENT_COUNT, INSTRUMENT_FAMILIES, KEYS, LANGUAGES, MOODS, VOCALS } from '../genres'
import type { Params } from '../types'

const IDEAS = [
  'Un opening épico de anime sobre un héroe que rompe sus cadenas',
  'Synthwave nocturno para conducir por una ciudad cyberpunk',
  'Lofi tranquilo para estudiar mientras llueve',
  'Rock enérgico para pelear contra el jefe final',
  'Pop alegre de videojuego retro con melodía pegadiza',
  'Tema ambiental para viajar entre estrellas',
  'Reggaetón veraniego con trompetas y coro pegadizo',
  'Jazz suave de bar con saxofón y piano',
]
const TEMPLATE = '[Verso 1]\n\n[Pre-coro]\n\n[Coro]\n\n[Verso 2]\n\n[Puente]\n\n[Coro final]'
const toggle = (arr: string[], v: string) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v])

export default function Create() {
  const nav = useNavigate()
  const { createSong, credits, settings } = useStore()
  const [mode, setMode] = useState<'simple' | 'custom'>('simple')
  const [prompt, setPrompt] = useState('')
  const [lyrics, setLyrics] = useState('')
  const [style, setStyle] = useState('')
  const [title, setTitle] = useState('')
  const [instrumental, setInstrumental] = useState(false)
  const [p, setP] = useState<Params>({ ...DEFAULT_PARAMS })
  const [busy, setBusy] = useState(false)
  const engine = ENGINES.find((e) => e.id === settings.engine)!
  const set = (patch: Partial<Params>) => setP((x) => ({ ...x, ...patch }))

  const styleText = [style.trim(), ...p.genres, ...p.moods, ...p.instruments].filter(Boolean).join(', ')
  const hasInput = mode === 'simple' ? prompt.trim() : styleText || lyrics.trim()
  const isCloud = settings.engine === 'cloud'
  const enough = !isCloud || credits >= COST

  const submit = async () => {
    if (busy) return
    setBusy(true)
    const text = mode === 'simple' ? prompt.trim() : styleText
    const id = await createSong({
      title,
      prompt: text,
      style: text,
      lyrics: mode === 'custom' ? lyrics : '',
      instrumental,
      params: mode === 'custom' ? p : undefined,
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
            <span className="flabel">Estilos libres <small>{style.length}/200</small></span>
            <input maxLength={200} value={style} onChange={(e) => setStyle(e.target.value)} placeholder="Ej.: voz susurrada, 140 bpm, final épico" />
          </label>

          <details className="acc" open>
            <summary>Géneros <small>{GENRE_COUNT} disponibles</small></summary>
            <Picker title="Géneros" families={GENRE_FAMILIES} selected={p.genres} max={5} onToggle={(v) => set({ genres: toggle(p.genres, v) })} />
          </details>
          <details className="acc">
            <summary>Instrumentos <small>{INSTRUMENT_COUNT} disponibles</small></summary>
            <Picker title="Instrumentos" families={INSTRUMENT_FAMILIES} selected={p.instruments} max={8} onToggle={(v) => set({ instruments: toggle(p.instruments, v) })} />
          </details>
          <details className="acc">
            <summary>Ánimo</summary>
            <div className="chips">
              {MOODS.map((m) => <button key={m} className={`chip ${p.moods.includes(m) ? 'on' : ''}`} aria-pressed={p.moods.includes(m)} onClick={() => set({ moods: toggle(p.moods, m) })}>{m}</button>)}
            </div>
          </details>
          <details className="acc">
            <summary>Opciones avanzadas</summary>
            <div className="grid2">
              <label className="field">Voz<select value={p.vocal} disabled={instrumental} onChange={(e) => set({ vocal: e.target.value })}>{VOCALS.map((x) => <option key={x}>{x}</option>)}</select></label>
              <label className="field">Idioma<select value={p.language} disabled={instrumental} onChange={(e) => set({ language: e.target.value })}>{LANGUAGES.map((x) => <option key={x}>{x}</option>)}</select></label>
              <label className="field">Tonalidad<select value={p.key} onChange={(e) => set({ key: e.target.value })}>{KEYS.map((x) => <option key={x}>{x}</option>)}</select></label>
              <label className="field">Tempo: {p.bpm ? `${p.bpm} bpm` : 'Auto'}
                <input type="range" min={50} max={200} value={p.bpm ?? 50} onChange={(e) => set({ bpm: +e.target.value })} />
                {p.bpm && <button className="chip small" onClick={() => set({ bpm: null })}>Volver a Auto</button>}
              </label>
            </div>
            <label className="field">Excluir estilos<input maxLength={120} value={p.exclude} onChange={(e) => set({ exclude: e.target.value })} placeholder="Ej.: batería, autotune" /></label>
            <label className="field">Rareza: {p.weirdness}%<input type="range" min={0} max={100} value={p.weirdness} onChange={(e) => set({ weirdness: +e.target.value })} /></label>
            <label className="field">Fidelidad al estilo: {p.styleInfluence}%<input type="range" min={0} max={100} value={p.styleInfluence} onChange={(e) => set({ styleInfluence: +e.target.value })} /></label>
          </details>

          <label className="field top">
            Título
            <input maxLength={80} value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Opcional" />
          </label>
        </>
      )}

      <label className="check">
        <input type="checkbox" checked={instrumental} onChange={(e) => setInstrumental(e.target.checked)} />
        Instrumental (sin voz)
      </label>

      <div className="enginebox">Motor: <strong>{engine.label}</strong> {isCloud ? <> · Créditos: <strong>{credits}</strong> ({COST} por canción)</> : <> · Gratis e ilimitado</>}</div>
      {settings.engine === 'demo' && mode === 'custom' && <p className="sub">El motor demo usa género, instrumentos, tempo, tonalidad y rareza. Voz, idioma, exclusiones y fidelidad solo los aprovechan los motores reales.</p>}
      {!enough && <p className="error">No tienes créditos suficientes para crear otra canción.</p>}
      <button className="cta" disabled={!hasInput || !enough || busy} onClick={submit}>{busy ? 'Creando…' : '⚡ Crear canción'}</button>
    </section>
  )
}
