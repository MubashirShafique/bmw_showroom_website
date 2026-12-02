import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { OrbitControls, useGLTF, Environment, Lightformer, ContactShadows, Html, useProgress } from '@react-three/drei'
import * as THREE from 'three'

export const preload = (url) => useGLTF.preload(url)

// har model ko same size, center aur zameen par rakhta hai
export function fitModel(obj, size = 5.6) {
  const box = new THREE.Box3().setFromObject(obj)
  const s = box.getSize(new THREE.Vector3())
  const c = box.getCenter(new THREE.Vector3())
  obj.position.set(-c.x, -box.min.y, -c.z)
  const g = new THREE.Group()
  g.add(obj)
  g.scale.setScalar(size / Math.max(s.x, s.y, s.z))
  return g
}

function Model({ url, size, onReady }) {
  const { scene } = useGLTF(url)
  const obj = useMemo(() => {
    const c = scene.clone(true)
    c.traverse((n) => { if (n.material) n.material.envMapIntensity = 1.2 })
    return fitModel(c, size)
  }, [scene, size])
  useEffect(() => { onReady?.() }, [])
  return <primitive object={obj} />
}

function Loader() {
  const { progress } = useProgress()
  return (
    <Html center>
      <div className="ld"><i style={{ width: progress + '%' }} /><span>{Math.round(progress)}%</span></div>
    </Html>
  )
}

function Env({ name }) {
  if (name !== 'studio') return <Environment preset={name} />
  return (
    <Environment resolution={256}>
      <Lightformer form="rect" intensity={3} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[14, 14, 1]} />
      <Lightformer form="rect" intensity={2.5} position={[-8, 2, 0]} rotation-y={Math.PI / 2} scale={[10, 3, 1]} />
      <Lightformer form="rect" intensity={2.5} position={[8, 2, 0]} rotation-y={-Math.PI / 2} scale={[10, 3, 1]} />
      <Lightformer form="ring" color="#81C4FF" intensity={2} position={[0, 3, -9]} scale={6} />
    </Environment>
  )
}

function Rig({ view }) {
  const { camera } = useThree()
  const goal = useRef(null)
  useEffect(() => { if (view) goal.current = new THREE.Vector3(...view.pos) }, [view])
  useFrame((_, dt) => {
    if (!goal.current) return
    camera.position.lerp(goal.current, 1 - Math.pow(0.002, dt))
    if (camera.position.distanceTo(goal.current) < 0.03) goal.current = null
  })
  return null
}

// car ko screen par side mein khisakane ke liye (hero)
function Shift({ x }) {
  const { camera, size } = useThree()
  useEffect(() => {
    if (!x) return
    camera.setViewOffset(size.width, size.height, -size.width * x, 0, size.width, size.height)
    return () => camera.clearViewOffset()
  }, [camera, size, x])
  return null
}

export default function Viewer({ url, env = 'studio', auto = true, view = null, interactive = true, size = 5.6, shift = 0, onReady, cam = [5.6, 2, 6] }) {
  return (
    <Canvas dpr={[1, 1.8]} camera={{ position: cam, fov: 32 }}
      gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping }}>
      <Suspense fallback={<Loader />}>
        <Env name={env} />
        <Model url={url} size={size} onReady={onReady} />
        <ContactShadows position={[0, 0, 0]} opacity={0.7} scale={16} blur={2.6} far={4} />
      </Suspense>
      <OrbitControls makeDefault enableDamping enablePan={false} enableZoom={interactive}
        autoRotate={auto} autoRotateSpeed={0.9} minDistance={4.5} maxDistance={14}
        maxPolarAngle={Math.PI / 2.05} target={[0, 0.7, 0]} />
      <Rig view={view} />
      <Shift x={shift} />
    </Canvas>
  )
}
