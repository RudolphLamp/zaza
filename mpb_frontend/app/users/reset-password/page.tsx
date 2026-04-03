"use client";

import Link from "next/link";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:3001";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [idNumber, setIdNumber] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const validateID = (id: string) => {
    return /^\d{13}$/.test(id);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (!validateID(idNumber)) {
      setError("Please enter a valid 13-digit South African ID number.");
      return;
    }
    

    setLoading(true);
    try {
      const res = await fetch(`${API_BASE_URL}/api/users/verify-id`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ south_african_id: idNumber }),
      });

      const data = await res.json();

      if (res.ok && data.can_proceed) {
        // ID verified, redirect to password reset page
        router.push(`/users/reset-password/confirm-new-pass?id=${idNumber}`);
      } else if (res.status === 400) {
        setError("Invalid ID format. Please check your ID number.");
      } else if (res.status === 429) {
        setError("Too many attempts. Please try again later.");
      } else {
        setError("ID not found. Please check your ID number and try again.");
      }
    } catch (err: unknown) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-wrapper">
      {/* Left Section (Primary Background) */}
      <div className="auth-hero-panel">
        <div>
          {/* Logo Assembly */}
          <div className="flex items-center gap-3 mb-16">
            <div className="auth-logo-badge">M</div>
            <span className="auth-logo-text">MISP.</span>
          </div>

          {/* Account Recovery Badge */}
          <div className="auth-secure-badge">Account Recovery</div>

          {/* Main Heading & Subtext */}
          <h1 className="auth-title">
            Regain access to
            <br /> your services.
          </h1>
          <p className="auth-subtitle">
            Enter your South African ID number to
            <br />
            verify your identity and reset your
            <br />
            password securely.
          </p>
        </div>

        {/* Footer Avatars */}
        <div className="auth-avatar-container">
          <div className="auth-avatar-group">
            <div className="auth-avatar-item">
              <div className="auth-avatar-img-wrap">
                <Image
                  src={`https://api.dicebear.com/9.x/notionists/svg?seed=Alice&backgroundColor=ffffff`}
                  alt="avatar"
                  width={48}
                  height={48}
                  className="rounded-full"
                />
              </div>
            </div>
            <div className="auth-avatar-item">
              <div className="auth-avatar-img-wrap">
                <Image
                  src={`https://api.dicebear.com/9.x/notionists/svg?seed=Bob&backgroundColor=ffffff`}
                  alt="avatar"
                  width={48}
                  height={48}
                  className="rounded-full"
                />
              </div>
            </div>
            <div className="auth-avatar-item">
              <div className="auth-avatar-img-wrap">
                <Image
                  src={`https://api.dicebear.com/9.x/notionists/svg?seed=Charlie&backgroundColor=ffffff`}
                  alt="avatar"
                  width={48}
                  height={48}
                  className="rounded-full"
                />
              </div>
            </div>
            <div className="auth-avatar-placeholder">
              <div className="auth-avatar-counter">+10k</div>
            </div>
          </div>
          <span className="auth-avatar-label">Join active residents</span>
        </div>
      </div>

      {/* Right Section (Form) */}
      <div className="auth-form-panel">
        <div className="auth-form-card">
          <h2 className="auth-heading">Forgot Password?</h2>
          <p className="auth-subheading">
            Enter your South African ID number to verify your identity.
          </p>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="auth-label">South African ID Number</label>
              <input
                type="text"
                placeholder="Enter your 13-digit ID number"
                className="auth-input"
                value={idNumber}
                onChange={(e) => {
                  setError("");
                  setIdNumber(e.target.value);
                }}
                maxLength={13}
              />
            </div>

            {/* Error Message */}
            {error && (
              <p id="error-display" className="text-red-500 text-sm">{error}</p>
            )}

            <button
              type="submit"
              className="auth-btn"
              disabled={loading}
            >
              {loading ? "Verifying..." : "Verify ID"}
            </button>
          </form>

          <div className="auth-footer">
            <Link
              href="/users/login"
              className="auth-link flex items-center justify-center gap-2"
            >
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-4 w-4"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M10 19l-7-7m0 0l7-7m-7 7h18"
                />
              </svg>
              <span>Back to login</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}



