"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);

  return (
    <div className="auth-wrapper">
      {/* Left Section (Primary Background) */}
      <div className="auth-hero-panel">
        <div>
          {/* Logo Assembly */}
          <div className="flex items-center gap-3 mb-16">
            <div className="auth-logo-badge">
              M
            </div>
            <span className="auth-logo-text">
              MISP.
            </span>
          </div>

          {/* Secure Portal Badge */}
          <div className="auth-secure-badge">
            Secure Citizen Portal
          </div>

          {/* Main Heading & Subtext */}
          <h1 className="auth-title">
            Create your
            <br /> municipal
            <br /> identity.
          </h1>
          <p className="auth-subtitle">
            Securely register to gain full
            <br />
            access to billing, reporting, and
            <br />
            real-time community notices
            <br />
            within seconds.
          </p>
        </div>

        {/* Footer Avatars */}
        <div className="auth-avatar-container">
          <div className="auth-avatar-group">
            <div className="auth-avatar-item">
              <div className="auth-avatar-img-wrap">
                <img
                  src={`https://api.dicebear.com/9.x/notionists/svg?seed=Alice&backgroundColor=ffffff`}
                  alt="avatar"
                  className="rounded-full"
                />
              </div>
            </div>
            <div className="auth-avatar-item">
              <div className="auth-avatar-img-wrap">
                <img
                  src={`https://api.dicebear.com/9.x/notionists/svg?seed=Bob&backgroundColor=ffffff`}
                  alt="avatar"
                  className="rounded-full"
                />
              </div>
            </div>
            <div className="auth-avatar-item">
              <div className="auth-avatar-img-wrap">
                <img
                  src={`https://api.dicebear.com/9.x/notionists/svg?seed=Charlie&backgroundColor=ffffff`}
                  alt="avatar"
                  className="rounded-full"
                />
              </div>
            </div>
            <div className="auth-avatar-placeholder">
              <div className="auth-avatar-counter">
                +10k
              </div>
            </div>
          </div>
          <span className="auth-avatar-label">Join active residents</span>
        </div>
      </div>

      {/* Right Section (Form) */}
      <div className="auth-form-panel">
        <div className="auth-form-card">
          <h2 className="auth-heading">
            {step === 1 ? "Personal Details" : "Secure Account"}
          </h2>
          <p className="auth-subheading">
            {step === 1
              ? "Let's get to know you first."
              : "Create a password and verify your ID."}
          </p>

          <form className="space-y-6">
            {step === 1 && (
              <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
                <div className="grid grid-cols-2 gap-4 mb-6">
                  <div className="space-y-2">
                    <label className="auth-label">
                      First Name
                    </label>
                    <input
                      type="text"
                      placeholder="Alice"
                      className="auth-input"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="auth-label">
                      Last Name
                    </label>
                    <input
                      type="text"
                      placeholder="Bob"
                      className="auth-input"
                    />
                  </div>
                </div>

                <div className="space-y-2 mb-6">
                  <label className="auth-label">
                    Email Address
                  </label>
                  <input
                    type="email"
                    placeholder="example@misp.co.za"
                    className="auth-input"
                  />
                </div>

                <div className="space-y-2 mb-8">
                  <label className="auth-label">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="082 123 4567"
                    className="auth-input"
                  />
                </div>

                <button
                  onClick={(e) => {
                    e.preventDefault();
                    setStep(2);
                  }}
                  className="auth-btn"
                >
                  Continue
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="animate-in fade-in slide-in-from-right-8 duration-500">
                <div className="space-y-2 mb-6">
                  <label className="auth-label">
                    South African ID
                  </label>
                  <input
                    type="text"
                    placeholder="ID Number"
                    className="auth-input"
                  />
                </div>

                <div className="space-y-2 mb-8">
                  <label className="auth-label">
                    Password
                  </label>
                  <input
                    type="password"
                    placeholder="••••••••••••"
                    className="auth-input"
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      setStep(1);
                    }}
                    className="btn btn-outline border-2 border-base-300 text-base-content hover:bg-base-200 rounded-full flex-1 h-14 text-lg font-bold"
                  >
                    Back
                  </button>
                  <button
                    onClick={(e) => {
                      e.preventDefault();
                      router.push("/users/otp");
                    }}
                    type="submit"
                    className="auth-btn flex-1"
                  >
                    Sign up
                  </button>
                </div>
              </div>
            )}
          </form>

          {/* Stepper indicator */}
          <div className="flex justify-center gap-2 mt-8">
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                step === 1 ? "w-8 bg-primary" : "w-2 bg-base-300"
              }`}
            />
            <div
              className={`h-2 rounded-full transition-all duration-300 ${
                step === 2 ? "w-8 bg-primary" : "w-2 bg-base-300"
              }`}
            />
          </div>

          <div className="auth-footer mt-4">
            Already have an account?{" "}
            <Link
              href="/users/login"
              className="auth-link"
            >
              Sign in
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
