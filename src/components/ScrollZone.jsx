import { useRef, useEffect } from 'react'
import { useSpring, animated } from '@react-spring/web'
import FormworkScene from './FormworkScene'
import { scrollStore } from '../scrollStore'

export default function ScrollZone() {
  const zoneRef  = useRef()
  const phase0   = useRef()
  const phase1   = useRef()
  const phase2   = useRef()
  const dotsRef  = useRef([])

  // ─── Entrance springs (run once on mount for Phase 0 text) ───────────────
  const line1 = useSpring({
    from: { opacity: 0, transform: 'translateY(30px)' },
    to:   { opacity: 1, transform: 'translateY(0px)'  },
    delay: 250, config: { tension: 115, friction: 19 },
  })
  const line2 = useSpring({
    from: { opacity: 0, transform: 'translateY(30px)' },
    to:   { opacity: 1, transform: 'translateY(0px)'  },
    delay: 390, config: { tension: 115, friction: 19 },
  })
  const line3 = useSpring({
    from: { opacity: 0, transform: 'translateY(30px)' },
    to:   { opacity: 1, transform: 'translateY(0px)'  },
    delay: 530, config: { tension: 115, friction: 19 },
  })
  const sub = useSpring({
    from: { opacity: 0, transform: 'translateY(18px)' },
    to:   { opacity: 1, transform: 'translateY(0px)'  },
    delay: 700, config: { tension: 100, friction: 22 },
  })
  const act = useSpring({
    from: { opacity: 0, transform: 'translateY(18px)' },
    to:   { opacity: 1, transform: 'translateY(0px)'  },
    delay: 880, config: { tension: 100, friction: 22 },
  })
  const canv = useSpring({
    from: { opacity: 0 },
    to:   { opacity: 1 },
    delay: 120, config: { tension: 55, friction: 20 },
  })

  // ─── Scroll-driven phase transitions ─────────────────────────────────────
  useEffect(() => {
    const zone = zoneRef.current
    if (!zone) return

    // smoothstep easing — gives all transitions a cinematic ease-in-out
    const clamp01 = (x) => Math.max(0, Math.min(1, x))
    const smooth  = (t) => { const x = clamp01(t); return x * x * (3 - 2 * x) }
    // Map a linear range [a→b] of p into a smoothed 0→1
    const ramp = (p, a, b) => smooth((p - a) / (b - a))

    function update() {
      const { top } = zone.getBoundingClientRect()
      const scrollable = zone.offsetHeight - window.innerHeight
      const raw = scrollable > 0 ? -top / scrollable : 0
      const p = Math.max(0, Math.min(1, raw))

      scrollStore.progress = p

      /* ── Phase 0 ── HOLD 0→0.26, EASE OUT 0.26→0.40 ───────────── */
      if (phase0.current) {
        const fadeOut = ramp(p, 0.26, 0.40)
        const alpha   = 1 - fadeOut
        const lift    = -fadeOut * 90
        phase0.current.style.opacity        = alpha
        phase0.current.style.transform      = `translateY(${lift}px)`
        phase0.current.style.pointerEvents  = alpha > 0.15 ? 'auto' : 'none'
      }

      /* ── Phase 1 ── EASE IN 0.32→0.46, HOLD, EASE OUT 0.60→0.74 ── */
      if (phase1.current) {
        const fadeIn  = ramp(p, 0.32, 0.46)
        const fadeOut = ramp(p, 0.60, 0.74)
        const alpha   = fadeIn * (1 - fadeOut)
        const slide   = (1 - fadeIn) * 56 - fadeOut * 32   // slides in from left, drifts out
        phase1.current.style.opacity        = alpha
        phase1.current.style.transform      = `translateX(${-slide}px)`
        phase1.current.style.pointerEvents  = 'none'
      }

      /* ── Phase 2 ── EASE IN 0.68→0.82 then HOLD ──────────────── */
      if (phase2.current) {
        const fadeIn = ramp(p, 0.68, 0.82)
        const rise   = (1 - fadeIn) * 44
        phase2.current.style.opacity        = fadeIn
        phase2.current.style.transform      = `translateY(${rise}px)`
        phase2.current.style.pointerEvents  = fadeIn > 0.15 ? 'auto' : 'none'
      }

      /* ── Indicator dots ── */
      const activePhase = p < 0.36 ? 0 : p < 0.66 ? 1 : 2
      scrollStore.phase = activePhase
      dotsRef.current.forEach((el, i) => {
        if (!el) return
        el.classList.toggle('active', i === activePhase)
      })
    }

    window.addEventListener('scroll', update, { passive: true })
    update()
    return () => window.removeEventListener('scroll', update)
  }, [])

  return (
    <section ref={zoneRef} id="home" className="scroll-zone">

      {/* ── Sticky 100vh viewport ────────────────────────────────────── */}
      <div className="sticky-vp">

        {/* 3D Canvas — fills entire sticky area */}
        <animated.div style={canv} className="canvas-bg">
          <FormworkScene />
        </animated.div>

        {/* Left-side smoke gradient so headline text stays legible over the panels */}
        <div className="canvas-vignette" />

        {/* ── Left indicators (inside sticky so they're always visible) ── */}
        <div className="hero-indicators">
          <span ref={el => dotsRef.current[0] = el} className="indicator active">01</span>
          <span className="indicator-line" />
          <span ref={el => dotsRef.current[1] = el} className="indicator">02</span>
          <span ref={el => dotsRef.current[2] = el} className="indicator">03</span>
        </div>

        {/* ────────────────── PHASE 0 — Hero text ────────────────────── */}
        <div ref={phase0} className="sz-phase phase-hero">
          <div className="phase-hero-inner">
            <p className="section-eyebrow" style={{ marginBottom: 18 }}>
              Patented &middot; Made in India &middot; 15+ Countries
            </p>
            <h1 className="hero-headline">
              <animated.span style={line1} className="block">Lighter Panels.</animated.span>
              <animated.span style={line2} className="block">
                Faster <em className="grad-text">Cycles.</em>
              </animated.span>
              <animated.span style={line3} className="block grad-text">
                150+ Reuses.
              </animated.span>
            </h1>
            <animated.p style={sub} className="hero-subhead">
              India's patented plastic formwork system &mdash; trusted on 1,500+
              projects across 15+ countries. Strip in 24&nbsp;hours. Skip plastering.
              No crane required.
            </animated.p>
            <animated.div style={act} className="hero-actions">
              <a href="#contact" className="btn-primary">Share Your Drawings</a>
              <a href="#products" className="btn-secondary">See the System</a>
            </animated.div>
          </div>

          {/* Bottom-left stat */}
          <div className="hero-stat">
            <div>
              <span className="hero-stat-star">&#10022; </span>
              <span className="hero-stat-num">1,500+</span>
            </div>
            <p className="hero-stat-desc">
              Projects completed across India and 15+ countries. One contractor
              grew 27L&rarr;50Cr using the same panels.
            </p>
          </div>
        </div>

        {/* ────────────────── PHASE 1 — Feature callouts ─────────────── */}
        <div ref={phase1} className="sz-phase phase-callouts" style={{ opacity: 0 }}>
          <div className="callout-grid">
            <div className="callout-card">
              <span className="callout-icon">&#8987;</span>
              <h3>24-Hour Strip Cycle</h3>
              <p>
                Pour Monday. Strip and reset Tuesday. Your frames earn revenue on
                every pour — not sitting idle in storage.
              </p>
            </div>
            <div className="callout-card callout-card--mid">
              <span className="callout-icon">&#9881;</span>
              <h3>No Crane Required</h3>
              <p>
                Panels weigh 3–18&nbsp;kg. One worker assembles a full wall. No
                heavy equipment, no site access restrictions, no delays.
              </p>
            </div>
            <div className="callout-card">
              <span className="callout-icon">&#8734;</span>
              <h3>150+ Reuses</h3>
              <p>
                Plywood lasts 8 pours. Nova lasts 150+. Cost per pour drops from
                &#8377;180 to under &#8377;12 — permanently.
              </p>
            </div>
          </div>
        </div>

        {/* ────────────────── PHASE 2 — Social proof ─────────────────── */}
        <div ref={phase2} className="sz-phase phase-proof" style={{ opacity: 0 }}>
          <div className="proof-band">
            <div className="proof-stat">
              <span className="proof-num grad-text">1,500+</span>
              <span className="proof-label">Projects Completed</span>
            </div>
            <div className="proof-div" />
            <div className="proof-stat">
              <span className="proof-num grad-text">15+</span>
              <span className="proof-label">Countries</span>
            </div>
            <div className="proof-div" />
            <div className="proof-stat">
              <span className="proof-num grad-text">27L&rarr;50Cr</span>
              <span className="proof-label">One contractor's growth</span>
            </div>
          </div>
          <a
            href="#pain"
            className="btn-primary"
            onClick={e => {
              e.preventDefault()
              document.getElementById('pain')?.scrollIntoView({ behavior: 'smooth' })
            }}
          >
            Explore the System ↓
          </a>
        </div>

        {/* ── Right social column (inside sticky) ─────────────────────── */}
        <div className="hero-social">
          <a href="https://www.linkedin.com/company/nova-formworks"
             target="_blank" rel="noopener noreferrer"
             className="social-icon" title="LinkedIn">in</a>
          <a href="https://www.youtube.com/@NovaFormworks"
             target="_blank" rel="noopener noreferrer"
             className="social-icon" title="YouTube">&#9654;</a>
          <a href="https://www.instagram.com/novaformworks"
             target="_blank" rel="noopener noreferrer"
             className="social-icon" title="Instagram">&#9674;</a>
        </div>

      </div>{/* end .sticky-vp */}

    </section>
  )
}
