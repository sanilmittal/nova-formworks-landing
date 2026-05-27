import { useState, useEffect, useRef } from 'react'
import { useSpring, animated } from '@react-spring/web'

const SLIDES = [
  {
    h1: "Still Wrestling Heavy, Labour-Intensive Formwork Into Position Every Day?",
    h2: "Heavy panels, crane dependency, and physical fatigue don't just slow your team — they quietly drain productivity on every single floor cycle.",
  },
  {
    h1: "Tired of Replastering the Same Wall After Every Pour?",
    h2: "When formwork absorbs water, warps, or loses shape, no amount of carpentry skill recovers a clean finish. You're paying for a trade you shouldn't need.",
  },
  {
    h1: "Steel Rusts. Plywood Warps. How Many Times Have You Replaced the Same Formwork?",
    h2: "The real cost isn't what you paid — it's what you keep paying. Every replacement is a project margin you'll never get back.",
  },
  {
    h1: "Is Traditional Shuttering Slowing Down Your Floor Cycles?",
    h2: "One delayed stripping pushes your entire schedule. When a single floor takes 2-3 days instead of one, you're not behind — you're paying your crew to wait.",
  },
  {
    h1: "Your Site Runs on Tight Deadlines. Why Is Your Formwork Designed for Slow Ones?",
    h2: "Traditional shuttering was built for a different era — heavier, slower, and dependent on skilled labour and crane access you don't always have.",
  },
]

export default function PainSlider() {
  const [current, setCurrent] = useState(0)
  const [visible, setVisible] = useState(false)
  const sectionRef = useRef(null)
  const intervalRef = useRef(null)

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true) },
      { threshold: 0.3 }
    )
    if (sectionRef.current) observer.observe(sectionRef.current)
    return () => observer.disconnect()
  }, [])

  useEffect(() => {
    intervalRef.current = setInterval(() => {
      setCurrent(c => (c + 1) % SLIDES.length)
    }, 4500)
    return () => clearInterval(intervalRef.current)
  }, [])

  const textSpring = useSpring({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translateY(0)' : 'translateY(28px)',
    config: { tension: 100, friction: 20 },
    delay: 100,
  })

  const slideSpring = useSpring({
    from: { opacity: 0, transform: 'translateY(20px)' },
    to: { opacity: 1, transform: 'translateY(0)' },
    config: { tension: 140, friction: 22 },
    reset: true,
  })

  const goTo = (i) => {
    clearInterval(intervalRef.current)
    setCurrent(i)
    intervalRef.current = setInterval(() => {
      setCurrent(c => (c + 1) % SLIDES.length)
    }, 4500)
  }

  return (
    <section id="pain" className="pain-section" ref={sectionRef}>
      <div className="pain-inner">
        <animated.p style={textSpring} className="pain-eyebrow">
          Sound familiar?
        </animated.p>

        <animated.div style={slideSpring} key={current} className="pain-slide">
          <h2 className="pain-h1">{SLIDES[current].h1}</h2>
          <p className="pain-h2">{SLIDES[current].h2}</p>
        </animated.div>

        <div className="pain-dots">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              className={`pain-dot${i === current ? ' active' : ''}`}
              onClick={() => goTo(i)}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>
      </div>
    </section>
  )
}
