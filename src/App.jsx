import Nav from './components/Nav'
import Hero from './components/Hero'
import PainSlider from './components/PainSlider'
import Stats from './components/Stats'
import Features from './components/Features'
import Products from './components/Products'
import ContactForm from './components/ContactForm'
import Footer from './components/Footer'

export default function App() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <PainSlider />
        <Stats />
        <Features />
        <Products />
        <ContactForm />
      </main>
      <Footer />
    </>
  )
}
