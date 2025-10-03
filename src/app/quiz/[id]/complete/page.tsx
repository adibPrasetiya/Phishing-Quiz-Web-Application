"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import "./complete.css";

export default function CompletionPage() {
  const [email, setEmail] = useState("");
  const [showPhishingReveal, setShowPhishingReveal] = useState(false);
  const searchParams = useSearchParams();

  useEffect(() => {
    const emailParam = searchParams.get("email");
    if (emailParam) {
      setEmail(emailParam);
    }

    // Show phishing reveal after 3 seconds
    const timer = setTimeout(() => {
      setShowPhishingReveal(true);
    }, 3000);

    return () => clearTimeout(timer);
  }, [searchParams]);

  return (
    <div className="complete-page">
      {/* Fun Background */}
      <div className="complete-background">
        <div className="complete-shapes">
          <div className="complete-shape complete-shape-1"></div>
          <div className="complete-shape complete-shape-2"></div>
          <div className="complete-shape complete-shape-3"></div>
        </div>
      </div>

      <div className="complete-content">
        {!showPhishingReveal ? (
          /* Success State */
          <div className="complete-success-card">
            <div className="complete-success-icon">
              <svg
                width="80"
                height="80"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <path d="M22 4L12 14.01l-3-3" />
              </svg>
            </div>

            <h1 className="complete-success-title">Quiz Selesai!</h1>
            <p className="complete-success-subtitle">
              Terima kasih telah mengikuti quiz. Hasil Anda telah tersimpan.
            </p>

            <div className="complete-email-badge">
              <svg
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                <polyline points="22,6 12,13 2,6" />
              </svg>
              <span>{email}</span>
            </div>

            <div className="complete-loading">
              <div className="complete-loading-spinner"></div>
              <p>Memproses hasil...</p>
            </div>
          </div>
        ) : (
          /* Phishing Reveal */
          <div className="complete-reveal-card">
            {/* Warning Header */}
            <div className="complete-reveal-header">
              <div className="complete-warning-icon">
                <svg
                  width="48"
                  height="48"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z" />
                  <line x1="12" y1="9" x2="12" y2="13" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
              </div>
              <h2>PERINGATAN KEAMANAN SIBER</h2>
            </div>

            {/* Alert Box */}
            <div className="complete-alert-danger">
              <div className="complete-alert-icon">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="8" x2="12" y2="12" />
                  <line x1="12" y1="16" x2="12.01" y2="16" />
                </svg>
              </div>
              <div>
                <h3>Anda Baru Saja Menjadi Korban Simulasi Phishing!</h3>
                <p>
                  Ini adalah simulasi phishing untuk tujuan edukasi. Dalam
                  skenario nyata, data Anda bisa sudah dicuri!
                </p>
              </div>
            </div>

            {/* What Happened Section */}
            <div className="complete-section">
              <h4 className="complete-section-title">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                  <line x1="12" y1="17" x2="12.01" y2="17" />
                </svg>
                Apa yang Baru Saja Terjadi?
              </h4>

              <div className="complete-steps-grid">
                <div className="complete-step-card">
                  <div className="complete-step-number">1</div>
                  <div className="complete-step-content">
                    <h5>Fake Login Page</h5>
                    <p>
                      Halaman login Google yang Anda lihat adalah palsu dan
                      dirancang untuk mencuri kredensial
                    </p>
                  </div>
                </div>

                <div className="complete-step-card">
                  <div className="complete-step-number">2</div>
                  <div className="complete-step-content">
                    <h5>Consent Manipulation</h5>
                    <p>
                      Halaman persetujuan dengan permintaan akses data sensitif
                      yang berlebihan
                    </p>
                  </div>
                </div>

                <div className="complete-step-card">
                  <div className="complete-step-number">3</div>
                  <div className="complete-step-content">
                    <h5>Permission Harvesting</h5>
                    <p>
                      Permintaan akses ke kamera, mikrofon, dan data pribadi
                    </p>
                  </div>
                </div>

                <div className="complete-step-card">
                  <div className="complete-step-number">4</div>
                  <div className="complete-step-content">
                    <h5>Data Logging</h5>
                    <p>Semua interaksi Anda dicatat untuk analisis keamanan</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Data Logged Section */}
            <div className="complete-section">
              <h4 className="complete-section-title">
                <svg
                  width="24"
                  height="24"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10 9 9 9 8 9" />
                </svg>
                Data yang Tercatat dalam Simulasi Ini
              </h4>

              <div className="complete-data-grid">
                <div className="complete-data-item">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <path d="M22 4L12 14.01l-3-3" />
                  </svg>
                  <span>Email address yang dimasukkan</span>
                </div>
                <div className="complete-data-item">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <path d="M22 4L12 14.01l-3-3" />
                  </svg>
                  <span>Persetujuan terhadap akses data sensitif</span>
                </div>
                <div className="complete-data-item">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <path d="M22 4L12 14.01l-3-3" />
                  </svg>
                  <span>Respon terhadap permintaan permission</span>
                </div>
                <div className="complete-data-item">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <path d="M22 4L12 14.01l-3-3" />
                  </svg>
                  <span>User agent (browser info)</span>
                </div>
                <div className="complete-data-item">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <path d="M22 4L12 14.01l-3-3" />
                  </svg>
                  <span>IP Address</span>
                </div>
                <div className="complete-data-item">
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                    <path d="M22 4L12 14.01l-3-3" />
                  </svg>
                  <span>Timestamp setiap interaksi</span>
                </div>
              </div>
            </div>

            {/* Tips Section */}
            <div className="complete-tips-box">
              <div className="complete-tips-header">
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
                </svg>
                <h4>Tips Menghindari Phishing</h4>
              </div>

              <div className="complete-tips-grid">
                <div className="complete-tip-item">
                  <div className="complete-tip-icon">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
                      <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
                    </svg>
                  </div>
                  <p>Selalu periksa URL dengan teliti</p>
                </div>

                <div className="complete-tip-item">
                  <div className="complete-tip-icon">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  </div>
                  <p>
                    Waspada terhadap permintaan data sensitif yang berlebihan
                  </p>
                </div>

                <div className="complete-tip-item">
                  <div className="complete-tip-icon">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                      <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                    </svg>
                  </div>
                  <p>Gunakan autentikasi dua faktor</p>
                </div>

                <div className="complete-tip-item">
                  <div className="complete-tip-icon">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <line x1="15" y1="9" x2="9" y2="15" />
                      <line x1="9" y1="9" x2="15" y2="15" />
                    </svg>
                  </div>
                  <p>Jangan mudah memberikan permission aplikasi</p>
                </div>

                <div className="complete-tip-item">
                  <div className="complete-tip-icon">
                    <svg
                      width="20"
                      height="20"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                    >
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <path d="M22 4L12 14.01l-3-3" />
                    </svg>
                  </div>
                  <p>Verifikasi keaslian website melalui channel resmi</p>
                </div>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="complete-footer">
              <p className="complete-disclaimer">
                Simulasi ini dilakukan untuk tujuan edukasi keamanan siber. Data
                Anda aman dan hanya digunakan untuk analisis training.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
