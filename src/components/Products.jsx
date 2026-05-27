import { useRef, useEffect, useState } from 'react'
import { useSpring, animated } from '@react-spring/web'

const PANELS = [
  { src: '/images/panels/panel-500.jpg', label: '500×1235 mm' },
  { src: '/images/panels/panel-300.jpg', label: '300×1235 mm' },
  { src: '/images/panels/panel-column.jpg', label: 'Column Form' },
  { src: '/images/panels/panel-230.jpg', label: '230×1235 mm' },
  { src: '/images/panels/panel-1000.jpg', label: '1000×1235 mm' },
  { src: '/images/panels/panel-ilock.png', label: 'I-Lock Connector' },
]

export default function Products() {
  const [visible, setVisible] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true) },
      { threshold: 0.15 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  const headerSpring = useSpring({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translateY(0)' : 'translateY(24px)',
    config: { tension: 100, friction: 20 },
    delay: 0,
  })

  return (
    <section id="products" className="products-section" ref={ref}>
      <div className="container">
        <animated.div style={headerSpring} className="section-header">
          <div>
            <p className="section-eyebrow">The System</p>
            <h2 className="section-title">
              Every panel. Every application.
            </h2>
          </div>
          <p className="section-desc">
            Widths from 10 mm to 1000 mm. Heights in multiples of 1235 mm.
            Walls, columns, slabs, beams, footings — one system covers them all.
          </p>
        </animated.div>

        <div className="products-grid">
          {PANELS.map(({ src, label }, i) => (
            <div
              key={label}
              className="product-card"
              style={{
                opacity: visible ? 1 : 0,
                transform: visible ? 'translateY(0)' : 'translateY(28px)',
                transition: `opacity 0.6s ease ${0.08 * i}s, transform 0.6s ease ${0.08 * i}s`,
              }}
            >
              <img
                src={src}
                alt={label}
                className="product-img"
                loading="lazy"
                onError={(e) => {
                  e.target.style.display = 'none'
                  e.target.parentElement.style.background = 'linear-gradient(135deg, #3a516f22, #7d235422)'
                }}
              />
              <span className="product-label">{label}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
