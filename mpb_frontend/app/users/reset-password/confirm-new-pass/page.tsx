"use client";

import React from "react";


export default function ConfirmNewPassPage() {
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
        <div className="auth-form-panel flex items-center justify-center min-h-screen">
            <div className="auth-form-card">
                <h2 className= "auth-heading text-left">Set New Password   </h2>
                <p className="auth-form-subheading text-left mb-6"> Enter your details below.</p>
                {/* Form fields */}
                <div className="p-10 border-2 border-dashed border-base-200 rounded-[2rem] text-base-content/20">
                 Password fields here...
            </div>
            </div>
            </div>
            </div>
            );
            }