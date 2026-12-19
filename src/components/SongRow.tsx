import { Link } from 'react-router-dom'
import type { Song } from '../types'
import { useStore } from '../store'
import Cover from './Cover'

export default function SongRow({ song, queue }: { song: Song; queue: string[] }) {
  const { play, currentId, playing, toggleLike } = useStore()
  const active = currentId === song.id
  const ready = song.status === 'ready'
  return (
    <div className={`row ${active ? 'active' : ''}`}>
      <button className="coverbtn" disabled={!ready} onClick={() => play(song.id, queue)} aria-label="Reproducir">
        <Cover seed={song.seed} size={56} />
        <span className="playicon">{ready ? (active && playing ? '❚❚' : '▶') : '…'}</span>
      </button>
      <Link to={`/song/${song.id}`} className="rowmain">
        <strong>{song.title}</strong>
        <small>
          {song.status === 'generating' && <span className="tag gen">Generando…</span>}
          {song.status === 'failed' && <span className="tag bad">Falló</span>}
          {song.style || song.prompt}
        </small>
        {song.status === 'generating' && <span className="shimmer" aria-hidden />}
      </Link>
      <span className="plays">▶ {song.plays}</span>
      <button className={`like ${song.liked ? 'on' : ''}`} onClick={() => toggleLike(song.id)} aria-label="Me gusta">♥</button>
    </div>
  )
}
