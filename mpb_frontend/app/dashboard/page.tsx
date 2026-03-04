import Link from "next/link";
import React from "react";

export default function DashboardPage() {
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
            <Link href="/dashboard" className="dashboard-nav-link-active">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012-2h-2a2 2 0 01-2-2v-2z" />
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
            <Link href="/users/profile" className="dashboard-nav-link">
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
              <img src={`https://api.dicebear.com/9.x/notionists/svg?seed=Alice&backgroundColor=ffffff`} alt="User Avatar" />
            </div>
          </div>
        </div>

        {/* Content Padding */}
        <div className="dashboard-content-pad">
          {/* Header */}
          <header className="dashboard-header">
            <div>
              <h1 className="text-4xl lg:text-5xl font-extrabold text-base-content mb-2 tracking-tight">
                Welcome back, Alice!
              </h1>
              <p className="text-lg text-base-content/60 font-medium">
                Here is what's happening in your municipality today.
              </p>
            </div>
            <button className="btn btn-primary text-primary-content border-none rounded-full px-8 shadow-sm">
              + New Request
            </button>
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
          <div className="dashboard-activity-panel">
            <h3 className="text-2xl font-extrabold text-base-content mb-6">Recent Activity</h3>
            <div className="space-y-6">
              {[
                { title: "Pothole reported", desc: "Main St. & 4th Ave", time: "2 hours ago", icon: "🚧", status: "In Progress" },
                { title: "Payment received", desc: "Thank you for your June payment", time: "3 days ago", icon: "💰", status: "Completed" },
                { title: "Account registered", desc: "Successfully completed citizen profile", time: "1 week ago", icon: "✅", status: "Completed" }
              ].map((item, i) => (
                <div key={i} className="dashboard-activity-item">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-base-200 rounded-xl flex items-center justify-center text-xl shadow-inner">
                      {item.icon}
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
        </div>
      </main>
    </div>
  );
}
