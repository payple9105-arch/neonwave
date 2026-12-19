export type EngineId = 'demo' | 'open' | 'api'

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
  liked: boolean
  plays: number
  status: 'generating' | 'ready' | 'failed'
  error?: string
  createdAt: number
  featured?: boolean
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
}

export interface GenerateResult {
  audioUrl?: string
  duration?: number
}
