import { useState } from 'react'
import { thumbSources } from './lib.js'

export function Silhouette() {
  return (
    <svg viewBox="0 0 200 80" className="sil" aria-hidden="true">
      <path d="M10 58 Q12 44 36 40 L58 24 Q64 20 76 20 H120 Q132 20 140 28 L158 40 Q188 42 190 58 Z" />
      <circle cx="50" cy="60" r="12" /><circle cx="150" cy="60" r="12" />
    </svg>
  )
}

export default function Thumb({ car, eager = false }) {
  const srcs = thumbSources(car.id)
  const [i, setI] = useState(0)
  if (i >= srcs.length) return <div className="ph"><Silhouette /></div>
  return <img src={srcs[i]} alt={car.name} loading={eager ? 'eager' : 'lazy'} decoding="async" onError={() => setI(i + 1)} />
}
