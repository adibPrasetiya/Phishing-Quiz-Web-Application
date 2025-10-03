'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import './create-quiz.css'

interface Question {
  question: string
  options: string[]
  correctAnswer: string
}

export default function CreateQuizPage() {
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [questions, setQuestions] = useState<Question[]>([
    { question: '', options: ['', '', '', ''], correctAnswer: '' }
  ])
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const addQuestion = () => {
    setQuestions([...questions, { question: '', options: ['', '', '', ''], correctAnswer: '' }])
  }

  const removeQuestion = (index: number) => {
    if (questions.length > 1) {
      setQuestions(questions.filter((_, i) => i !== index))
    }
  }

  const updateQuestion = (index: number, field: keyof Question, value: string) => {
    const updated = [...questions]
    if (field === 'options') {
      return
    }
    updated[index] = { ...updated[index], [field]: value }
    setQuestions(updated)
  }

  const updateOption = (questionIndex: number, optionIndex: number, value: string) => {
    const updated = [...questions]
    updated[questionIndex].options[optionIndex] = value
    setQuestions(updated)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!title.trim()) {
      alert('Judul quiz wajib diisi')
      return
    }

    // Validate questions
    for (let i = 0; i < questions.length; i++) {
      const q = questions[i]
      if (!q.question.trim()) {
        alert(`Pertanyaan ${i + 1} wajib diisi`)
        return
      }

      const filledOptions = q.options.filter(opt => opt.trim())
      if (filledOptions.length < 2) {
        alert(`Pertanyaan ${i + 1} harus memiliki minimal 2 pilihan jawaban`)
        return
      }

      if (!q.correctAnswer.trim()) {
        alert(`Pertanyaan ${i + 1} harus memiliki jawaban yang benar`)
        return
      }

      if (!q.options.includes(q.correctAnswer)) {
        alert(`Jawaban yang benar untuk pertanyaan ${i + 1} harus sesuai dengan salah satu pilihan`)
        return
      }
    }

    setIsLoading(true)

    try {
      const response = await fetch('/api/trainer/quizzes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          title,
          description,
          questions: questions.map(q => ({
            ...q,
            options: q.options.filter(opt => opt.trim())
          }))
        }),
      })

      if (response.ok) {
        const data = await response.json()
        router.push(`/trainer/quiz/${data.quiz.id}`)
      } else {
        alert('Gagal membuat quiz')
      }
    } catch (error) {
      console.error('Error creating quiz:', error)
      alert('Terjadi kesalahan saat membuat quiz')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="create-quiz-page">
      {/* Fun Background */}
      <div className="create-quiz-background">
        <div className="create-quiz-shapes">
          <div className="create-quiz-shape create-quiz-shape-1"></div>
          <div className="create-quiz-shape create-quiz-shape-2"></div>
          <div className="create-quiz-shape create-quiz-shape-3"></div>
        </div>
      </div>

      <div className="create-quiz-content">
        {/* Fun Navbar */}
        <nav className="create-quiz-navbar">
          <div className="create-quiz-navbar-brand">
            <div className="create-quiz-logo">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <path d="M22 4L12 14.01l-3-3" />
              </svg>
            </div>
            <div>
              <h1>KuisKu</h1>
              <span>Buat Quiz Baru</span>
            </div>
          </div>
          <div className="create-quiz-navbar-links">
            <Link href="/trainer" className="create-quiz-nav-link">
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              Dashboard
            </Link>
          </div>
        </nav>

        {/* Create Form */}
        <div className="create-quiz-form-container">
          <div className="create-quiz-form-header">
            <div className="create-quiz-form-icon">
              <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
            </div>
            <div>
              <h2>Buat Quiz Baru</h2>
              <p>Isi informasi quiz dan tambahkan pertanyaan</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            {/* Quiz Details */}
            <div className="create-quiz-section">
              <h3 className="create-quiz-section-title">Informasi Quiz</h3>

              <div className="create-quiz-field">
                <label htmlFor="title">
                  Judul Quiz <span className="required">*</span>
                </label>
                <input
                  type="text"
                  id="title"
                  className="create-quiz-input"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Masukkan judul quiz yang menarik"
                  required
                />
              </div>

              <div className="create-quiz-field">
                <label htmlFor="description">Deskripsi Quiz</label>
                <textarea
                  id="description"
                  className="create-quiz-textarea"
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Jelaskan tujuan atau topik quiz (opsional)"
                />
              </div>
            </div>

            {/* Questions Section */}
            <div className="create-quiz-section">
              <div className="create-quiz-section-header">
                <h3 className="create-quiz-section-title">Pertanyaan</h3>
                <button
                  type="button"
                  className="create-quiz-btn-add"
                  onClick={addQuestion}
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <line x1="12" y1="8" x2="12" y2="16" />
                    <line x1="8" y1="12" x2="16" y2="12" />
                  </svg>
                  Tambah Pertanyaan
                </button>
              </div>

              <div className="create-quiz-questions-list">
                {questions.map((question, questionIndex) => (
                  <div key={questionIndex} className="question-card">
                    <div className="question-card-header">
                      <div className="question-card-number">
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <circle cx="12" cy="12" r="10" />
                          <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
                          <line x1="12" y1="17" x2="12.01" y2="17" />
                        </svg>
                        Pertanyaan {questionIndex + 1}
                      </div>
                      {questions.length > 1 && (
                        <button
                          type="button"
                          className="question-card-delete"
                          onClick={() => removeQuestion(questionIndex)}
                          title="Hapus pertanyaan"
                        >
                          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                          </svg>
                        </button>
                      )}
                    </div>

                    <div className="question-card-body">
                      <div className="create-quiz-field">
                        <label>
                          Pertanyaan <span className="required">*</span>
                        </label>
                        <textarea
                          className="create-quiz-textarea"
                          rows={2}
                          value={question.question}
                          onChange={(e) => updateQuestion(questionIndex, 'question', e.target.value)}
                          placeholder="Tulis pertanyaan di sini..."
                          required
                        />
                      </div>

                      <div className="create-quiz-field">
                        <label>
                          Pilihan Jawaban <span className="required">*</span>
                        </label>
                        <div className="options-grid">
                          {question.options.map((option, optionIndex) => (
                            <div key={optionIndex} className="option-input-group">
                              <span className="option-letter">
                                {String.fromCharCode(65 + optionIndex)}
                              </span>
                              <input
                                type="text"
                                className="create-quiz-input"
                                value={option}
                                onChange={(e) => updateOption(questionIndex, optionIndex, e.target.value)}
                                placeholder={`Pilihan ${String.fromCharCode(65 + optionIndex)}`}
                              />
                            </div>
                          ))}
                        </div>
                      </div>

                      <div className="create-quiz-field">
                        <label>
                          Jawaban yang Benar <span className="required">*</span>
                        </label>
                        <select
                          className="create-quiz-select"
                          value={question.correctAnswer}
                          onChange={(e) => updateQuestion(questionIndex, 'correctAnswer', e.target.value)}
                          required
                        >
                          <option value="">Pilih jawaban yang benar</option>
                          {question.options.map((option, optionIndex) => (
                            option.trim() && (
                              <option key={optionIndex} value={option}>
                                {String.fromCharCode(65 + optionIndex)}: {option}
                              </option>
                            )
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Form Actions */}
            <div className="create-quiz-actions">
              <Link href="/trainer" className="create-quiz-btn-cancel">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
                Batal
              </Link>
              <button
                type="submit"
                className="create-quiz-btn-submit"
                disabled={isLoading}
              >
                {isLoading ? (
                  <>
                    <div className="create-quiz-spinner"></div>
                    Menyimpan...
                  </>
                ) : (
                  <>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                      <polyline points="17 21 17 13 7 13 7 21" />
                      <polyline points="7 3 7 8 15 8" />
                    </svg>
                    Simpan Quiz
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}
