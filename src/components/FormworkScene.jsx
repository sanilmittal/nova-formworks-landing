import { useRef, useMemo, Suspense } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { Html, Environment } from '@react-three/drei'
import * as THREE from 'three'

const PANEL_COLORS = [
  '#3a516f',
  '#4a3d70',
  '#5c2d6c',
  '#7d2354',
  '#3a516f',
  '#5c3565',
  '#7d2354',
  '#3a516f',
  '#4a3d70',
  '#5c2d6c',
  '#7d2354',
  '#3a516f',
]

const GRID_COLS = 3
const GRID_ROWS = 4
const PANEL_W = 0.42
const PANEL_H = 2.5
const PANEL_D = 0.07
const COL_GAP = 0.50
const ROW_GAP = 2.58

function Panel({ index, col, row }) {
  const meshRef = useRef()

  // Stable random start positions so they don't shift on re-render
  const [startX, startY, startZ, startRz] = useMemo(() => {
    const seed = index * 7.391
    return [
      (Math.sin(seed) * 12),
      (Math.cos(seed * 1.3) * 8 + 10),
      (Math.sin(seed * 2.1) * 6),
      Math.sin(seed * 0.7) * Math.PI * 0.8,
    ]
  }, [index])

  const targetX = (col - (GRID_COLS - 1) / 2) * COL_GAP
  const targetY = ((GRID_ROWS - 1) / 2 - row) * ROW_GAP * 0.41
  const targetZ = 0

  const delay = index * 0.14
  const duration = 1.8

  useFrame(({ clock }) => {
    if (!meshRef.current) return
    const elapsed = clock.getElapsedTime()
    const localT = Math.max(0, elapsed - delay)
    const t = Math.min(localT / duration, 1)
    // Quartic ease-out for a satisfying snap
    const eased = 1 - Math.pow(1 - t, 4)

    meshRef.current.position.x = startX + (targetX - startX) * eased
    meshRef.current.position.y = startY + (targetY - startY) * eased
    meshRef.current.position.z = startZ + (targetZ - startZ) * eased
    meshRef.current.rotation.z = startRz * (1 - eased)
    meshRef.current.rotation.x = (1 - eased) * 0.4
  })

  return (
    <mesh ref={meshRef} position={[startX, startY, startZ]}>
      <boxGeometry args={[PANEL_W, PANEL_H, PANEL_D]} />
      <meshPhysicalMaterial
        color={PANEL_COLORS[index % PANEL_COLORS.length]}
        roughness={0.3}
        metalness={0.15}
        clearcoat={0.4}
        clearcoatRoughness={0.2}
      />
    </mesh>
  )
}

function LockConnector({ col, row }) {
  const meshRef = useRef()
  const delay = (row * GRID_COLS + col) * 0.14 + 1.6

  const x = (col - (GRID_COLS - 1) / 2) * COL_GAP + PANEL_W / 2
  const y = ((GRID_ROWS - 1) / 2 - row) * ROW_GAP * 0.41

  useFrame(({ clock }) => {
    if (!meshRef.current) return
    const elapsed = clock.getElapsedTime()
    const t = Math.min(Math.max(0, elapsed - delay) / 0.5, 1)
    const eased = 1 - Math.pow(1 - t, 3)
    meshRef.current.scale.setScalar(eased)
    meshRef.current.material.opacity = eased * 0.85
  })

  return (
    <mesh ref={meshRef} position={[x, y, 0]} scale={0}>
      <cylinderGeometry args={[0.04, 0.04, 0.14, 8]} />
      <meshStandardMaterial color="#7d2354" transparent opacity={0} />
    </mesh>
  )
}

function PanelGrid() {
  const groupRef = useRef()

  useFrame(({ clock }) => {
    if (!groupRef.current) return
    const t = clock.getElapsedTime()
    // Gentle sway starting after the assembly completes
    const swayStart = 3.5
    if (t > swayStart) {
      const tRot = t - swayStart
      groupRef.current.rotation.y = Math.sin(tRot * 0.25) * 0.35
      groupRef.current.rotation.x = Math.sin(tRot * 0.18) * 0.06
    }
  })

  const panels = []
  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      panels.push({ index: row * GRID_COLS + col, col, row })
    }
  }

  return (
    <group ref={groupRef}>
      {panels.map(({ index, col, row }) => (
        <Panel key={index} index={index} col={col} row={row} />
      ))}
      {/* Lock connectors between columns */}
      {Array.from({ length: GRID_ROWS }, (_, row) =>
        Array.from({ length: GRID_COLS - 1 }, (_, col) => (
          <LockConnector key={`lock-${row}-${col}`} col={col} row={row} />
        ))
      )}

      {/* Floating annotations */}
      <Html position={[1.2, 2.0, 0.5]} center className="annotation">
        <div className="annotation-label">
          <span className="annotation-dot" />
          24-Hour Cycle
        </div>
      </Html>
      <Html position={[-1.4, 0.4, 0.5]} center className="annotation">
        <div className="annotation-label">
          <span className="annotation-dot" />
          150+ Reuses
        </div>
      </Html>
      <Html position={[1.3, -1.8, 0.5]} center className="annotation">
        <div className="annotation-label">
          <span className="annotation-dot" />
          No Crane Needed
        </div>
      </Html>
    </group>
  )
}

export default function FormworkScene() {
  return (
    <Canvas
      camera={{ position: [0, 0, 7.5], fov: 48 }}
      gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
      style={{ background: 'transparent', width: '100%', height: '100%' }}
      dpr={[1, 2]}
    >
      <ambientLight intensity={0.7} />
      <directionalLight position={[4, 8, 6]} intensity={1.8} castShadow />
      <directionalLight position={[-6, -4, -4]} intensity={0.4} color="#3a516f" />
      <pointLight position={[0, 0, 6]} color="#7d2354" intensity={0.6} />

      <Suspense fallback={null}>
        <PanelGrid />
      </Suspense>
    </Canvas>
  )
}
