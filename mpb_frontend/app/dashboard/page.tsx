"use client";

import React, { useEffect, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";

type DashboardUser = {
  first_name: string;
  last_name: string;
  email: string;
};

const isDashboardUser = (value: unknown): value is DashboardUser => {
  if (!value || typeof value !== "object"){ 
    return false
  };

  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.first_name === "string" &&
    typeof candidate.last_name === "string" &&
    typeof candidate.email === "string"
  );
};

export default function DashboardPage() {
  const router = useRouter();

  const [user, setUser] = useState<DashboardUser | null>(null);
  const [isLoadingLogout, setIsLoadingLogout] = useState(false);

  useEffect(() => {
    // Check local storage for auth
    const storedToken = localStorage.getItem("accessToken");
    const storedUserStr = localStorage.getItem("user");

    if (!storedToken || !storedUserStr) {
      router.push("/users/login");
      return;
    }

    try {
      const parsedUser: unknown = JSON.parse(storedUserStr);
      if (!isDashboardUser(parsedUser)) {
        router.push("/users/login");
        return;
      }
      setUser(parsedUser);
    } catch {
      router.push("/users/login");
    }
  }, [router]);

  const handleLogout = async () => {
    setIsLoadingLogout(true);
    const refreshToken = localStorage.getItem("refreshToken");

    const apiBase = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001").replace(/\/$/, "");

    try {
      if (refreshToken) {
        await fetch(`${apiBase}/api/users/logout`, {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ refreshToken }),
        });
      }
    } catch (err) {
      console.error("Logout error", err);
    } finally {
      // Clear session regardless of API success to ensure client logs out locally
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      router.push("/users/login");
    }
  };

  // Prevent render flash while checking auth
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-base-100">
        <span className="loading loading-spinner loading-lg text-primary"></span>
      </div>
    );
  }

  return (
    <>
      {/* Mobile Navbar */}
      <div className="dashboard-mobile-nav">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center text-primary-content font-bold text-sm">
            M
          </div>
          <span className="text-xl font-extrabold tracking-tight text-base-content">
            MISP.
          </span>
        </div>
        <div className="avatar">
          <div className="w-8 rounded-full">
            <Image
              src={`https://api.dicebear.com/9.x/notionists/svg?seed=${user.first_name}&backgroundColor=ffffff`}
              alt="User Avatar"
              width={32}
              height={32}
              className="w-8 h-8 rounded-full"
              unoptimized
            />
          </div>
        </div>
      </div>

      {/* Content Padding */}
      <div className="dashboard-content-pad">
        {/* Header */}
        <header className="dashboard-header flex justify-between items-start md:items-center">
          <div>
            <h1 className="text-4xl lg:text-5xl font-extrabold text-base-content mb-2 tracking-tight">
              Welcome back, {user.first_name}!
            </h1>
            <p className="text-lg text-base-content/60 font-medium">
              Here is what&apos;s happening in your municipality today.
            </p>
          </div>
          <div className="hidden md:flex items-center gap-4">
            <div className="text-right">
              <p className="font-bold text-base-content">{user.first_name} {user.last_name}</p>
              <p className="text-sm text-base-content/60">{user.email}</p>
            </div>
            <button
              onClick={handleLogout}
              disabled={isLoadingLogout}
              className="btn btn-neutral btn-sm rounded-full px-6"
            >
              {isLoadingLogout ? "..." : "Log Out"}
            </button>
          </div>
        </header>

        {/* Quick Stats Grid */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <div className="dashboard-stat-card">
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 bg-info/20 text-info rounded-2xl flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="badge badge-error badge-sm font-bold border-none text-white">Overdue</span>
            </div>
            <p className="text-base-content/60 font-bold mb-1">Current Bill</p>
            <h3 className="text-3xl font-extrabold text-base-content">R 1,450.00</h3>
          </div>

          <div className="dashboard-stat-card">
            <div className="flex justify-between items-start mb-6">
              <div className="w-12 h-12 bg-success/20 text-success rounded-2xl flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="badge bg-success/20 text-success badge-sm font-bold border-none">Active</span>
            </div>
            <p className="text-base-content/60 font-bold mb-1">Service Requests</p>
            <h3 className="text-3xl font-extrabold text-base-content">2 <span className="text-lg text-base-content/40 ml-1">Open</span></h3>
          </div>

          <div className="dashboard-stat-primary">
            <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full translate-x-8 -translate-y-8"></div>
            <div className="flex justify-between items-start mb-6 relative z-10">
              <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary-content" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </div>
            </div>
            <p className="text-primary-content/80 font-bold mb-1 relative z-10">Community Alert</p>
            <h3 className="text-xl font-extrabold leading-tight relative z-10">Water outage planned for tomorrow</h3>
          </div>
        </div>

        {/* Recent Activity / Secondary section */}
        <div className="dashboard-activity-panel mb-12">
          <h3 className="text-2xl font-extrabold text-base-content mb-6">Recent Activity</h3>
          <div className="space-y-6">
            {[
              { title: "Pothole reported", desc: "Main St. & 4th Ave", time: "2 hours ago", status: "In Progress" },
              { title: "Payment received", desc: "Thank you for your June payment", time: "3 days ago", status: "Completed" },
              { title: "Account registered", desc: "Successfully completed citizen profile", time: "1 week ago", status: "Completed" }
            ].map((item, i) => (
              <div key={i} className="dashboard-activity-item">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-base-200 rounded-xl flex items-center justify-center shadow-inner">
                    {/* Placeholder Icon */}
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-base-content/60" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div>
                    <p className="font-bold text-base-content text-lg">{item.title}</p>
                    <p className="text-sm font-medium text-base-content/60">{item.desc}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-base-content/50 mb-1">{item.time}</p>
                  <span className={`text-xs font-bold px-3 py-1 rounded-full ${item.status === "Completed" ? 'bg-success/20 text-success' : 'bg-warning/20 text-warning'}`}>{item.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Mobile Logout Button (Visible only on small screens) */}
        <div className="md:hidden flex flex-col gap-2 items-center text-center p-6 bg-base-200 rounded-3xl">
          <div className="w-16 h-16 rounded-full mb-2 bg-base-300 overflow-hidden border-4 border-base-100 shadow-sm">
            <Image
              src={`https://api.dicebear.com/9.x/notionists/svg?seed=${user.first_name}&backgroundColor=ffffff`}
              alt="Avatar"
              width={64}
              height={64}
              className="w-16 h-16 rounded-full"
              unoptimized
            />
          </div>
          <p className="font-bold text-lg text-base-content">{user.first_name} {user.last_name}</p>
          <p className="text-sm text-base-content/60 mb-4">{user.email}</p>

          <button
            onClick={handleLogout}
            disabled={isLoadingLogout}
            className="btn btn-block btn-neutral rounded-full font-bold"
          >
            {isLoadingLogout ? "..." : "Log Out Securely"}
          </button>
        </div>

      </div>
    </>
  );
}
