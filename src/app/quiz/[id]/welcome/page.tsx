"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import "./welcome.css";

export default function WelcomePage() {
  const [quiz, setQuiz] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();
  const params = useParams();

  useEffect(() => {
    fetchQuizInfo();
  }, [params.id]);

  const fetchQuizInfo = async () => {
    try {
      const response = await fetch(`/api/quiz/${params.id}`);
      const data = await response.json();

      if (response.ok) {
        // Only store basic quiz info, not questions
        setQuiz({
          title: data.title,
          description: data.description,
          pin: data.pin,
          id: data.id,
        });
      } else {
        setError(data.error || "Quiz tidak ditemukan");
      }
    } catch (error) {
      console.error("Error fetching quiz:", error);
      setError("Terjadi kesalahan saat memuat quiz");
    } finally {
      setIsLoading(false);
    }
  };

  const handleContinue = () => {
    router.push(`/quiz/${params.id}`);
  };

  if (isLoading) {
    return (
      <div className="welcome-container">
        <div className="welcome-background">
          <div className="animated-shapes">
            <div className="shape shape-1"></div>
            <div className="shape shape-2"></div>
            <div className="shape shape-3"></div>
            <div className="shape shape-4"></div>
          </div>
        </div>
        <div className="welcome-content">
          <div className="welcome-card">
            <div className="loading-spinner"></div>
            <p className="loading-text">Memuat informasi quiz...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="welcome-container">
        <div className="welcome-background">
          <div className="animated-shapes">
            <div className="shape shape-1"></div>
            <div className="shape shape-2"></div>
            <div className="shape shape-3"></div>
            <div className="shape shape-4"></div>
          </div>
        </div>
        <div className="welcome-content">
          <div className="welcome-card">
            <div className="error-icon">
              <svg
                width="64"
                height="64"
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
            <h1 className="error-title">Oops!</h1>
            <p className="error-message">{error}</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="welcome-container">
      <div className="welcome-background">
        <div className="animated-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
          <div className="shape shape-4"></div>
        </div>

        {/* Fun floating emojis */}
        <div className="floating-emojis">
          <span className="emoji emoji-1">🎉</span>
          <span className="emoji emoji-2">🚀</span>
          <span className="emoji emoji-3">⭐</span>
          <span className="emoji emoji-4">🎯</span>
          <span className="emoji emoji-5">💡</span>
          <span className="emoji emoji-6">🎊</span>
        </div>
      </div>

      <div className="welcome-content">
        <div className="welcome-card">
          {/* Big fun waving hand */}
          <div className="welcome-emoji-big">👋</div>

          <h1 className="welcome-title">Halo! Yuk Ikutan Quiz! 🎮</h1>
          <p className="welcome-subtitle">
            Siap-siap buat main quiz yang seru! 😎
          </p>

          {/* Quiz card with fun style */}
          <div className="quiz-info-card">
            <div className="quiz-badge">
              <span className="badge-emoji">📝</span>
              <span className="badge-text">Quiz Info</span>
            </div>

            <div className="quiz-title-box">
              <h2 className="quiz-title-text">{quiz?.title || "N/A"}</h2>
            </div>

            {quiz?.description && (
              <p className="quiz-description">{quiz.description}</p>
            )}
          </div>

          {/* Fun instruction box */}
          <div className="instruction-box">
            <div className="instruction-icon">👤</div>
            <div className="instruction-text">
              <strong>Langkah selanjutnya:</strong>
              <br />
              Login pakai akun Google kamu buat mulai quiz!
            </div>
          </div>

          <button onClick={handleContinue} className="continue-button">
            <span>🔐 Login dengan Google</span>
            <span className="button-arrow">→</span>
          </button>
        </div>
      </div>
    </div>
  );
}
