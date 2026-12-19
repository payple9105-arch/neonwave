import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../store'
import SongRow from '../components/SongRow'

export default function Library() {
  const songs = useStore((s) => s.songs)
  const [q, setQ] = useState('')
  const [onlyLiked, setOnlyLiked] = useState(false)
  const list = songs.filter((s) => (!onlyLiked || s.liked) && `${s.title} ${s.style}`.toLowerCase().includes(q.toLowerCase()))
  const queue = list.filter((s) => s.status === 'ready').map((s) => s.id)
  return (
    <section className="page">
      <h1>Mi biblioteca</h1>
      <div className="toolbar">
        <input type="search" aria-label="Buscar" placeholder="Buscar…" value={q} onChange={(e) => setQ(e.target.value)} />
        <button className={`chip ${onlyLiked ? 'on' : ''}`} aria-pressed={onlyLiked} onClick={() => setOnlyLiked(!onlyLiked)}>♥ Favoritas</button>
      </div>
      {songs.length === 0 ? (
        <div className="emptybox">
          <div className="emoji" aria-hidden>🎧</div>
          <h2>Tu biblioteca está vacía</h2>
          <p className="sub">Crea tu primera canción en unos segundos.</p>
          <Link to="/" className="cta small linkbtn">⚡ Crear canción</Link>
        </div>
      ) : list.length === 0 ? <p className="empty">Sin resultados.</p> : null}
      {list.map((s) => <SongRow key={s.id} song={s} queue={queue} />)}
    </section>
  )
}
