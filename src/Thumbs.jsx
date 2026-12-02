// Ek baar chalane wala tool: #/thumbs kholen -> Start -> thumbs.zip download hogi.
// Zip ki files ko project ke public/thumbs/ folder mein rakh dein (0.webp, 1.webp ...).
import { useState } from 'react'
import * as THREE from 'three'
import JSZip from 'jszip'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/examples/jsm/loaders/DRACOLoader.js'
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js'
import { fitModel } from './Scene.jsx'

export default function Thumbs({ cars }) {
  const [log, setLog] = useState([])
  const [busy, setBusy] = useState(false)
  const say = (t) => setLog((l) => [...l, t])

  const run = async () => {
    setBusy(true)
    const W = 800, H = 500
    const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
    r.setSize(W, H); r.setClearColor(0x161a21, 1)
    r.toneMapping = THREE.ACESFilmicToneMapping
    const env = new THREE.PMREMGenerator(r).fromScene(new RoomEnvironment(), 0.04).texture
    const loader = new GLTFLoader()
    loader.setMeshoptDecoder(MeshoptDecoder)
    loader.setDRACOLoader(new DRACOLoader().setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.7/'))
    const cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 100)
    cam.position.set(5.6, 1.8, 5.8); cam.lookAt(0, 0.65, 0)
    const zip = new JSZip()
    for (const car of cars) {
      try {
        say(`${car.id} load ho raha hai…`)
        const gltf = await loader.loadAsync(car.model_url)
        const scene = new THREE.Scene(); scene.environment = env
        scene.add(fitModel(gltf.scene, 5.4)); r.render(scene, cam)
        const blob = await new Promise((ok) => r.domElement.toBlob(ok, 'image/webp', 0.82))
        zip.file(`${car.id}.webp`, blob)
        say(`✓ ${car.id}.webp  ${Math.round(blob.size / 1024)} KB`)
        scene.traverse((n) => { n.geometry?.dispose(); [].concat(n.material || []).forEach((m) => m.dispose()) })
      } catch (e) { say(`✗ ${car.id} fail: ${e.message}`) }
    }
    const out = await zip.generateAsync({ type: 'blob' })
    const a = document.createElement('a'); a.href = URL.createObjectURL(out); a.download = 'thumbs.zip'; a.click()
    say('Done! thumbs.zip download ho gayi. Extract karke files public/thumbs/ mein rakhein.')
    setBusy(false)
  }

  return (
    <main className="wrap tool">
      <h1>Thumbnail maker</h1>
      <p>Ye har model se ek webp image banata hai aur sab ko ek thumbs.zip mein de deta hai. 22 models download hote hain, is liye 2 se 5 minute lag sakte hain.</p>
      <button className="btn primary" disabled={busy} onClick={run}>{busy ? 'Ban rahi hain…' : 'Start'}</button>
      <pre>{log.join('\n')}</pre>
    </main>
  )
}
