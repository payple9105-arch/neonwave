import { useCallback, useEffect, useRef, useState } from 'react'
import { allSongs, useStore } from '../store'
import { resolveAudio } from '../engines'
import { useUi } from '../ui'
import Cover from './Cover'
import Visualizer from './Visualizer'

const fmt = (t: number) => (isFinite(t) ? `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}` : '0:00')

export default function PlayerBar() {
  const { songs, currentId, playing, setPlaying, next, prev, addPlay, shuffle, repeat, volume, toggleShuffle, cycleRepeat, setVolume, toggleLike } = useStore()
  const open = useUi((s) => s.nowOpen)
  const setOpen = useUi((s) => s.setNowOpen)
  const song = allSongs(songs).find((s) => s.id === currentId)
  const audio = useRef<HTMLAudioElement>(null)
  const [pos, setPos] = useState(0)
  const [dur, setDur] = useState(0)
  const [loading, setLoading] = useState(false)
  const [failed, setFailed] = useState(false)
  const getTime = useCallback(() => audio.current?.currentTime ?? 0, [])
  const seek = (t: number) => { if (audio.current) audio.current.currentTime = Math.max(0, Math.min(t, audio.current.duration || t)) }

  // cargar la pista al cambiar de canción
  useEffect(() => {
    const a = audio.current
    if (!a || !song) return
    let cancel = false
    setLoading(true); setFailed(false); setPos(0); setDur(0)
    resolveAudio(song).then((url) => {
      if (cancel) return
      a.src = url
      a.volume = useStore.getState().volume
      setLoading(false)
      addPlay(song.id)
      if (useStore.getState().playing) a.play().catch(() => setPlaying(false))
    }).catch(() => { if (!cancel) { setLoading(false); setFailed(true); setPlaying(false) } })
    return () => { cancel = true }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [song?.id])

  useEffect(() => {
    const a = audio.current
    if (!a || !a.src) return
    if (playing) a.play().catch(() => setPlaying(false))
    else a.pause()
  }, [playing, setPlaying])

  useEffect(() => { if (audio.current) audio.current.volume = volume }, [volume])

  // controles de la pantalla de bloqueo / auriculares
  useEffect(() => {
    if (!song || !('mediaSession' in navigator)) return
    const ms = navigator.mediaSession
    ms.metadata = new MediaMetadata({ title: song.title, artist: 'NeonWave', album: song.style, artwork: [{ src: `${import.meta.env.BASE_URL}icon-512.png`, sizes: '512x512', type: 'image/png' }] })
    ms.setActionHandler('play', () => setPlaying(true))
    ms.setActionHandler('pause', () => setPlaying(false))
    ms.setActionHandler('previoustrack', prev)
    ms.setActionHandler('nexttrack', () => next())
    ms.setActionHandler('seekto', (d) => { if (d.seekTime != null) seek(d.seekTime) })
  }, [song, setPlaying, prev, next])
  useEffect(() => { if ('mediaSession' in navigator) navigator.mediaSession.playbackState = playing ? 'playing' : 'paused' }, [playing])

  // atajos de teclado
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement
      if (/INPUT|TEXTAREA|SELECT/.test(t.tagName) || e.metaKey || e.ctrlKey || !useStore.getState().currentId) return
      if (e.code === 'Space') { e.preventDefault(); setPlaying(!useStore.getState().playing) }
      else if (e.key === 'ArrowRight') seek(getTime() + 5)
      else if (e.key === 'ArrowLeft') seek(getTime() - 5)
      else if (e.key === 'n') next()
      else if (e.key === 'p') prev()
      else if (e.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [next, prev, setPlaying, setOpen, getTime])

  const onEnded = () => {
    if (repeat === 'one' && audio.current) { audio.current.currentTime = 0; audio.current.play() } else next(true)
  }

  if (!song) return null
  const status = failed ? 'No se pudo cargar el audio' : loading ? 'Cargando…' : song.style

  const controls = (
    <div className="pctl">
      <button className={shuffle ? 'tog on' : 'tog'} onClick={toggleShuffle} aria-label="Orden aleatorio" aria-pressed={shuffle}>🔀</button>
      <button onClick={prev} aria-label="Anterior">⏮</button>
      <button className="big" onClick={() => setPlaying(!playing)} aria-label={playing ? 'Pausar' : 'Reproducir'}>{playing ? '❚❚' : '▶'}</button>
      <button onClick={() => next()} aria-label="Siguiente">⏭</button>
      <button className={repeat !== 'off' ? 'tog on' : 'tog'} onClick={cycleRepeat} aria-label={`Repetir: ${repeat}`}>{repeat === 'one' ? '🔂' : '🔁'}</button>
    </div>
  )
  const seekbar = (
    <div className="pseek">
      <small>{fmt(pos)}</small>
      <input type="range" aria-label="Posición" min={0} max={dur || 1} step={0.1} value={pos} onChange={(e) => seek(+e.target.value)} />
      <small>{fmt(dur)}</small>
    </div>
  )

  return (
    <>
      <audio key={song.id} ref={audio} onTimeUpdate={(e) => setPos(e.currentTarget.currentTime)} onLoadedMetadata={(e) => setDur(e.currentTarget.duration)} onEnded={onEnded} onError={() => { if (audio.current?.src) setFailed(true) }} />
      <div className="player">
        <button className="pleft" onClick={() => setOpen(true)} aria-label="Abrir reproductor completo">
          <Cover seed={song.seed} size={44} radius={10} />
          <div className="pinfo"><strong>{song.title}</strong><small>{status}</small></div>
        </button>
        {controls}
        {seekbar}
        <label className="vol"><span aria-hidden>🔊</span><input type="range" aria-label="Volumen" min={0} max={1} step={0.05} value={volume} onChange={(e) => setVolume(+e.target.value)} /></label>
      </div>

      {open && (
        <div className="now" role="dialog" aria-modal="true" aria-label="Reproduciendo ahora">
          <button className="nowclose" onClick={() => setOpen(false)} aria-label="Cerrar">⌄</button>
          <Cover seed={song.seed} size={Math.min(300, window.innerWidth - 80)} radius={28} />
          <h2>{song.title}</h2>
          <p className="sub">{status}</p>
          <Visualizer getTime={getTime} playing={playing} seed={song.seed} />
          {seekbar}
          {controls}
          <button className={`chip ${song.liked ? 'on' : ''}`} onClick={() => toggleLike(song.id)} aria-pressed={song.liked}>♥ Me gusta</button>
          {song.lyrics && <pre className="lyrics nowlyrics">{song.lyrics}</pre>}
        </div>
      )}
    </>
  )
}
