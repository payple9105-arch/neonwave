// Motor en la nube de NeonWave: valida al usuario, descuenta créditos, genera con ElevenLabs Music
// y guarda el audio en un bucket privado. La clave ELEVENLABS_API_KEY vive solo aquí, como secreto.
import { createClient } from 'npm:@supabase/supabase-js@2'

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
}
const COST = 10
const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json' } })

const str = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
const list = (v: unknown, max: number) => (Array.isArray(v) ? v.filter((x) => typeof x === 'string').slice(0, max).map((x: string) => x.slice(0, 60)) : [])

Deno.serve(async (req) => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS })
  if (req.method !== 'POST') return json({ error: 'Método no permitido' }, 405)

  const url = Deno.env.get('SUPABASE_URL')!
  const service = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
  const anon = Deno.env.get('SUPABASE_ANON_KEY')!
  const elKey = Deno.env.get('ELEVENLABS_API_KEY')
  if (!elKey) return json({ error: 'El motor en la nube todavía no está configurado.' }, 503)

  // 1) quién llama
  const userClient = createClient(url, anon, { global: { headers: { Authorization: req.headers.get('Authorization') ?? '' } } })
  const { data: u, error: ue } = await userClient.auth.getUser()
  if (ue || !u.user) return json({ error: 'Inicia sesión para usar el motor en la nube.' }, 401)
  const uid = u.user.id

  // 2) validar la petición
  let b: Record<string, unknown>
  try { b = await req.json() } catch { return json({ error: 'Petición inválida.' }, 400) }
  const prompt = str(b.prompt, 500)
  const style = str(b.style, 200)
  const lyrics = str(b.lyrics, 3000)
  const instrumental = b.instrumental === true
  const duration = Math.min(120, Math.max(15, Math.round(Number(b.duration) || 30)))
  const p = (b.params && typeof b.params === 'object' ? b.params : {}) as Record<string, unknown>
  if (!prompt && !style && !lyrics) return json({ error: 'Describe tu canción o escribe una letra.' }, 400)

  const lines: string[] = []
  if (prompt) lines.push(prompt)
  if (style && style !== prompt) lines.push(`Estilo: ${style}`)
  const genres = list(p.genres, 5), instruments = list(p.instruments, 8), moods = list(p.moods, 6)
  if (genres.length) lines.push(`Géneros: ${genres.join(', ')}`)
  if (instruments.length) lines.push(`Instrumentos: ${instruments.join(', ')}`)
  if (moods.length) lines.push(`Ánimo: ${moods.join(', ')}`)
  if (!instrumental && typeof p.vocal === 'string' && p.vocal !== 'Auto') lines.push(`Voz: ${str(p.vocal, 30)}`)
  if (!instrumental && typeof p.language === 'string' && p.language !== 'Auto') lines.push(`Idioma: ${str(p.language, 30)}`)
  if (typeof p.bpm === 'number' && p.bpm >= 40 && p.bpm <= 240) lines.push(`Tempo: ${Math.round(p.bpm)} bpm`)
  if (typeof p.key === 'string' && p.key !== 'Auto') lines.push(`Tonalidad: ${str(p.key, 20)}`)
  const exclude = str(p.exclude, 120)
  if (exclude) lines.push(`Evitar: ${exclude}`)
  if (!instrumental && lyrics) lines.push(`Letra:\n${lyrics}`)
  const text = lines.join('\n').slice(0, 4000)

  // 3) descontar créditos (solo el servidor puede hacerlo)
  const admin = createClient(url, service)
  const spent = await admin.rpc('nw_spend_credits_for', { uid, amount: COST })
  if (spent.error) return json({ error: 'No se pudo verificar tu saldo.' }, 500)
  const balance = spent.data as number
  if (balance === -1) return json({ error: 'No tienes créditos suficientes.' }, 402)

  // 4) generar, guardar y responder; si algo falla, devolver los créditos
  try {
    const r = await fetch('https://api.elevenlabs.io/v1/music', {
      method: 'POST',
      headers: { 'xi-api-key': elKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ prompt: text, music_length_ms: duration * 1000, model_id: 'music_v2', force_instrumental: instrumental }),
    })
    if (!r.ok) throw new Error(`ElevenLabs respondió ${r.status}`)
    const audio = new Uint8Array(await r.arrayBuffer())
    const path = `${uid}/${crypto.randomUUID()}.mp3`
    const up = await admin.storage.from('nw-audio').upload(path, audio, { contentType: 'audio/mpeg' })
    if (up.error) throw new Error('No se pudo guardar el audio')
    return json({ audioPath: path, duration, credits: balance })
  } catch (e) {
    console.error('neonwave-music:', (e as Error).message)
    const back = await admin.rpc('nw_refund_credits_for', { uid, amount: COST })
    return json({ error: 'No se pudo crear la canción. Te devolvimos los créditos.', credits: typeof back.data === 'number' ? back.data : undefined }, 502)
  }
})
