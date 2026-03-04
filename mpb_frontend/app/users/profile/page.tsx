import Link from "next/link";
import React from "react";

export default function ProfilePage() {
  return (
    <div className="dashboard-wrapper">
      {/* Sidebar Navigation */}
      <aside className="dashboard-sidebar">
        <div className="p-8">
          {/* Logo Assembly */}
          <div className="flex items-center gap-3 mb-12">
            <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-content font-bold text-xl">
              M
            </div>
            <span className="text-2xl font-extrabold tracking-tight text-base-content">
              MISP.
            </span>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-4">
            <Link href="/dashboard" className="dashboard-nav-link">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
              Dashboard
            </Link>
            <Link href="#" className="dashboard-nav-link">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              My Bills
            </Link>
            <Link href="#" className="dashboard-nav-link">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
              Report Issue
            </Link>
            <Link href="/users/profile" className="dashboard-nav-link-active">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              Profile
            </Link>
          </nav>
        </div>

        {/* User Quick Info */}
        <div className="p-8 border-t border-base-200">
          <Link href="/users/login" className="flex items-center gap-4 hover:opacity-80 transition-opacity">
            <div className="avatar">
              <div className="w-12 rounded-full border-2 border-base-200">
                <img src={`https://api.dicebear.com/9.x/notionists/svg?seed=Alice&backgroundColor=ffffff`} alt="User Avatar" />
              </div>
            </div>
            <div>
              <p className="font-bold text-base-content">Alice Doe</p>
              <p className="text-xs font-bold text-base-content/50">Log out</p>
            </div>
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="dashboard-main">
        {/* Mobile Navbar */}
        <div className="dashboard-mobile-nav">
          <Link href="/dashboard" className="flex items-center gap-3">
             <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-base-content" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
              </svg>
          </Link>
          <span className="text-xl font-extrabold tracking-tight text-base-content">
            Profile Setup
          </span>
          <div className="w-6"></div> {/* Spacer for centering */}
        </div>

        {/* Content Padding */}
        <div className="profile-content-pad">
          {/* Header */}
          <header className="mb-10 lg:mb-14">
            <h1 className="text-4xl md:text-5xl font-extrabold text-base-content mb-2 tracking-tight">
              Personal Information
            </h1>
            <p className="text-lg text-base-content/60 font-medium">
              Manage your profile details and settings.
            </p>
          </header>

          <div className="profile-card">
            {/* Avatar Section */}
            <div className="flex flex-col md:flex-row items-center gap-8 mb-12">
              <div className="relative">
                <div className="avatar">
                  <div className="w-32 rounded-full border-4 border-base-100 shadow-xl">
                    <img src={`https://api.dicebear.com/9.x/notionists/svg?seed=Alice&backgroundColor=ffffff`} alt="Avatar" />
                  </div>
                </div>
                <button className="absolute bottom-0 right-0 w-10 h-10 bg-primary text-primary-content rounded-full flex items-center justify-center shadow-lg border-2 border-base-100 transition-colors hover:brightness-90">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </button>
              </div>
              <div className="text-center md:text-left">
                <h2 className="text-2xl font-extrabold text-base-content mb-1">Alice Doe</h2>
                <p className="text-base-content/60 font-bold mb-4">Resident ID: 1948-AB2-9</p>
                <button className="btn btn-sm btn-outline border-2 border-base-300 text-base-content/80 hover:bg-base-200 rounded-full px-6 font-bold">
                  Delete Avatar
                </button>
              </div>
            </div>

            {/* Form */}
            <form className="space-y-8">
              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-base-content/80 px-1">First Name</label>
                  <input
                    type="text"
                    defaultValue="Alice"
                    className="input bg-base-200 border-none w-full rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-base-content px-6 font-bold h-14 shadow-inner"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-base-content/80 px-1">Last Name</label>
                  <input
                    type="text"
                    defaultValue="Doe"
                    className="input bg-base-200 border-none w-full rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-base-content px-6 font-bold h-14 shadow-inner"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-base-content/80 px-1">Email Address</label>
                <div className="relative">
                  <input
                    type="email"
                    defaultValue="alice.doe@misp.co.za"
                    disabled
                    className="input bg-base-200 bg-opacity-60 border-none w-full rounded-2xl focus:outline-none text-base-content/70 px-6 font-bold h-14 shadow-inner pr-12 cursor-not-allowed"
                  />
                  <div className="absolute right-4 top-1/2 -translate-y-1/2 text-success">
                     <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                </div>
                <p className="text-xs text-base-content/50 px-2 font-medium mt-1">Verified primary email address</p>
              </div>

               <div className="space-y-2">
                <label className="text-sm font-bold text-base-content/80 px-1">Physical Address</label>
                <textarea
                  className="textarea bg-base-200 border-none w-full rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-base-content px-6 py-4 font-bold min-h-32 shadow-inner leading-relaxed"
                  defaultValue="42 Oak Street&#10;Waterkloof&#10;Pretoria&#10;0181"
                ></textarea>
              </div>

              <div className="pt-6 border-t border-base-200 flex flex-col sm:flex-row gap-4 justify-end">
                <button type="button" className="btn btn-outline border-2 border-base-300 text-base-content hover:bg-base-200 rounded-full px-8 h-12 font-bold shadow-sm">
                  Cancel
                </button>
                <button type="button" className="btn btn-neutral text-neutral-content border-none rounded-full px-8 h-12 font-bold shadow-sm">
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
