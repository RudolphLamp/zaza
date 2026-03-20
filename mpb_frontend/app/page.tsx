"use client";

import Link from "next/link";
import React from "react";

export default function HomePage() {
  return (
    <div className="home-wrapper">
      <nav className="home-nav">
        <div className="flex-1">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-content font-bold text-xl">
              M
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-base-content">MISP.</span>
          </div>
        </div>
        <div className="flex-none gap-2 md:gap-4 items-center">
          <Link href="/users/login" className="btn btn-ghost font-bold text-base-content hover:bg-base-200">
            Log In
          </Link>
          <Link href="/users/register" className="btn btn-neutral text-neutral-content rounded-full px-6 font-bold">
            Sign Up
          </Link>
        </div>
      </nav>

      <main className="home-hero">
        <div className="inline-block bg-primary/10 text-primary font-bold px-6 py-2 rounded-full mb-8 text-sm">
          Secure Citizen Portal
        </div>

        <h1 className="home-title">
          Empowering
          <span className="text-primary"> Residents</span>,
          <br /> Elevating Services.
        </h1>

        <p className="home-subtitle">
          Your centralized municipal identity to manage utility bills, report neighborhood faults, and stay informed on community notices.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
          <Link href="/users/register" className="btn btn-lg btn-primary rounded-full px-12 h-16 text-xl font-bold">
            Get Started
          </Link>
          <Link
            href="/users/login"
            className="btn btn-lg btn-outline border-2 border-neutral text-neutral hover:bg-neutral hover:text-neutral-content rounded-full px-12 h-16 text-xl font-bold"
          >
            Portal Login
          </Link>
        </div>

        <div className="home-features-grid">
          <div className="home-feature-card">
            <div className="home-feature-icon">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-base-content mb-3">Billing System</h3>
            <p className="text-base-content/70 font-medium leading-relaxed">View your statement, track historical usage, and manage utility payments directly from your phone or desktop.</p>
          </div>

          <div className="home-feature-card-primary">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full translate-x-12 -translate-y-12" />

            <div className="home-feature-icon-primary">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-primary-content" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold mb-3 relative z-10">Report Faults</h3>
            <p className="text-primary-content/90 font-medium leading-relaxed relative z-10">Snap a picture of a pothole, broken streetlight, or burst pipe and log a service request directly with the municipality.</p>
          </div>

          <div className="home-feature-card">
            <div className="home-feature-icon">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-7 w-7 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
              </svg>
            </div>
            <h3 className="text-2xl font-bold text-base-content mb-3">Community Board</h3>
            <p className="text-base-content/70 font-medium leading-relaxed">Stay updated with instant push notifications about planned power outages, water maintenance, and townhall events.</p>
          </div>
        </div>
      </main>

      <footer className="py-8 text-center text-base-content/50 font-medium mt-12">
        <p>© 2026 Municipal Interactive Service Portal. All rights reserved.</p>
      </footer>
    </div>
  );
}
