// Portadas generadas por código a partir de la semilla: arte 100 % original, estilo neón.
const PAL = [
  ['#ff2ea6', '#19f3ff', '#1a0b3b'],
  ['#8a5cff', '#2bffb0', '#0a0f2e'],
  ['#ffb02e', '#ff2e63', '#1d0a24'],
  ['#19f3ff', '#7a5cff', '#06122b'],
  ['#c6ff2e', '#ff2ea6', '#12062b'],
]

export default function Cover({ seed, size = 56, radius = 14 }: { seed: number; size?: number; radius?: number }) {
  const [a, b, bg] = PAL[seed % PAL.length]
  const k = seed % 5
  const id = `g${seed}`
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{ borderRadius: radius, flex: 'none', display: 'block' }} aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={a} />
          <stop offset="1" stopColor={b} />
        </linearGradient>
      </defs>
      <rect width="100" height="100" fill={bg} />
      {k === 0 && <circle cx="50" cy="46" r="26" fill={`url(#${id})`} />}
      {k === 1 && <polygon points="50,14 88,80 12,80" fill="none" stroke={`url(#${id})`} strokeWidth="6" />}
      {k === 2 && [0, 1, 2, 3].map((i) => <rect key={i} x={14 + i * 20} y={70 - ((seed >> i) % 5) * 11 - 12} width="12" height={((seed >> i) % 5) * 11 + 12} fill={`url(#${id})`} />)}
      {k === 3 && <path d="M0 62 Q25 30 50 62 T100 62" fill="none" stroke={`url(#${id})`} strokeWidth="7" />}
      {k === 4 && <rect x="26" y="26" width="48" height="48" transform="rotate(45 50 50)" fill={`url(#${id})`} />}
      {[0, 1, 2, 3, 4].map((i) => <line key={i} x1="0" x2="100" y1={72 + i * 7} y2={72 + i * 7} stroke={a} strokeOpacity="0.25" />)}
    </svg>
  )
}
