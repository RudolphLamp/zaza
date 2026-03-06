"use client";

import Link from "next/link";
import React from "react";
import Sidebar from "../components/Sidebar";

type UserRow = {
  id: number;
  username: string;
  idNo: string;
  permissions: string;
};

// This page will fetch the users first later
export default function AdminPortalPage() {
  // Replace with real data from your API later
  const users: UserRow[] = [
    { id: 1, username: "User23442", idNo: "1212931463468", permissions: "Artisan, Admin" },
    { id: 2, username: "User23232", idNo: "1212931463468", permissions: "Resident, Worker" },
  ];

  return (
    <div className="dashboard-wrapper">
      <Sidebar activePath="/users/admin" />

      <main className="dashboard-main">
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
            Administration Portal
          </span>
          <div className="w-6" />
        </div>

        {/* Page padding */}
        <div className="profile-content-pad">
          {/* Header */}
          <header className="mb-8 lg:mb-10">
            <h1 className="text-4xl md:text-5xl font-extrabold text-base-content mb-2 tracking-tight">
              Administration Portal
            </h1>
          </header>

          {/* Big Card */}
          <section className="bg-base-100 border border-base-300 rounded-[2.5rem] py-6 px-3 md:py-10 md:px-6 shadow-sm w-[1050px] mx-auto">
            {/* Table header (4 columns) */}
            <div className="grid grid-cols-[1fr_240px_260px_140px] gap-4 items-center px-2 md:px-4">
              <div className="text-2xl font-extrabold text-base-content text-center md:text-left">
                User
              </div>
              <div className="text-2xl font-extrabold text-base-content text-center">
                ID No.
              </div>
              <div className="text-2xl font-extrabold text-base-content text-center md:text-left">
                Permissions
              </div>
              <div className="text-2xl font-extrabold text-base-content text-center">
                {/* action column */}
              </div>
            </div>

            <div className="mt-4 space-y-4">
              {users.map((u, idx) => (
                <div
                  key={u.id}
                  className={`grid grid-cols-[1fr_240px_260px_140px] gap-4 items-center rounded-full px-2 md:px-4 py-3 ${
                    idx === 1 ? "bg-base-200/60" : "bg-transparent"
                  }`}
                >
                  {/* User cell with number bubble */}
                  <div className="flex items-center gap-4">
                    <div className="w-9 h-9 rounded-full bg-neutral text-neutral-content flex items-center justify-center font-extrabold">
                      {u.id}
                    </div>
                    <div className="font-extrabold text-base-content">{u.username}</div>
                  </div>

                  <div className="text-center font-bold text-base-content">{u.idNo}</div>
                  <div className="font-bold text-base-content">{u.permissions}</div>

                  <div className="flex justify-center">
                    <button
                      type="button"
                      className="btn btn-error btn-sm rounded-full px-6 font-extrabold"
                      onClick={() => {
                        // TODO: call API to change permissions / role
                        console.log("Change user:", u.id);
                      }}
                    >
                      Change
                    </button>
                  </div>
                </div>
              ))}

              {/* Placeholder rows */}
              <div className="h-12 rounded-full bg-base-200/50" />
              <div className="h-12 rounded-full bg-base-200/50" />
              <div className="h-12 rounded-full bg-base-200/50" />
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}