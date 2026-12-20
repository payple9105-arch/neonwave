export type EngineId = 'demo' | 'open' | 'api' | 'cloud'

export interface Params {
  genres: string[]
  instruments: string[]
  moods: string[]
  vocal: string
  language: string
  bpm: number | null
  key: string
  exclude: string
  weirdness: number
  styleInfluence: number
}

export interface Song {
  id: string
  title: string
  prompt: string
  style: string
  lyrics: string
  instrumental: boolean
  seed: number
  duration: number
  engine: EngineId
  audioUrl?: string
  audioPath?: string
  liked: boolean
  plays: number
  status: 'generating' | 'ready' | 'failed'
  error?: string
  createdAt: number
  featured?: boolean
  params?: Params
}

export interface Playlist {
  id: string
  name: string
  songIds: string[]
}

export interface Settings {
  engine: EngineId
  openUrl: string
  apiUrl: string
  apiKey: string
  duration: number
}

export interface GenerateRequest {
  title: string
  prompt: string
  lyrics: string
  style: string
  instrumental: boolean
  duration: number
  seed: number
  params?: Params
}

export interface GenerateResult {
  audioUrl?: string
  audioPath?: string
  duration?: number
}
