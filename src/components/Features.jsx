import { useRef, useEffect, useState } from 'react'
import { useSpring, animated } from '@react-spring/web'

const FEATURES = [
  {
    num: '01',
    icon: '⬛',
    heading: 'Modular by Design',
    body: 'One set of Nova panels handles walls, columns, slabs, beams, footings, and lift cores — without modification. Configure for any dimension, any cast height, any structural requirement. Your team learns the system once and uses it everywhere.',
    tag: 'Universal System',
  },
  {
    num: '02',
    icon: '⏱',
    heading: '24-Hour Strip-and-Reset Cycle',
    body: 'Lightweight panels mean your crew sets up, strips, and is ready to pour again the same day. No crane. No heavy lifting. No skilled carpenter required. Just a faster project at lower labour cost — every floor, every repeat.',
    tag: 'Speed Advantage',
  },
  {
    num: '03',
    icon: '📈',
    heading: 'Real Economics Over Time',
    body: '150+ average reuses. No shuttering oil. No plastering. No rust, rot, or swelling. The upfront investment spreads across every pour — and our exchange programme gives you 25% value back on panels at end of life.',
    tag: 'Proven ROI',
  },
]

function FeatureCard({ feature, delay }) {
  const [visible, setVisible] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true) },
      { threshold: 0.2 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  const spring = useSpring({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translateY(0)' : 'translateY(36px)',
    delay: visible ? delay : 0,
    config: { tension: 100, friction: 20 },
  })

  return (
    <animated.div ref={ref} style={spring} className="feature-card">
      <p className="feature-num">{feature.num}</p>
      <span className="feature-icon">{feature.icon}</span>
      <h3 className="feature-heading">{feature.heading}</h3>
      <p className="feature-body">{feature.body}</p>
      <span className="feature-tag">{feature.tag} →</span>
    </animated.div>
  )
}

export default function Features() {
  const [headerVisible, setHeaderVisible] = useState(false)
  const headerRef = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setHeaderVisible(true) },
      { threshold: 0.3 }
    )
    if (headerRef.current) observer.observe(headerRef.current)
    return () => observer.disconnect()
  }, [])

  const headerSpring = useSpring({
    opacity: headerVisible ? 1 : 0,
    transform: headerVisible ? 'translateY(0)' : 'translateY(24px)',
    config: { tension: 100, friction: 20 },
  })

  return (
    <section id="features" className="features-section">
      <div className="container">
        <animated.div ref={headerRef} style={headerSpring} className="section-header">
          <div>
            <p className="section-eyebrow">Why Nova</p>
            <h2 className="section-title">
              Three reasons contractors don't switch back.
            </h2>
          </div>
          <p className="section-desc">
            Every Nova panel is manufactured from our in-house engineered plastic compound —
            lighter than steel, tougher than plywood, cleaner than both.
          </p>
        </animated.div>

        <div className="features-grid">
          {FEATURES.map((feature, i) => (
            <FeatureCard key={feature.num} feature={feature} delay={i * 120} />
          ))}
        </div>
      </div>
    </section>
  )
}
