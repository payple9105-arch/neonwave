import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { GenerateRequest, Playlist, Settings, Song } from './types'
import { generate } from './engines'
import { FEATURED } from './featured'
import { refundCredits, removeFromCloud, spendCredits } from './cloud'
import { toast } from './ui'

const uid = () => Math.random().toString(36).slice(2, 10)
export const COST = 10
export type Repeat = 'off' | 'all' | 'one'

interface State {
  songs: Song[]
  playlists: Playlist[]
  settings: Settings
  credits: number
  queue: string[]
  currentId: string | null
  playing: boolean
  shuffle: boolean
  repeat: Repeat
  volume: number
  user: { id: string; email: string } | null
  setUser: (u: { id: string; email: string } | null) => void
  setCredits: (n: number) => void
  mergeFromCloud: (songs: Song[], playlists: Playlist[]) => void
  setSettings: (p: Partial<Settings>) => void
  createSong: (req: Omit<GenerateRequest, 'seed' | 'duration'> & { duration?: number }) => Promise<string | null>
  toggleLike: (id: string) => void
  removeSong: (id: string) => void
  addPlay: (id: string) => void
  addPlaylist: (name: string) => void
  removePlaylist: (id: string) => void
  toggleInPlaylist: (pid: string, sid: string) => void
  play: (id: string, queue?: string[]) => void
  setPlaying: (v: boolean) => void
  next: (auto?: boolean) => void
  prev: () => void
  toggleShuffle: () => void
  cycleRepeat: () => void
  setVolume: (v: number) => void
  clearLocal: () => void
}

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      songs: [],
      playlists: [],
      settings: { engine: 'demo', openUrl: '', apiUrl: '', apiKey: '', duration: 30 },
      credits: 500,
      queue: [],
      currentId: null,
      playing: false,
      shuffle: false,
      repeat: 'off',
      volume: 1,
      user: null,
      setUser: (user) => set({ user }),
      setCredits: (credits) => set({ credits }),
      mergeFromCloud: (cs, cp) =>
        set((s) => {
          const sIds = new Set(s.songs.map((x) => x.id))
          const pIds = new Set(s.playlists.map((x) => x.id))
          return {
            songs: [...s.songs, ...cs.filter((x) => !sIds.has(x.id))].sort((a, b) => b.createdAt - a.createdAt),
            playlists: [...s.playlists, ...cp.filter((x) => !pIds.has(x.id))],
          }
        }),
      setSettings: (p) => set((s) => ({ settings: { ...s.settings, ...p } })),
      createSong: async (req) => {
        const { settings } = get()
        let server: number | null
        try {
          server = await spendCredits(COST)
        } catch (e) {
          toast((e as Error).message, 'error')
          return null
        }
        if (server === -1 || (server === null && get().credits < COST)) {
          toast('No tienes créditos suficientes.', 'error')
          return null
        }
        const duration = req.duration ?? settings.duration
        const id = uid()
        const seed = Math.floor(Math.random() * 2 ** 31)
        const song: Song = {
          id, seed, duration, engine: settings.engine, params: req.params,
          title: req.title.trim() || 'Sin título', prompt: req.prompt, style: req.style,
          lyrics: req.lyrics, instrumental: req.instrumental,
          liked: false, plays: 0, status: 'generating', createdAt: Date.now(),
        }
        set((s) => ({ songs: [song, ...s.songs], credits: server ?? Math.max(0, s.credits - COST) }))
        generate(settings.engine, { ...req, seed, duration }, settings)
          .then((r) => {
            set((s) => ({ songs: s.songs.map((x) => (x.id === id ? { ...x, status: 'ready', audioUrl: r.audioUrl, duration: r.duration ?? x.duration } : x)) }))
            toast(`«${song.title}» está lista`, 'ok')
          })
          .catch(async (e: Error) => {
            const refunded = await refundCredits(COST)
            set((s) => ({
              credits: refunded ?? s.credits + COST,
              songs: s.songs.map((x) => (x.id === id ? { ...x, status: 'failed', error: e.message } : x)),
            }))
            toast('No se pudo crear la canción. Te devolvimos los créditos.', 'error')
          })
        return id
      },
      toggleLike: (id) => set((s) => ({ songs: s.songs.map((x) => (x.id === id ? { ...x, liked: !x.liked } : x)) })),
      removeSong: (id) => {
        removeFromCloud('nw_songs', id)
        set((s) => ({
          songs: s.songs.filter((x) => x.id !== id),
          playlists: s.playlists.map((p) => ({ ...p, songIds: p.songIds.filter((i) => i !== id) })),
          currentId: s.currentId === id ? null : s.currentId,
        }))
      },
      addPlay: (id) => set((s) => ({ songs: s.songs.map((x) => (x.id === id ? { ...x, plays: x.plays + 1 } : x)) })),
      addPlaylist: (name) => set((s) => ({ playlists: [...s.playlists, { id: uid(), name, songIds: [] }] })),
      removePlaylist: (id) => {
        removeFromCloud('nw_playlists', id)
        set((s) => ({ playlists: s.playlists.filter((p) => p.id !== id) }))
      },
      toggleInPlaylist: (pid, sid) =>
        set((s) => ({
          playlists: s.playlists.map((p) =>
            p.id === pid ? { ...p, songIds: p.songIds.includes(sid) ? p.songIds.filter((i) => i !== sid) : [...p.songIds, sid] } : p,
          ),
        })),
      play: (id, queue) => set((s) => ({ currentId: id, playing: true, queue: queue ?? s.queue })),
      setPlaying: (v) => set({ playing: v }),
      next: (auto) => {
        const { queue, currentId, shuffle, repeat } = get()
        if (!queue.length) return set({ playing: false })
        const i = queue.indexOf(currentId ?? '')
        if (shuffle && queue.length > 1) {
          let j = i
          while (j === i) j = Math.floor(Math.random() * queue.length)
          return set({ currentId: queue[j], playing: true })
        }
        if (i >= 0 && i < queue.length - 1) set({ currentId: queue[i + 1], playing: true })
        else if (repeat === 'all' || (!auto && queue.length > 1)) set({ currentId: queue[0], playing: true })
        else set({ playing: false })
      },
      prev: () => {
        const { queue, currentId } = get()
        const i = queue.indexOf(currentId ?? '')
        if (i > 0) set({ currentId: queue[i - 1], playing: true })
      },
      toggleShuffle: () => set((s) => ({ shuffle: !s.shuffle })),
      cycleRepeat: () => set((s) => ({ repeat: s.repeat === 'off' ? 'all' : s.repeat === 'all' ? 'one' : 'off' })),
      setVolume: (volume) => set({ volume }),
      clearLocal: () => set({ songs: [], playlists: [], currentId: null, playing: false, queue: [] }),
    }),
    {
      name: 'neonwave-v1',
      partialize: (s) => ({ songs: s.songs, playlists: s.playlists, settings: s.settings, credits: s.credits, shuffle: s.shuffle, repeat: s.repeat, volume: s.volume }),
      // una canción que quedó "generando" al cerrar la app se marca como fallida
      onRehydrateStorage: () => (state) => {
        if (state) state.songs = state.songs.map((x) => (x.status === 'generating' ? { ...x, status: 'failed', error: 'Se interrumpió la generación' } : x))
      },
    },
  ),
)

export const allSongs = (songs: Song[]) => [...FEATURED, ...songs]
