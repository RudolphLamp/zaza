"use client";

import Link from "next/link";
import React, { useState, useEffect } from "react";

type Account = {
  id: string;
  name: string;
};

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [isAdding, setIsAdding] = useState(false);
  const [newAccountName, setNewAccountName] = useState("");
  const [isLoading, setIsLoading] = useState(true);

  // Fetch accounts on mount
  useEffect(() => {
    fetchAccounts();
  }, []);

  const fetchAccounts = async () => {
    try {
      const res = await fetch("http://localhost:3001/api/accounts");
      if (res.ok) {
        const data = await res.json();
        setAccounts(data);
      }
    } catch (err) {
      console.error("Failed to fetch accounts", err);
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newAccountName.trim()) return;

    try {
      const res = await fetch("http://localhost:3001/api/accounts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newAccountName.trim() }),
      });
      
      if (res.ok) {
        const data = await res.json();
        // Optimistically add to list using new ID, or re-fetch complete list
        await fetchAccounts();
        setNewAccountName("");
        setIsAdding(false);
      }
    } catch (err) {
      console.error("Failed to create account", err);
    }
  };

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
            Accounts
          </span>
          <div className="w-6"></div> {/* Spacer */}
        </div>

        {/* Content Viewport */}
        <div className="flex-1 overflow-y-auto w-full">
          {/* Header Layout mimicking the Mockup */}
          <header className="w-full flex justify-center py-6 border-b border-base-200 bg-base-100">
             <h1 className="text-3xl font-extrabold text-base-content">
               Account Management
             </h1>
          </header>

          <div className="px-6 py-8 max-w-5xl mx-auto flex flex-col items-center">
            
            {/* Add Account Centered Button / Form */}
            {!isAdding ? (
              <button 
                onClick={() => setIsAdding(true)}
                className="flex items-center gap-2 mb-10 hover:opacity-80 transition-opacity"
              >
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-8 h-8 text-base-content">
                  <path fillRule="evenodd" d="M12 2.25c-5.385 0-9.75 4.365-9.75 9.75s4.365 9.75 9.75 9.75 9.75-4.365 9.75-9.75S17.385 2.25 12 2.25zM12.75 9a.75.75 0 00-1.5 0v2.25H9a.75.75 0 000 1.5h2.25V15a.75.75 0 001.5 0v-2.25H15a.75.75 0 000-1.5h-2.25V9z" clipRule="evenodd" />
                </svg>
                <h2 className="text-2xl font-extrabold mt-1 text-base-content">Add Account</h2>
              </button>
            ) : (
              <form onSubmit={handleAddAccount} className="w-full max-w-md mb-10 bg-base-200 p-6 rounded-[2rem] shadow-sm">
                <h3 className="text-xl font-bold mb-4 text-base-content">Create a New Account</h3>
                <input 
                  type="text" 
                  value={newAccountName}
                  onChange={(e) => setNewAccountName(e.target.value)}
                  placeholder="e.g. Water & Lights"
                  className="input w-full bg-base-100 border-none rounded-xl focus:ring-2 focus:ring-primary h-12 mb-4 font-bold"
                  autoFocus
                />
                <div className="flex gap-3 justify-end">
                  <button type="button" onClick={() => setIsAdding(false)} className="btn btn-ghost rounded-full font-bold px-6">Cancel</button>
                  <button type="submit" className="btn btn-neutral rounded-full font-bold px-6">Save</button>
                </div>
              </form>
            )}

            {/* List Array from API */}
            {isLoading ? (
               <span className="loading loading-spinner text-primary mt-10"></span>
            ) : accounts.length === 0 ? (
               <p className="text-base-content/60 font-bold mt-10">No accounts registered yet.</p>
            ) : (
              accounts.map((acc) => (
                <div key={acc.id} className="w-full bg-base-100 border border-base-300 rounded-[2rem] p-6 lg:p-8 shadow-xl mb-8">
                  
                  {/* Card Header row */}
                  <div className="flex justify-between items-center mb-8">
                    <h2 className="text-3xl font-bold text-base-content tracking-wide">{acc.name} <span className="text-sm text-base-content/40 ml-2 font-medium">({acc.id})</span></h2>
                    <button className="btn btn-error btn-sm lg:btn-md rounded-full px-6 font-bold text-error-content border-none shadow-sm">
                      Remove
                    </button>
                  </div>

              {/* Data Table */}
              <div className="w-full overflow-x-auto">
                <table className="table w-full border-separate border-spacing-y-4">
                  {/* Table Headers */}
                  <thead>
                    <tr className="text-lg font-bold text-base-content/80 border-none text-center">
                      <th className="w-16 bg-transparent"></th>{/* Empty for Badge */}
                      <th className="bg-transparent text-left pl-0">Reference</th>
                      <th className="bg-transparent">Date</th>
                      <th className="bg-transparent">Time</th>
                      <th className="bg-transparent text-right pr-6">Status</th>
                    </tr>
                  </thead>

                  {/* Table Body */}
                  <tbody>
                    {/* Row 1: Outstanding */}
                    <tr className="text-primary-content text-sm font-bold bg-primary hover:bg-primary-focus transition-colors rounded-full overflow-hidden shadow-sm">
                      <td className="rounded-l-full px-4 py-4 w-16">
                        <div className="w-8 h-8 bg-black/30 text-white rounded-full flex items-center justify-center font-extrabold text-xs">
                          1
                        </div>
                      </td>
                      <td className="pl-0 border-none font-bold">WATER_ELEC 12331</td>
                      <td className="border-none text-center">27/02/2025</td>
                      <td className="border-none text-center">13:23</td>
                      <td className="rounded-r-full border-none text-right pr-4 w-32">
                        <span className="bg-white/20 text-primary-content px-4 py-1.5 rounded-full text-xs font-bold inline-block w-full text-center">
                          Oustanding
                        </span>
                      </td>
                    </tr>

                    {/* Row 2: Paid */}
                    <tr className="text-neutral-content text-sm font-bold bg-neutral hover:bg-neutral-focus transition-colors rounded-full overflow-hidden shadow-sm">
                      <td className="rounded-l-full px-4 py-4 w-16">
                        <div className="w-8 h-8 bg-black/30 text-white rounded-full flex items-center justify-center font-extrabold text-xs">
                          2
                        </div>
                      </td>
                      <td className="pl-0 border-none font-bold text-neutral-content">WATER_ELEC 1288</td>
                      <td className="border-none text-center">22/12/2024</td>
                      <td className="border-none text-center">11:43</td>
                      <td className="rounded-r-full border-none text-right pr-4 w-32">
                        <span className="bg-black/20 text-neutral-content px-4 py-1.5 rounded-full text-xs font-bold inline-block w-full text-center">
                          Paid
                        </span>
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

            </div>
            )))}

          </div>
        </div>
    </>
  );
}
