import { useState } from 'react'
import { FEATURED } from '../featured'
import SongRow from '../components/SongRow'

const GENRES = ['Todo', 'synthwave', 'anime', 'lofi', 'rock', 'pop', 'ambient', 'epic', 'jazz', 'reggaeton', 'trap', 'orquestal']

export default function Explore() {
  const [q, setQ] = useState('')
  const [g, setG] = useState('Todo')
  const list = FEATURED.filter((s) => {
    const text = `${s.title} ${s.style}`.toLowerCase()
    return (g === 'Todo' || text.includes(g)) && text.includes(q.toLowerCase())
  })
  const queue = list.map((s) => s.id)
  return (
    <section className="page">
      <h1>Explorar</h1>
      <p className="sub">Pistas de muestra generadas por el sintetizador integrado.</p>
      <div className="toolbar"><input type="search" aria-label="Buscar" placeholder="Buscar canciones…" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div className="chips scroll">
        {GENRES.map((x) => <button key={x} className={`chip ${g === x ? 'on' : ''}`} aria-pressed={g === x} onClick={() => setG(x)}>{x}</button>)}
      </div>
      {list.length === 0 && <p className="empty">No hay resultados para esa búsqueda.</p>}
      {list.map((s) => <SongRow key={s.id} song={s} queue={queue} />)}
    </section>
  )
}
