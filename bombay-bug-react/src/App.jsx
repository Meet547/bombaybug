import { CONSENT_EVENT, trackPage } from './studio/traffic'
import { useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { SiteProvider, useSite } from './context/SiteContext'
import Preloader from './components/Preloader'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import ContactDrawer from './components/ContactDrawer'
import CookieBanner from './components/CookieBanner'
import CaseStudyModal from './components/CaseStudyModal'
import Home from './pages/Home'
import About from './pages/About'
import Work from './pages/Work'
import WorkProject from './pages/WorkProject'
import ServicePage from './pages/ServicePage'
import Contact from './pages/Contact'
import PrivacyTerms from './pages/PrivacyTerms'
import NotFound from './pages/NotFound'

function AppShell() {
  const location = useLocation()
  const { loaderDone } = useSite()

  useEffect(() => {
    const titles = {
      '/': 'Shaping the Vibe',
      '/about': 'About',
      '/work': 'Our Work',
      '/branding': 'Branding',
      '/tech': 'Technology',
      '/automation': 'Automation',
      '/marketing': 'Marketing',
      '/contact-us': 'Contact',
      '/privacy-terms': 'Privacy & Terms',
    }
    const pageTitle = titles[location.pathname]
      ?? (location.pathname.startsWith('/work/') ? 'Work' : '404 — Page Not Found')
    document.title = `${pageTitle} | Bombay Bug`
    window.scrollTo(0, 0)
  }, [location.pathname])

  useEffect(() => {
    if (!loaderDone || !location.hash) return
    let id = location.hash.slice(1)
    try { id = decodeURIComponent(id) } catch { /* Use the literal anchor. */ }
    const frame = requestAnimationFrame(() => {
      document.getElementById(id)?.scrollIntoView()
    })
    return () => cancelAnimationFrame(frame)
  }, [loaderDone, location.pathname, location.hash])

  useEffect(() => {
    const track = () => trackPage(location)
    track()
    window.addEventListener(CONSENT_EVENT, track)
    return () => window.removeEventListener(CONSENT_EVENT, track)
  }, [location])

  return (
    <>
      <Preloader />
      <div className="app-root" inert={!loaderDone}>
        <Navbar />
        <main key={location.pathname} className="bb-route-stage">
          <Routes location={location}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/work" element={<Work />} />
            <Route path="/work/:slug" element={<WorkProject />} />
            <Route path="/branding" element={<ServicePage serviceKey="branding" />} />
            <Route path="/tech" element={<ServicePage serviceKey="tech" />} />
            <Route path="/automation" element={<ServicePage serviceKey="automation" />} />
            <Route path="/marketing" element={<ServicePage serviceKey="marketing" />} />
            <Route path="/contact-us" element={<Contact />} />
            <Route path="/privacy-terms" element={<PrivacyTerms />} />

            {/* Clean redirects from legacy .html links */}
            <Route path="/index.html" element={<Navigate to="/" replace />} />
            <Route path="/about.html" element={<Navigate to="/about" replace />} />
            <Route path="/work.html" element={<Navigate to="/work" replace />} />
            <Route path="/branding.html" element={<Navigate to="/branding" replace />} />
            <Route path="/tech.html" element={<Navigate to="/tech" replace />} />
            <Route path="/automation.html" element={<Navigate to="/automation" replace />} />
            <Route path="/marketing.html" element={<Navigate to="/marketing" replace />} />
            <Route path="/contact-us.html" element={<Navigate to="/contact-us" replace />} />
            <Route path="/privacy-terms.html" element={<Navigate to="/privacy-terms" replace />} />

            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
        <Footer />
        <ContactDrawer />
        <CookieBanner />
        <CaseStudyModal />
      </div>
    </>
  )
}

export default function App() {
  return (
    <SiteProvider>
      <AppShell />
    </SiteProvider>
  )
}
