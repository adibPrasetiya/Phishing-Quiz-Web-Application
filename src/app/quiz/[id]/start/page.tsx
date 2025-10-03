'use client'

import { useState, useEffect } from 'react'
import { useRouter, useSearchParams, useParams } from 'next/navigation'
import './quiz-play.css'

interface Question {
  id: string
  question: string
  options: string[]
  correctAnswer: string
  order: number
}

interface Quiz {
  id: string
  title: string
  description: string
  questions: Question[]
}

export default function QuizPage() {
  const [quiz, setQuiz] = useState<Quiz | null>(null)
  const [currentQuestion, setCurrentQuestion] = useState(0)
  const [answers, setAnswers] = useState<Record<string, string>>({})
  const [selectedAnswer, setSelectedAnswer] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [email, setEmail] = useState('')
  const [timeLeft, setTimeLeft] = useState(300) // 5 minutes default
  const router = useRouter()
  const searchParams = useSearchParams()
  const params = useParams()

  useEffect(() => {
    const emailParam = searchParams.get('email')
    if (emailParam) {
      setEmail(emailParam)
    }
    loadQuiz()
  }, [params.id, searchParams])

  useEffect(() => {
    if (timeLeft > 0 && !isSubmitting) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000)
      return () => clearTimeout(timer)
    } else if (timeLeft === 0) {
      // Time's up, auto submit
      handleSubmitQuiz()
    }
  }, [timeLeft, isSubmitting])

  const loadQuiz = async () => {
    try {
      const response = await fetch(`/api/quiz/${params.id as string}`)
      if (response.ok) {
        const quizData = await response.json()
        setQuiz(quizData)
      } else {
        console.error('Quiz not found')
      }
    } catch (error) {
      console.error('Error loading quiz:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAnswerSelect = (answer: string) => {
    setSelectedAnswer(answer)
  }

  const handleNextQuestion = () => {
    if (selectedAnswer && quiz) {
      setAnswers(prev => ({
        ...prev,
        [quiz.questions[currentQuestion].id]: selectedAnswer
      }))

      if (currentQuestion < quiz.questions.length - 1) {
        setCurrentQuestion(currentQuestion + 1)
        setSelectedAnswer('')
      } else {
        // Last question, submit quiz
        handleSubmitQuiz()
      }
    }
  }

  const handlePreviousQuestion = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1)
      const prevAnswer = answers[quiz!.questions[currentQuestion - 1].id] || ''
      setSelectedAnswer(prevAnswer)
    }
  }

  const handleSubmitQuiz = async () => {
    if (!quiz || isSubmitting) return

    setIsSubmitting(true)
    const finalAnswers = {
      ...answers,
      [quiz.questions[currentQuestion].id]: selectedAnswer
    }

    try {
      await fetch('/api/quiz/submit', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          quizId: params.id as string,
          email: email,
          answers: finalAnswers,
        }),
      })

      // Redirect to completion page
      router.push(`/quiz/${params.id as string}/complete?email=${encodeURIComponent(email)}`)
    } catch (error) {
      console.error('Error submitting quiz:', error)
    } finally {
      setIsSubmitting(false)
    }
  }

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
  }

  const calculateProgress = () => {
    if (!quiz) return 0
    return ((currentQuestion + 1) / quiz.questions.length) * 100
  }

  const getOptionLetter = (index: number) => {
    return String.fromCharCode(65 + index) // A, B, C, D
  }

  if (isLoading) {
    return (
      <div className="quiz-play-page">
        <div className="quiz-play-background">
          <div className="quiz-play-shapes">
            <div className="quiz-play-shape quiz-play-shape-1"></div>
            <div className="quiz-play-shape quiz-play-shape-2"></div>
            <div className="quiz-play-shape quiz-play-shape-3"></div>
          </div>
        </div>
        <div className="quiz-play-content">
          <div className="quiz-loading-container">
            <div className="quiz-loading-spinner"></div>
            <p className="quiz-loading-text">Memuat quiz...</p>
          </div>
        </div>
      </div>
    )
  }

  if (!quiz) {
    return (
      <div className="quiz-play-page">
        <div className="quiz-play-background">
          <div className="quiz-play-shapes">
            <div className="quiz-play-shape quiz-play-shape-1"></div>
            <div className="quiz-play-shape quiz-play-shape-2"></div>
            <div className="quiz-play-shape quiz-play-shape-3"></div>
          </div>
        </div>
        <div className="quiz-play-content">
          <div className="quiz-error-container">
            <div className="quiz-error-icon">
              <svg width="64" height="64" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            </div>
            <h3>Quiz tidak ditemukan</h3>
            <p>Silakan periksa link quiz Anda</p>
          </div>
        </div>
      </div>
    )
  }

  const question = quiz.questions[currentQuestion]

  return (
    <div className="quiz-play-page">
      {/* Fun Background */}
      <div className="quiz-play-background">
        <div className="quiz-play-shapes">
          <div className="quiz-play-shape quiz-play-shape-1"></div>
          <div className="quiz-play-shape quiz-play-shape-2"></div>
          <div className="quiz-play-shape quiz-play-shape-3"></div>
        </div>
      </div>

      <div className="quiz-play-content">
        {/* Quiz Header */}
        <div className="quiz-play-header">
          <div className="quiz-play-header-left">
            <h1 className="quiz-play-title">{quiz.title}</h1>
            <p className="quiz-play-subtitle">{email}</p>
          </div>
          <div className="quiz-play-header-right">
            <div className={`quiz-timer ${timeLeft < 60 ? 'quiz-timer-warning' : ''}`}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
              <span>{formatTime(timeLeft)}</span>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="quiz-progress-container">
          <div className="quiz-progress-bar">
            <div
              className="quiz-progress-fill"
              style={{ width: `${calculateProgress()}%` }}
            ></div>
          </div>
          <div className="quiz-progress-text">
            Pertanyaan {currentQuestion + 1} dari {quiz.questions.length}
          </div>
        </div>

        {/* Question Card */}
        <div className="quiz-question-card">
          <div className="quiz-question-header">
            <div className="quiz-question-number">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 11l3 3L22 4" />
                <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
              </svg>
              <span>Pertanyaan {currentQuestion + 1}</span>
            </div>
          </div>

          <div className="quiz-question-text">
            {question.question}
          </div>

          {/* Options */}
          <div className="quiz-options-grid">
            {question.options.map((option, index) => (
              <button
                key={index}
                className={`quiz-option ${selectedAnswer === option ? 'quiz-option-selected' : ''}`}
                onClick={() => handleAnswerSelect(option)}
                type="button"
              >
                <div className="quiz-option-letter">
                  {getOptionLetter(index)}
                </div>
                <div className="quiz-option-text">
                  {option}
                </div>
                <div className="quiz-option-check">
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
              </button>
            ))}
          </div>

          {/* Navigation Buttons */}
          <div className="quiz-navigation">
            <button
              type="button"
              className="quiz-btn quiz-btn-secondary"
              onClick={handlePreviousQuestion}
              disabled={currentQuestion === 0}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M19 12H5M12 19l-7-7 7-7" />
              </svg>
              Sebelumnya
            </button>

            {currentQuestion === quiz.questions.length - 1 ? (
              <button
                type="button"
                className="quiz-btn quiz-btn-primary quiz-btn-submit"
                onClick={handleSubmitQuiz}
                disabled={!selectedAnswer || isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <div className="quiz-btn-spinner"></div>
                    Mengirim...
                  </>
                ) : (
                  <>
                    Selesai
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                      <path d="M22 4L12 14.01l-3-3" />
                    </svg>
                  </>
                )}
              </button>
            ) : (
              <button
                type="button"
                className="quiz-btn quiz-btn-primary"
                onClick={handleNextQuestion}
                disabled={!selectedAnswer}
              >
                Selanjutnya
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </button>
            )}
          </div>
        </div>

        {/* Quiz Description */}
        {quiz.description && (
          <div className="quiz-info-footer">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <path d="M12 16v-4M12 8h.01" />
            </svg>
            <span>{quiz.description}</span>
          </div>
        )}
      </div>
    </div>
  )
}
