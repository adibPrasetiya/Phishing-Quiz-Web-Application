"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams, useParams } from "next/navigation";

// Add Google Material Icons
if (typeof document !== "undefined") {
  const link = document.createElement("link");
  link.href = "https://fonts.googleapis.com/icon?family=Material+Icons";
  link.rel = "stylesheet";
  document.head.appendChild(link);
}

export default function ConsentPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const router = useRouter();
  const searchParams = useSearchParams();
  const params = useParams();

  useEffect(() => {
    const emailParam = searchParams.get("email");
    if (emailParam) {
      setEmail(emailParam);
    }
  }, [searchParams]);

  const handleConsent = async (consent: boolean) => {
    if (!consent) {
      // If user doesn't consent, redirect back to login
      router.push(`/quiz/${params.id as string}`);
      return;
    }

    setIsLoading(true);

    try {
      // Log consent given
      await fetch("/api/phishing-log", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          quizId: params.id as string,
          email: email,
          action: "consent_given",
        }),
      });

      // Redirect to permissions page
      router.push(
        `/quiz/${params.id as string}/permissions?email=${encodeURIComponent(
          email
        )}`
      );
    } catch (error) {
      console.error("Error logging consent:", error);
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

        <h2 className="oauth-app-title">KuisKu</h2>
        <h3 className="oauth-subtitle">wants to access your Google Account</h3>

        {email && (
          <div className="oauth-account-info">
            <div className="account-avatar"></div>
            <span className="account-email">{email}</span>
          </div>
        )}

        <div className="oauth-permissions-section">
          <p className="permissions-intro">
            This will allow <strong>KuisKu</strong> to:
          </p>

          <div className="permission-item">
            <span className="material-icons permission-icon-blue">email</span>
            <div className="permission-text">
              <div className="permission-title">
                Read, compose, send, and permanently delete all your email
              </div>
            </div>
            <span className="material-icons permission-info-icon">info</span>
          </div>

          <div className="permission-item">
            <span className="material-icons permission-icon-blue">
              security
            </span>
            <div className="permission-text">
              <div className="permission-title">
                View and manage your saved passwords and payment methods
              </div>
            </div>
            <span className="material-icons permission-info-icon">info</span>
          </div>
        </div>

        <div className="oauth-trust-section">
          <h4 className="trust-title">Make sure you trust KuisKu</h4>
          <p className="trust-description">
            You may be sharing sensitive info with this site or app. Learn about
            how KuisKu will handle your data by reviewing its terms of service
            and privacy policies. You can always see or remove access in your{" "}
            <a href="#" className="google-link">
              Google Account
            </a>
            .
          </p>
          <a href="#" className="learn-risks-link">
            Learn about the risks
          </a>
        </div>

        <div className="oauth-action-buttons">
          <button
            type="button"
            className="btn-cancel"
            onClick={() => handleConsent(false)}
            disabled={isLoading}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn-allow"
            onClick={() => handleConsent(true)}
            disabled={isLoading}
          >
            {isLoading ? "Processing..." : "Allow"}
          </button>
        </div>
      </div>
    </div>
  );
}
