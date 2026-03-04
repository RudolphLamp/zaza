"use client";

import Link from "next/link";
import React, { useEffect, useState } from "react";

export default function ProfilePage() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [homeAddress, setHomeAddress] = useState("");

  useEffect(() => {
    const storedUserStr = localStorage.getItem("user");
    if (storedUserStr) {
      try {
        const user = JSON.parse(storedUserStr);
        if (user.first_name) setFirstName(user.first_name);
        if (user.last_name) setLastName(user.last_name);
        if (user.email) setEmail(user.email);
        if (user.phone_number) setPhoneNumber(user.phone_number);
        if (user.home_address) setHomeAddress(user.home_address);
      } catch (err) {
        console.error("Failed to parse user session", err);
      }
    }
  }, []);

  return (
    <>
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
            {/* Username Header */}
            <div className="mb-8">
              <h2 className="text-3xl font-extrabold text-base-content">
                {firstName || lastName ? `${firstName} ${lastName}` : "User Profile"}
              </h2>
            </div>

            {/* Details Form */}
            <form className="space-y-6">
              <h3 className="text-2xl font-bold text-base-content mb-4">Details</h3>

              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-base-content/80 px-1">Name</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="input bg-base-200 border-none w-full rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-base-content px-6 font-bold h-14 shadow-inner"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-base-content/80 px-1">Surname</label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="input bg-base-200 border-none w-full rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-base-content px-6 font-bold h-14 shadow-inner"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-base-content/80 px-1">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input bg-base-200 border-none w-full rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-base-content px-6 font-bold h-14 shadow-inner"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-base-content/80 px-1">Number</label>
                  <input
                    type="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    className="input bg-base-200 border-none w-full rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-base-content px-6 font-bold h-14 shadow-inner"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-base-content/80 px-1">Address</label>
                <input
                  type="text"
                  value={homeAddress}
                  onChange={(e) => setHomeAddress(e.target.value)}
                  className="input bg-base-200 border-none w-full rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-base-content px-6 font-bold h-14 shadow-inner"
                />
              </div>
              <p className="text-xs text-base-content/50 px-2 font-medium mt-1">Verified primary location</p>

              <div className="space-y-2">
                <label className="text-sm font-bold text-base-content/80 px-1">Address 2</label>
                <input
                  type="text"
                  className="input bg-base-200 border-none w-full rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-base-content px-6 font-bold h-14 shadow-inner"
                />
              </div>

              <div className="flex items-center gap-2">
                <button type="button" className="text-primary font-bold flex items-center gap-1">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  Add Address
                </button>
                <input
                  type="text"
                  placeholder=""
                  className="input bg-base-200 border-none w-full rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-base-content px-6 font-bold h-14 shadow-inner"
                />
              </div>

              <h3 className="text-2xl font-bold text-base-content mt-8 mb-4">Preferences</h3>

              <div className="grid md:grid-cols-2 gap-8">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-base-content/80 px-1">Theme</label>
                  <input
                    type="text"
                    className="input bg-base-200 border-none w-full rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-base-content px-6 font-bold h-14 shadow-inner"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-base-content/80 px-1">Language</label>
                  <input
                    type="text"
                    className="input bg-base-200 border-none w-full rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-base-content px-6 font-bold h-14 shadow-inner"
                  />
                </div>
              </div>
              {/* Once this button is pressed, the values in the form need to be checked for changes. If changes, then send req. */}
              <div className="pt-6 border-t border-base-200 flex justify-center">
                <button type="submit" className="btn btn-error text-error-content rounded-full px-8 h-12 font-bold shadow-sm">
                  Confirm All
                </button>
              </div>
            </form>
          </div>
        </div>
    </>
  );
}
