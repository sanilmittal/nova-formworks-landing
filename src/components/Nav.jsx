import { useState, useEffect } from 'react'

const LINKS = [
  { label: 'Home', href: '#home' },
  { label: 'About', href: '#features' },
  { label: 'Products', href: '#products' },
  { label: 'Projects', href: '#stats' },
  { label: 'Contact Us', href: '#contact' },
]

export default function Nav() {
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('Home')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  return (
    <nav className={`nav${scrolled ? ' scrolled' : ''}`}>
      <div className="nav-inner container">
        <a href="#home" className="nav-logo">
          <img src="/images/logo.png" alt="Nova Formworks" />
        </a>

        <ul className="nav-links">
          {LINKS.map(({ label, href }) => (
            <li key={label} className={active === label ? 'active' : ''}>
              <a
                href={href}
                onClick={() => setActive(label)}
              >
                {label}
              </a>
            </li>
          ))}
        </ul>

        <div className="nav-right">
          <span className="nav-location">🌍 India · UAE · Global</span>
          <a href="#contact" className="nav-cta">Get a Quote</a>
        </div>
      </div>
    </nav>
  )
}
