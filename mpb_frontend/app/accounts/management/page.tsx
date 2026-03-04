"use client";

import React from "react";
import Link from "next/link";

export default function AccountManagementPage() {
  const accounts = [
    {
      id: 1,
      reference: "WATER_ELEC 12331",
      date: "27/02/2025",
      time: "13:23",
      status: "Outstanding",
    },
    {
      id: 2,
      reference: "WATER_ELEC 1288",
      date: "22/12/2024",
      time: "11:43",
      status: "Paid",
    },
  ];

  return (
    <>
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
            <img src="https://api.dicebear.com/9.x/notionists/svg?seed=Alice&backgroundColor=ffffff" alt="User Avatar" />
          </div>
        </div>
      </div>

      <div className="dashboard-content-pad">
        <header className="mb-12">
          <h1 className="text-4xl lg:text-5xl font-extrabold text-base-content mb-6 tracking-tight">
            Account Management
          </h1>
          
          <button className="flex items-center gap-3 text-2xl font-extrabold text-base-content hover:opacity-70 transition-opacity">
            <div className="w-8 h-8 rounded-full border-2 border-base-content flex items-center justify-center">
              <span className="text-xl pb-0.5">+</span>
            </div>
            Add Account
          </button>
        </header>

        <section className="mt-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-4xl font-extrabold text-base-content tracking-tight">
              Account Alpha
            </h2>
            <button className="btn btn-error btn-sm rounded-full px-6 font-extrabold text-white shadow-sm hover:brightness-95 border-none">
              Remove
            </button>
          </div>

          <div className="bg-base-100 rounded-[2.5rem] p-8 md:p-12 shadow-xl border border-base-200">
            <div className="overflow-x-auto">
              <table className="table w-full border-separate border-spacing-y-4">
                <thead>
                  <tr className="text-base-content/50 border-none">
                    <th className="text-2xl font-extrabold bg-transparent pl-20">Reference</th>
                    <th className="text-2xl font-extrabold bg-transparent text-center">Date</th>
                    <th className="text-2xl font-extrabold bg-transparent text-center">Time</th>
                    <th className="text-2xl font-extrabold bg-transparent text-center">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {accounts.map((account) => (
                    <tr key={account.id} className="group">
                      <td className="bg-base-200/50 group-hover:bg-base-200 transition-colors rounded-l-[2rem] py-6 px-8">
                        <div className="flex items-center gap-6">
                          <div className="w-10 h-10 bg-base-content text-base-100 rounded-full flex items-center justify-center font-bold text-lg shrink-0">
                            {account.id}
                          </div>
                          <span className="text-lg font-extrabold text-base-content">
                            {account.reference}
                          </span>
                        </div>
                      </td>
                      <td className="bg-base-200/50 group-hover:bg-base-200 transition-colors text-center text-lg font-extrabold text-base-content/80">
                        {account.date}
                      </td>
                      <td className="bg-base-200/50 group-hover:bg-base-200 transition-colors text-center text-lg font-extrabold text-base-content/80">
                        {account.time}
                      </td>
                      <td className={`bg-base-200/50 group-hover:bg-base-200 transition-colors rounded-r-[2rem] text-center text-lg font-extrabold p-6 ${
                        account.status === 'Outstanding' ? 'text-base-content font-black' : 'text-base-content/60'
                      }`}>
                        {account.status}
                      </td>
                    </tr>
                  ))}
                  {/* Visual placeholders for mockup completeness */}
                  <tr className="border-none">
                    <td colSpan={4} className="py-2">
                      <div className="h-14 bg-base-200/20 rounded-[2rem] w-full"></div>
                    </td>
                  </tr>
                  <tr className="border-none">
                    <td colSpan={4} className="py-2">
                      <div className="h-14 bg-base-200/20 rounded-[2rem] w-full"></div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      </div>
    </>
  );
}
