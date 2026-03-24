"use client";

import Link from "next/link";
import React, { useRef } from "react";

export default function OTPPage() {
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);

  const handleChange = (index: number, value: string) => {
    if (value && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !e.currentTarget.value && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };
  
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
            Verify your
            <br /> identity.
          </h1>
          <p className="auth-subtitle">
            We employ strict security measures
            <br /> to ensure that your municipal
            account remains safe and protected
            <br /> from unauthorized access.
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
            Check Your Email
          </h2>
          <p className="auth-subheading">
            We've sent a 6-digit verification code to your 
            <br/>email address.
          </p>

          <div className="flex gap-4 my-4">
            {
              [0, 1, 2, 3, 4, 5].map((index) => (
                <input 
                key={index}
                ref={(el) => {inputRefs.current[index] = el} }
                type="text" 
                className="otp-input" 
                maxLength={1} 
                inputMode="numeric"
                onChange={(e) => handleChange(index, e.target.value)}
                onKeyDown={(e) => handleKeyDown(index, e)}
                />
              ))
            }
 
          </div>

          <button
            type="button" 
            onClick={() => {

            }}
            className="auth-btn"
          >
            Verify Code
          </button>

          <div className="auth-footer mt-4">
            Didn't receive the code?{" "}
            <button onClick={() => {

            }}
             className="auth-link">
              Resend Now
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
