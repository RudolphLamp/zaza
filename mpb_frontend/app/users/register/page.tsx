"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import React, { useState } from "react";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001";

function getRouteByRoles(roles: string[]): string {
  if (roles.includes("Admin")) return "/admin";
  if (roles.includes("Artisan")) return "/dispatch";
  if (roles.includes("Worker")) return "/field-ops";
  if (roles.includes("Resident")) return "/dashboard";
  return "/dashboard";
}

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState(1);
  
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [homeAddress, setHomeAddress] = useState("");
  const [southAfricanId, setSouthAfricanId] = useState("");
  const [password, setPassword] = useState("");
  
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      const res = await fetch(`${API_BASE_URL}/api/users/register`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          south_african_id: southAfricanId,
          first_name: firstName,
          last_name: lastName,
          email,
          password,
          phone_number: phoneNumber,
          home_address: homeAddress,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || "Registration failed");
      }

      const loginRes = await fetch(`${API_BASE_URL}/api/users/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const loginData = await loginRes.json();
      if (!loginRes.ok) {
        throw new Error(loginData.error || "Auto login failed after registration");
      }

      localStorage.setItem("accessToken", loginData.accessToken);
      localStorage.setItem("refreshToken", loginData.refreshToken);
      localStorage.setItem("user", JSON.stringify(loginData.user));
      localStorage.setItem("roles", JSON.stringify(loginData.roles || []));

      const nextRoute = getRouteByRoles(loginData.roles || []);
      router.push(nextRoute);
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred");
    } finally {
      setIsLoading(false);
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

          <form className="space-y-6" onSubmit={step === 2 ? handleRegister : (e) => e.preventDefault()}>
            {error && (
              <div className="p-3 text-sm text-error bg-error/10 border border-error/20 rounded-lg">
                {error}
              </div>
            )}
            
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
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      required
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
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      required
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
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="space-y-2 mb-6">
                  <label className="auth-label">
                    Home Address
                  </label>
                  <input
                    type="text"
                    placeholder="123 Silver Lakes, Pretoria"
                    className="auth-input"
                    value={homeAddress}
                    onChange={(e) => setHomeAddress(e.target.value)}
                    required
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
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="button"
                  onClick={() => {
                    // Basic validation before going to step 2
                    if (firstName && lastName && email && homeAddress && phoneNumber) {
                      setStep(2);
                      setError(null);
                    } else {
                      setError("Please fill out all fields before continuing.");
                    }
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
                    maxLength={13}
                    className="auth-input"
                    value={southAfricanId}
                    onChange={(e) => setSouthAfricanId(e.target.value)}
                    required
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
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <div className="flex gap-4">
                  <button
                    type="button"
                    onClick={() => {
                      setStep(1);
                      setError(null);
                    }}
                    className="btn btn-outline border-2 border-base-300 text-base-content hover:bg-base-200 rounded-full flex-1 h-14 text-lg font-bold"
                    disabled={isLoading}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    className="auth-btn flex-1"
                    disabled={isLoading}
                  >
                    {isLoading ? "Signing up..." : "Sign up"}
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
