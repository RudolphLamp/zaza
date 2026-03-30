"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AlertTriangle, ClipboardList, LayoutDashboard } from "lucide-react";

export default function Sidebar({
  activePath,
}: {
  activePath?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const currentPath = activePath ?? pathname;
  
  const [user, setUser] = useState<any>(null);
  const [roles, setRoles] = useState<string[]>([]);
  const [isLoadingLogout, setIsLoadingLogout] = useState(false);

  useEffect(() => {
    // Attempt to pull current user out of storage silently.
    const storedUserStr = localStorage.getItem("user");
    const storedRolesStr = localStorage.getItem("roles");
    if (storedUserStr) {
      try {
        setUser(JSON.parse(storedUserStr));
        if (storedRolesStr) {
          setRoles(JSON.parse(storedRolesStr));
        }
      } catch {
        // Safe fail
      }
    }
  }, []);

  const handleLogout = async (e: React.MouseEvent) => {
    e.preventDefault(); // Stop Link from redirecting prematurely
    setIsLoadingLogout(true);
    
    const refreshToken = localStorage.getItem("refreshToken");

    try {
      if (refreshToken) {
        await fetch("http://localhost:3001/api/users/logout", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ refreshToken }),
        });
      }
    } catch (err) {
      console.error("Sidebar Logout error", err);
    } finally {
      // Clear session regardless of API success to ensure client logs out locally
      localStorage.removeItem("accessToken");
      localStorage.removeItem("refreshToken");
      localStorage.removeItem("user");
      router.push("/users/login");
    }
  };

  const sections = [
    {
      id: "user",
      title: "USER",
      links: [
        { 
          label: "Dashboard", 
          href: "/dashboard", 
          icon: (
            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-6 h-6">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6A2.25 2.25 0 016 3.75h2.25A2.25 2.25 0 0110.5 6v2.25a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25V6zM3.75 15.75A2.25 2.25 0 016 13.5h2.25a2.25 2.25 0 012.25 2.25V18a2.25 2.25 0 01-2.25 2.25H6a2.25 2.25 0 01-2.25-2.25v-2.25zM13.5 6a2.25 2.25 0 012.25-2.25H18A2.25 2.25 0 0120.25 6v2.25A2.25 2.25 0 0118 10.5h-2.25a2.25 2.25 0 01-2.25-2.25V6zM13.5 15.75a2.25 2.25 0 012.25-2.25H18a2.25 2.25 0 012.25 2.25V18A2.25 2.25 0 0118 20.25h-2.25a2.25 2.25 0 01-2.25-2.25v-2.25z" />
            </svg>
          ) 
        },
        { 
          label: "My Bills", 
          href: "/users/bills", 
          icon: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          ) 
        },
        { 
          label: "Report Issue", 
          href: "/users/report", 
          icon: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
          ) 
        },
        { 
          label: "Profile", 
          href: "/users/profile", 
          icon: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          ) 
        },
        {
          label: "Linked Accounts",
          href: "/users/linked-accounts",
          icon: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 5.636a4 4 0 010 5.657l-1.414 1.414a4 4 0 01-5.657 0M5.636 18.364a4 4 0 010-5.657l1.414-1.414a4 4 0 015.657 0M8.5 15.5l7-7" />
            </svg>
          )
        },
        { 
          label: "Devices", 
          href: "/users/devices", 
          icon: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
            </svg>
          ) 
        },
        { 
          label: "History", 
          href: "/users/history", 
          icon: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          ) 
        },
      ]
    },
    {
      id: "accounts",
      title: "ACCOUNTS",
      links: [
        { 
          label: "Accounts Dashboard", 
          href: "/accounts/dashboard", 
          icon: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          ) 
        },
        { 
          label: "Accounts Balances", 
          href: "/accounts/balances", 
          icon: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
            </svg>
          ) 
        },
        { 
          label: "Account Disputes", 
          href: "/accounts/disputes", 
          icon: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          ) 
        },
        { 
          label: "Statements", 
          href: "/accounts/statements", 
          icon: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          ) 
        },
        { 
          label: "Payments", 
          href: "/accounts/payments", 
          icon: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
          ) 
        },
      ]
    },
    {
      id: "fieldops",
      title: "Field Ops",
      links: [
        { 
          label: "Faults", 
          href: "/fieldops/faults", 
          icon: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          ) 
        },
        { 
          label: "Equipment", 
          href: "/fieldops/equipment", 
          icon: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
            </svg>
          ) 
        },
      ]
    },
    {
      id: "dispatch",
      title: "Dispatch",
      links: [
        { label: "Dispatch Dashboard", href: "/dispatch", icon: <LayoutDashboard className="h-6 w-6" /> },
        { label: "Logged Faults", href: "/dispatch/loggedFaults", icon: <AlertTriangle className="h-6 w-6" /> },
        { label: "Work Orders", href: "/dispatch/WorkOrders", icon: <ClipboardList className="h-6 w-6" /> },
      ]
    },
    {
      id: "services",
      title: "Services",
      links: [
        { 
          label: "Services", 
          href: "/services", 
          icon: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
            </svg>
          ) 
        },
      ]
    },
    {
      id: "admin",
      title: "Admin",
      links: [
        { 
          label: "Administrative", 
          href: "/admin", 
          icon: (
            <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4" />
            </svg>
          ) 
        },
      ]
    },
  ];

  const visibleSections = sections.filter((section) => {
    // Everyone sees USER and ACCOUNTS
    if (section.id === "user" || section.id === "accounts") return true;

    // Admin section is ONLY for Admin role
    if (section.id === "admin") return roles.includes("Admin");

    // Admin role sees all other functional sections (Field Ops, Services, Dispatch)
    if (roles.includes("Admin")) return true;

    // Role-specific mappings from sketch
    if (section.id === "fieldops") {
      return roles.includes("Worker");
    }
    if (section.id === "services") {
      return roles.includes("Worker") || roles.includes("Artisan");
    }
    if (section.id === "dispatch") {
      return roles.includes("Artisan");
    }

    return false;
  });

  return (
    <aside className="dashboard-sidebar flex flex-col h-full bg-base-100 border-r border-base-200">
      <div className="p-8 flex-1 overflow-y-auto custom-scrollbar">
        {/* Logo Assembly */}
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 bg-primary rounded-full flex items-center justify-center text-primary-content font-bold text-xl">
            M
          </div>
          <span className="text-2xl font-extrabold tracking-tight text-base-content">
            MISP.
          </span>
        </div>

        {/* DaisyUI Menu */}
        <ul className="menu menu-md w-full p-0 gap-2">
          {visibleSections.map((section, sIdx) => (
            <li key={sIdx}>
              <details open={sIdx === 0}>
                <summary className="text-base-content/50 font-bold uppercase text-xs tracking-widest hover:bg-transparent px-2">
                  {section.title}
                </summary>
                <ul className="mt-1 ml-0 pl-0 before:hidden">
                  {section.links.map((link, lIdx) => (
                    <li key={lIdx} className="mb-1">
                      <Link
                        href={link.href}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all ${
                          currentPath === link.href
                            ? "bg-primary text-primary-content shadow-md shadow-primary/20"
                            : "text-base-content/70 hover:bg-base-200"
                        }`}
                      >
                        <span className="shrink-0">{link.icon}</span>
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
              {sIdx < sections.length - 1 && <div className="h-px bg-base-200 my-2 opacity-50" />}
            </li>
          ))}
        </ul>
      </div>

      {/* User Quick Info */}
      {user && (
        <div className="p-8 border-t border-base-200 bg-base-100/50 backdrop-blur-sm">
          <Link
            href="/users/login"
            onClick={handleLogout}
            className={`flex items-center gap-4 hover:opacity-80 transition-opacity ${isLoadingLogout ? 'opacity-50 pointer-events-none' : ''}`}
          >
            <div className="avatar">
              <div className="w-12 rounded-full border-2 border-primary/20 bg-base-300">
                <img
                  src={`https://api.dicebear.com/9.x/notionists/svg?seed=${user.first_name}&backgroundColor=ffffff`}
                  alt="User Avatar"
                />
              </div>
            </div>
            <div>
              <p className="font-bold text-base-content leading-tight line-clamp-1">{user.first_name} {user.last_name}</p>
              <p className="text-xs font-bold text-base-content/40 hover:text-error transition-colors mt-0.5">
                {isLoadingLogout ? "Logging out..." : "Log out"}
              </p>
            </div>
          </Link>
        </div>
      )}

      <style jsx>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e5e7eb;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #d1d5db;
        }
        :global([data-theme='dark']) .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #374151;
        }
      `}</style>
    </aside>
  );
}
