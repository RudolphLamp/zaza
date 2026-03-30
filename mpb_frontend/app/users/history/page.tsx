"use client";

import Link from "next/link";
import React from "react";

type Activity = {
  id: string;
  action:
    | "user_registered"
    | "user_registered_and_verified"
    | "user_login"
    | "user_logout"
    | "user_password_reset"
    | "user_profile_updated"
    | "admin_user_role_changed"
    | "admin_user_status_changed"
    | "account_linked"
    | "account_unlinked";
  description: string;
  performedAt: string;
  actor?: string;
  status?: "success" | "failed";
};

const formatAction = (action: string): string => {
  const actionMap: Record<string, string> = {
    user_registered: "User Registered",
    user_registered_and_verified: "User Registered and Verified",
    user_login: "Login",
    user_logout: "Logout",
    user_password_reset: "Password Reset",
    user_profile_updated: "Profile Updated",
    admin_user_role_changed: "Role Changed",
    admin_user_status_changed: "Status Changed",
    account_linked: "Account Linked",
    account_unlinked: "Account Unlinked",
  };
  return actionMap[action] || action;
};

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
      action: "user_password_reset",
      description: "Password changed successfully",
      performedAt: "2025-03-29T14:30:00Z",
      actor: "You",
      status: "success",
    },
    {
      id: "2",
      action: "user_profile_updated",
      description: "Profile details were updated",
      performedAt: "2025-03-28T10:15:00Z",
      actor: "You",
      status: "success",
    },
    {
      id: "3",
      action: "account_linked",
      description: "A municipal account was linked to this profile",
      performedAt: "2025-03-27T09:45:00Z",
      actor: "You",
      status: "success",
    },
    {
      id: "4",
      action: "admin_user_status_changed",
      description: "Account status was updated by an administrator",
      performedAt: "2025-03-26T16:20:00Z",
      actor: "Admin",
      status: "success",
    },
    {
      id: "5",
      action: "user_login",
      description: "Login completed successfully",
      performedAt: "2025-03-25T11:00:00Z",
      actor: "You",
      status: "success",
    },
  ];

  return (
    <>
      <div className="dashboard-mobile-nav">
        <Link href="/dashboard" className="flex items-center gap-3" aria-label="Back">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 text-base-content"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
        </Link>
        <span className="text-xl font-extrabold tracking-tight text-base-content">Activity</span>
        <div className="w-6" />
      </div>

      <div className="p-6 md:px-10 lg:px-12 py-10 w-full max-w-none">
        <header className="mb-8 lg:mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold text-base-content tracking-tight">
            Activity
          </h1>
        </header>

        <section className="bg-base-100 border border-base-300 rounded-[3rem] p-6 md:p-8 shadow-sm">
          <h2 className="text-3xl md:text-4xl font-extrabold text-[#2d1c3d] text-center mb-4 tracking-tight">
            Activity History
          </h2>
          <p className="text-center text-base-content/60 font-medium mb-8 max-w-3xl mx-auto">
            This history focuses on user account actions such as profile updates, password events,
            account linking changes, and relevant admin updates.
          </p>

          <div className="hidden md:grid grid-cols-[auto_1fr_1.8fr_1.2fr] gap-6 items-center px-4 md:px-8 mb-4 pb-4 border-b border-base-300">
            <div className="text-2xl font-extrabold text-[#2d1c3d] w-10"></div>
            <div className="text-2xl font-extrabold text-[#2d1c3d]">Action</div>
            <div className="text-2xl font-extrabold text-[#2d1c3d]">Description</div>
            <div className="text-2xl font-extrabold text-[#2d1c3d]">Performed At</div>
          </div>

          <div className="space-y-4">
            {activities.map((activity, idx) => (
              <div
                key={activity.id}
                className={`grid grid-cols-1 md:grid-cols-[auto_1fr_1.8fr_1.2fr] gap-4 md:gap-6 items-start md:items-center rounded-2xl px-4 md:px-6 py-4 md:py-3 transition-colors ${
                  idx % 2 === 1 ? "bg-base-200/50" : "bg-transparent hover:bg-base-200/30"
                }`}
              >
                <div className="w-10 h-10 rounded-full bg-[#1c142c] text-white flex items-center justify-center font-extrabold shrink-0">
                  {activity.id}
                </div>

                <div className="min-w-0 md:col-auto">
                  <div className="md:hidden text-sm font-bold text-base-content/50 mb-1">Action</div>
                  <div className="font-extrabold text-[#2d1c3d]">{formatAction(activity.action)}</div>
                </div>

                <div className="min-w-0 md:col-auto">
                  <div className="md:hidden text-sm font-bold text-base-content/50 mb-1">Description</div>
                  <div className="font-extrabold text-[#2d1c3d] line-clamp-2">{activity.description}</div>
                  {(activity.actor || activity.status) && (
                    <div className="mt-2 flex flex-wrap items-center gap-2">
                      {activity.actor && (
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full bg-base-200 text-base-content/70 text-xs font-bold">
                          Actor: {activity.actor}
                        </span>
                      )}
                      {activity.status && (
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full font-bold text-xs ${
                            activity.status === "success"
                              ? "bg-success/10 text-success"
                              : "bg-error/10 text-error"
                          }`}
                        >
                          {activity.status === "success" ? "OK" : "ERR"}
                          <span className="capitalize">{activity.status}</span>
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="min-w-0 md:col-auto">
                  <div className="md:hidden text-sm font-bold text-base-content/50 mb-1">Performed At</div>
                  <div className="font-extrabold text-[#2d1c3d] text-sm md:text-base">
                    {formatDateTime(activity.performedAt)}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>
      </div>
    </>
  );
}
