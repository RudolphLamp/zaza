"use client";

import React, {useState } from "react";


export default function ConfirmNewPassPage() {
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

  return (
   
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
        

        {/*Password Reset Form Section*/}

        <div className="auth-form-panel">
            <div className="auth-form-card">
                <h2 className= "auth-heading text-left">Set New Password   </h2>
                <p className="auth-subheading text-left mb-6"> Please enter and confirm your new password below.</p>
                {/* Form fields */}

                <form className="space-y-6">
                    <div className="space-y-2">
                        <label className ="auth-label">
                            New Password
                        </label>
                        <input
                            type="password"
                             className ="auth-input"
                            placeholder="*****"
                            id="password"
                            name="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            required
                           />
                        
                    </div>

                    <div className="space-y-2">
                        <label className = "auth-label">
                            Confirm Password
                        </label>
                        <input
                            type="password"
                            className ="auth-input"
                            placeholder="*****"
                            id="confirmPassword"
                            name="confirmPassword"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            required
                        />
                    </div>

                    <button type ="submit" className ="auth-btn"> Reset Password</button>

                </form>
            </div>
            </div>
            </div>
            );


            }

   
           