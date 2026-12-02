import { lazy, Suspense, useEffect, useMemo, useState } from 'react'
import logo from './assets/icon_bmw.svg'
import Thumb, { Silhouette } from './Thumb.jsx'
import { useCars, useRoute, money } from './lib.js'

const Viewer = lazy(() => import('./Scene.jsx'))
const Detail = lazy(() => import('./Detail.jsx'))
const Thumbs = lazy(() => import('./Thumbs.jsx'))

// hover par model pehle se download shuru kar do
const warmed = new Set()
function warm(car) {
  if (warmed.has(car.id)) return
  warmed.add(car.id)
  import('./Detail.jsx')
  import('./Scene.jsx').then((m) => m.preload(car.model_url))
}
const glow = (e) => {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', e.clientX - r.left + 'px')
  e.currentTarget.style.setProperty('--my', e.clientY - r.top + 'px')
}

function Header() {
  const [solid, setSolid] = useState(false)
  useEffect(() => {
    const f = () => setSolid(scrollY > 40)
    f(); addEventListener('scroll', f, { passive: true })
    return () => removeEventListener('scroll', f)
  }, [])
  return (
    <header className={'top' + (solid ? ' solid' : '')}>
      <a href="#/" className="brand"><img src={logo} alt="" /><span>Showroom</span></a>
      <nav><a href="#/collection">Collection</a><a href="#/featured">Featured</a></nav>
    </header>
  )
}

function Hero({ cars }) {
  const star = cars.find((c) => c.is_featured && c.condition === 'New') || cars.find((c) => c.is_featured) || cars[0]
  const [live, setLive] = useState(false)
  useEffect(() => {
    const ok = innerWidth > 900 && !matchMedia('(prefers-reduced-motion: reduce)').matches
    if (ok) setLive(true)
  }, [])
  const top = Math.max(...cars.map((c) => c.horsepower))
  const low = Math.min(...cars.map((c) => c.price_usd))
  return (
    <section className="hero">
      <div className="mstripe" aria-hidden="true"><i /><i /><i /></div>
      <div className="hero-bg">
        {live
          ? <Suspense fallback={null}><Viewer url={star.model_url} size={6.4} shift={0.2} cam={[5.2, 1.7, 6.4]} interactive={false} /></Suspense>
          : <div className="hero-img"><Thumb car={star} eager /></div>}
      </div>
      <div className="wrap hero-in">
        <div className="hero-copy">
          <h1><span>Every BMW,</span><span>turned in</span><span>your hands.</span></h1>
          <p>{cars.length} cars, each one a full 3D model. Spin it, zoom in, change the light, then book a drive.</p>
          <div className="cta">
            <a className="btn primary" href="#/collection">Browse the collection</a>
            <a className="btn ghost" href={`#/car/${star.id}`} onPointerEnter={() => warm(star)}>Open the {star.model}</a>
          </div>
          <ul className="facts">
            <li><b>{cars.length}</b>models</li><li><b>{top}</b>hp at the top</li><li><b>{money(low)}</b>to start</li>
          </ul>
        </div>
      </div>
      <a className="hero-tag" href={`#/car/${star.id}`} onPointerEnter={() => warm(star)}>{star.name}<small>Drag the car to turn it</small></a>
      <a className="scroll" href="#/collection" aria-label="Scroll to collection"><i /></a>
    </section>
  )
}

function Collection({ cars, featuredOnly }) {
  const [q, setQ] = useState('')
  const [body, setBody] = useState('All')
  const [cond, setCond] = useState('All')
  const [sort, setSort] = useState('id')
  const bodies = ['All', ...new Set(cars.map((c) => c.body_type))]
  const conds = ['All', ...new Set(cars.map((c) => c.condition))]
  const list = useMemo(() => {
    const s = q.trim().toLowerCase()
    const out = cars.filter((c) => (!featuredOnly || c.is_featured) && (body === 'All' || c.body_type === body) &&
      (cond === 'All' || c.condition === cond) && (!s || `${c.name} ${c.model} ${c.engine} ${c.category}`.toLowerCase().includes(s)))
    const f = { id: (a, b) => a.id - b.id, 'price-asc': (a, b) => a.price_usd - b.price_usd, 'price-desc': (a, b) => b.price_usd - a.price_usd, power: (a, b) => b.horsepower - a.horsepower, year: (a, b) => b.year - a.year }[sort]
    return [...out].sort(f)
  }, [cars, q, body, cond, sort, featuredOnly])

  return (
    <section id="collection" className="wrap coll">
      <div className="coll-head">
        <h2>{featuredOnly ? 'Featured cars' : 'The collection'}</h2>
        <p>{list.length} of {cars.length} cars</p>
      </div>
      <div className="filters">
        <input type="search" placeholder="Search M4, V8, hybrid…" value={q} onChange={(e) => setQ(e.target.value)} />
        <div className="chips">{bodies.map((b) => <button key={b} className={body === b ? 'on' : ''} onClick={() => setBody(b)}>{b}</button>)}</div>
        <select value={cond} onChange={(e) => setCond(e.target.value)} aria-label="Condition">{conds.map((c) => <option key={c} value={c}>{c === 'All' ? 'Any condition' : c}</option>)}</select>
        <select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
          <option value="id">Default order</option><option value="price-asc">Price, low to high</option><option value="price-desc">Price, high to low</option>
          <option value="power">Most powerful</option><option value="year">Newest</option>
        </select>
      </div>
      <div className="grid">
        {list.map((c) => (
          <a key={c.id} className="card" href={`#/car/${c.id}`} onMouseMove={glow} onPointerEnter={() => warm(c)}>
            <div className="card-img"><Thumb car={c} />{c.is_featured && <span className="badge">Featured</span>}<span className="view3d">View in 3D</span></div>
            <div className="card-body">
              <h3>{c.name}</h3>
              <p>{c.category}, {c.engine}</p>
              <div className="card-foot"><span>{c.horsepower} hp</span><b>{money(c.price_usd)}</b></div>
            </div>
            <i className="line" />
          </a>
        ))}
        {!list.length && <p className="none">No car matches these filters.</p>}
      </div>
    </section>
  )
}

function Enquiry({ car, onClose }) {
  const [sent, setSent] = useState(false)
  return (
    <div className="modal" onClick={onClose}>
      <div className="sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <button className="x" onClick={onClose} aria-label="Close">×</button>
        {sent ? (
          <><h3>Request received</h3><p>We will contact you about the {car.name} shortly.</p><button className="btn primary" onClick={onClose}>Close</button></>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); setSent(true) }}>
            <h3>{car.name}</h3><p>{money(car.price_usd)}</p>
            <input required placeholder="Your name" /><input required type="tel" placeholder="Phone number" />
            <input type="date" aria-label="Preferred date" /><textarea rows="3" placeholder="Anything we should know?" />
            <button className="btn primary">Send request</button>
          </form>
        )}
      </div>
    </div>
  )
}

export default function App() {
  const { cars, source } = useCars()
  const { hash, carId, thumbs } = useRoute()
  const [enq, setEnq] = useState(null)
  const car = cars.find((c) => c.id === carId)

  useEffect(() => {
    const t = setTimeout(() => { import('./Scene.jsx'); import('./Detail.jsx') }, 1800)
    return () => clearTimeout(t)
  }, [])

  useEffect(() => {
    if (hash === '#/collection' || hash === '#/featured') setTimeout(() => document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' }), 60)
    else scrollTo(0, 0)
  }, [hash])

  return (
    <>
      <Header />
      <Suspense fallback={<div className="boot" />}>
        {thumbs ? <Thumbs cars={cars} />
          : car ? <Detail key={car.id} car={car} cars={cars} onEnquire={setEnq} />
          : <main><Hero cars={cars} /><Collection cars={cars} featuredOnly={hash === '#/featured'} /></main>}
      </Suspense>
      {!car && <footer className="foot wrap"><span>BMW Showroom, a university web engineering project</span><span>Data: {source === 'supabase' ? 'Supabase' : 'local copy'}</span></footer>}
      {enq && <Enquiry car={enq} onClose={() => setEnq(null)} />}
    </>
  )
}
