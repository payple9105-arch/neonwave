// Catálogo de géneros, instrumentos y ajustes para crear música.
export const GENRE_FAMILIES: Record<string, string[]> = {
  Pop: ['pop', 'synthpop', 'dance pop', 'indie pop', 'k-pop', 'j-pop', 'city pop', 'electropop', 'dream pop', 'latin pop', 'teen pop', 'bubblegum pop'],
  Rock: ['rock', 'hard rock', 'punk', 'pop punk', 'post-punk', 'grunge', 'indie rock', 'alternative', 'metal', 'heavy metal', 'power metal', 'death metal', 'metalcore', 'rock progresivo', 'shoegaze', 'rock psicodélico', 'emo', 'math rock'],
  Electrónica: ['edm', 'house', 'deep house', 'techno', 'trance', 'drum and bass', 'dubstep', 'synthwave', 'retrowave', 'vaporwave', 'future bass', 'hardstyle', 'electro', 'breakbeat', 'chillwave', 'phonk', 'hyperpop', 'glitch', 'jungle', 'garage'],
  'Hip hop y R&B': ['hip hop', 'trap', 'boom bap', 'drill', 'rap', 'lofi hip hop', 'r&b', 'neo soul', 'soul', 'funk', 'grime', 'cloud rap'],
  Latina: ['reggaeton', 'salsa', 'bachata', 'cumbia', 'merengue', 'latin trap', 'corrido tumbado', 'banda', 'mariachi', 'bossa nova', 'tango', 'vallenato', 'dembow', 'tropical', 'flamenco', 'norteño'],
  'Clásica y cine': ['orquestal', 'epic orquestal', 'cinematic', 'clásica', 'barroco', 'ópera', 'piano solo', 'banda sonora', 'trailer', 'neoclásica', 'música de cámara'],
  'Anime y juegos': ['anime opening', 'anime ending', 'j-rock', 'vocaloid', 'chiptune', '8-bit', '16-bit', 'jrpg', 'boss battle', 'visual novel', 'eurobeat'],
  'Jazz y blues': ['jazz', 'smooth jazz', 'bebop', 'swing', 'big band', 'blues', 'jazz fusion', 'lounge', 'acid jazz'],
  'Folk y mundo': ['folk', 'country', 'bluegrass', 'celta', 'afrobeat', 'reggae', 'ska', 'dub', 'gospel', 'música árabe', 'balcánica', 'polka'],
  'Chill y ambiental': ['lofi', 'chill', 'ambient', 'new age', 'downtempo', 'meditación', 'drone', 'música para dormir', 'soundscape', 'study beats'],
  Otros: ['disco', 'musical', 'infantil', 'navideña', 'himno', 'marcha', 'cabaret'],
}

export const INSTRUMENT_FAMILIES: Record<string, string[]> = {
  Teclas: ['piano', 'piano eléctrico', 'órgano', 'clavecín', 'sintetizador', 'mellotron', 'acordeón', 'celesta'],
  Cuerdas: ['guitarra acústica', 'guitarra eléctrica', 'guitarra española', 'bajo', 'contrabajo', 'violín', 'viola', 'violonchelo', 'arpa', 'banjo', 'mandolina', 'ukulele', 'sitar', 'koto', 'shamisen'],
  Vientos: ['flauta', 'saxofón', 'trompeta', 'trombón', 'clarinete', 'oboe', 'corno francés', 'armónica', 'gaita', 'shakuhachi', 'ocarina'],
  Percusión: ['batería', '808', 'congas', 'bongos', 'timbales', 'taiko', 'cajón', 'pandereta', 'marimba', 'vibráfono', 'campanas', 'xilófono'],
  Electrónicos: ['synth lead', 'synth pad', 'arpegiador', 'bajo synth', 'supersaw', 'vocoder', 'sampler', 'caja de ritmos', 'chiptune lead'],
  'Voces y coros': ['coro', 'coro épico', 'voz susurrada', 'beatbox', 'voces armonizadas'],
  Orquesta: ['cuerdas orquestales', 'metales épicos', 'timbales orquestales', 'orquesta completa'],
}

export const MOODS = ['alegre', 'triste', 'épico', 'oscuro', 'romántico', 'nostálgico', 'relajante', 'enérgico', 'misterioso', 'heroico', 'melancólico', 'esperanzador', 'agresivo', 'onírico']
export const VOCALS = ['Auto', 'Voz femenina', 'Voz masculina', 'Dueto', 'Coro']
export const LANGUAGES = ['Auto', 'Español', 'Inglés', 'Japonés', 'Portugués', 'Francés', 'Coreano', 'Alemán', 'Italiano']
const NOTES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
export const KEYS = ['Auto', ...NOTES.flatMap((n) => [`${n} mayor`, `${n} menor`])]

export const DEFAULT_PARAMS = {
  genres: [] as string[], instruments: [] as string[], moods: [] as string[],
  vocal: 'Auto', language: 'Auto', bpm: null as number | null, key: 'Auto',
  exclude: '', weirdness: 50, styleInfluence: 50,
}

export const GENRE_COUNT = Object.values(GENRE_FAMILIES).flat().length
export const INSTRUMENT_COUNT = Object.values(INSTRUMENT_FAMILIES).flat().length
