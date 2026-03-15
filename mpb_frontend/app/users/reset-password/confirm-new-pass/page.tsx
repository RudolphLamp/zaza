"use client";

import React, {useState } from "react";


export default function ConfirmNewPassPage() {
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

  return (
    <div className="auth-wrapper">
      <div className="auth-hero-panel">
      <div>
          <div className="auth-secure-badge">
          Final Step
          </div>

          <h1 className="auth-title">
            Secrurity is our top priority
          </h1>
          <p className="auth-subtitle">
           Almost there! Enter your new password to regain access to your account.
            </p>
        </div>
        </div>

        {/*Password Reset Form Section*/}

        <div className="auth-form-panel flex items-center justify-center min-h-screen">
            <div className="auth-form-card">
                <h2 className= "auth-heading text-left">Set New Password   </h2>
                <p className="auth-subheading text-left mb-6"> Please enter and confirm your new password below.</p>
                {/* Form fields */}

                <form className="space-y-6">
                    <div className="space-y-2">
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                            New Password
                        </label>
                        <input
                            type="password"
                            id="password"
                            name="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div className="space-y-2">
                        <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                            Confirm Password
                        </label>
                        <input
                            type="password"
                            id="confirmPassword"
                            name="confirmPassword"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                </form>
            </div>
            </div>
            </div>
            );


            }