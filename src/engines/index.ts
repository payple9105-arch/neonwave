import type { EngineId, GenerateRequest, GenerateResult, Settings, Song } from '../types'
import { renderSong } from './synth'
import { supabase } from '../supabase'
import { useStore } from '../store'

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))

// Cache en memoria de las pistas demo (los blob: no sobreviven a recargar; se regeneran por semilla).
const demoCache = new Map<string, string>()

export async function resolveAudio(song: Song): Promise<string> {
  if (song.audioPath && supabase) {
    const { data, error } = await supabase.storage.from('nw-audio').createSignedUrl(song.audioPath, 3600)
    if (error || !data) throw new Error('No se pudo cargar el audio de la nube')
    return data.signedUrl
  }
  if (song.audioUrl) return song.audioUrl
  const cached = demoCache.get(song.id)
  if (cached) return cached
  const blob = await renderSong(song.seed, song.style + ' ' + song.prompt, song.duration, song.params)
  const url = URL.createObjectURL(blob)
  demoCache.set(song.id, url)
  return url
}

async function demoEngine(req: GenerateRequest): Promise<GenerateResult> {
  await sleep(1500) // simula la espera de generación
  return { duration: req.duration }
}

// Motor abierto: tu propio servidor con un modelo (ACE-Step, MusicGen...). Ver /server/app.py
async function openEngine(req: GenerateRequest, s: Settings): Promise<GenerateResult> {
  if (!s.openUrl) throw new Error('Configura la URL de tu servidor de modelo abierto en Ajustes.')
  const res = await fetch(`${s.openUrl.replace(/\/$/, '')}/generate`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      prompt: req.prompt,
      style: req.style,
      lyrics: req.instrumental ? '' : req.lyrics,
      duration: req.duration,
      seed: req.seed,
      params: req.params,
    }),
  })
  if (!res.ok) throw new Error(`El servidor respondió ${res.status}`)
  const type = res.headers.get('content-type') || ''
  if (type.includes('application/json')) {
    const j = await res.json()
    return { audioUrl: j.audio_url, duration: j.duration ?? req.duration }
  }
  const blob = await res.blob()
  return { audioUrl: URL.createObjectURL(blob), duration: req.duration }
}

// API de terceros con licencia oficial. Contrato genérico: POST /generate -> {id}; GET /status/:id -> {status, audio_url}
// Recomendado: pon esta URL en una función de tu backend (Supabase Edge Function) para no exponer la clave en el navegador.
async function apiEngine(req: GenerateRequest, s: Settings): Promise<GenerateResult> {
  if (!s.apiUrl) throw new Error('Configura la URL de la API en Ajustes.')
  const base = s.apiUrl.replace(/\/$/, '')
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (s.apiKey) headers.Authorization = `Bearer ${s.apiKey}`
  const start = await fetch(`${base}/generate`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      title: req.title,
      prompt: req.prompt,
      style: req.style,
      lyrics: req.instrumental ? '' : req.lyrics,
      instrumental: req.instrumental,
      duration: req.duration,
      params: req.params,
    }),
  })
  if (!start.ok) throw new Error(`La API respondió ${start.status}`)
  const { id } = await start.json()
  for (let i = 0; i < 90; i++) {
    await sleep(4000)
    const st = await fetch(`${base}/status/${id}`, { headers })
    if (!st.ok) continue
    const j = await st.json()
    if (j.status === 'completed' || j.status === 'ready') return { audioUrl: j.audio_url, duration: j.duration ?? req.duration }
    if (j.status === 'failed') throw new Error(j.error || 'La generación falló')
  }
  throw new Error('Tiempo de espera agotado')
}

// Motor en la nube: una función de Supabase valida la sesión, descuenta créditos y llama al servicio de música.
async function cloudEngine(req: GenerateRequest): Promise<GenerateResult> {
  if (!supabase) throw new Error('La nube no está configurada en esta versión de la app.')
  const { data, error } = await supabase.functions.invoke('neonwave-music', {
    body: { title: req.title, prompt: req.prompt, style: req.style, lyrics: req.lyrics, instrumental: req.instrumental, duration: req.duration, params: req.params },
  })
  if (error) {
    let msg = 'No se pudo crear la canción.'
    try {
      const j = await (error as unknown as { context: Response }).context.json()
      if (j?.error) msg = j.error
      if (typeof j?.credits === 'number') useStore.getState().setCredits(j.credits)
    } catch { /* sin detalle del servidor */ }
    throw new Error(msg)
  }
  if (typeof data?.credits === 'number') useStore.getState().setCredits(data.credits)
  return { audioPath: data.audioPath, duration: data.duration }
}

export function generate(engine: EngineId, req: GenerateRequest, s: Settings): Promise<GenerateResult> {
  if (engine === 'cloud') return cloudEngine(req)
  if (engine === 'open') return openEngine(req, s)
  if (engine === 'api') return apiEngine(req, s)
  return demoEngine(req)
}

export const ENGINES: { id: EngineId; label: string; desc: string }[] = [
  { id: 'cloud', label: 'NeonWave Cloud', desc: 'Música real en la nube (ElevenLabs Music). Requiere cuenta y créditos.' },
  { id: 'demo', label: 'Demo (sin servidor)', desc: 'Sintetizador integrado. Perfecto para probar la app.' },
  { id: 'open', label: 'Modelo abierto propio', desc: 'Tu servidor con ACE-Step o MusicGen (ver carpeta server).' },
  { id: 'api', label: 'API de terceros', desc: 'Una API oficial y con licencia de música con IA.' },
]
