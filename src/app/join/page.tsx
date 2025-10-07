"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import "./join.css";

export default function JoinQuizPage() {
  const [pin, setPin] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handlePinChange = (value: string) => {
    // Only allow numbers and max 5 digits
    const numbers = value.replace(/\D/g, "").slice(0, 5);
    setPin(numbers);
    setError("");
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (pin.length !== 5) {
      setError("Masukkan 5 digit PIN");
      return;
    }

    setIsLoading(true);
    setError("");

    try {
      const response = await fetch("/api/quiz/verify-pin", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ pin }),
      });

      const data = await response.json();

      if (response.ok && data.quizId) {
        // Redirect to welcome page
        router.push(`/quiz/${data.quizId}/welcome`);
      } else {
        setError(data.error || "PIN tidak valid");
      }
    } catch (error) {
      setError("Terjadi kesalahan. Silakan coba lagi.");
      console.error("Error verifying PIN:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="join-container">
      <div className="join-background">
        <div className="animated-shapes">
          <div className="shape shape-1"></div>
          <div className="shape shape-2"></div>
          <div className="shape shape-3"></div>
          <div className="shape shape-4"></div>
        </div>
      </div>

      <div className="join-content">
        <div className="join-card">
          <div className="join-logo">
            <div className="logo-icon">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <path d="M22 4L12 14.01l-3-3" />
              </svg>
            </div>
            <h1>KuisKu</h1>
          </div>

          <p className="join-subtitle">Masukkan kode untuk bergabung</p>

          <form onSubmit={handleSubmit}>
            <div className="pin-input-container">
              <input
                type="text"
                inputMode="numeric"
                value={pin}
                onChange={(e) => handlePinChange(e.target.value)}
                placeholder="Masukkan 5 digit PIN"
                className={`pin-input-single ${error ? "error" : ""}`}
                maxLength={5}
                autoFocus
                disabled={isLoading}
              />
            </div>

            {error && (
              <div className="error-message">
                <svg
                  width="16"
                  height="16"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="10" />
                  <line x1="15" y1="9" x2="9" y2="15" />
                  <line x1="9" y1="9" x2="15" y2="15" />
                </svg>
                {error}
              </div>
            )}

            <button
              type="submit"
              className="join-button"
              disabled={pin.length !== 5 || isLoading}
            >
              {isLoading ? (
                <div className="button-spinner"></div>
              ) : (
                <>
                  <span>Join Quiz</span>
                  <svg
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                  >
                    <path d="M5 12h14M12 5l7 7-7 7" />
                  </svg>
                </>
              )}
            </button>
          </form>

          <div className="join-footer">
            <p>Atau scan QR Code yang disediakan</p>
          </div>
        </div>
      </div>
    </div>
  );
}
