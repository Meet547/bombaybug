import { SiteImage } from '../studio/siteSettings'
import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section
      style={{
        minHeight: '85svh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '120px 24px 80px',
        background: '#FFFBF5',
        color: '#092929',
        textAlign: 'center',
      }}
    >
      <div style={{ maxWidth: 640 }}>
        <SiteImage
          src="/cdn.prod.website-files.com/60a52512cb5c200dd19c9cc1/404-Error-800.webp"
          alt="Page not found"
          style={{ width: 'min(420px, 100%)', borderRadius: 20, margin: '0 auto 28px', display: 'block' }}
        />
        <h1 className="h2-title green" style={{ fontSize: 'clamp(2rem, 5vw, 3.6rem)', marginBottom: 14 }}>
          wrong turn, good taste.
        </h1>
        <p style={{ fontSize: '1.05rem', opacity: 0.78, marginBottom: 28 }}>
          The page you’re looking for doesn’t exist — let’s get you back to Shaping the Vibe.
        </p>
        <Link to="/" className="bb-cta-btn" style={{ textDecoration: 'none' }}>
          Back to home →
        </Link>
      </div>
    </section>
  )
}
