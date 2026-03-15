"use client";

import React, { useState, useEffect } from "react";

export default function ConfirmNewPassPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    // 1. Complexity Rules
    const minLength = password.length >= 8;
    const hasCaps = /[A-Z]/.test(password);
    const hasNumber = /[0-9]/.test(password);
    const hasSpecial = /[!@#$%^&*(),.?":{}|<>]/.test(password);

    if (password && !minLength) {
      setError("Password must be at least 8 characters long.");
    } else if (password && !hasCaps) {
      setError("Include at least one uppercase letter.");
    } else if (password && !hasNumber) {
      setError("Include at least one number.");
    } else if (password && !hasSpecial) {
      setError("Include at least one special character.");
    } 
    // 2. Matching Rule
    else if (confirmPassword && password !== confirmPassword) {
      setError("Passwords do not match. Please try again.");
    } else {
      setError("");
    }
  }, [password, confirmPassword]);

  return (
    <div className="auth-wrapper">
      {/* Hero Panel */}
      <div className="auth-hero-panel">
        <div>
          <div className="auth-secure-badge">Final Step</div>
          <h1 className="auth-title">Security is our top priority</h1>
          <p className="auth-subtitle">
            Almost there! Enter your new password to regain access to your account.
          </p>
        </div>

        {/* Avatar Group */}
        <div className="auth-avatar-container">
          <div className="auth-avatar-group">
            {["Alice", "Bob", "Charlie"].map((seed) => (
              <div key={seed} className="auth-avatar-item">
                <div className="auth-avatar-img-wrap">
                  <img
                    src={`https://api.dicebear.com/9.x/notionists/svg?seed=${seed}&backgroundColor=ffffff`}
                    alt="avatar"
                    className="rounded-full"
                  />
                </div>
              </div>
            ))}
            <div className="auth-avatar-placeholder">
              <div className="auth-avatar-counter">+10k</div>
            </div>
          </div>
          <span className="auth-avatar-label">Join active residents</span>
        </div>
      </div>

      {/* Form Section */}
      <div className="auth-form-panel">
        <div className="auth-form-card">
          <h2 className="auth-heading text-left">Set New Password</h2>
          <p className="auth-subheading text-left mb-6">
            Please enter and confirm your new password below.
          </p>

          <form className="space-y-6">
            <div className="space-y-2">
              <label className="auth-label">New Password</label>
              <input
                type="password"
                className="auth-input"
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <label className="auth-label">Confirm Password</label>
              <input
                type="password"
                className={`auth-input ${error && confirmPassword ? "border-red-500" : ""}`}
                placeholder="••••••••"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              {/* This displays the live error message */}
              {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
            </div>

            <button
              type="submit"
              className="auth-btn"
              disabled={!!error || !password || !confirmPassword}
            >
              Reset Password
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}