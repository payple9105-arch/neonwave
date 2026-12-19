import { createClient } from '@supabase/supabase-js'
import { useStore } from './store'
import { toast, useUi } from './ui'
import type { Playlist, Song } from './types'

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined
const key = import.meta.env.VITE_SUPABASE_KEY as string | undefined
export const supabase = url && key ? createClient(url, key) : null

// Sincronización: la nube guarda los metadatos (jsonb) de canciones y listas de cada usuario.
// Las canciones demo se regeneran por semilla; las de otros motores guardan su audioUrl.
async function pull(userId: string) {
  if (!supabase) return
  const [s, p] = await Promise.all([
    supabase.from('nw_songs').select('data').eq('user_id', userId),
    supabase.from('nw_playlists').select('data').eq('user_id', userId),
  ])
  if (s.error || p.error) { toast('No se pudo sincronizar con la nube.', 'error'); return }
  useStore.getState().mergeFromCloud((s.data ?? []).map((r) => r.data as Song), (p.data ?? []).map((r) => r.data as Playlist))
}

// ---- Créditos (saldo real en el servidor cuando hay sesión) ----
export async function refreshCredits() {
  if (!supabase || !useStore.getState().user) return
  const { data, error } = await supabase.rpc('nw_get_credits')
  if (!error && typeof data === 'number') useStore.getState().setCredits(data)
}
/** null = modo local (sin sesión); -1 = saldo insuficiente; otro = saldo nuevo */
export async function spendCredits(amount: number): Promise<number | null> {
  if (!supabase || !useStore.getState().user) return null
  const { data, error } = await supabase.rpc('nw_spend_credits', { amount })
  if (error) throw new Error('No se pudo verificar tu saldo de créditos.')
  return data as number
}
export async function refundCredits(amount: number): Promise<number | null> {
  if (!supabase || !useStore.getState().user) return null
  const { data, error } = await supabase.rpc('nw_refund_credits', { amount })
  return error ? null : (data as number)
}

let timer: ReturnType<typeof setTimeout> | undefined
function schedulePush() {
  clearTimeout(timer)
  timer = setTimeout(async () => {
    const { user, songs, playlists } = useStore.getState()
    if (!supabase || !user) return
    const now = new Date().toISOString()
    const ready = songs.filter((x) => x.status !== 'generating')
    if (ready.length) await supabase.from('nw_songs').upsert(ready.map((x) => ({ id: x.id, user_id: user.id, data: x, updated_at: now })))
    if (playlists.length) await supabase.from('nw_playlists').upsert(playlists.map((x) => ({ id: x.id, user_id: user.id, data: x, updated_at: now })))
  }, 1200)
}

export function startSync() {
  if (!supabase) return
  const set = useStore.getState().setUser
  const onUser = (u?: { id: string; email?: string }) => {
    set(u ? { id: u.id, email: u.email ?? '' } : null)
    if (u) pull(u.id).then(() => { schedulePush(); refreshCredits() })
  }
  supabase.auth.getSession().then(({ data }) => onUser(data.session?.user))
  supabase.auth.onAuthStateChange((event, session) => {
    if (event === 'PASSWORD_RECOVERY') useUi.getState().setRecovery(true)
    onUser(session?.user)
  })
  let prev = useStore.getState()
  useStore.subscribe((s) => {
    if (s.user && (s.songs !== prev.songs || s.playlists !== prev.playlists)) schedulePush()
    prev = s
  })
}

export async function removeFromCloud(table: 'nw_songs' | 'nw_playlists', id: string) {
  if (supabase && useStore.getState().user) await supabase.from(table).delete().eq('id', id)
}

export async function deleteCloudData(): Promise<boolean> {
  const { user } = useStore.getState()
  if (!supabase || !user) return false
  const a = await supabase.from('nw_songs').delete().eq('user_id', user.id)
  const b = await supabase.from('nw_playlists').delete().eq('user_id', user.id)
  return !a.error && !b.error
}
