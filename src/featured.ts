import type { Song } from './types'

const mk = (i: number, title: string, style: string, prompt: string): Song => ({
  id: `feat-${i}`, title, style, prompt, lyrics: '', instrumental: true, seed: 1000 + i * 7919,
  duration: 30, engine: 'demo', liked: false, plays: 1200 - i * 97, status: 'ready', createdAt: 0, featured: true,
})

export const FEATURED: Song[] = [
  mk(1, 'Cadenas de Neón', 'synthwave edm neon', 'Persecución nocturna en una ciudad cyberpunk'),
  mk(2, 'Opening del Último Sello', 'epic anime opening', 'Batalla final con coros heroicos'),
  mk(3, 'Lofi tras la Misión', 'lofi chill', 'Café tranquilo después de un día de combate'),
  mk(4, 'Corazón de Pixel', 'pop happy', 'Canción alegre de videojuego retro'),
  mk(5, 'Rompe el Cristal', 'rock punk', 'Guitarras rápidas y energía de jefe final'),
  mk(6, 'Luna de Arcade', 'ambient calm', 'Pad suave para flotar entre estrellas'),
  mk(7, 'Autopista Violeta', 'synthwave retro night drive', 'Conducir de noche con luces de neón'),
  mk(8, 'Apuntes a Medianoche', 'lofi study beats', 'Ritmo tranquilo para estudiar'),
  mk(9, 'Despertar del Dragón', 'epic orchestral cinematic', 'Entrada de un jefe legendario'),
  mk(10, 'Voltaje', 'rock metal energetic', 'Riffs potentes para entrenar'),
  mk(11, 'Idol de Cristal', 'anime pop idol', 'Canción de estrella pop animada'),
  mk(12, 'Órbita Silenciosa', 'ambient space drone', 'Viaje lento por el espacio'),
  mk(13, 'Noche en el Bar Azul', 'jazz swing saxofón piano', 'Jazz suave de madrugada'),
  mk(14, 'Calor de Verano', 'reggaeton dembow tropical', 'Ritmo veraniego para bailar'),
  mk(15, 'Sombras de la Ciudad', 'trap dark 808', 'Trap oscuro con graves profundos'),
  mk(16, 'Sinfonía del Alba', 'orquestal cinematic cuerdas', 'Amanecer épico con orquesta'),
]
