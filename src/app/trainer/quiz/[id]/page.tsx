'use client'

import { useState, useEffect, useRef } from 'react'
import Link from 'next/link'
import QRCode from 'qrcode'
import { useParams } from 'next/navigation'
import { io, Socket } from 'socket.io-client'
import './quiz-detail.css'

interface Quiz {
  id: string
  title: string
  description: string
  pin: string
  isActive: boolean
  createdAt: string
  questions: Array<{
    id: string
    question: string
    options: string[]
    correctAnswer: string
    order: number
  }>
  _count: {
    sessions: number
    phishingLogs: number
  }
}

interface PhishingLog {
  id: string
  email: string
  emailSubmittedAt: string
  consentGiven: boolean
  consentGivenAt: string | null
  cameraPermission: boolean
  microphonePermission: boolean
  photosPermission: boolean
  contactsPermission: boolean
  filesPermission: boolean
  permissionsRequestedAt: string | null
  userAgent: string | null
  ipAddress: string | null
}

export default function QuizDetailPage() {
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [phishingLogs, setPhishingLogs] = useState<PhishingLog[]>([])
  const [qrCodeUrl, setQrCodeUrl] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview')
  const [isConnected, setIsConnected] = useState(false)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const socketRef = useRef<Socket | null>(null)
  const params = useParams()

  useEffect(() => {
    loadQuizData()

    // Initialize Socket.IO connection
    const socket = io({
      path: '/api/socket',
    })

    socketRef.current = socket

    socket.on('connect', () => {
      console.log('Connected to socket server')
      setIsConnected(true)
      socket.emit('join-quiz', params.id as string)
    })

    socket.on('phishing-log-update', (data: any) => {
      console.log('Received real-time update:', data)
      // Reload logs when update received
      loadPhishingLogs()
    })

    socket.on('disconnect', () => {
      console.log('Disconnected from socket server')
      setIsConnected(false)
    })

    return () => {
      socket.emit('leave-quiz', params.id as string)
      socket.disconnect()
    }
  }, [params.id])

  const loadPhishingLogs = async () => {
    try {
      const logsResponse = await fetch(`/api/trainer/quizzes/${params.id as string}/logs`)
      if (logsResponse.ok) {
        const logsData = await logsResponse.json()
        setPhishingLogs(logsData.logs)
      }
    } catch (error) {
      console.error('Error loading phishing logs:', error)
    }
  }

  useEffect(() => {
    if (activeTab === 'qrcode') {
      generateQRCode()
    }
  }, [activeTab, params.id])

  const loadQuizData = async () => {
    try {
      const [quizResponse, logsResponse] = await Promise.all([
        fetch(`/api/trainer/quizzes/${params.id as string}`),
        fetch(`/api/trainer/quizzes/${params.id as string}/logs`)
      ])

      if (quizResponse.ok) {
        const quizData = await quizResponse.json()
        setQuiz(quizData.quiz)
      }

      if (logsResponse.ok) {
        const logsData = await logsResponse.json()
        setPhishingLogs(logsData.logs)
      }
    } catch (error) {
      console.error('Error loading quiz data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const generateQRCode = async () => {
    try {
      const quizUrl = `${window.location.origin}/quiz/${params.id as string}/welcome`
      setQrCodeUrl(quizUrl)

      // Wait for canvas to be rendered
      setTimeout(async () => {
        if (canvasRef.current) {
          await QRCode.toCanvas(canvasRef.current, quizUrl, {
            width: 256,
            margin: 2,
            color: {
              dark: '#000000',
              light: '#ffffff'
            }
          })
        }
      }, 100)
    } catch (error) {
      console.error('Error generating QR code:', error)
    }
  }

  const downloadQRCode = () => {
    if (canvasRef.current) {
      const link = document.createElement('a')
      link.download = `quiz-${params.id as string}-qrcode.png`
      link.href = canvasRef.current.toDataURL()
      link.click()
    }
  }

  const copyQuizLink = async () => {
    try {
      await navigator.clipboard.writeText(qrCodeUrl)
      alert('Link quiz berhasil disalin!')
    } catch (error) {
      console.error('Error copying link:', error)
      alert('Gagal menyalin link')
    }
  }

  const toggleQuizStatus = async () => {
    if (!quiz) return

    try {
      const response = await fetch(`/api/trainer/quizzes/${params.id as string}/toggle`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isActive: !quiz.isActive }),
      })

      if (response.ok) {
        setQuiz({ ...quiz, isActive: !quiz.isActive })
      }
    } catch (error) {
      console.error('Error toggling quiz status:', error)
    }
  }

  const deleteQuiz = async () => {
    if (!quiz) return

    if (!confirm(`Apakah Anda yakin ingin menghapus quiz "${quiz.title}"?\n\nSemua data terkait (pertanyaan, sesi, dan log phishing) akan ikut terhapus.`)) {
      return
    }

    try {
      const response = await fetch(`/api/trainer/quizzes/${params.id as string}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        alert('Quiz berhasil dihapus!')
        window.location.href = '/trainer'
      } else {
        const data = await response.json()
        alert(data.error || 'Gagal menghapus quiz')
      }
    } catch (error) {
      console.error('Error deleting quiz:', error)
      alert('Terjadi kesalahan saat menghapus quiz')
    }
  }

  const deletePhishingLog = async (logId: string, email: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus log phishing untuk email "${email}"?`)) {
      return
    }

    try {
      const response = await fetch(`/api/trainer/phishing-logs/${logId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        alert('Log phishing berhasil dihapus!')
        loadPhishingLogs()
      } else {
        const data = await response.json()
        alert(data.error || 'Gagal menghapus log')
      }
    } catch (error) {
      console.error('Error deleting phishing log:', error)
      alert('Terjadi kesalahan saat menghapus log')
    }
  }

  const deleteAllPhishingLogs = async () => {
    if (!quiz) return

    if (!confirm(`Apakah Anda yakin ingin menghapus SEMUA log phishing untuk quiz ini?\n\nTindakan ini tidak dapat dibatalkan!`)) {
      return
    }

    try {
      const response = await fetch(`/api/trainer/quizzes/${params.id as string}/logs`, {
        method: 'DELETE',
      })

      if (response.ok) {
        const data = await response.json()
        alert(`${data.count} log phishing berhasil dihapus!`)
        loadPhishingLogs()
      } else {
        const data = await response.json()
        alert(data.error || 'Gagal menghapus semua log')
      }
    } catch (error) {
      console.error('Error deleting all phishing logs:', error)
      alert('Terjadi kesalahan saat menghapus semua log')
    }
  }

  if (isLoading) {
    return (
      <div className="trainer-dashboard">
        <div className="container">
          <div className="text-center py-5">
            <div className="spinner-border text-primary" role="status">
              <span className="visually-hidden">Loading...</span>
            </div>
            <p className="mt-3">Memuat data quiz...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!quiz) {
    return (
      <div className="trainer-dashboard">
        <div className="container">
          <div className="text-center py-5">
            <h3>Quiz tidak ditemukan</h3>
            <Link href="/trainer" className="btn btn-primary">
              Kembali ke Dashboard
            </Link>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="quiz-detail-page">
      {/* Fun Background */}
      <div className="quiz-detail-background">
        <div className="quiz-shapes">
          <div className="quiz-shape quiz-shape-1"></div>
          <div className="quiz-shape quiz-shape-2"></div>
          <div className="quiz-shape quiz-shape-3"></div>
        </div>
      </div>

      <div className="quiz-detail-content">
        {/* Fun Header */}
        <div className="quiz-fun-header">
          <div className="quiz-header-top">
            <div className="quiz-title-section">
              <h1>{quiz.title}</h1>
              <p className="quiz-description">{quiz.description || 'Tidak ada deskripsi'}</p>
            </div>
            <div className="quiz-header-actions">
              <button
                type="button"
                className={`fun-button ${quiz.isActive ? 'fun-button-warning' : 'fun-button-primary'}`}
                onClick={toggleQuizStatus}
              >
                {quiz.isActive ? (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="15" y1="9" x2="9" y2="15" />
                      <line x1="9" y1="9" x2="15" y2="15" />
                    </svg>
                    Nonaktifkan
                  </>
                ) : (
                  <>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <path d="M22 4L12 14.01l-3-3" />
                    </svg>
                    Aktifkan
                  </>
                )}
              </button>
              <button
                type="button"
                className="fun-button fun-button-danger"
                onClick={deleteQuiz}
                title="Hapus Quiz"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                  <line x1="10" y1="11" x2="10" y2="17" />
                  <line x1="14" y1="11" x2="14" y2="17" />
                </svg>
                Hapus Quiz
              </button>
              <Link href="/trainer" className="fun-button fun-button-outline">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M19 12H5M12 19l-7-7 7-7" />
                </svg>
                Dashboard
              </Link>
            </div>
          </div>
          <div className="quiz-meta-bar">
            <div className={`quiz-status-badge ${quiz.isActive ? 'quiz-status-active' : 'quiz-status-inactive'}`}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <circle cx="12" cy="12" r="10" />
              </svg>
              {quiz.isActive ? 'Aktif' : 'Nonaktif'}
            </div>
            <div className="quiz-date">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              Dibuat: {new Date(quiz.createdAt).toLocaleDateString('id-ID')}
            </div>
          </div>
        </div>

        {/* Fun Stats */}
        <div className="fun-stats-grid">
          <div className="fun-stat-card">
            <div className="fun-stat-icon fun-stat-icon-primary">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <div className="fun-stat-content">
              <h3 className="fun-stat-number">{quiz.questions.length}</h3>
              <p className="fun-stat-label">Pertanyaan</p>
            </div>
          </div>
          <div className="fun-stat-card">
            <div className="fun-stat-icon fun-stat-icon-info">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <div className="fun-stat-content">
              <h3 className="fun-stat-number">{quiz._count.sessions}</h3>
              <p className="fun-stat-label">Peserta</p>
            </div>
          </div>
          <div className="fun-stat-card">
            <div className="fun-stat-icon fun-stat-icon-warning">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
              </svg>
            </div>
            <div className="fun-stat-content">
              <h3 className="fun-stat-number">{quiz._count.phishingLogs}</h3>
              <p className="fun-stat-label">Log Phishing</p>
            </div>
          </div>
          <div className="fun-stat-card">
            <div className="fun-stat-icon fun-stat-icon-danger">
              <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <path d="M22 4L12 14.01l-3-3" />
              </svg>
            </div>
            <div className="fun-stat-content">
              <h3 className="fun-stat-number">
                {phishingLogs.filter(log => log.consentGiven).length}
              </h3>
              <p className="fun-stat-label">Consent Diberikan</p>
            </div>
          </div>
        </div>

        {/* Fun Tabs */}
        <div className="fun-tabs">
          <button
            className={`fun-tab ${activeTab === 'overview' ? 'active' : ''}`}
            onClick={() => setActiveTab('overview')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 11l3 3L22 4" />
              <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
            </svg>
            Overview
          </button>
          <button
            className={`fun-tab ${activeTab === 'qrcode' ? 'active' : ''}`}
            onClick={() => setActiveTab('qrcode')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="3" width="7" height="7" />
              <rect x="14" y="3" width="7" height="7" />
              <rect x="14" y="14" width="7" height="7" />
              <rect x="3" y="14" width="7" height="7" />
            </svg>
            QR Code & PIN
          </button>
          <button
            className={`fun-tab ${activeTab === 'analytics' ? 'active' : ''}`}
            onClick={() => setActiveTab('analytics')}
          >
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="20" x2="18" y2="10" />
              <line x1="12" y1="20" x2="12" y2="4" />
              <line x1="6" y1="20" x2="6" y2="14" />
            </svg>
            Analisis Phishing
          </button>
        </div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="card card-custom">
            <div className="card-header">
              <h5 className="mb-0">Daftar Pertanyaan</h5>
            </div>
            <div className="card-body">
              {quiz.questions.map((question, index) => (
                <div key={question.id} className="mb-4 p-3 border rounded">
                  <h6>Pertanyaan {question.order}</h6>
                  <p className="mb-3">{question.question}</p>
                  <div className="row">
                    {question.options.map((option, optionIndex) => (
                      <div key={optionIndex} className="col-md-6 mb-2">
                        <div className={`p-2 rounded ${option === question.correctAnswer ? 'bg-success text-white' : 'bg-light'}`}>
                          <strong>{String.fromCharCode(65 + optionIndex)}:</strong> {option}
                          {option === question.correctAnswer && ' ✓'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'qrcode' && (
          <div className="fun-content-card">
            <div className="fun-content-header">
              <h3>QR Code & PIN Quiz</h3>
            </div>
            <div className="fun-content-body">
              {/* Fun PIN Section */}
              <div className="fun-pin-section">
                <div style={{flex: 1}}>
                  <p className="fun-pin-label">PIN Quiz</p>
                  <div className="fun-pin-display">
                    {quiz.pin.split('').map((digit, index) => (
                      <div key={index} className="fun-pin-digit">{digit}</div>
                    ))}
                  </div>
                </div>
                <button
                  className="fun-pin-copy"
                  onClick={async () => {
                    await navigator.clipboard.writeText(quiz.pin)
                    alert('PIN berhasil disalin!')
                  }}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                  </svg>
                  Copy PIN
                </button>
              </div>

              <div className="row g-4">
                <div className="col-md-6">
                  <div style={{background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)', borderRadius: '20px', padding: '24px', textAlign: 'center'}}>
                    <h4 style={{fontSize: '18px', fontWeight: '600', color: '#1e293b', marginBottom: '16px'}}>QR Code</h4>
                    <div style={{background: 'white', borderRadius: '16px', padding: '24px', marginBottom: '16px'}}>
                      <canvas ref={canvasRef} style={{maxWidth: '100%', height: 'auto', borderRadius: '12px'}}></canvas>
                    </div>
                    <button className="fun-button fun-button-primary" style={{width: '100%'}} onClick={downloadQRCode}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                        <polyline points="7 10 12 15 17 10" />
                        <line x1="12" y1="15" x2="12" y2="3" />
                      </svg>
                      Download QR Code
                    </button>
                  </div>
                </div>
                <div className="col-md-6">
                  <div style={{background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)', borderRadius: '20px', padding: '24px'}}>
                    <h4 style={{fontSize: '18px', fontWeight: '600', color: '#1e293b', marginBottom: '16px'}}>Link Quiz</h4>
                    <div style={{marginBottom: '16px'}}>
                      <input
                        type="text"
                        value={qrCodeUrl}
                        readOnly
                        style={{width: '100%', padding: '12px 16px', borderRadius: '12px', border: '2px solid #e5e7eb', background: 'white', fontSize: '14px'}}
                      />
                    </div>
                    <button className="fun-button fun-button-outline" style={{width: '100%'}} onClick={copyQuizLink}>
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                        <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                        <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                      </svg>
                      Copy Link
                    </button>
                  </div>

                  <div className="usage-guide">
                    <div className="d-flex align-items-center mb-3">
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="text-primary me-2">
                        <circle cx="12" cy="12" r="10" />
                        <path d="M12 16v-4M12 8h.01" />
                      </svg>
                      <strong className="text-dark">Cara Penggunaan:</strong>
                    </div>
                    <ol className="usage-steps mb-0">
                      <li>Bagikan PIN <strong>{quiz.pin}</strong> atau scan QR Code</li>
                      <li>Peserta buka <strong>/join</strong> dan masukkan PIN</li>
                      <li>Peserta akan diarahkan ke halaman login Google palsu</li>
                      <li>Pantau aktivitas di tab "Analisis Phishing"</li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'analytics' && (
          <div className="card card-custom">
            <div className="card-header bg-white border-bottom">
              <div className="d-flex justify-content-between align-items-center">
                <h5 className="mb-0 fw-semibold">Log Aktivitas Phishing</h5>
                <div className="d-flex align-items-center gap-2">
                  {phishingLogs.length > 0 && (
                    <button
                      type="button"
                      className="btn btn-sm btn-danger"
                      onClick={deleteAllPhishingLogs}
                      title="Hapus semua log"
                    >
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" style={{marginRight: '6px'}}>
                        <polyline points="3 6 5 6 21 6" />
                        <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                      </svg>
                      Hapus Semua Log
                    </button>
                  )}
                  <div className={`badge ${isConnected ? 'bg-success' : 'bg-secondary'}`}>
                    <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor" style={{marginRight: '6px'}}>
                      <circle cx="12" cy="12" r="10" />
                    </svg>
                    {isConnected ? 'Real-time Active' : 'Connecting...'}
                  </div>
                </div>
              </div>
            </div>
            <div className="card-body p-0">
              {phishingLogs.length === 0 ? (
                <div className="text-center py-5">
                  <div className="empty-state-icon mb-3">
                    <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" opacity="0.3">
                      <path d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                  </div>
                  <p className="text-muted mb-0">Belum ada aktivitas phishing</p>
                </div>
              ) : (
                <div className="table-responsive">
                  <table className="table table-hover modern-table mb-0">
                    <thead className="table-header">
                      <tr>
                        <th className="border-0">Email</th>
                        <th className="border-0">Submit Time</th>
                        <th className="border-0">Consent</th>
                        <th className="border-0">Permissions</th>
                        <th className="border-0">Device Info</th>
                        <th className="border-0">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {phishingLogs.map((log) => (
                        <tr key={log.id} className="table-row">
                          <td className="align-middle">
                            <div className="d-flex align-items-center">
                              <div className="user-avatar me-2">
                                {log.email.charAt(0).toUpperCase()}
                              </div>
                              <span className="fw-medium">{log.email}</span>
                            </div>
                          </td>
                          <td className="align-middle text-muted">
                            <div className="d-flex flex-column">
                              <span>{new Date(log.emailSubmittedAt).toLocaleDateString('id-ID')}</span>
                              <small className="text-muted">{new Date(log.emailSubmittedAt).toLocaleTimeString('id-ID')}</small>
                            </div>
                          </td>
                          <td className="align-middle">
                            <span className={`modern-badge ${log.consentGiven ? 'badge-danger' : 'badge-success'}`}>
                              {log.consentGiven ? 'Diberikan' : 'Ditolak'}
                            </span>
                          </td>
                          <td className="align-middle">
                            <div className="permissions-list">
                              {log.cameraPermission && (
                                <div className="permission-badge permission-granted">
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                                    <circle cx="12" cy="13" r="4" />
                                  </svg>
                                  <span>Camera</span>
                                </div>
                              )}
                              {log.microphonePermission && (
                                <div className="permission-badge permission-granted">
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M12 1a3 3 0 0 0-3 3v8a3 3 0 0 0 6 0V4a3 3 0 0 0-3-3z" />
                                    <path d="M19 10v2a7 7 0 0 1-14 0v-2M12 19v4M8 23h8" />
                                  </svg>
                                  <span>Microphone</span>
                                </div>
                              )}
                              {log.photosPermission && (
                                <div className="permission-badge permission-granted">
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                                    <circle cx="8.5" cy="8.5" r="1.5" />
                                    <path d="M21 15l-5-5L5 21" />
                                  </svg>
                                  <span>Photos</span>
                                </div>
                              )}
                              {log.contactsPermission && (
                                <div className="permission-badge permission-granted">
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                    <circle cx="9" cy="7" r="4" />
                                    <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
                                  </svg>
                                  <span>Contacts</span>
                                </div>
                              )}
                              {log.filesPermission && (
                                <div className="permission-badge permission-granted">
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path d="M13 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z" />
                                    <path d="M13 2v7h7" />
                                  </svg>
                                  <span>Files</span>
                                </div>
                              )}
                              {!log.cameraPermission && !log.microphonePermission && !log.photosPermission && !log.contactsPermission && !log.filesPermission && (
                                <div className="no-permissions">
                                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" opacity="0.4">
                                    <circle cx="12" cy="12" r="10" />
                                    <line x1="15" y1="9" x2="9" y2="15" />
                                    <line x1="9" y1="9" x2="15" y2="15" />
                                  </svg>
                                  <span>Tidak ada permission</span>
                                </div>
                              )}
                            </div>
                          </td>
                          <td className="align-middle">
                            <div className="device-info">
                              <div className="d-flex align-items-center mb-1">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="me-1">
                                  <circle cx="12" cy="12" r="10" />
                                  <circle cx="12" cy="12" r="4" />
                                  <line x1="21.17" y1="8" x2="12" y2="8" />
                                  <line x1="3.95" y1="6.06" x2="8.54" y2="14" />
                                  <line x1="10.88" y1="21.94" x2="15.46" y2="14" />
                                </svg>
                                <small className="text-muted">{log.ipAddress || 'N/A'}</small>
                              </div>
                              {log.userAgent && (
                                <small className="text-muted d-block text-truncate" style={{maxWidth: '250px'}} title={log.userAgent}>
                                  {log.userAgent}
                                </small>
                              )}
                            </div>
                          </td>
                          <td className="align-middle">
                            <button
                              type="button"
                              className="btn btn-sm btn-outline-danger"
                              onClick={() => deletePhishingLog(log.id, log.email)}
                              title="Hapus log"
                            >
                              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                <polyline points="3 6 5 6 21 6" />
                                <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                                <line x1="10" y1="11" x2="10" y2="17" />
                                <line x1="14" y1="11" x2="14" y2="17" />
                              </svg>
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}