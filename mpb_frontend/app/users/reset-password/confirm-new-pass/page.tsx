"use client";

import React, { useState, Suspense, useMemo } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { CheckCircle } from "lucide-react";

const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "http://localhost:3001";

function PasswordResetForm() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const userId = searchParams.get("id");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("")

  const[status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const[apiMessage, setApiMessage] = useState("");

     const criteria =  useMemo(() => [
    { label: "At least 8 characters", met: password.length >= 8 },
    { label: "At least 1 uppercase letter", met: /[A-Z]/.test(password) },
    { label: "At least 1 lowercase letter", met: /[a-z]/.test(password) },
    { label: "At least 1 number", met: /[0-9]/.test(password) },
    { label: "At least 1 special character", met: /[!@#$%^&*(),.?":{}|<>]/.test(password) },
  ], [password]);

const isPasswordValid = useMemo(() => criteria.every(item => item.met), [criteria]);
  const validationError = useMemo(() => {
        if (confirmPassword && password !== confirmPassword)
        {
            return "Passwords do not match."
        }
    return "";
}, [password, confirmPassword]);

   


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      setStatus("error");
      setApiMessage("Missing verification details. Please restart the reset flow.");
      return;
    }
    setApiMessage("");
    setStatus("loading");

    //replaced with real backend endpoint
    

        try {
      const res = await fetch(`${API_BASE_URL}/api/users/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          south_african_id: userId,//match keys 
          password: password 
        }),
      });

      const data = await res.json();

      if (res.ok) {
      
        setStatus("success");
        setApiMessage("Your password has been reset successfully!");
        
        // Auto-redirect after 3 seconds
        setTimeout(() => {
          router.push("/users/login");
        }, 3000);
      } else {
        // Handle Backend Errors
        throw new Error(data.error || data.message || "Failed to reset password. Please try again.");
      }
      } catch (err: unknown) {
        setStatus("error");
        setApiMessage(err instanceof Error ? err.message : "An unexpected error occurred");
      }
    };

        if (status === "success") {
            return(
          
      <div className="auth-form-panel">
        <div className="auth-form-card">
            <div className="mb-4 text-green-500">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="auth-heading">Success!</h2>
          <p className="auth-subheading">{apiMessage}</p>
          <p className="text-sm text-gray-500 mt-4">Redirecting you to login...</p>
        </div>
      </div>
      )
            ;
        }

      ;
        return(
            <div className = "auth-panel">
             <div className="auth-form-card">
          <h2 className="auth-heading text-left">Set New Password</h2>
          <p className="auth-subheading text-left mb-6">
           Resetting password for ID: <span className="font-bold text-gray-700">{userId || "N/A"}</span>
        </p>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="auth-label">New Password</label>
              <input
                data-passIndex="first"
                type="password"
                className="auth-input"
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            

            {/*Password criteria replaced with live) */}
            <div className="grid grid-cols-2 gap-2 mt-3 p-3 bg-gray-50 rounded-lg border border-gray-100">
              {criteria.map((item, index) => (
                <div key={index} className="flex items-center gap-2 text-xs">
                  {item.met ? (
                    <CheckCircle className="text-green-500" size={14} />
                  ) : (
                    <div className="w-[14px] h-[14px] rounded-full border border-gray-300" />
                  )}
                  <span className={item.met ? "text-green-600 font-medium" : "text-gray-500"}>
                    {item.label}
                  </span>
                </div>
              ))}
            </div>

            {/* Confirm Password */}
        <div className={`space-y-2 transition-opacity duration-500 ${isPasswordValid ? "opacity-100" : "opacity-50 cursor-not-allowed"}`}>
          <label className="auth-label">Confirm Password</label>
          <input
            data-passIndex="second"
            type="password"
            className={`auth-input ${validationError && confirmPassword ? "border-red-500" : ""}`}
            placeholder={isPasswordValid ? "Confirm your new password" : "Fix password requirements first"}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            // Only enabled if isPasswordValid is true
            disabled={!isPasswordValid || status === "loading"}
            required
          />

          {validationError && 
            <p className="text-red-500 text-sm mt-1">{validationError}</p>
          }
        </div>

            <button
              type="submit"
              className="auth-btn"
              disabled={!!validationError || !password || !confirmPassword || !userId || status === "loading"}
            >
                {status === "loading" ? "Processing..." : "Reset Password"}
            </button>

            {status === "error" && apiMessage && (
              <p className="text-red-500 text-sm">{apiMessage}</p>
            )}
          </form>
        </div>
      </div>    

        );
            }

    export default function ConfirmNewPassPage() {
        return(

            <div className = "auth-wrapper">        
      {/* Hero Panel */}
      <div className="auth-hero-panel">
        <div>
        <div className="flex items-center gap-3 mb-16">
        <div className="auth-logo-badge">
         M</div>
        <span className="auth-logo-text">
         MISP.
            </span>
          </div>
          <div className="auth-secure-badge">Final Step</div>
          <h1 className="auth-title">Security is our top priority</h1>
          <p className="auth-subtitle">
            Almost there! Enter your new password to regain access to your account.
          </p>
        </div>
        </div>
        <div className="auth-form-panel flex items-center justify-center min-h-screen"> 

        <Suspense fallback={<div>Loading...</div>}>
        <PasswordResetForm/>
        </Suspense>
        </div>
        </div>
        );
    }

