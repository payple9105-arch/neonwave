// Sintetizador procedural 100 % propio: genera una pista corta a partir de una semilla, un estilo,
// géneros, instrumentos y ajustes. Sirve como motor "demo" para probar la app sin servidor ni costo.
import type { Params } from '../types'

function rng(seed: number) {
  let s = seed >>> 0 || 1
  return () => {
    s ^= s << 13; s >>>= 0
    s ^= s >>> 17
    s ^= s << 5; s >>>= 0
    return s / 4294967296
  }
}

const SCALES: Record<string, number[]> = {
  minor: [0, 2, 3, 5, 7, 8, 10],
  major: [0, 2, 4, 5, 7, 9, 11],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
  dorian: [0, 2, 3, 5, 7, 9, 10],
  blues: [0, 3, 5, 6, 7, 10, 10],
  pent: [0, 2, 4, 7, 9, 9, 12],
}

// patrones de batería en una rejilla de 16 pasos por compás
type Pattern = { k: number[]; s: number[]; h: number[]; swing?: boolean }
const PATTERNS: Record<string, Pattern> = {
  four: { k: [0, 4, 8, 12], s: [4, 12], h: [2, 6, 10, 14] },
  rock: { k: [0, 8, 10], s: [4, 12], h: [0, 2, 4, 6, 8, 10, 12, 14] },
  trap: { k: [0, 7, 10], s: [8], h: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15] },
  boom: { k: [0, 5, 10], s: [4, 12], h: [0, 2, 4, 6, 8, 10, 12, 14] },
  dembow: { k: [0, 4, 8, 12], s: [3, 6, 11, 14], h: [2, 6, 10, 14] },
  dnb: { k: [0, 10], s: [4, 12], h: [0, 2, 4, 6, 8, 10, 12, 14] },
  swing: { k: [0, 8], s: [4, 12], h: [0, 3, 4, 7, 8, 11, 12, 15], swing: true },
  latin: { k: [0, 6, 8, 12], s: [4, 10, 14], h: [0, 2, 4, 6, 8, 10, 12, 14] },
  none: { k: [], s: [], h: [] },
}

interface Profile { bpm: [number, number]; scale: string; wave: OscillatorType; drums: keyof typeof PATTERNS; bassWave: OscillatorType }
const RULES: [RegExp, Partial<Profile>][] = [
  [/(ambient|new age|drone|meditaci|dormir|soundscape|chill\b)/, { bpm: [58, 74], scale: 'pent', wave: 'sine', drums: 'none', bassWave: 'sine' }],
  [/(lofi|lo-fi|study|downtempo|lounge)/, { bpm: [68, 86], scale: 'dorian', wave: 'triangle', drums: 'boom', bassWave: 'sine' }],
  [/(trap|drill|phonk|cloud rap)/, { bpm: [128, 148], scale: 'minor', wave: 'sawtooth', drums: 'trap', bassWave: 'sine' }],
  [/(hip hop|boom bap|rap\b|grime|r&b|neo soul)/, { bpm: [80, 98], scale: 'minor', wave: 'triangle', drums: 'boom', bassWave: 'sine' }],
  [/(reggaeton|dembow|latin trap|cumbia|tropical)/, { bpm: [88, 100], scale: 'minor', wave: 'sawtooth', drums: 'dembow', bassWave: 'sine' }],
  [/(salsa|merengue|bachata|mariachi|banda|norte|vallenato|tango|flamenco|bossa)/, { bpm: [100, 150], scale: 'major', wave: 'triangle', drums: 'latin', bassWave: 'triangle' }],
  [/(drum and bass|jungle|dnb|breakbeat|garage)/, { bpm: [168, 176], scale: 'minor', wave: 'sawtooth', drums: 'dnb', bassWave: 'sawtooth' }],
  [/(house|techno|trance|edm|dance|disco|hardstyle|electro|synthwave|retrowave|vaporwave|future bass|dubstep|hyperpop|glitch)/, { bpm: [118, 140], scale: 'minor', wave: 'sawtooth', drums: 'four', bassWave: 'sawtooth' }],
  [/(metal|punk|grunge|hard rock|emo|math rock|metalcore|rock)/, { bpm: [120, 168], scale: 'phrygian', wave: 'square', drums: 'rock', bassWave: 'sawtooth' }],
  [/(jazz|swing|big band|bebop|blues|cabaret)/, { bpm: [90, 130], scale: 'blues', wave: 'triangle', drums: 'swing', bassWave: 'triangle' }],
  [/(chiptune|8-bit|16-bit|jrpg|boss battle|visual novel|eurobeat)/, { bpm: [130, 170], scale: 'major', wave: 'square', drums: 'four', bassWave: 'square' }],
  [/(orquest|cinemat|epic|trailer|cl[aá]sica|barroco|[oó]pera|banda sonora|neocl|c[aá]mara|piano solo)/, { bpm: [84, 132], scale: 'minor', wave: 'sawtooth', drums: 'none', bassWave: 'sine' }],
  [/(folk|country|bluegrass|celta|gospel|polka|reggae|ska|dub|afrobeat)/, { bpm: [96, 132], scale: 'major', wave: 'triangle', drums: 'rock', bassWave: 'triangle' }],
  [/(anime|j-rock|jpop|j-pop|k-pop|vocaloid|pop|funk|soul|musical|infantil|navide|himno|marcha)/, { bpm: [110, 150], scale: 'major', wave: 'sawtooth', drums: 'four', bassWave: 'triangle' }],
]

function pickProfile(text: string, r: () => number, p?: Params): Profile & { bpmV: number } {
  const t = text.toLowerCase()
  const base: Profile = { bpm: [100, 135], scale: r() > 0.5 ? 'minor' : 'major', wave: 'sawtooth', drums: 'four', bassWave: 'sine' }
  const hit = RULES.find(([re]) => re.test(t))
  const prof = { ...base, ...(hit ? hit[1] : {}) } as Profile
  if (/(triste|oscuro|melanc[oó]lico|misterioso|agresivo)/.test(t)) prof.scale = prof.scale === 'major' ? 'minor' : prof.scale
  if (/(alegre|esperanzador|rom[aá]ntico|heroico)/.test(t) && prof.scale === 'minor') prof.scale = 'major'
  const bpmV = p?.bpm ?? Math.round(prof.bpm[0] + r() * (prof.bpm[1] - prof.bpm[0]))
  return { ...prof, bpmV }
}

interface Voice { type: OscillatorType; a: number; vol: number; lp: number; p2?: [number, number]; det?: number; len?: number }
const VOICES: [RegExp, Voice][] = [
  [/(piano|celesta|clavec)/, { type: 'triangle', a: 0.005, vol: 0.2, lp: 4500, p2: [2, 0.25], len: 0.8 }],
  [/(guitarra el[eé]ctrica)/, { type: 'sawtooth', a: 0.004, vol: 0.14, lp: 2600, det: 6, len: 0.7 }],
  [/(guitarra|banjo|mandolina|ukulele|sitar|koto|shamisen|arpa)/, { type: 'triangle', a: 0.003, vol: 0.22, lp: 3800, p2: [3, 0.18], len: 0.55 }],
  [/(viol[ií]n|viola|violonchelo|cuerdas|orquesta)/, { type: 'sawtooth', a: 0.12, vol: 0.1, lp: 3000, det: 8, len: 1.6 }],
  [/(flauta|ocarina|shakuhachi|oboe|clarinete)/, { type: 'sine', a: 0.05, vol: 0.2, lp: 5000, p2: [2, 0.08], len: 1.1 }],
  [/(saxof|armónica|armonica|gaita|acordeón|acordeon)/, { type: 'square', a: 0.04, vol: 0.09, lp: 1800, len: 1.1 }],
  [/(trompeta|trombón|trombon|metales|corno)/, { type: 'sawtooth', a: 0.03, vol: 0.11, lp: 2400, len: 1.0 }],
  [/(marimba|vibr[aá]fono|campanas|xil[oó]fono)/, { type: 'sine', a: 0.002, vol: 0.22, lp: 6000, p2: [2.76, 0.3], len: 0.6 }],
  [/([oó]rgano)/, { type: 'square', a: 0.02, vol: 0.08, lp: 2200, p2: [2, 0.4], len: 1.2 }],
  [/(synth lead|supersaw|chiptune lead|sintetizador|vocoder|sampler|mellotron|arpegiador)/, { type: 'sawtooth', a: 0.01, vol: 0.12, lp: 5000, det: 9, len: 0.7 }],
  [/(coro|voz|voces)/, { type: 'triangle', a: 0.15, vol: 0.12, lp: 2200, p2: [2, 0.15], len: 1.6 }],
]
const voiceFor = (list: string[], fallback: Voice): Voice => {
  for (const i of list) { const v = VOICES.find(([re]) => re.test(i.toLowerCase())); if (v) return v[1] }
  return fallback
}

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12)
const NOTE_IDX: Record<string, number> = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 }

export async function renderSong(seed: number, text: string, duration: number, params?: Params): Promise<Blob> {
  const sr = 22050
  const r = rng(seed)
  const all = `${text} ${params?.genres.join(' ') ?? ''} ${params?.moods.join(' ') ?? ''} ${params?.instruments.join(' ') ?? ''}`
  const prof = pickProfile(all, r, params)
  let scale = SCALES[prof.scale]
  let root = 45 + Math.floor(r() * 12)
  if (params && params.key !== 'Auto') {
    const [n, mode] = params.key.split(' ')
    root = 45 + (NOTE_IDX[n] ?? 0)
    scale = mode === 'mayor' ? SCALES.major : SCALES.minor
  }
  const weird = (params?.weirdness ?? 50) / 100
  const instruments = params?.instruments ?? []
  const lead = voiceFor(instruments, { type: prof.wave, a: 0.01, vol: 0.12, lp: 3500, len: 0.5 })
  const padVoice: Voice = { type: prof.wave === 'square' ? 'triangle' : prof.wave, a: 0.08, vol: 0.07, lp: 1800 }
  const has = (re: RegExp) => instruments.some((i) => re.test(i.toLowerCase()))
  const useArp = has(/arpegiador|chiptune lead|supersaw/) || /(synthwave|retrowave|trance)/.test(all.toLowerCase())
  const bassVoice: Voice = has(/808/) ? { type: 'sine', a: 0.005, vol: 0.5, lp: 400, len: 0.9 } : { type: prof.bassWave, a: 0.01, vol: 0.32, lp: 700 }

  const ctx = new OfflineAudioContext(1, sr * duration, sr)
  const master = ctx.createGain()
  master.gain.value = 0.55
  const comp = ctx.createDynamicsCompressor()
  master.connect(comp).connect(ctx.destination)

  const beat = 60 / prof.bpmV
  const step = beat / 4
  const bars = Math.max(1, Math.floor(duration / (beat * 4)))
  const progs = [[0, 5, 3, 4], [0, 3, 4, 0], [0, 4, 5, 3], [5, 3, 0, 4]]
  const progression = progs[Math.floor(r() * progs.length)]
  const degree = (d: number, oct = 0) => root + scale[((d % 7) + 7) % 7] + 12 * (oct + Math.floor(d / 7))

  const noiseBuf = ctx.createBuffer(1, sr, sr)
  const nd = noiseBuf.getChannelData(0)
  for (let i = 0; i < nd.length; i++) nd[i] = r() * 2 - 1

  const tone = (t: number, midi: number, len: number, v: Voice, gain = 1) => {
    const mk = (freq: number, vol: number, detune = 0) => {
      const o = ctx.createOscillator(); const g = ctx.createGain(); const f = ctx.createBiquadFilter()
      o.type = v.type; o.frequency.value = freq; o.detune.value = detune
      f.type = 'lowpass'; f.frequency.value = v.lp
      const L = Math.min(len, v.len ?? len)
      g.gain.setValueAtTime(0, t)
      g.gain.linearRampToValueAtTime(vol * gain, t + v.a)
      g.gain.exponentialRampToValueAtTime(0.0001, t + Math.max(L, v.a + 0.05))
      o.connect(f).connect(g).connect(master)
      o.start(t); o.stop(t + Math.max(L, v.a + 0.05) + 0.05)
    }
    mk(mtof(midi), v.vol, 0)
    if (v.det) mk(mtof(midi), v.vol * 0.7, v.det)
    if (v.p2) mk(mtof(midi) * v.p2[0], v.vol * v.p2[1], 0)
  }
  const kick = (t: number) => {
    const o = ctx.createOscillator(); const g = ctx.createGain()
    o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12)
    g.gain.setValueAtTime(0.9, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25)
    o.connect(g).connect(master); o.start(t); o.stop(t + 0.3)
  }
  const noise = (t: number, type: BiquadFilterType, freq: number, vol: number, len: number) => {
    const s = ctx.createBufferSource(); s.buffer = noiseBuf
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq
    const g = ctx.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    s.connect(f).connect(g).connect(master); s.start(t); s.stop(t + len + 0.03)
  }
  const pat = PATTERNS[prof.drums]
  const perc = has(/conga|bongo|timbal|cajón|cajon|pandereta|taiko|batería/)
  const melody = Array.from({ length: 8 }, () => Math.floor(r() * 7))

  for (let b = 0; b < bars; b++) {
    const t0 = b * beat * 4
    const chord = progression[b % 4]
    // acordes de fondo
    for (const off of [0, 2, 4]) tone(t0, degree(chord + off, 1), beat * 3.8, padVoice)
    // bajo
    const bassSteps = prof.drums === 'trap' || prof.drums === 'dembow' ? [0, 6, 10] : prof.drums === 'swing' ? [0, 4, 8, 12] : [0, 4, 8, 12]
    for (const s of bassSteps) tone(t0 + s * step, degree(chord, -1), step * 3.2, bassVoice)
    // batería
    for (const s of pat.k) kick(t0 + s * step)
    for (const s of pat.s) noise(t0 + s * step, 'bandpass', 1800, 0.35, 0.16)
    for (const s of pat.h) noise(t0 + s * step + (pat.swing && s % 2 ? step * 0.3 : 0), 'highpass', 7000, prof.drums === 'trap' ? 0.1 : 0.17, 0.05)
    if (perc) for (const s of [3, 7, 11, 15]) noise(t0 + s * step, 'bandpass', 900 + (s % 8) * 250, 0.18, 0.09)
    // arpegio
    if (useArp && b >= 1) for (let i = 0; i < 16; i++) tone(t0 + i * step, degree(chord + [0, 2, 4, 7][i % 4], 2), step * 0.9, { type: 'square', a: 0.003, vol: 0.05, lp: 4000, len: 0.2 })
    // melodía principal (a partir del compás 2)
    if (b >= 2) {
      for (let i = 0; i < 8; i++) {
        const play = r() < 0.55 + 0.25 * (1 - weird * 0.4)
        if (!play) continue
        const base = melody[(i + b) % 8]
        const wander = weird > 0.55 && r() < weird - 0.4 ? Math.floor(r() * 5) - 2 : 0
        tone(t0 + i * beat * 0.5, degree(base + wander, 2), beat * 0.9, lead)
      }
    }
  }
  const buf = await ctx.startRendering()
  return toWav(buf)
}

function toWav(buf: AudioBuffer): Blob {
  const data = buf.getChannelData(0)
  const out = new DataView(new ArrayBuffer(44 + data.length * 2))
  const w = (o: number, s: string) => [...s].forEach((c, i) => out.setUint8(o + i, c.charCodeAt(0)))
  w(0, 'RIFF'); out.setUint32(4, 36 + data.length * 2, true); w(8, 'WAVE'); w(12, 'fmt ')
  out.setUint32(16, 16, true); out.setUint16(20, 1, true); out.setUint16(22, 1, true)
  out.setUint32(24, buf.sampleRate, true); out.setUint32(28, buf.sampleRate * 2, true)
  out.setUint16(32, 2, true); out.setUint16(34, 16, true); w(36, 'data'); out.setUint32(40, data.length * 2, true)
  for (let i = 0; i < data.length; i++) {
    const v = Math.max(-1, Math.min(1, data[i]))
    out.setInt16(44 + i * 2, v < 0 ? v * 0x8000 : v * 0x7fff, true)
  }
  return new Blob([out], { type: 'audio/wav' })
}
