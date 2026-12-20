import { Link, useNavigate, useParams } from 'react-router-dom'
import { allSongs, useStore } from '../store'
import { resolveAudio } from '../engines'
import { toast } from '../ui'
import Cover from '../components/Cover'

export default function SongPage() {
  const { id } = useParams()
  const nav = useNavigate()
  const { songs, playlists, play, toggleLike, removeSong, toggleInPlaylist, createSong } = useStore()
  const song = allSongs(songs).find((s) => s.id === id)
  if (!song) return <section className="page"><p className="empty">No se encontró la canción. <Link to="/library">Volver</Link></p></section>

  const download = async () => {
    const url = await resolveAudio(song)
    const a = document.createElement('a')
    a.href = url
    a.download = `${song.title}.${song.engine === 'demo' ? 'wav' : 'mp3'}`
    a.click()
  }
  const make = async (suffix: string, duration?: number) => {
    const nid = await createSong({
      title: `${song.title} (${suffix})`, prompt: song.prompt, style: song.style, lyrics: song.lyrics,
      instrumental: song.instrumental, params: song.params, duration,
    })
    if (nid) { toast('Creando tu canción…'); nav('/library') }
  }
  const share = async () => {
    const url = location.href
    try {
      if (navigator.share) await navigator.share({ title: song.title, text: `Escucha «${song.title}» en NeonWave`, url })
      else { await navigator.clipboard.writeText(url); toast('Enlace copiado', 'ok') }
    } catch { /* el usuario canceló */ }
  }
  const copyLyrics = async () => { await navigator.clipboard.writeText(song.lyrics); toast('Letra copiada', 'ok') }
  const ready = song.status === 'ready'
  const p = song.params
  const tags = p ? [...p.genres, ...p.instruments, ...p.moods] : []

  return (
    <section className="page">
      <div className="hero">
        <Cover seed={song.seed} size={160} radius={22} />
        <div>
          <h1>{song.title}</h1>
          <p className="sub">{song.style || song.prompt}</p>
          <div className="actions">
            <button className="cta small" disabled={!ready} onClick={() => play(song.id, [song.id])}>▶ Reproducir</button>
            <button className={`chip ${song.liked ? 'on' : ''}`} aria-pressed={song.liked} onClick={() => toggleLike(song.id)}>♥</button>
            <button className="chip" disabled={!ready} onClick={download}>⬇ Descargar</button>
            <button className="chip" onClick={share}>↗ Compartir</button>
          </div>
        </div>
      </div>

      {!song.featured && (
        <div className="card">
          <h2>Herramientas</h2>
          <div className="actions">
            <button className="chip" disabled={!ready} onClick={() => make('remix')}>🔁 Remix (nueva versión)</button>
            <button className="chip" disabled={!ready || song.duration >= 120} onClick={() => make('extendida', Math.min(120, song.duration + 30))}>➕ Extender +30 s</button>
            <button className="chip" onClick={() => { removeSong(song.id); nav('/library') }}>🗑 Eliminar</button>
          </div>
          <p className="sub">Cada acción crea una canción nueva y cuesta créditos. Remix y Extender regeneran con los mismos ajustes; no editan el audio original.</p>
        </div>
      )}

      {song.status === 'failed' && <p className="error">⚠ {song.error}</p>}
      {tags.length > 0 && <div className="card"><h2>Ingredientes</h2><div className="chips">{tags.map((t) => <span key={t} className="chip static">{t}</span>)}</div>
        <p className="sub">{[p?.bpm ? `${p.bpm} bpm` : null, p && p.key !== 'Auto' ? p.key : null, p && p.vocal !== 'Auto' ? p.vocal : null, p && p.language !== 'Auto' ? p.language : null].filter(Boolean).join(' · ')}</p></div>}
      {song.lyrics && <div className="card"><div className="cardhead"><h2>Letra</h2><button className="chip" onClick={copyLyrics}>Copiar</button></div><pre className="lyrics">{song.lyrics}</pre></div>}
      {playlists.length > 0 && (
        <div className="card">
          <h2>Agregar a lista</h2>
          <div className="chips">
            {playlists.map((pl) => (
              <button key={pl.id} className={`chip ${pl.songIds.includes(song.id) ? 'on' : ''}`} onClick={() => toggleInPlaylist(pl.id, song.id)}>{pl.name}</button>
            ))}
          </div>
        </div>
      )}
    </section>
  )
}
