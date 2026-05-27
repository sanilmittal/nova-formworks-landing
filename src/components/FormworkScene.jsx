import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { scrollStore } from '../scrollStore'

// ─── Single formwork panel with structural back-ribs and I-lock pins ─────────
function Panel({ color, position = [0, 0, 0] }) {
  const W = 0.90   // ~500 mm
  const H = 2.35   // ~1235 mm
  const D = 0.11   // ~55 mm depth
  const ribP = 0.074  // rib protrusion from back face
  const ribT = 0.034  // rib thickness

  // Horizontal rib Y positions (evenly spaced)
  const hRibs = useMemo(() => {
    const count = 10
    return Array.from({ length: count }, (_, i) =>
      -H / 2 + (H / (count - 1)) * i
    )
  }, [H])

  // Vertical rib X positions
  const vRibs = useMemo(() => [-W * 0.28, 0, W * 0.28], [W])

  // I-lock pin Y positions (top-third, centre, bottom-third)
  const pinYs = useMemo(() => [-H * 0.33, 0, H * 0.33], [H])

  return (
    <group position={position}>
      {/* ── Face plate ─────────────────────────────────── */}
      <mesh castShadow receiveShadow>
        <boxGeometry args={[W, H, D]} />
        <meshStandardMaterial
          color={color}
          roughness={0.40}
          metalness={0.12}
        />
      </mesh>

      {/* ── Horizontal ribs on back face ──────────────── */}
      {hRibs.map((y, i) => (
        <mesh key={`hr-${i}`} position={[0, y, -(D / 2 + ribP / 2)]}>
          <boxGeometry args={[W - 0.06, ribT, ribP]} />
          <meshStandardMaterial color={color} roughness={0.62} metalness={0.06} />
        </mesh>
      ))}

      {/* ── Vertical ribs on back face ────────────────── */}
      {vRibs.map((x, i) => (
        <mesh key={`vr-${i}`} position={[x, 0, -(D / 2 + ribP / 2 + 0.008)]}>
          <boxGeometry args={[ribT, H - 0.06, ribP + 0.016]} />
          <meshStandardMaterial color={color} roughness={0.62} metalness={0.06} />
        </mesh>
      ))}

      {/* ── I-lock connector pins — left edge ─────────── */}
      {pinYs.map((y, i) => (
        <mesh
          key={`pl-${i}`}
          position={[-(W / 2 + 0.022), y, 0]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.034, 0.026, 0.088, 12]} />
          <meshStandardMaterial color="#111122" roughness={0.22} metalness={0.60} />
        </mesh>
      ))}

      {/* ── I-lock connector pins — right edge ────────── */}
      {pinYs.map((y, i) => (
        <mesh
          key={`pr-${i}`}
          position={[(W / 2 + 0.022), y, 0]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.034, 0.026, 0.088, 12]} />
          <meshStandardMaterial color="#111122" roughness={0.22} metalness={0.60} />
        </mesh>
      ))}
    </group>
  )
}

// ─── Three panels assembled side-by-side ─────────────────────────────────────
function Assembly() {
  const spinner = useRef()      // handles rotation + breathe
  const floater = useRef()      // handles Y float (outer group)
  // Start at a slight angle so you see 3D depth immediately
  const autoRot = useRef(Math.PI * 0.18)

  const step = 0.90 + 0.065  // panel width + gap

  useFrame((state, delta) => {
    if (!spinner.current || !floater.current) return

    // Slow continuous auto-rotation
    autoRot.current += delta * 0.28

    // Scroll adds extra rotation
    const scrollRot = scrollStore.progress * Math.PI * 5.0

    // Smooth lerp toward target
    const target = autoRot.current + scrollRot
    spinner.current.rotation.y += (target - spinner.current.rotation.y) * 0.055

    // Subtle X breathe
    const t = state.clock.elapsedTime
    spinner.current.rotation.x = Math.sin(t * 0.38) * 0.048

    // Gentle vertical float on the outer group
    floater.current.position.y = Math.sin(t * 0.52) * 0.09
  })

  return (
    // Offset right so text on the left isn't obscured
    <group ref={floater} position={[1.4, 0, 0]}>
      <group ref={spinner} scale={[1.22, 1.22, 1.22]}>
        <Panel color="#3a516f" position={[-step, 0, 0]} />
        <Panel color="#5a3068" position={[0,     0, 0]} />
        <Panel color="#7d2354" position={[step,  0, 0]} />
      </group>
    </group>
  )
}

// ─── Exported Canvas ──────────────────────────────────────────────────────────
export default function FormworkScene() {
  return (
    <Canvas
      camera={{ position: [-0.8, 0.3, 7.5], fov: 50 }}
      gl={{ alpha: true, antialias: true }}
      dpr={[1, 2]}
      style={{ width: '100%', height: '100%' }}
    >
      {/* Ambient fill */}
      <ambientLight intensity={0.55} color="#f0f2ff" />

      {/* Key light — upper right front */}
      <directionalLight position={[5, 7, 4]} intensity={2.1} color="#ffffff" />

      {/* Cool fill — lower left back (shows back ribs dramatically) */}
      <directionalLight position={[-4, -2, -5]} intensity={0.50} color="#7090c8" />

      {/* Brand rim — magenta glow */}
      <pointLight position={[-5, 4, -3]} intensity={1.1} color="#7d2354" />

      {/* Brand accent — steel blue */}
      <pointLight position={[5, -3, 2]} intensity={0.55} color="#3a516f" />

      <Assembly />
    </Canvas>
  )
}
