import { useRef, useMemo } from 'react'
import { Canvas, useFrame } from '@react-three/fiber'
import { scrollStore } from '../scrollStore'

/* ═══════════════════════════════════════════════════════════════════
   FORMWORK PANEL — solid greyish holographic body with rectangular
   side slots and a steel ladder reinforcement frame on the back.

   Storyboard:
     p 0.00 – 0.20   four panels lying side-by-side as a wall section
     p 0.20 – 0.72   panels glide + rotate into a 4-sided column
     p 0.65 – 1.00   horizontal wallers wrap around the column

   Motion philosophy:
     - No impulse spin. All motion is target-driven + critically-damped.
     - Whole-assembly drifts on a slow time-based orbit (~one rev / 60s)
       so you always see multiple faces.
     - Scroll smoothly interpolates an "assembly state" 0→1.
   ═══════════════════════════════════════════════════════════════════ */

const PW = 0.95        // panel width
const PH = 2.40        // panel height
const PD = 0.075       // panel depth (≈75 mm — realistic)
const SEAM = 0.006     // hairline joint between row panels

const SLOT_COUNT = 5
const SLOT_W = 0.014   // slot opening across the edge — thin
const SLOT_H = 0.062   // slot tall dimension — compact
const SLOT_D = 0.034   // slot depth (sits within panel thickness)

/* ── easing ────────────────────────────────────────────────────────── */
const clamp01 = (x) => Math.max(0, Math.min(1, x))
const smoothstep = (t) => { const x = clamp01(t); return x * x * (3 - 2 * x) }
const lerp = (a, b, t) => a + (b - a) * t

/* ═══════════════════════════════════════════════════════════════════
   PANEL — a single formwork panel
   ═══════════════════════════════════════════════════════════════════ */
function Panel() {
  const slotYs = useMemo(() => {
    const n = SLOT_COUNT
    const reach = PH * 0.42
    return Array.from({ length: n }, (_, i) => -reach + (2 * reach / (n - 1)) * i)
  }, [])

  return (
    <group>
      {/* ── Main panel body — solid light grey, subtle holographic ── */}
      <mesh>
        <boxGeometry args={[PW, PH, PD]} />
        <meshPhysicalMaterial
          color="#cad0db"
          metalness={0.42}
          roughness={0.14}
          iridescence={0.78}
          iridescenceIOR={2.10}
          iridescenceThicknessRange={[180, 720]}
          clearcoat={0.75}
          clearcoatRoughness={0.18}
          sheen={0.35}
          sheenColor="#e0e6f4"
        />
      </mesh>

      {/* ── Top edge — thin dark reinforcement trim ── */}
      <mesh position={[0, PH / 2 + 0.001, 0]}>
        <boxGeometry args={[PW + 0.002, 0.022, PD + 0.006]} />
        <meshStandardMaterial color="#2a2f3d" metalness={0.88} roughness={0.22} />
      </mesh>
      {/* ── Bottom edge trim ── */}
      <mesh position={[0, -PH / 2 - 0.001, 0]}>
        <boxGeometry args={[PW + 0.002, 0.022, PD + 0.006]} />
        <meshStandardMaterial color="#2a2f3d" metalness={0.88} roughness={0.22} />
      </mesh>

      {/* ── Rectangular slots on LEFT edge ── */}
      {slotYs.map((y, i) => (
        <mesh key={`sl${i}`} position={[-PW / 2, y, 0]}>
          <boxGeometry args={[SLOT_W, SLOT_H, SLOT_D]} />
          <meshStandardMaterial color="#0b0e16" roughness={0.55} metalness={0.45} />
        </mesh>
      ))}
      {/* ── Rectangular slots on RIGHT edge ── */}
      {slotYs.map((y, i) => (
        <mesh key={`sr${i}`} position={[PW / 2, y, 0]}>
          <boxGeometry args={[SLOT_W, SLOT_H, SLOT_D]} />
          <meshStandardMaterial color="#0b0e16" roughness={0.55} metalness={0.45} />
        </mesh>
      ))}

      {/* ── Back ladder frame (steel reinforcement) ── */}
      <BackLadder />
    </group>
  )
}

/* ═══════════════════════════════════════════════════════════════════
   BACK LADDER — visible at any angled view, suggests structural ribs
   ═══════════════════════════════════════════════════════════════════ */
function BackLadder() {
  const rungYs = useMemo(() => {
    const n = 9
    const reach = PH * 0.42
    return Array.from({ length: n }, (_, i) => -reach + (2 * reach / (n - 1)) * i)
  }, [])

  const Z = -PD / 2 - 0.014

  return (
    <group>
      {/* Two vertical posts */}
      <mesh position={[-PW * 0.32, 0, Z]}>
        <boxGeometry args={[0.022, PH * 0.92, 0.024]} />
        <meshStandardMaterial color="#1a1f2a" metalness={0.92} roughness={0.12} />
      </mesh>
      <mesh position={[PW * 0.32, 0, Z]}>
        <boxGeometry args={[0.022, PH * 0.92, 0.024]} />
        <meshStandardMaterial color="#1a1f2a" metalness={0.92} roughness={0.12} />
      </mesh>

      {/* Horizontal rungs */}
      {rungYs.map((y, i) => (
        <mesh key={`rng${i}`} position={[0, y, Z]}>
          <boxGeometry args={[PW * 0.72, 0.016, 0.018]} />
          <meshStandardMaterial color="#1a1f2a" metalness={0.90} roughness={0.14} />
        </mesh>
      ))}
    </group>
  )
}

/* ═══════════════════════════════════════════════════════════════════
   WALLER — a horizontal steel frame that wraps around the column
   ═══════════════════════════════════════════════════════════════════ */
function Waller({ y, size }) {
  const T = 0.045          // bar cross-section
  const overhang = 0.10    // how far it sticks past the column corners
  const span = size + overhang * 2

  return (
    <group position={[0, y, 0]}>
      <mesh position={[0, 0, size / 2 + overhang / 2]}>
        <boxGeometry args={[span, T, T]} />
        <meshStandardMaterial color="#3a455a" metalness={0.92} roughness={0.20} transparent />
      </mesh>
      <mesh position={[0, 0, -size / 2 - overhang / 2]}>
        <boxGeometry args={[span, T, T]} />
        <meshStandardMaterial color="#3a455a" metalness={0.92} roughness={0.20} transparent />
      </mesh>
      <mesh position={[size / 2 + overhang / 2, 0, 0]}>
        <boxGeometry args={[T, T, span]} />
        <meshStandardMaterial color="#3a455a" metalness={0.92} roughness={0.20} transparent />
      </mesh>
      <mesh position={[-size / 2 - overhang / 2, 0, 0]}>
        <boxGeometry args={[T, T, span]} />
        <meshStandardMaterial color="#3a455a" metalness={0.92} roughness={0.20} transparent />
      </mesh>
    </group>
  )
}

/* ═══════════════════════════════════════════════════════════════════
   ASSEMBLY — choreographs the row → column transformation
   ═══════════════════════════════════════════════════════════════════ */
function Assembly() {
  const groupRef       = useRef()
  const panelRefs      = [useRef(), useRef(), useRef(), useRef()]
  const wallerGroupRef = useRef()
  const smoothP        = useRef(0)

  useFrame((state) => {
    /* Critically-damped follow toward scroll progress.
       Each frame we move ~9 % of the remaining gap → ~180 ms to feel
       fully responsive while killing jitter. */
    const target = scrollStore.progress
    smoothP.current += (target - smoothP.current) * 0.09
    const p = smoothP.current

    /* ── Assembly progress (row → column) ─────────────────────────
       Begins at 18 % scroll, completes by 72 %. */
    const assemblyT = smoothstep((p - 0.18) / 0.54)
    const columnHalf = PW / 2

    panelRefs.forEach((ref, i) => {
      if (!ref.current) return

      // FROM: 4 panels in a single row
      const fromX = (i - 1.5) * (PW + SEAM)
      const fromZ = 0
      const fromRotY = 0

      // TO: 4 faces of a square column
      //   i=0 front, i=1 right, i=2 back, i=3 left
      const angle = (i / 4) * Math.PI * 2
      const toX = Math.sin(angle) * columnHalf
      const toZ = Math.cos(angle) * columnHalf
      const toRotY = angle

      ref.current.position.x = lerp(fromX, toX, assemblyT)
      ref.current.position.z = lerp(fromZ, toZ, assemblyT)
      ref.current.rotation.y = lerp(fromRotY, toRotY, assemblyT)
    })

    /* ── Wallers: scale + fade in after column closes ───────────── */
    const wallerT = smoothstep((p - 0.65) / 0.30)
    if (wallerGroupRef.current) {
      wallerGroupRef.current.visible = wallerT > 0.02
      const s = 0.55 + wallerT * 0.45
      wallerGroupRef.current.scale.set(s, 1, s)
      wallerGroupRef.current.traverse((obj) => {
        if (obj.isMesh && obj.material) obj.material.opacity = wallerT
      })
    }

    /* ── Whole-assembly motion — subtle, cinematic, NO continuous spin ──
       Initial pose: ~22° angled view so depth is always read.
       Scroll adds a gentle camera-pan rotation (max ~45° over full scroll).
       Camera "dolly-in" — scale grows as column forms so it stays prominent.
       Position drifts slightly toward centre as the wide row collapses. */
    if (groupRef.current) {
      const t = state.clock.elapsedTime
      const baseAngle   = 0.38                          // ≈ 22°
      const scrollSwing = p * 0.80                      // gentle scroll-pan
      const aliveSway   = Math.sin(t * 0.22) * 0.04     // ±2.3°
      groupRef.current.rotation.y = baseAngle + scrollSwing + aliveSway

      // Micro tilt + float — keeps it breathing
      groupRef.current.rotation.x = Math.sin(t * 0.28) * 0.018
      groupRef.current.position.y = Math.sin(t * 0.40) * 0.040

      // Dolly-in: scale up as column forms (1.00 → 1.55)
      const dollyScale = 1.00 + assemblyT * 0.55
      groupRef.current.scale.setScalar(dollyScale)

      // Drift toward centre as the row collapses (x: 1.8 → 1.4)
      groupRef.current.position.x = lerp(1.80, 1.40, assemblyT)
    }
  })

  return (
    <group ref={groupRef} position={[1.8, 0, 0]}>
      {[0, 1, 2, 3].map((i) => (
        <group key={i} ref={panelRefs[i]}>
          <Panel />
        </group>
      ))}

      {/* Wallers wrap around the column (3 levels) */}
      <group ref={wallerGroupRef} visible={false}>
        <Waller y={-PH * 0.30} size={PW} />
        <Waller y={0}            size={PW} />
        <Waller y={ PH * 0.30} size={PW} />
      </group>
    </group>
  )
}

/* ═══════════════════════════════════════════════════════════════════
   CANVAS — studio lighting for the holographic grey read
   ═══════════════════════════════════════════════════════════════════ */
export default function FormworkScene() {
  return (
    <Canvas
      camera={{ position: [-0.2, 0.6, 6.4], fov: 48 }}
      gl={{ alpha: true, antialias: true }}
      dpr={[1, 2]}
      style={{ width: '100%', height: '100%' }}
    >
      {/* Bright sky/ground ambient — keeps grey light, not muddy */}
      <hemisphereLight skyColor="#f4f6ff" groundColor="#d4d8e4" intensity={1.55} />

      {/* Front key — broad catch on face, triggers iridescence */}
      <directionalLight position={[1, 3, 9]}   intensity={2.10} color="#ffffff" />
      {/* Upper-right specular — sparkle on slot/trim edges */}
      <directionalLight position={[7, 6, 3]}   intensity={1.30} color="#ffffff" />
      {/* Left fill */}
      <directionalLight position={[-5, 2, 4]}  intensity={0.85} color="#e6ecff" />
      {/* Cool back rim */}
      <directionalLight position={[-2, -3, -8]} intensity={0.50} color="#90a8d0" />
      {/* Warm top-back rim */}
      <directionalLight position={[2, 4, -7]}   intensity={0.32} color="#d4c898" />

      {/* Brand accent points — subtle magenta + blue glow */}
      <pointLight position={[-4, 5, 3]} intensity={0.55} color="#7d2354" distance={14} />
      <pointLight position={[5, -2, 3]} intensity={0.24} color="#3a6080" distance={14} />

      <Assembly />
    </Canvas>
  )
}
