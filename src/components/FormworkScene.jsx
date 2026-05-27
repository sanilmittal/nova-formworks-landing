import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { scrollStore } from '../scrollStore'

// ─── Dimensions (artistically scaled for 3D drama) ───────────────────────────
const PW = 0.90    // panel width
const PH = 2.35    // panel height
const PD = 0.22    // panel depth (exaggerated to show side profile)
const SEAM  = 0.012 // visible joint between panels

// rib grid
const H_RIBS = 24  // horizontal rib count
const V_RIBS = 7   // vertical rib count
const RIB_W  = 0.018  // rib bar width
const RIB_D  = PD * 0.82  // ribs run most of the depth

// ladder frame behind
const F_RUNGS = 20
const F_T = 0.022  // frame tube size
const F_DEPTH = PD + 0.04 // frame protrudes slightly beyond panel back

// ─── Single panel: skeletal open structure so you see through it ──────────────
function Panel({ position = [0, 0, 0], showLeftPins = false, showRightPins = false }) {

  const hRibYs = useMemo(() => {
    const n = H_RIBS
    return Array.from({ length: n }, (_, i) => -PH / 2 + (PH / (n - 1)) * i)
  }, [])

  const vRibXs = useMemo(() => {
    const n = V_RIBS
    return Array.from({ length: n }, (_, i) => -PW / 2 + (PW / (n - 1)) * i)
  }, [])

  const frameRungYs = useMemo(() => {
    const n = F_RUNGS
    return Array.from({ length: n }, (_, i) => -PH / 2 + (PH / (n - 1)) * i)
  }, [])

  const pinYs = useMemo(() => [-PH * 0.35, 0, PH * 0.35], [])

  // z positions
  const ribZ    = 0                    // ribs centred in depth
  const frameZ  = -(PD / 2 + 0.02)    // frame sits behind the rib plane

  return (
    <group position={position}>

      {/* ── Ghost face plate — barely visible, gives holographic glint ─ */}
      <mesh renderOrder={2}>
        <boxGeometry args={[PW, PH, 0.008]} />
        <meshPhysicalMaterial
          color="#dce2ee"
          metalness={0.18}
          roughness={0.04}
          transparent
          opacity={0.22}
          depthWrite={false}
          iridescence={1.0}
          iridescenceIOR={2.4}
        />
      </mesh>

      {/* ── Horizontal ribs ────────────────────────────────────────────── */}
      {hRibYs.map((y, i) => (
        <mesh key={`hr${i}`} position={[0, y, ribZ]} renderOrder={1}>
          <boxGeometry args={[PW - 0.03, RIB_W, RIB_D]} />
          <meshPhysicalMaterial
            color="#d2d6e0"
            metalness={0.28}
            roughness={0.22}
            iridescence={0.40}
            iridescenceIOR={1.6}
          />
        </mesh>
      ))}

      {/* ── Vertical ribs ──────────────────────────────────────────────── */}
      {vRibXs.map((x, i) => (
        <mesh key={`vr${i}`} position={[x, 0, ribZ + 0.003]} renderOrder={1}>
          <boxGeometry args={[RIB_W, PH - 0.03, RIB_D + 0.006]} />
          <meshPhysicalMaterial
            color="#ccd1dc"
            metalness={0.30}
            roughness={0.22}
            iridescence={0.40}
            iridescenceIOR={1.6}
          />
        </mesh>
      ))}

      {/* ── Ladder frame — outer perimeter ─────────────────────────────── */}
      {/* Top */}
      <mesh position={[0, PH / 2, frameZ]}>
        <boxGeometry args={[PW + F_T * 2, F_T, F_DEPTH]} />
        <meshStandardMaterial color="#141620" metalness={0.96} roughness={0.04} />
      </mesh>
      {/* Bottom */}
      <mesh position={[0, -PH / 2, frameZ]}>
        <boxGeometry args={[PW + F_T * 2, F_T, F_DEPTH]} />
        <meshStandardMaterial color="#141620" metalness={0.96} roughness={0.04} />
      </mesh>
      {/* Left post */}
      <mesh position={[-PW / 2, 0, frameZ]}>
        <boxGeometry args={[F_T, PH, F_DEPTH]} />
        <meshStandardMaterial color="#141620" metalness={0.96} roughness={0.04} />
      </mesh>
      {/* Right post */}
      <mesh position={[PW / 2, 0, frameZ]}>
        <boxGeometry args={[F_T, PH, F_DEPTH]} />
        <meshStandardMaterial color="#141620" metalness={0.96} roughness={0.04} />
      </mesh>

      {/* ── Ladder rungs ───────────────────────────────────────────────── */}
      {frameRungYs.map((y, i) => (
        <mesh key={`rung${i}`} position={[0, y, frameZ]}>
          <boxGeometry args={[PW - F_T * 2, F_T * 0.65, F_DEPTH * 0.55]} />
          <meshStandardMaterial color="#1a1d28" metalness={0.94} roughness={0.06} />
        </mesh>
      ))}

      {/* ── I-lock pins on outer edges only ────────────────────────────── */}
      {showLeftPins && pinYs.map((y, i) => (
        <mesh key={`pl${i}`}
          position={[-(PW / 2 + 0.015), y, 0]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.026, 0.020, 0.065, 10]} />
          <meshStandardMaterial color="#0c0e18" roughness={0.15} metalness={0.70} />
        </mesh>
      ))}
      {showRightPins && pinYs.map((y, i) => (
        <mesh key={`pr${i}`}
          position={[(PW / 2 + 0.015), y, 0]}
          rotation={[0, 0, Math.PI / 2]}
        >
          <cylinderGeometry args={[0.026, 0.020, 0.065, 10]} />
          <meshStandardMaterial color="#0c0e18" roughness={0.15} metalness={0.70} />
        </mesh>
      ))}

    </group>
  )
}

// ─── Assembly: scroll-inertia rotation, gentle float ─────────────────────────
function Assembly() {
  const spinner    = useRef()
  const floater    = useRef()
  const prevP      = useRef(scrollStore.progress)
  const angularVel = useRef(0)

  const step = PW + SEAM

  useFrame((state, delta) => {
    if (!spinner.current || !floater.current) return

    // Scroll impulse → inertia rotation
    const cur = scrollStore.progress
    const dP  = cur - prevP.current
    prevP.current = cur

    angularVel.current += dP * 16
    angularVel.current *= 0.87     // friction (stops ~0.4s after scroll ends)
    spinner.current.rotation.y += angularVel.current

    // Subtle breathing
    const t = state.clock.elapsedTime
    spinner.current.rotation.x  = Math.sin(t * 0.30) * 0.025
    floater.current.position.y  = Math.sin(t * 0.46) * 0.065
  })

  return (
    <group ref={floater} position={[1.5, 0, 0]}>
      {/*
        Initial rotation ~40° — shows front glint + side depth + rib peek.
        As user scrolls, it rotates further revealing the back rib grid.
      */}
      <group ref={spinner} rotation={[0, 0.70, 0]} scale={[1.32, 1.32, 1.32]}>
        <Panel position={[-step, 0, 0]} showLeftPins />
        <Panel position={[0,    0, 0]} />
        <Panel position={[step, 0, 0]} showRightPins />
      </group>
    </group>
  )
}

// ─── Canvas ───────────────────────────────────────────────────────────────────
export default function FormworkScene() {
  return (
    <Canvas
      camera={{ position: [-0.5, 0.5, 7.0], fov: 50 }}
      gl={{ alpha: true, antialias: true }}
      dpr={[1, 2]}
      style={{ width: '100%', height: '100%' }}
    >
      {/* Sky-to-ground hemisphere — main ambient fill, keeps panels light grey */}
      <hemisphereLight skyColor="#f0f2ff" groundColor="#d8dce8" intensity={1.60} />

      {/* Front key — broad catch light on face + iridescence trigger */}
      <directionalLight position={[0, 2, 10]} intensity={2.20} color="#ffffff" />

      {/* Upper-right specular — sparkle on rib edges */}
      <directionalLight position={[8, 6, 4]}  intensity={1.40} color="#ffffff" />

      {/* Left fill — keeps left face readable */}
      <directionalLight position={[-6, 2, 3]} intensity={0.80} color="#e8ecff" />

      {/* Cool back rim — separates ladder frame silhouette */}
      <directionalLight position={[-2, -4, -8]} intensity={0.55} color="#8faad4" />

      {/* Warm rim — top-back edge separation */}
      <directionalLight position={[2, 4, -7]} intensity={0.30} color="#d4c898" />

      {/* Brand accent points */}
      <pointLight position={[-4, 5, 2]}  intensity={0.55} color="#7d2354" distance={14} />
      <pointLight position={[5, -2, 3]}  intensity={0.22} color="#3a6080" distance={14} />

      <Assembly />
    </Canvas>
  )
}
