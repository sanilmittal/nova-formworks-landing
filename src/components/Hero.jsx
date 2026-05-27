import { useSpring, animated } from '@react-spring/web'
import FormworkScene from './FormworkScene'

export default function Hero() {
  const line1 = useSpring({ from: { opacity: 0, transform: 'translateY(28px)' }, to: { opacity: 1, transform: 'translateY(0px)' }, delay: 300, config: { tension: 120, friction: 18 } })
  const line2 = useSpring({ from: { opacity: 0, transform: 'translateY(28px)' }, to: { opacity: 1, transform: 'translateY(0px)' }, delay: 430, config: { tension: 120, friction: 18 } })
  const line3 = useSpring({ from: { opacity: 0, transform: 'translateY(28px)' }, to: { opacity: 1, transform: 'translateY(0px)' }, delay: 560, config: { tension: 120, friction: 18 } })
  const subhead = useSpring({ from: { opacity: 0, transform: 'translateY(16px)' }, to: { opacity: 0.6, transform: 'translateY(0px)' }, delay: 700, config: { tension: 110, friction: 20 } })
  const actions = useSpring({ from: { opacity: 0, transform: 'translateY(16px)' }, to: { opacity: 1, transform: 'translateY(0px)' }, delay: 820, config: { tension: 110, friction: 20 } })
  const stat = useSpring({ from: { opacity: 0, transform: 'translateY(12px)' }, to: { opacity: 1, transform: 'translateY(0px)' }, delay: 980, config: { tension: 100, friction: 22 } })
  const canvas = useSpring({ from: { opacity: 0, transform: 'scale(0.94)' }, to: { opacity: 1, transform: 'scale(1)' }, delay: 250, config: { tension: 80, friction: 24 } })

  return (
    <section id="home" className="hero">
      {/* Left vertical indicators */}
      <div className="hero-indicators">
        <span className="indicator active">01</span>
        <span className="indicator-line" />
        <span className="indicator">02</span>
        <span className="indicator">03</span>
      </div>

      {/* Main flex body */}
      <div className="hero-main">
        <div className="hero-text">
          <p className="section-eyebrow" style={{ marginBottom: 20, opacity: 0.4 }}>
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

          <animated.p style={subhead} className="hero-subhead">
            India's patented plastic formwork system &mdash; trusted on 1,500+ projects across 15+ countries.
            Strip in 24 hours. Skip plastering. No crane required.
          </animated.p>

          <animated.div style={actions} className="hero-actions">
            <a href="#contact" className="btn-primary">Share Your Drawings</a>
            <a href="#products" className="btn-secondary">See the System</a>
          </animated.div>
        </div>

        {/* 3D formwork panel assembly */}
        <animated.div style={canvas} className="hero-canvas-wrap">
          <FormworkScene />
        </animated.div>
      </div>

      {/* Bottom-left stat */}
      <animated.div style={stat} className="hero-stat">
        <div>
          <span className="hero-stat-star">&#10022; </span>
          <span className="hero-stat-num">1,500+</span>
        </div>
        <p className="hero-stat-desc">
          Projects completed across India and 15+ countries. One contractor grew 27L&rarr;50Cr using the same panels.
        </p>
      </animated.div>

      {/* Right social column */}
      <div className="hero-social">
        <a href="https://www.linkedin.com/company/nova-formworks" target="_blank" rel="noopener noreferrer" className="social-icon" title="LinkedIn">in</a>
        <a href="https://www.youtube.com/@NovaFormworks" target="_blank" rel="noopener noreferrer" className="social-icon" title="YouTube">&#9654;</a>
        <a href="https://www.instagram.com/novaformworks" target="_blank" rel="noopener noreferrer" className="social-icon" title="Instagram">&#9674;</a>
        <a href="#pain" className="hero-scroll-btn" onClick={(e) => { e.preventDefault(); document.getElementById('pain')?.scrollIntoView({ behavior: 'smooth' }) }}>&#8595;</a>
      </div>
    </section>
  )
}
