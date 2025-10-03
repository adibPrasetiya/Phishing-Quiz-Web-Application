import Link from 'next/link'
import './home.css'

export default function HomePage() {
  return (
    <div className="home-container">
      {/* Fun Background */}
      <div className="home-background">
        <div className="home-shapes">
          <div className="home-shape home-shape-1"></div>
          <div className="home-shape home-shape-2"></div>
          <div className="home-shape home-shape-3"></div>
          <div className="home-shape home-shape-4"></div>
        </div>
      </div>

      <div className="home-content">
        <div className="home-card">
          {/* Logo Section */}
          <div className="home-logo">
            <div className="logo-icon">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <path d="M22 4L12 14.01l-3-3" />
              </svg>
            </div>
            <h1>KuisKu</h1>
          </div>

          <p className="home-subtitle">
            Aplikasi simulasi phishing untuk pelatihan keamanan siber
          </p>

          {/* Action Buttons */}
          <div className="home-buttons">
            <Link href="/trainer" className="home-btn home-btn-primary">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              <span>Dashboard Trainer</span>
            </Link>

            <Link href="/join" className="home-btn home-btn-secondary">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                <polyline points="10 17 15 12 10 7" />
                <line x1="15" y1="12" x2="3" y2="12" />
              </svg>
              <span>Join Quiz</span>
            </Link>
          </div>

          {/* Info Footer */}
          <div className="home-footer">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4M12 8h.01" />
            </svg>
            <span>Aplikasi ini hanya untuk tujuan edukasi keamanan siber</span>
          </div>
        </div>
      </div>
    </div>
  )
}