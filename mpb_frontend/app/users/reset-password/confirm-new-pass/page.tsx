"use client";

import React, { useState, useEffect,Suspense } from "react";
import { useSearchParams ,useRouter } from "next/navigation"; 
import Link from "next/link";

function PasswordResetForm() {
    const searchParams = useSearchParams();
    const router = useRouter();
    const userId = searchParams.get("id");

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");

  const[status, setStatus] = useState<"idle" | "loading" | "success" | "error">("idle");
  const[apiMessage, setApiMessage] = useState("");

useEffect(() => {
    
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
    
    else if (confirmPassword && password !== confirmPassword) {
      setError("Passwords do not match. Please try again.");
    } else {
      setError("");
    }
  }, [password, confirmPassword]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");

    setTimeout(() => {
            if (userId)
            {setStatus("success")
                setApiMessage("Your password has been reset successfully! Redirecting to login...");
                setTimeout(() => {
                    router.push("/users/login");
                }, 3000);
            }else
            {
                setStatus("error");
                setApiMessage("Failed to reset password. Please try again.");}
            }, 3000);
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
                type="password"
                className="auth-input"
                placeholder="********"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {/*Password criteria (to be replaced with live) */}
        <div className="mt-2 p-3 bg-blue-50/50 border border-blue-100 rounded-lg">
        <p className="text-[11px] font-semibold text-blue-700 uppercase tracking-wider mb-2">
        Password Requirements:
        </p>
        <ul className="grid grid-cols-2 gap-x-4 gap-y-1">
        <li className="text-xs text-slate-600 flex items-center gap-1.5">
        <span className="w-1 h-1 bg-slate-400 rounded-full" /> Min. 8 characters
        </li>
        <li className="text-xs text-slate-600 flex items-center gap-1.5">
        <span className="w-1 h-1 bg-slate-400 rounded-full" /> At least 1 Uppercase letter
        </li>
        <li className="text-xs text-slate-600 flex items-center gap-1.5">
        <span className="w-1 h-1 bg-slate-400 rounded-full" /> At least 1 Number
        </li>
        <li className="text-xs text-slate-600 flex items-center gap-1.5">
        <span className="w-1 h-1 bg-slate-400 rounded-full" /> At least 1 Special character
        </li>
        </ul>
    </div>
            <div className="space-y-2">
              <label className="auth-label">Confirm Password</label>
              <input
                type="password"
                className={`auth-input ${error && confirmPassword ? "border-red-500" : ""}`}
                placeholder="********"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                disabled = {status === "loading"}
                required
              />
              {/* This displays the live error message */}
              {error && <p className="text-red-500 text-sm mt-1">{error}</p>}
              {status === "error" && <p className="text-red-500 text-sm mt-1">{apiMessage}</p>}
            </div>

            <button
              type="submit"
              className="auth-btn"
              disabled={!!error || !password || !confirmPassword || !userId || status === "loading"}
            >
                {status === "loading" ? "Processing..." : "Reset Passowrd"}
           
            </button>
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
        <div className="auth-form-panel flex items-center-justify center min-h-screen"> 

        <Suspense fallback={<div>Loading...</div>}>
        <PasswordResetForm/>
        </Suspense>
        </div>
        </div>
        );
    }

