import { Link, useNavigate, useParams } from 'react-router-dom'
import { allSongs, useStore } from '../store'
import { resolveAudio } from '../engines'
import Cover from '../components/Cover'

export default function SongPage() {
  const { id } = useParams()
  const nav = useNavigate()
  const { songs, playlists, play, toggleLike, removeSong, toggleInPlaylist } = useStore()
  const song = allSongs(songs).find((s) => s.id === id)
  if (!song) return <section className="page"><p className="empty">No se encontró la canción. <Link to="/library">Volver</Link></p></section>

  const download = async () => {
    const url = await resolveAudio(song)
    const a = document.createElement('a')
    a.href = url
    a.download = `${song.title}.${song.engine === 'demo' ? 'wav' : 'mp3'}`
    a.click()
  }

  return (
    <section className="page">
      <div className="hero">
        <Cover seed={song.seed} size={160} radius={22} />
        <div>
          <h1>{song.title}</h1>
          <p className="sub">{song.style || song.prompt}</p>
          <div className="actions">
            <button className="cta small" disabled={song.status !== 'ready'} onClick={() => play(song.id, [song.id])}>▶ Reproducir</button>
            <button className={`chip ${song.liked ? 'on' : ''}`} onClick={() => toggleLike(song.id)}>♥</button>
            <button className="chip" disabled={song.status !== 'ready'} onClick={download}>⬇ Descargar</button>
            {!song.featured && <button className="chip" onClick={() => { removeSong(song.id); nav('/library') }}>🗑 Eliminar</button>}
          </div>
        </div>
      </div>
      {song.status === 'failed' && <p className="error">⚠ {song.error}</p>}
      {song.lyrics && <div className="card"><h2>Letra</h2><pre className="lyrics">{song.lyrics}</pre></div>}
      {playlists.length > 0 && (
        <div className="card">
          <h2>Agregar a lista</h2>
          <div className="chips">
            {playlists.map((p) => (
              <button key={p.id} className={`chip ${p.songIds.includes(song.id) ? 'on' : ''}`} onClick={() => toggleInPlaylist(p.id, song.id)}>{p.name}</button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
