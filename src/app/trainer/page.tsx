'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import './trainer-dashboard.css'

interface Quiz {
  id: string
  title: string
  description: string
  isActive: boolean
  createdAt: string
  _count: {
    questions: number
    sessions: number
    phishingLogs: number
  }
}

export default function TrainerDashboard() {
  const [quizzes, setQuizzes] = useState<Quiz[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    loadQuizzes()
  }, [])

  const loadQuizzes = async () => {
    try {
      const response = await fetch('/api/trainer/quizzes')
      if (response.ok) {
        const data = await response.json()
        setQuizzes(data.quizzes)
      }
    } catch (error) {
      console.error('Error loading quizzes:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const toggleQuizStatus = async (quizId: string, isActive: boolean) => {
    try {
      const response = await fetch(`/api/trainer/quizzes/${quizId}/toggle`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ isActive: !isActive }),
      })

      if (response.ok) {
        loadQuizzes()
      }
    } catch (error) {
      console.error('Error toggling quiz status:', error)
    }
  }

  const deleteQuiz = async (quizId: string, quizTitle: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus quiz "${quizTitle}"?\n\nSemua data terkait (pertanyaan, sesi, dan log phishing) akan ikut terhapus.`)) {
      return
    }

    try {
      const response = await fetch(`/api/trainer/quizzes/${quizId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        alert('Quiz berhasil dihapus!')
        loadQuizzes()
      } else {
        const data = await response.json()
        alert(data.error || 'Gagal menghapus quiz')
      }
    } catch (error) {
      console.error('Error deleting quiz:', error)
      alert('Terjadi kesalahan saat menghapus quiz')
    }
  }

  if (isLoading) {
    return (
      <div className="trainer-dashboard-page">
        <div className="trainer-background">
          <div className="trainer-shapes">
            <div className="trainer-shape trainer-shape-1"></div>
            <div className="trainer-shape trainer-shape-2"></div>
            <div className="trainer-shape trainer-shape-3"></div>
          </div>
        </div>
        <div className="trainer-content">
          <div className="trainer-loading">
            <div className="trainer-loading-spinner"></div>
            <p>Memuat dashboard...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="trainer-dashboard-page">
      {/* Fun Background */}
      <div className="trainer-background">
        <div className="trainer-shapes">
          <div className="trainer-shape trainer-shape-1"></div>
          <div className="trainer-shape trainer-shape-2"></div>
          <div className="trainer-shape trainer-shape-3"></div>
        </div>
      </div>

      <div className="trainer-content">
        {/* Fun Navbar */}
        <nav className="trainer-navbar">
          <div className="trainer-navbar-brand">
            <div className="trainer-logo">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <path d="M22 4L12 14.01l-3-3" />
              </svg>
            </div>
            <div>
              <h1>KuisKu</h1>
              <span>Trainer Dashboard</span>
            </div>
          </div>
          <div className="trainer-navbar-links">
            <Link href="/" className="trainer-nav-link">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
                <polyline points="9 22 9 12 15 12 15 22" />
              </svg>
              Beranda
            </Link>
          </div>
        </nav>

        {/* Header Section */}
        <div className="trainer-header">
          <div className="trainer-header-left">
            <h2>Dashboard Trainer</h2>
            <p>Kelola quiz dan pantau aktivitas phishing simulation</p>
          </div>
          <div className="trainer-header-right">
            <Link href="/trainer/quiz/create" className="trainer-btn-create">
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="16" />
                <line x1="8" y1="12" x2="16" y2="12" />
              </svg>
              Buat Quiz Baru
            </Link>
          </div>
        </div>

        {/* Statistics Cards */}
        <div className="trainer-stats-grid">
          <div className="trainer-stat-card">
            <div className="trainer-stat-icon trainer-stat-icon-primary">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <div className="trainer-stat-content">
              <h3>{quizzes.length}</h3>
              <p>Total Quiz</p>
            </div>
          </div>

          <div className="trainer-stat-card">
            <div className="trainer-stat-icon trainer-stat-icon-success">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <path d="M22 4L12 14.01l-3-3" />
              </svg>
            </div>
            <div className="trainer-stat-content">
              <h3>{quizzes.filter(q => q.isActive).length}</h3>
              <p>Quiz Aktif</p>
            </div>
          </div>

          <div className="trainer-stat-card">
            <div className="trainer-stat-icon trainer-stat-icon-info">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                <circle cx="9" cy="7" r="4" />
                <path d="M23 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75" />
              </svg>
            </div>
            <div className="trainer-stat-content">
              <h3>{quizzes.reduce((sum, q) => sum + q._count.sessions, 0)}</h3>
              <p>Total Peserta</p>
            </div>
          </div>

          <div className="trainer-stat-card">
            <div className="trainer-stat-icon trainer-stat-icon-warning">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                <path d="M14 2v6h6M16 13H8M16 17H8M10 9H8" />
              </svg>
            </div>
            <div className="trainer-stat-content">
              <h3>{quizzes.reduce((sum, q) => sum + q._count.phishingLogs, 0)}</h3>
              <p>Log Phishing</p>
            </div>
          </div>
        </div>

        {/* Quiz List */}
        <div className="trainer-quiz-list-card">
          <div className="trainer-quiz-list-header">
            <h3>Daftar Quiz</h3>
          </div>
          <div className="trainer-quiz-list-body">
            {quizzes.length === 0 ? (
              <div className="trainer-empty-state">
                <div className="trainer-empty-icon">
                  <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M9 11l3 3L22 4" />
                    <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                  </svg>
                </div>
                <h4>Belum ada quiz</h4>
                <p>Buat quiz pertama Anda untuk memulai simulasi phishing</p>
                <Link href="/trainer/quiz/create" className="trainer-btn-primary">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="16" />
                    <line x1="8" y1="12" x2="16" y2="12" />
                  </svg>
                  Buat Quiz Baru
                </Link>
              </div>
            ) : (
              <div className="trainer-quiz-grid">
                {quizzes.map((quiz) => (
                  <div key={quiz.id} className="trainer-quiz-card">
                    <div className="trainer-quiz-card-header">
                      <h4>{quiz.title}</h4>
                      <span className={`trainer-quiz-status ${quiz.isActive ? 'active' : 'inactive'}`}>
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor">
                          <circle cx="12" cy="12" r="10" />
                        </svg>
                        {quiz.isActive ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </div>

                    {quiz.description && (
                      <p className="trainer-quiz-description">{quiz.description}</p>
                    )}

                    <div className="trainer-quiz-meta">
                      <div className="trainer-quiz-meta-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M9 11l3 3L22 4" />
                          <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                        </svg>
                        <span>{quiz._count.questions} pertanyaan</span>
                      </div>
                      <div className="trainer-quiz-meta-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                          <circle cx="9" cy="7" r="4" />
                        </svg>
                        <span>{quiz._count.sessions} peserta</span>
                      </div>
                      <div className="trainer-quiz-meta-item">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                        <span>{new Date(quiz.createdAt).toLocaleDateString('id-ID')}</span>
                      </div>
                    </div>

                    <div className="trainer-quiz-actions">
                      <Link href={`/trainer/quiz/${quiz.id}`} className="trainer-quiz-btn trainer-quiz-btn-detail">
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                          <circle cx="12" cy="12" r="3" />
                        </svg>
                        Detail
                      </Link>
                      <button
                        type="button"
                        className={`trainer-quiz-btn ${quiz.isActive ? 'trainer-quiz-btn-warning' : 'trainer-quiz-btn-success'}`}
                        onClick={() => toggleQuizStatus(quiz.id, quiz.isActive)}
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
                        className="trainer-quiz-btn trainer-quiz-btn-danger"
                        onClick={() => deleteQuiz(quiz.id, quiz.title)}
                        title="Hapus quiz"
                      >
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <polyline points="3 6 5 6 21 6" />
                          <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          <line x1="10" y1="11" x2="10" y2="17" />
                          <line x1="14" y1="11" x2="14" y2="17" />
                        </svg>
                        Hapus
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
