import { useEffect, useRef } from 'react'

// Visualizador decorativo sincronizado con la reproducción (no analiza el audio real).
export default function Visualizer({ getTime, playing, seed }: { getTime: () => number; playing: boolean; seed: number }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const level = useRef(0)
  const playingRef = useRef(playing)
  useEffect(() => { playingRef.current = playing }, [playing])

  useEffect(() => {
    const c = ref.current
    if (!c) return
    const ctx = c.getContext('2d')!
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let raf = 0
    const N = 40
    const draw = () => {
      const w = (c.width = c.clientWidth * devicePixelRatio)
      const h = (c.height = c.clientHeight * devicePixelRatio)
      level.current += ((playingRef.current ? 1 : 0.08) - level.current) * 0.08
      const t = getTime()
      const g = ctx.createLinearGradient(0, h, 0, 0)
      g.addColorStop(0, '#8a5cff'); g.addColorStop(0.5, '#ff2ea6'); g.addColorStop(1, '#19f3ff')
      ctx.fillStyle = g
      const bw = w / N
      for (let i = 0; i < N; i++) {
        const a = Math.sin(t * (2 + ((seed + i) % 5) * 0.7) + i * 0.6 + seed) * 0.5 + 0.5
        const b = Math.sin(t * 5.3 + i * 1.7) * 0.5 + 0.5
        const v = (0.15 + 0.85 * (a * 0.65 + b * 0.35)) * level.current * (reduce ? 0.4 : 1)
        const bh = Math.max(3 * devicePixelRatio, v * h)
        ctx.fillRect(i * bw + bw * 0.15, h - bh, bw * 0.7, bh)
      }
      raf = requestAnimationFrame(draw)
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [getTime, seed])

  return <canvas ref={ref} className="viz" aria-hidden />
}
