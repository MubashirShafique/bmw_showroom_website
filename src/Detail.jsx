import { useEffect, useRef, useState } from 'react'
import Viewer from './Scene.jsx'
import Thumb from './Thumb.jsx'
import { money } from './lib.js'

const VIEWS = [
  { k: 'Front', pos: [0, 1.5, 8.6] },
  { k: 'Side', pos: [8.6, 1.5, 0.01] },
  { k: 'Rear', pos: [0, 1.5, -8.6] },
  { k: 'Top', pos: [0.01, 10, 0.01] },
  { k: 'Three-quarter', pos: [5.6, 2, 6] },
]
const ENVS = [['studio', 'Studio'], ['sunset', 'Sunset'], ['city', 'City'], ['night', 'Night']]

export default function Detail({ car, cars, onEnquire }) {
  const [env, setEnv] = useState('studio')
  const [auto, setAuto] = useState(true)
  const [view, setView] = useState(null)
  const [ready, setReady] = useState(false)
  const [bar, setBar] = useState(0)
  const stage = useRef()
  useEffect(() => { const t = setTimeout(() => setBar(car.horsepower / 700 * 100), 250); return () => clearTimeout(t) }, [car])

  const i = cars.findIndex((c) => c.id === car.id)
  const prev = cars[(i - 1 + cars.length) % cars.length]
  const next = cars[(i + 1) % cars.length]
  const pick = (v) => { setAuto(false); setView({ ...v }) }

  return (
    <main className="detail">
      <section className="stage" ref={stage}>
        <div className={'poster' + (ready ? ' gone' : '')}><Thumb car={car} eager /></div>
        <Viewer url={car.model_url} env={env} auto={auto} view={view} onReady={() => setReady(true)} />
        <div className="hint">Drag to rotate, scroll to zoom</div>
        <div className="bar">
          <div className="grp">{VIEWS.map((v) => <button key={v.k} onClick={() => pick(v)}>{v.k}</button>)}</div>
          <div className="grp">{ENVS.map(([k, l]) => <button key={k} className={env === k ? 'on' : ''} onClick={() => setEnv(k)}>{l}</button>)}</div>
          <div className="grp">
            <button className={auto ? 'on' : ''} onClick={() => setAuto(!auto)}>{auto ? 'Spinning' : 'Spin'}</button>
            <button onClick={() => stage.current.requestFullscreen?.()}>Fullscreen</button>
          </div>
        </div>
      </section>

      <aside className="info">
        <a href="#/collection" className="back">Back to collection</a>
        <p className="tag">{car.category}</p>
        <h1>{car.name}</h1>
        <p className="price">{money(car.price_usd)}</p>
        <div className="power">
          <div><b>{car.horsepower}</b> hp</div>
          <div className="track"><i style={{ width: bar + '%' }} /></div>
        </div>
        <dl>
          {[['Year', car.year], ['Body', car.body_type], ['Engine', car.engine], ['Drivetrain', car.drivetrain], ['Condition', car.condition], ['Model', car.model]].map(([k, v]) => (
            <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
          ))}
        </dl>
        <div className="cta">
          <button className="btn primary" onClick={() => onEnquire(car)}>Book a test drive</button>
          <button className="btn" onClick={() => onEnquire(car)}>Ask about price</button>
        </div>
        <nav className="pn">
          <a href={`#/car/${prev.id}`}><small>Previous</small>{prev.model}</a>
          <a href={`#/car/${next.id}`}><small>Next</small>{next.model}</a>
        </nav>
      </aside>
    </main>
  )
}
