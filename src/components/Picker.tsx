import { useState } from 'react'

interface Props {
  title: string
  families: Record<string, string[]>
  selected: string[]
  onToggle: (v: string) => void
  max?: number
}

// Selector con búsqueda y pestañas por familia (géneros, instrumentos…).
export default function Picker({ title, families, selected, onToggle, max = 8 }: Props) {
  const names = Object.keys(families)
  const [fam, setFam] = useState(names[0])
  const [q, setQ] = useState('')
  const all = Object.values(families).flat()
  const shown = q.trim() ? all.filter((x) => x.toLowerCase().includes(q.toLowerCase())) : families[fam]
  return (
    <div className="picker">
      <div className="flabel"><span className="sub">Elige hasta {max}</span><small>{selected.length}/{max}</small></div>
      <input type="search" aria-label={`Buscar en ${title}`} placeholder="Buscar…" value={q} onChange={(e) => setQ(e.target.value)} />
      {!q.trim() && (
        <div className="chips scroll" role="tablist">
          {names.map((n) => <button key={n} role="tab" aria-selected={fam === n} className={`chip small ${fam === n ? 'on' : ''}`} onClick={() => setFam(n)}>{n}</button>)}
        </div>
      )}
      <div className="chips">
        {shown.map((g) => {
          const on = selected.includes(g)
          return <button key={g} className={`chip ${on ? 'on' : ''}`} aria-pressed={on} disabled={!on && selected.length >= max} onClick={() => onToggle(g)}>{g}</button>
        })}
        {shown.length === 0 && <span className="sub">Sin resultados</span>}
      </div>
      {selected.length > 0 && <p className="sub">Elegidos: {selected.join(', ')}</p>}
    </div>
  )
}
