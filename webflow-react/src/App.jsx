import { useEffect } from 'react'
import Navbar from './components/Navbar.jsx'
import Footer from './components/Footer.jsx'
import { Routes, Route, useLocation } from 'react-router-dom'
import Home from './pages/Home.jsx'
import About from './pages/About.jsx'
import Work from './pages/Work.jsx'
import Contact from './pages/Contact.jsx'
import Branding from './pages/Branding.jsx'
import Design from './pages/Design.jsx'
import Video from './pages/Video.jsx'
import WebDigital from './pages/WebDigital.jsx'
import PrivacyTerms from './pages/PrivacyTerms.jsx'

function App() {
  const location = useLocation()

  useEffect(() => {
    // Reinitialize Webflow interactions after route changes
    try {
      const Webflow = window.Webflow
      if (Webflow && typeof Webflow.destroy === 'function' && typeof Webflow.ready === 'function') {
        Webflow.destroy()
        Webflow.ready()
      }
    } catch (e) {
      // no-op
    }

    // Initialize Lenis smooth scroll once
    try {
      if (window.Lenis && !window.__lenis) {
        const lenis = new window.Lenis({
          duration: 1.1,
          smoothWheel: true,
          smoothTouch: false,
        })
        window.__lenis = lenis
        function raf(time) {
          lenis.raf(time)
          requestAnimationFrame(raf)
        }
        requestAnimationFrame(raf)
      }
    } catch (e) {
      // no-op
    }
  }, [location.pathname])

  return (
    <div className="app-root">
      <Navbar />
      <main className="app-content">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/work" element={<Work />} />
          <Route path="/contact-us" element={<Contact />} />
          <Route path="/branding" element={<Branding />} />
          <Route path="/design" element={<Design />} />
          <Route path="/video" element={<Video />} />
          <Route path="/web-digital" element={<WebDigital />} />
          <Route path="/privacy-terms" element={<PrivacyTerms />} />
        </Routes>
      </main>
      <Footer />
    </div>
  )
}

export default App
