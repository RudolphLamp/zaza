"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";

export default function RegisterPage() {
  const router = useRouter();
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
            Sign Up
          </h2>
          <p className="auth-subheading">
            Fill in your details to create an account.
          </p>

          <form className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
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

            <div className="space-y-2">
              <label className="auth-label">
                Password
              </label>
              <input
                type="password"
                placeholder="••••••••••••"
                className="auth-input"
              />
            </div>

            <button
              onClick={(e) => {
                e.preventDefault();
                router.push("/users/otp");
              }}
              type="submit"
              className="auth-btn"
            >
              Sign up
            </button>
          </form>

          <div className="auth-footer">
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
