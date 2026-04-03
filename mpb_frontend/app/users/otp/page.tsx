"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useEffect, useRef, useState } from "react";

import Image from "next/image";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001";

function getRouteByRoles(roles: string[]): string {
  if (roles.includes("Admin")) return "/dashboard";
  if (roles.includes("Artisan")) return "/dispatch";
  if (roles.includes("Worker")) return "/fieldops";
  if (roles.includes("Resident")) return "/dashboard";
  return "/dashboard";
}

export default function OTPPage() {
  const router = useRouter();
  const inputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // on page load, retrieve email stored from register and clear localStorage
  // automatically sends a request otp
  const handleRequestOtp = React.useCallback(async (email?: string) => {
    try {
      if (!email)
        throw new Error("Unable to request OTP. Please register first");

      setError(null);
      setSuccess(null);
      setIsLoading(true);
      const res = await fetch(`${API_BASE_URL}/api/users/request-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          type: "REGISTRATION"
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Resend request failed");
      }
      setSuccess("A new OTP has been sent to your email.");

    } catch (err: unknown) {
      if (success)
        setSuccess(null)
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  }, [success]);

  // on page load, retrieve email stored from register and clear localStorage
  // automatically sends a request otp
  useEffect(() => {
    const userEmail = localStorage.getItem("userEmail");
    if (userEmail) {
      setEmail(userEmail);
      handleRequestOtp(userEmail);
    }


    localStorage.removeItem("userEmail");
  }, [handleRequestOtp]);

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

  const handleVerify = async () => {
    const otp = inputRefs.current.map((input) => input?.value).join("");
    // make request
    try {
      setError(null);
      setSuccess(null);
      setIsLoading(true);
      const res = await fetch(`${API_BASE_URL}/api/users/verify-otp`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          otp,
          type : "REGISTRATION"
        }),
      });

      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error || "Verification failed");
      }

      setSuccess("OTP verified successfully. Redirecting to login...");
      setTimeout(() => {
        router.push("/users/login");
      }, 1200);
      
    } catch (err: unknown) {
      if (success)
        setSuccess(null)
      setError(err instanceof Error ? err.message : "An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }


    inputRefs.current.map((input) => {
      if(input)
        input.value = "";
    } )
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
            We&apos;ve sent a 6-digit verification code to your 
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

          {error && (
            <div className="p-3 text-sm text-error bg-error/10 border border-error/20 rounded-lg">
              {error}
            </div>
          )}

          {success && (
            <div className="p-3 text-sm text-success bg-success/10 border border-success/20 rounded-lg">
              {success}
            </div>
          )}
          
          <button
            type="button" 
            onClick={handleVerify}
            className="auth-btn"
            disabled={isLoading}
          >
            Verify Code
          </button>

          <div className="auth-footer mt-4">
            Didn&apos;t receive the code?{" "}
            <button onClick={()=> handleRequestOtp(email)}
              disabled={isLoading}
             className="auth-link">
              Resend Now
            </button>
          </div>

        </div>
      </div>
    </div>
  );
}
