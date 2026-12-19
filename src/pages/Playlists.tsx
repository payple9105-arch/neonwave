import { useState } from 'react'
import { allSongs, useStore } from '../store'
import SongRow from '../components/SongRow'

export default function Playlists() {
  const { playlists, songs, addPlaylist, removePlaylist } = useStore()
  const [name, setName] = useState('')
  const all = allSongs(songs)
  return (
    <section className="page">
      <h1>Listas</h1>
      <div className="toolbar">
        <input placeholder="Nombre de la lista nueva" value={name} onChange={(e) => setName(e.target.value)} />
        <button className="chip on" disabled={!name.trim()} onClick={() => { addPlaylist(name.trim()); setName('') }}>+ Crear</button>
      </div>
      {playlists.length === 0 && <p className="empty">Crea una lista y agrégale canciones desde la página de cada canción.</p>}
      {playlists.map((p) => {
        const items = p.songIds.map((id) => all.find((s) => s.id === id)).filter(Boolean) as typeof all
        return (
          <div key={p.id} className="card">
            <div className="cardhead"><h2>{p.name}</h2><button className="chip" onClick={() => removePlaylist(p.id)}>Eliminar</button></div>
            {items.length === 0 && <p className="empty">Vacía</p>}
            {items.map((s) => <SongRow key={s.id} song={s} queue={items.map((x) => x.id)} />)}
          </div>
        )
      })}
    </section>
  )
}
