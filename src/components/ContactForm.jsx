import { useState, useRef, useEffect } from 'react'
import { useSpring, animated } from '@react-spring/web'

export default function ContactForm() {
  const [visible, setVisible] = useState(false)
  const [sent, setSent] = useState(false)
  const ref = useRef(null)
  const [form, setForm] = useState({
    name: '', company: '', email: '', phone: '', message: '',
  })

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) setVisible(true) },
      { threshold: 0.2 }
    )
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])

  const leftSpring = useSpring({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translateX(0)' : 'translateX(-32px)',
    config: { tension: 90, friction: 22 },
    delay: 100,
  })
  const rightSpring = useSpring({
    opacity: visible ? 1 : 0,
    transform: visible ? 'translateX(0)' : 'translateX(32px)',
    config: { tension: 90, friction: 22 },
    delay: 220,
  })

  const handleChange = (e) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    const subject = encodeURIComponent(`Formwork Inquiry — ${form.company || form.name}`)
    const body = encodeURIComponent(
      `Name: ${form.name}\nCompany: ${form.company}\nPhone: ${form.phone}\n\nMessage:\n${form.message}`
    )
    window.location.href = `mailto:contact@novaformworks.com?subject=${subject}&body=${body}&cc=${form.email}`
    setSent(true)
    setTimeout(() => setSent(false), 4000)
  }

  return (
    <section id="contact" className="contact-section" ref={ref}>
      <div className="container">
        <div className="section-num">05 — CONTACT</div>
        <div className="contact-grid">

          <animated.div style={leftSpring} className="contact-left">
            <h2 className="section-title">
              Send your drawings.<br />
              <span className="grad-text">We'll handle the rest.</span>
            </h2>
            <p className="contact-promise">
              Share your structural drawings and we'll return a formwork layout, panel schedule,
              and quote — typically within 48 hours.
            </p>
            <div className="contact-detail">
              <span className="contact-detail-icon">📞</span>
              <span>+91 70650 60355</span>
            </div>
            <div className="contact-detail">
              <span className="contact-detail-icon">✉️</span>
              <span>contact@novaformworks.com</span>
            </div>
            <div className="contact-detail">
              <span className="contact-detail-icon">📍</span>
              <span>Ghaziabad, India · FOB ex-Mundra for international</span>
            </div>
          </animated.div>

          <animated.div style={rightSpring}>
            {sent ? (
              <div style={{ padding: '48px 0', textAlign: 'center' }}>
                <p style={{ fontFamily: 'var(--font-display)', fontSize: 20, fontWeight: 700 }}>
                  ✓ Opening your email client…
                </p>
                <p style={{ marginTop: 12, opacity: 0.5, fontFamily: 'var(--font-body)', fontSize: 14 }}>
                  Can't open it? Email us directly at contact@novaformworks.com
                </p>
              </div>
            ) : (
              <form className="contact-form" onSubmit={handleSubmit}>
                <div className="form-row">
                  <div className="form-field">
                    <label htmlFor="name">Your Name *</label>
                    <input
                      id="name"
                      name="name"
                      type="text"
                      required
                      placeholder="Rajesh Sharma"
                      value={form.name}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="company">Company</label>
                    <input
                      id="company"
                      name="company"
                      type="text"
                      placeholder="ABC Contractors Pvt Ltd"
                      value={form.company}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-field">
                    <label htmlFor="email">Email *</label>
                    <input
                      id="email"
                      name="email"
                      type="email"
                      required
                      placeholder="rajesh@abccontractors.com"
                      value={form.email}
                      onChange={handleChange}
                    />
                  </div>
                  <div className="form-field">
                    <label htmlFor="phone">WhatsApp / Phone</label>
                    <input
                      id="phone"
                      name="phone"
                      type="tel"
                      placeholder="+91 98765 43210"
                      value={form.phone}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div className="form-field">
                  <label htmlFor="message">Project Details</label>
                  <textarea
                    id="message"
                    name="message"
                    placeholder="Tell us about your project — type of structure, cast height, location, timeline. Attach drawings via email after submission."
                    value={form.message}
                    onChange={handleChange}
                  />
                </div>

                <button type="submit" className="form-submit">
                  Send Inquiry →
                </button>
                <p className="form-note">
                  We typically respond within 24 hours. For urgent projects, call or WhatsApp directly.
                </p>
              </form>
            )}
          </animated.div>

        </div>
      </div>
    </section>
  )
}
