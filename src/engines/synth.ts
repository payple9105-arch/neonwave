// Sintetizador procedural 100 % propio: genera una pista corta a partir de una semilla y un estilo.
// Sirve como motor "demo" para probar toda la interfaz sin servidor ni costo.

function rng(seed: number) {
  let s = seed >>> 0 || 1
  return () => {
    s ^= s << 13
    s >>>= 0
    s ^= s >>> 17
    s ^= s << 5
    s >>>= 0
    return s / 4294967296
  }
}

const SCALES = {
  minor: [0, 2, 3, 5, 7, 8, 10],
  major: [0, 2, 4, 5, 7, 9, 11],
  phrygian: [0, 1, 3, 5, 7, 8, 10],
}

function pickProfile(style: string, r: () => number) {
  const s = style.toLowerCase()
  let bpm = 100 + Math.floor(r() * 40)
  let scale: number[] = r() > 0.4 ? SCALES.minor : SCALES.major
  let wave: OscillatorType = 'sawtooth'
  if (/(lofi|lo-fi|chill|ambient|calm|suave)/.test(s)) { bpm = 70 + Math.floor(r() * 15); wave = 'triangle' }
  if (/(rock|metal|punk)/.test(s)) { bpm = 130 + Math.floor(r() * 30); wave = 'square'; scale = SCALES.phrygian }
  if (/(edm|dance|techno|house|synthwave|electro|neon)/.test(s)) { bpm = 120 + Math.floor(r() * 20); wave = 'sawtooth' }
  if (/(epic|anime|opening|orquest|cinemat)/.test(s)) { bpm = 140 + Math.floor(r() * 20); scale = SCALES.minor }
  if (/(happy|alegre|pop|feliz)/.test(s)) scale = SCALES.major
  return { bpm, scale, wave, root: 45 + Math.floor(r() * 12) }
}

const mtof = (m: number) => 440 * Math.pow(2, (m - 69) / 12)

export async function renderSong(seed: number, style: string, duration: number): Promise<Blob> {
  const sr = 22050
  const r = rng(seed)
  const { bpm, scale, wave, root } = pickProfile(style, r)
  const ctx = new OfflineAudioContext(1, sr * duration, sr)
  const master = ctx.createGain()
  master.gain.value = 0.55
  const comp = ctx.createDynamicsCompressor()
  master.connect(comp).connect(ctx.destination)

  const beat = 60 / bpm
  const bars = Math.floor(duration / (beat * 4))
  const progression = [0, 5, 3, 4].map((d) => d % scale.length)
  const degree = (d: number, oct = 0) => root + scale[d % scale.length] + 12 * (oct + Math.floor(d / scale.length))

  const noteBuf = ctx.createBuffer(1, sr, sr)
  const nd = noteBuf.getChannelData(0)
  for (let i = 0; i < nd.length; i++) nd[i] = r() * 2 - 1

  const tone = (t: number, midi: number, len: number, type: OscillatorType, vol: number, cutoff = 4000) => {
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    const f = ctx.createBiquadFilter()
    o.type = type
    o.frequency.value = mtof(midi)
    f.type = 'lowpass'
    f.frequency.value = cutoff
    g.gain.setValueAtTime(0, t)
    g.gain.linearRampToValueAtTime(vol, t + 0.02)
    g.gain.exponentialRampToValueAtTime(0.0001, t + len)
    o.connect(f).connect(g).connect(master)
    o.start(t)
    o.stop(t + len + 0.05)
  }

  const kick = (t: number) => {
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.frequency.setValueAtTime(140, t)
    o.frequency.exponentialRampToValueAtTime(40, t + 0.12)
    g.gain.setValueAtTime(0.9, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.25)
    o.connect(g).connect(master)
    o.start(t)
    o.stop(t + 0.3)
  }
  const hat = (t: number, vol = 0.18) => {
    const s = ctx.createBufferSource()
    s.buffer = noteBuf
    const f = ctx.createBiquadFilter()
    f.type = 'highpass'
    f.frequency.value = 7000
    const g = ctx.createGain()
    g.gain.setValueAtTime(vol, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05)
    s.connect(f).connect(g).connect(master)
    s.start(t)
    s.stop(t + 0.08)
  }
  const snare = (t: number) => {
    const s = ctx.createBufferSource()
    s.buffer = noteBuf
    const f = ctx.createBiquadFilter()
    f.type = 'bandpass'
    f.frequency.value = 1800
    const g = ctx.createGain()
    g.gain.setValueAtTime(0.35, t)
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.16)
    s.connect(f).connect(g).connect(master)
    s.start(t)
    s.stop(t + 0.2)
  }

  const melody: number[] = Array.from({ length: 8 }, () => Math.floor(r() * 7))
  for (let b = 0; b < bars; b++) {
    const t0 = b * beat * 4
    const chord = progression[b % 4]
    // acordes (pad)
    for (const off of [0, 2, 4]) tone(t0, degree(chord + off, 1), beat * 3.8, wave === 'square' ? 'triangle' : wave, 0.07, 1800)
    // bajo
    for (let i = 0; i < 4; i++) tone(t0 + i * beat, degree(chord, -1), beat * 0.9, 'sine', 0.35, 600)
    // batería
    for (let i = 0; i < 4; i++) {
      kick(t0 + i * beat)
      if (i % 2 === 1) snare(t0 + i * beat)
      hat(t0 + i * beat + beat / 2)
    }
    // melodía (a partir del compás 2)
    if (b >= 2) {
      for (let i = 0; i < 8; i++) {
        if (r() < 0.75) tone(t0 + i * beat * 0.5, degree(melody[(i + b) % 8], 2), beat * 0.45, wave, 0.12, 3500)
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
