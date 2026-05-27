import { useState, useEffect, useRef } from 'react'
import { useSpring, animated } from '@react-spring/web'

const STATS = [
  { value: 1500, suffix: '+', label: 'Projects Completed' },
  { value: 15, suffix: '+', label: 'Countries Served' },
  { value: 150, suffix: '+', label: 'Average Reuses' },
  { value: 45, suffix: '+', label: 'Years of Excellence' },
]

function Counter({ value, suffix, visible }) {
  const { num } = useSpring({
    from: { num: 0 },
    to: { num: visible ? value : 0 },
    delay: 200,
    config: { tension: 40, friction: 20 },
  })

  return (
    <animated.span className="stat-value">
      {num.to(n => `${Math.floor(n)}${suffix}`)}
    </animated.span>
  )
}

export default function Stats() {
  const [visible, setVisible] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true) },
      { threshold: 0.4 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  return (
    <section id="stats" className="stats-section" ref={ref}>
      <div className="container">
        <div className="stats-grid">
          {STATS.map(({ value, suffix, label }) => (
            <div key={label} className="stat-item">
              <Counter value={value} suffix={suffix} visible={visible} />
              <p className="stat-label">{label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
