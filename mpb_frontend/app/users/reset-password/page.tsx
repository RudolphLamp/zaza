import Link from "next/link";
import React from "react";

export default function ResetPasswordPage() {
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

          {/* Account Recovery Badge */}
          <div className="auth-secure-badge">
            Account Recovery
          </div>

          {/* Main Heading & Subtext */}
          <h1 className="auth-title">
            Regain access to
            <br /> your services.
          </h1>
          <p className="auth-subtitle">
            Don't worry if you've forgotten your
            <br />
            password. We'll send you a secure link
            <br />
            to get you back into the portal quickly.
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
            Forgot Password?
          </h2>
          <p className="auth-subheading">
            Enter your email address to receive a secure reset link.
          </p>

          <form className="space-y-6">
            <div className="space-y-2">
              <label className="auth-label">
                Email Address
              </label>
              <input
                type="email"
                placeholder="example@misp.co.za"
                className="auth-input"
              />
            </div>

            <button
              type="submit"
              className="auth-btn"
            >
              Send Reset Link
            </button>
          </form>

          <div className="auth-footer">
            <Link
              href="/users/login"
              className="auth-link flex items-center justify-center gap-2"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
              <span>Back to login</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
