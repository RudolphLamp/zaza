"use client";

import Link from "next/link";
import React from "react";

type Activity = {
  id: string;
  action:
  | "account_created"
  | "login_success"
  | "login_failed"
  | "logout_success"
  | "password_created"
  | "password_changed"
  | "password_reset"
  | "username_changed"
  | "email_changed"
  | "phone_changed"
  | "profile_updated"
  | "two_factor_enabled"
  | "two_factor_disabled"
  | "role_changed"
  | "status_changed"
  | "account_locked"
  | "account_unlocked"
  | "account_verified"
  | "account_suspended";
  description: string;
  performedAt: string;
  application: "Web" | "Mobile";
  actor?: string;
  status?: "success" | "pending" | "failed";
};

// helper function to format action type
const formatAction = (action: string): string => {
  const actionMap: Record<string, string> = {
    account_created: "Account Created",
    login_success: "Login Success",
    login_failed: "Login Failed",
    logout_success: "Logout",
    password_created: "Password Created",
    password_changed: "Password Changed",
    password_reset: "Password Reset",
    username_changed: "Username Changed",
    email_changed: "Email Changed",
    phone_changed: "Phone Changed",
    profile_updated: "Profile Updated",
    two_factor_enabled: "Two-Factor Authentication Enabled",
    two_factor_disabled: "Two-Factor Authentication Disabled",
    role_changed: "Role Changed",
    status_changed: "Status Changed",
    account_locked: "Account Locked",
    account_unlocked: "Account Unlocked",
    account_verified: "Account Verified",
    account_suspended: "Account Suspended",
  };
  return actionMap[action] || action;
};

// helper function to format date or time
const formatDateTime = (isoString: string): string => {
  const date = new Date(isoString);
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

export default function ActivityPage() {
  const activities: Activity[] = [
    {
      id: "1",
      action: "password_changed",
      description: "Password changed successfully",
      performedAt: "2025-03-29T14:30:00Z",
      application: "Web",
      actor: "You",
      status: "success",
    },
    {
      id: "2",
      action: "profile_updated",
      description: "Email address updated",
      performedAt: "2025-03-28T10:15:00Z",
      application: "Mobile",
      actor: "You",
      status: "success",
    },
    {
      id: "3",
      action: "account_verified",
      description: "Account email verified",
      performedAt: "2025-03-27T09:45:00Z",
      application: "Web",
      actor: "You",
      status: "success",
    },
    {
      id: "4",
      action: "email_changed",
      description: "Email address changed from old@example.com",
      performedAt: "2025-03-26T16:20:00Z",
      application: "Web",
      actor: "You",
      status: "success",
    },
    {
      id: "5",
      action: "password_reset",
      description: "Password reset via email link",
      performedAt: "2025-03-25T11:00:00Z",
      application: "Mobile",
      actor: "You",
      status: "success",
    },
  ];

  return (
    <>
      {/* Mobile Navbar */}
      <div className="dashboard-mobile-nav">
          <Link href="/dashboard" className="flex items-center gap-3" aria-label="Back">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6 text-base-content"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
            </svg>
          </Link>
          <span className="text-xl font-extrabold tracking-tight text-base-content">History</span>
          <div className="w-6" />
        </div>

        {/* Page padding - using custom wide paddings instead of constrained dashboard-content-pad */}
        <div className="p-6 md:px-10 lg:px-12 py-10 w-full max-w-none">
          {/* Top title */}
          <header className="mb-8 lg:mb-10">
            <h1 className="text-4xl md:text-5xl font-extrabold text-base-content tracking-tight">
              History
            </h1>
          </header>

          {/* Two cards */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8 items-start">
            {/* Transactions */}
            <section className="bg-base-100 border border-base-300 rounded-[3rem] p-6 md:p-8 shadow-sm">
              <h2 className="text-3xl md:text-4xl font-extrabold text-[#2d1c3d] text-center mb-8 tracking-tight">
                Transactions
              </h2>

              {/* Header row */}
              <div className="grid grid-cols-[1fr_auto] gap-8 items-center px-4 md:px-8 mb-4">
                <div className="text-2xl font-extrabold text-[#2d1c3d] text-left">
                  Reference
                </div>
                <div className="text-2xl font-extrabold text-[#2d1c3d] text-right">
                  Amount
                </div>
              </div>

              <div className="space-y-4">
                {transactions.map((t, idx) => (
                  <div
                    key={t.id}
                    className={`grid grid-cols-[1fr_auto] gap-6 items-center rounded-full px-4 md:px-6 py-3 ${
                      idx === 1 ? "bg-base-200/50" : "bg-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-[#1c142c] text-white flex items-center justify-center font-extrabold shrink-0">
                        {t.id}
                      </div>
                      <div className="font-extrabold text-[#2d1c3d]">
                        {t.reference}
                      </div>
                    </div>

                    <div className="text-right font-extrabold text-[#2d1c3d] text-lg">
                      {t.amount}
                    </div>
                  </div>
                ))}

                {/* Placeholder rows */}
                <div className="h-12 rounded-full bg-base-200/50" />
                <div className="h-12 rounded-full bg-base-200/50" />
              </div>
            </section>

            {/* Account */}
            <section className="bg-base-100 border border-base-300 rounded-[3rem] p-6 md:p-8 shadow-sm">
              <h2 className="text-3xl md:text-4xl font-extrabold text-[#2d1c3d] text-center mb-8 tracking-tight">
                Account
              </h2>

              {/* Header row */}
              <div className="grid grid-cols-[1fr_2fr] gap-8 items-center px-4 md:px-8 mb-4">
                <div className="text-2xl font-extrabold text-[#2d1c3d] text-left">
                  Change
                </div>
                <div className="text-2xl font-extrabold text-[#2d1c3d] text-left">
                  Device
                </div>
              </div>

              <div className="space-y-4">
                {account.map((a, idx) => (
                  <div
                    key={a.id}
                    className={`grid grid-cols-[1.2fr_2fr] gap-6 items-center rounded-full px-4 md:px-6 py-3 ${
                      idx === 1 ? "bg-base-200/50" : "bg-transparent"
                    }`}
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <div className="w-10 h-10 rounded-full bg-[#1c142c] text-white flex items-center justify-center font-extrabold shrink-0">
                        {a.id}
                      </div>
                      <div className="font-extrabold text-[#2d1c3d]">
                        {a.change}
                      </div>
                    </div>

                    <div className="font-extrabold text-[#2d1c3d] text-lg">
                      {a.device}
                    </div>
                  </div>
                ))}

                {/* Placeholder rows */}
                <div className="h-12 rounded-full bg-base-200/50" />
                <div className="h-12 rounded-full bg-base-200/50" />
              </div>
            </section>
          </div>
        </div>
    </>
  );
}
