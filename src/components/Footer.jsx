export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-top">
          <div>
            <img src="/images/logo.png" alt="Nova Formworks" className="footer-logo" />
            <p className="footer-tagline">
              Nova Formworks — Patented Plastic Formwork Systems.
              Manufactured in India. Trusted across 1,500+ projects in 15+ countries.
            </p>
          </div>

          <div>
            <p className="footer-col-title">Products</p>
            <nav className="footer-links">
              <a href="#products">Standard Panels</a>
              <a href="#products">Nova STAR Pro</a>
              <a href="#products">Drophead Deck-Slab</a>
              <a href="#products">Aluminium System</a>
              <a href="#products">Climbing Formwork</a>
            </nav>
          </div>

          <div>
            <p className="footer-col-title">Company</p>
            <nav className="footer-links">
              <a href="#features">About Nova</a>
              <a href="#stats">Projects</a>
              <a href="#contact">Contact Us</a>
              <a href="#contact">Dealer Enquiry</a>
            </nav>
          </div>

          <div>
            <p className="footer-col-title">Contact</p>
            <nav className="footer-links">
              <a href="tel:+917065060355">+91 70650 60355</a>
              <a href="mailto:contact@novaformworks.com">contact@novaformworks.com</a>
              <a href="#contact">Ghaziabad, India</a>
              <a href="#contact">FOB ex-Mundra Port</a>
            </nav>
          </div>
        </div>

        <div className="footer-bottom">
          <p className="footer-copy">© 2025 Nova Formworks Pvt Ltd. All rights reserved.</p>
          <p className="footer-made">Made in India. Built for the World.</p>
        </div>
      </div>
    </footer>
  )
}
