"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React from "react";

export default function LoginPage() {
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
            Your gateway to
            <br /> municipal
            <br /> services.
          </h1>
          <p className="auth-subtitle">
            Log in to manage your utility bills,
            <br />
            report neighborhood
            <br />
            faults, and track service requests
            <br />
            all in one centralized dashboard.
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
            Welcome Back
          </h2>
          <p className="auth-subheading">
            Enter your credentials to access your account.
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
              Sign in
            </button>
          </form>

          <div className="auth-footer">
            Forgot your password?{" "}
            <Link
              href="/users/reset-password"
              className="auth-link"
            >
              Reset it here
            </Link>
          </div>

          <div className="auth-footer">
            New to the portal?{" "}
            <Link
              href="/users/register"
              className="auth-link"
            >
              Create an account
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
