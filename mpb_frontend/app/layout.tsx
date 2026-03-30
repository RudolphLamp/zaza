"use client";

import React from "react";
import { Geist, Geist_Mono } from "next/font/google";
import { usePathname } from "next/navigation";
import "./globals.css";
import Sidebar from "./users/components/Sidebar";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const pathname = usePathname();

  // Define routes that should NOT have the sidebar
  const noSidebarRoutes = [
    "/",
    "/users/login",
    "/users/register",
    "/users/reset-password",
    "/users/otp",
    "/users/reset-password/confirm-new-pass",
  ];

  const showSidebar = !noSidebarRoutes.includes(pathname);

  return (
    <html lang="en" data-theme="light">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {!showSidebar ? (
          children
        ) : (
          <div className="dashboard-wrapper relative">
            <Sidebar />
            <main className="dashboard-main">
              {children}
            </main>
          </div>
        )}
      </body>
    </html>
  );
}
