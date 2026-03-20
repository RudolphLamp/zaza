"use client";

import Link from "next/link";
import React from "react";

type UserRow = {
  userId: string;
  fullName: string;
  email: string;
  southAfricanId: string;
  role: "Admin" | "Artisan" | "Resident" | "Worker";
  status: "Active" | "Pending" | "Suspended";
  createdAt: string;
  lastLogin: string;
};

// This page will fetch the users first later
export default function AdminPortalPage() {
  // Replace with real data from your API later
  const users: UserRow[] = [
    {
      userId: "USR-0001",
      fullName: "Anele Khumalo",
      email: "anele.khumalo@misp.local",
      southAfricanId: "9003155219086",
      role: "Admin",
      status: "Active",
      createdAt: "2025-04-18",
      lastLogin: "2026-03-19 14:31",
    },
    {
      userId: "USR-0002",
      fullName: "Lerato Dlamini",
      email: "lerato.dlamini@misp.local",
      southAfricanId: "9408215321083",
      role: "Artisan",
      status: "Active",
      createdAt: "2025-06-02",
      lastLogin: "2026-03-20 08:12",
    },
    {
      userId: "USR-0003",
      fullName: "Thabo Ndlovu",
      email: "thabo.ndlovu@misp.local",
      southAfricanId: "8801295113081",
      role: "Worker",
      status: "Pending",
      createdAt: "2026-01-09",
      lastLogin: "Never",
    },
    {
      userId: "USR-0004",
      fullName: "Nokuthula Mokoena",
      email: "nokuthula.mokoena@misp.local",
      southAfricanId: "9207045342088",
      role: "Resident",
      status: "Suspended",
      createdAt: "2025-02-12",
      lastLogin: "2026-02-28 17:46",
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
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
        </Link>
        <span className="text-xl font-extrabold tracking-tight text-base-content">
          User Management
        </span>
        <div className="w-6" />
      </div>

      {/* Page padding */}
      <div className="profile-content-pad">
        {/* Header */}
        <header className="mb-8 lg:mb-10">
          <h1 className="text-4xl md:text-5xl font-extrabold text-base-content mb-2 tracking-tight">
            User and Role Management
          </h1>
          <p className="text-lg text-base-content/60 font-medium">
            Manage users, ID records, and assigned platform permissions.
          </p>
        </header>

        {/* Workspace Card */}
        <section className="bg-base-100 border border-base-300 rounded-[2.5rem] py-6 px-3 md:py-10 md:px-6 shadow-sm w-full max-w-6xl">
          <div className="mb-6 px-3 md:px-4">
            <h2 className="text-2xl md:text-3xl font-extrabold text-base-content tracking-tight">
              Registered Users
            </h2>
            <p className="text-sm md:text-base text-base-content/60 font-medium mt-1">
              Snapshot of user identity, role assignment, and account activity.
            </p>
          </div>

          <div className="overflow-x-auto rounded-3xl border border-base-300">
            <table className="table table-zebra w-full text-sm md:text-base">
              <thead className="bg-base-200/70 text-base-content">
                <tr>
                  <th className="font-extrabold">Name</th>
                  <th className="font-extrabold">Email</th>
                  <th className="font-extrabold">User / SA ID</th>
                  <th className="font-extrabold">Role</th>
                  <th className="font-extrabold">Status</th>
                  <th className="font-extrabold">Created</th>
                  <th className="font-extrabold">Last Login</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.userId}>
                    <td>
                      <div className="font-bold text-base-content">{user.fullName}</div>
                    </td>
                    <td className="font-medium text-base-content/80">{user.email}</td>
                    <td>
                      <div className="font-semibold text-base-content">{user.userId}</div>
                      <div className="text-xs md:text-sm text-base-content/60">{user.southAfricanId}</div>
                    </td>
                    <td>
                      <span className="badge badge-ghost badge-md font-bold">{user.role}</span>
                    </td>
                    <td>
                      <span
                        className={`badge badge-md font-bold ${
                          user.status === "Active"
                            ? "badge-success"
                            : user.status === "Pending"
                              ? "badge-warning"
                              : "badge-error"
                        }`}
                      >
                        {user.status}
                      </span>
                    </td>
                    <td className="font-medium text-base-content/80">{user.createdAt}</td>
                    <td className="font-medium text-base-content/80">{user.lastLogin}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </>
  );
}
