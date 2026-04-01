"use client";

import Link from "next/link";
import React, { useEffect, useState, useCallback } from "react";


/**
 * Shape returned by GET /api/users/activity-history
 * Backend uses UPPER_SNAKE_CASE actions and "ok" | "failed" status.
 */
type ActivityItem = {
  id: number;
  action: string;
  description: string;
  performedAt: string;
  actor?: string;
  status?: "ok" | "failed";
};

type ApiResponse = {
  status: "success";
  data: ActivityItem[];
};


/**
 * Maps the backend UPPER_SNAKE_CASE action keys to human-readable labels.
 * Matches the ACTION_DESCRIPTION_MAP in ActivityHandlers.ts.
 */
const ACTION_LABEL_MAP: Record<string, string> = {
  USER_REGISTERED:              "Registered",
  USER_REGISTERED_AND_VERIFIED: "Registered & Verified",
  USER_LOGIN:                   "Login",
  USER_LOGIN_VIA_OTP:           "Login via OTP",
  USER_LOGOUT:                  "Logout",
  USER_PASSWORD_RESET:          "Password Reset",
  USER_PROFILE_UPDATED:         "Profile Updated",
  PROFILE_UPDATE:               "Profile Updated",
  ACCOUNT_LINKED:               "Account Linked",
  ACCOUNT_UNLINKED:             "Account Unlinked",
  ADMIN_USER_ROLE_CHANGED:      "Role Changed",
  ADMIN_USER_STATUS_CHANGED:    "Status Changed",
};

/**
 * Icon paths for each action category — keeps the SVG logic
 * out of the render and makes new actions easy to add.
 */
const ACTION_ICON: Record<string, React.ReactNode> = {
  USER_REGISTERED:              <IconUserPlus />,
  USER_REGISTERED_AND_VERIFIED: <IconUserPlus />,
  USER_LOGIN:                   <IconLogin />,
  USER_LOGIN_VIA_OTP:           <IconLogin />,
  USER_LOGOUT:                  <IconLogout />,
  USER_PASSWORD_RESET:          <IconKey />,
  USER_PROFILE_UPDATED:         <IconPencil />,
  PROFILE_UPDATE:               <IconPencil />,
  ACCOUNT_LINKED:               <IconLink />,
  ACCOUNT_UNLINKED:             <IconUnlink />,
  ADMIN_USER_ROLE_CHANGED:      <IconShield />,
  ADMIN_USER_STATUS_CHANGED:    <IconShield />,
};



function formatAction(action: string): string {
  return ACTION_LABEL_MAP[action] ?? action.replace(/_/g, " ").toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase());
}


function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (isNaN(date.getTime())) return "—";
  return date.toLocaleDateString("en-ZA", {
    month:  "short",
    day:    "numeric",
    year:   "numeric",
    hour:   "2-digit",
    minute: "2-digit",
  });
}

function getActionIcon(action: string): React.ReactNode {
  return ACTION_ICON[action] ?? <IconActivity />;
}

//SVG Icon components
function IconUserPlus() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" />
    </svg>
  );
}
function IconLogin() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M11 16l-4-4m0 0l4-4m-4 4h14m-5 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h7a3 3 0 013 3v1" />
    </svg>
  );
}
function IconLogout() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
    </svg>
  );
}
function IconKey() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
    </svg>
  );
}
function IconPencil() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
    </svg>
  );
}
function IconLink() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
    </svg>
  );
}
function IconUnlink() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 5.636a9 9 0 010 12.728M5.636 18.364a9 9 0 010-12.728m12.728 0L5.636 18.364M18.364 5.636L5.636 18.364" />
    </svg>
  );
}
function IconShield() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  );
}
function IconActivity() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
    </svg>
  );
}

//Skeleton row — shown while loading
function SkeletonRow() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-[auto_1fr_1.8fr_1.2fr] gap-4 md:gap-6 items-start md:items-center rounded-2xl px-4 md:px-6 py-4 md:py-3 animate-pulse">
      <div className="w-10 h-10 rounded-full bg-base-300 shrink-0" />
      <div className="h-4 bg-base-300 rounded w-24" />
      <div className="space-y-2">
        <div className="h-4 bg-base-300 rounded w-48" />
        <div className="h-3 bg-base-300 rounded w-20" />
      </div>
      <div className="h-4 bg-base-300 rounded w-32" />
    </div>
  );
}





//Main page component
export default function ActivityPage() {
  const [activities, setActivities]   = useState<ActivityItem[]>([]);
  const [loading, setLoading]         = useState(true);
  const [error, setError]             = useState<string | null>(null);

  const API_BASE_URL =
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:3001";

  
  const fetchActivity = useCallback(async () => {
    setLoading(true);
    setError(null);

    // Retrieve the access token stored after login
    const token =
      typeof window !== "undefined"
        ? localStorage.getItem("accessToken")
        : null;

    if (!token) {
      setError("You must be logged in to view your activity history.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetch(`${API_BASE_URL}/api/users/activity-history?limit=20`, {
        method:  "GET",
        headers: {
          "Content-Type":  "application/json",
          Authorization:   `Bearer ${token}`,
        },
      });

      if (res.status === 401) {
        setError("Your session has expired. Please log in again.");
        setLoading(false);
        return;
      }

      if (!res.ok) {
        setError("Failed to load activity history. Please try again later.");
        setLoading(false);
        return;
      }

      const json: ApiResponse = await res.json();

      // Guard: backend wraps data in { status, data }
      if (json.status === "success" && Array.isArray(json.data)) {
        setActivities(json.data);
      } else {
        setActivities([]);
      }
    } catch {
      setError("A network error occurred. Please check your connection and try again.");
    } finally {
      setLoading(false);
    }
  }, [API_BASE_URL]);

  useEffect(() => {
    fetchActivity();
  }, [fetchActivity]);




  //Render
  return (
    <>
      {/*Mobile top nav*/}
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
        <span className="text-xl font-extrabold tracking-tight text-base-content">Activity</span>
        <div className="w-6" />
      </div>

      <div className="p-6 md:px-10 lg:px-12 py-10 w-full max-w-none">
        {/*Page header*/}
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

          {/*Column headers (desktop only)*/}
          <div className="hidden md:grid grid-cols-[auto_1fr_1.8fr_1.2fr] gap-6 items-center px-4 md:px-8 mb-4 pb-4 border-b border-base-300">
            <div className="text-2xl font-extrabold text-[#2d1c3d] w-10" />
            <div className="text-2xl font-extrabold text-[#2d1c3d]">Action</div>
            <div className="text-2xl font-extrabold text-[#2d1c3d]">Description</div>
            <div className="text-2xl font-extrabold text-[#2d1c3d]">Performed At</div>
          </div>

          {/*Loading state — skeleton rows*/}
          {loading && (
            <div className="space-y-4" aria-label="Loading activity history">
              {[...Array(4)].map((_, i) => (
                <SkeletonRow key={i} />
              ))}
            </div>
          )}

          {/*Error state*/}
          {!loading && error && (
            <div className="flex flex-col items-center justify-center py-16 gap-4" role="alert">
              <div className="w-14 h-14 rounded-full bg-error/10 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-error" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
              </div>
              <p className="text-base-content/70 font-semibold text-center max-w-sm">{error}</p>
              <button
                onClick={fetchActivity}
                className="btn btn-sm btn-outline mt-2"
              >
                Try again
              </button>
            </div>
          )}

          {/*Empty state — no activity records*/}
          {!loading && !error && activities.length === 0 && (
            <div className="flex flex-col items-center justify-center py-16 gap-4">
              <div className="w-14 h-14 rounded-full bg-base-200 flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-base-content/30" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
              </div>
              <p className="text-base-content/50 font-semibold">No activity recorded yet.</p>
              <p className="text-base-content/40 text-sm text-center max-w-xs">
                Actions like logins, profile updates, and password changes will appear here.
              </p>
            </div>
          )}

          {/*Activity list — real data*/}
          {!loading && !error && activities.length > 0 && (
            <div className="space-y-4">
              {activities.map((activity, idx) => (
                <div
                  key={activity.id}
                  className={`grid grid-cols-1 md:grid-cols-[auto_1fr_1.8fr_1.2fr] gap-4 md:gap-6 items-start md:items-center rounded-2xl px-4 md:px-6 py-4 md:py-3 transition-colors ${
                    idx % 2 === 1
                      ? "bg-base-200/50"
                      : "bg-transparent hover:bg-base-200/30"
                  }`}
                >
                  {/* Icon badge */}
                  <div className="w-10 h-10 rounded-full bg-[#1c142c] text-white flex items-center justify-center shrink-0">
                    {getActionIcon(activity.action)}
                  </div>

                  {/* Action label */}
                  <div className="min-w-0 md:col-auto">
                    <div className="md:hidden text-sm font-bold text-base-content/50 mb-1">Action</div>
                    <div className="font-extrabold text-[#2d1c3d]">
                      {formatAction(activity.action)}
                    </div>
                  </div>

                  {/* Description + badges */}
                  <div className="min-w-0 md:col-auto">
                    <div className="md:hidden text-sm font-bold text-base-content/50 mb-1">Description</div>
                    <div className="font-extrabold text-[#2d1c3d] line-clamp-2">
                      {activity.description}
                    </div>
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
                              activity.status === "ok"
                                ? "bg-success/10 text-success"
                                : "bg-error/10 text-error"
                            }`}
                          >
                            {activity.status === "ok" ? "OK" : "ERR"}
                            <span className="capitalize">
                              {activity.status === "ok" ? "Success" : "Failed"}
                            </span>
                          </span>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Timestamp */}
                  <div className="min-w-0 md:col-auto">
                    <div className="md:hidden text-sm font-bold text-base-content/50 mb-1">Performed At</div>
                    <div className="font-extrabold text-[#2d1c3d] text-sm md:text-base">
                      {formatDateTime(activity.performedAt)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
