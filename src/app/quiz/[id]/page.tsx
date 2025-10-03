"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";

export default function GoogleLoginPage() {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();
  const params = useParams();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    if (!email) {
      setError("Masukkan alamat email");
      setIsLoading(false);
      return;
    }

    if (!email.includes("@")) {
      setError("Masukkan alamat email yang valid");
      setIsLoading(false);
      return;
    }

    try {
      // Simulate logging the email submission
      const response = await fetch("/api/phishing-log", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          quizId: params.id as string,
          email: email,
          action: "email_submitted",
          userAgent: navigator.userAgent,
        }),
      });

      if (response.ok) {
        // Redirect to consent page
        router.push(
          `/quiz/${params.id as string}/consent?email=${encodeURIComponent(
            email
          )}`
        );
      }
    } catch (error) {
      console.error("Error logging phishing attempt:", error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="mobile-container">
      <div className="google-oauth-container fade-in">
        <div className="text-center mb-4">
          <img
            src="/google-logo1.webp"
            alt="Google"
            className="google-logo"
            width="75"
            height="75"
          />
        </div>

        <h1 className="google-title">Masuk</h1>
        <p className="google-subtitle">Gunakan Akun Google Anda</p>

        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <input
              type="email"
              className="google-input"
              placeholder="Email atau nomor telepon"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isLoading}
              autoFocus
            />
          </div>

          {error && (
            <div className="alert alert-danger py-2" role="alert">
              <small>{error}</small>
            </div>
          )}

          <div className="d-flex justify-content-between align-items-center mt-4 flex-column flex-sm-row gap-3">
            <a
              href="#"
              className="text-decoration-none text-google-blue order-2 order-sm-1"
            >
              Lupa email?
            </a>
            <button
              type="submit"
              className="google-btn order-1 order-sm-2"
              disabled={isLoading}
            >
              {isLoading ? "Memuat..." : "Berikutnya"}
            </button>
          </div>
        </form>

        <div className="mt-4">
          <p className="small text-muted">
            Tidak di komputer Anda? Gunakan mode Tamu untuk masuk secara
            pribadi.{" "}
            <a href="#" className="text-decoration-none text-google-blue">
              Pelajari lebih lanjut
            </a>
          </p>
        </div>

        <div className="mt-4 d-flex justify-content-between align-items-center flex-column flex-sm-row gap-2">
          <a href="#" className="text-decoration-none text-google-blue small">
            Buat akun
          </a>
          <div className="dropdown">
            <button
              className="btn btn-link text-google-blue small text-decoration-none p-0"
              type="button"
              data-bs-toggle="dropdown"
            >
              Bahasa Indonesia ▼
            </button>
            <ul className="dropdown-menu">
              <li>
                <a className="dropdown-item" href="#">
                  English
                </a>
              </li>
              <li>
                <a className="dropdown-item" href="#">
                  Indonesia
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
