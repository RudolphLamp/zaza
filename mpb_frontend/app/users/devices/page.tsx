"use client";
import Link from "next/link";
import React from "react";

type Device = {
  id: number;
  name: string;
  date: string; // dd/mm/yyyy
  time: string; // hh:mm
};
// This page needs to fetch the devices/sessions 1st
export default function DevicesPage() {
  // Replace with real data from your API later
  const devices: Device[] = [
    { id: 1, name: "Chrome on SAMSUNG S24232", date: "27/02/2025", time: "13:23" },
    { id: 2, name: "Chrome on SAMSUNG S24232", date: "22/12/2024", time: "11:43" },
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
          <span className="text-xl font-extrabold tracking-tight text-base-content">Devices</span>
          <div className="w-6" />
        </div>

        {/* Page padding */}
        <div className="profile-content-pad">
          {/* Header */}
          <header className="mb-8 lg:mb-10">
            <h1 className="text-4xl md:text-5xl font-extrabold text-base-content mb-2 tracking-tight">
              Devices
            </h1>
          </header>

          {/* Big Card */}
          <section className="bg-base-100 border border-base-300 rounded-[2.5rem] p-6 md:p-10 shadow-sm">
            {/* Table header */}
            <div className="grid grid-cols-[1fr_140px_110px_110px] gap-4 items-center px-2 md:px-4">
              <div className="text-2xl font-extrabold text-base-content text-center md:text-left">
                Name
              </div>
              <div className="text-2xl font-extrabold text-base-content text-center">
                Date
              </div>
              <div className="text-2xl font-extrabold text-base-content text-center">
                Time
              </div>
              <div className="text-2xl font-extrabold text-base-content text-center">
                {/* action column */}
              </div>
            </div>

            <div className="mt-4 space-y-4">
              {devices.map((d, idx) => (
                <div
                  key={d.id}
                  className={`grid grid-cols-[1fr_140px_110px_110px] gap-4 items-center rounded-full px-2 md:px-4 py-3 ${
                    idx === 1 ? "bg-base-200/60" : "bg-transparent"
                  }`}
                >
                  {/* Name cell with number bubble */}
                  <div className="flex items-center gap-4">
                    <div className="w-9 h-9 rounded-full bg-neutral text-neutral-content flex items-center justify-center font-extrabold">
                      {d.id}
                    </div>
                    <div className="font-extrabold text-base-content">{d.name}</div>
                  </div>

                  <div className="text-center font-bold text-base-content">{d.date}</div>
                  <div className="text-center font-bold text-base-content">{d.time}</div>

                  <div className="flex justify-center">
                    <button
                      type="button"
                      className="btn btn-error btn-sm rounded-full px-6 font-extrabold"
                      onClick={() => {
                        // TODO: call API to log out this device/session
                        console.log("Logout device:", d.id);
                      }}
                    >
                      Logout
                    </button>
                  </div>
                </div>
              ))}

              {/* Placeholder rows (like the wireframe grey bars) */}
              <div className="h-12 rounded-full bg-base-200/50" />
              <div className="h-12 rounded-full bg-base-200/50" />
              <div className="h-12 rounded-full bg-base-200/50" />
            </div>
          </section>
        </div>
    </>
  );
}