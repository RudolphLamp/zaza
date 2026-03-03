"use client";
import SideNavbar from "../../components/navbar";
import { useState } from "react";

export default function DashboardPage() {
  return (
    <div className="flex h-screen">
      <SideNavbar />

      <div className="flex-1 p-8 bg-[#b5cbe3] overflow-y-auto">
        <h1 className="text-4xl font-bold text-gray-800 text-center mb-8 tracking-tight">
          Dashboard
        </h1>

        <div className="flex flex-row gap-8 justify-center items-start flex-wrap">
          {/* First box on the left */}
          <div className="bg-white/40 backdrop-blur rounded-lg p-8 border border-white/30 shadow-[0_0_20px_rgba(255,255,255,0.6)] min-h-[500px] w-[500px]">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">
              FINANCIAL OVERVIEW
            </h2>

            <div className="mb-8">
              <div className="mb-4">
                <p className="text-sm text-[#112142] mb-1">Municipality</p>
                <p className="text-lg font-medium text-gray-800">Antigua</p>
              </div>
              <div>
                <p className="text-sm text-[#112142] mb-1">Address</p>
                <p className="text-lg font-medium text-gray-800">
                  123 Main Street
                </p>
              </div>
            </div>

            <div className="text-[#020203] italic">
              {/* following are just in place for now, actual data needs to be connected */}
              • Account Status: Active
              <br />
              • Last Payment: 15 Feb 2026
              <br />
              • Next Due: 15 Mar 2026
              <br />• Payment Method: Credit Card
            </div>
            {/*separator lineee*/}
            <div className="w-full border-t-2 border-black-400 my-6"></div>

            <h2 className="text-2xl font-semibold text-gray-800 mb-6 mt-8">
              Transactions
            </h2>

            {/* The graph below is hard coded for now...It should technically in future be connected to the api.*/}
            <div className="mt-8 mb-8 p-4 bg-white/30 rounded-lg">
              <h3 className="text-base font-semibold text-gray-800 mb-4">
                Monthly Spending
              </h3>

              {/* January */}
              <div className="flex items-center gap-4 mb-4">
                <div className="min-w-[50px] font-medium text-gray-800">
                  Jan
                </div>
                <div className="flex-1 h-6 bg-blue-500/20 rounded-full overflow-hidden relative">
                  <div className="w-full h-full bg-blue-600 rounded-full flex items-center justify-end pr-2 text-white text-xs font-semibold">
                    R100k
                  </div>
                </div>
              </div>

              {/* February */}
              <div className="flex items-center gap-4 mb-4">
                <div className="min-w-[50px] font-medium text-gray-800">
                  Feb
                </div>
                <div className="flex-1 h-6 bg-orange-500/20 rounded-full overflow-hidden relative">
                  <div className="w-[10%] h-full bg-orange-500 rounded-full flex items-center justify-end pr-2 text-white text-xs font-semibold">
                    R10k
                  </div>
                </div>
              </div>

              {/* March */}
              <div className="flex items-center gap-4 mb-4">
                <div className="min-w-[50px] font-medium text-gray-800">
                  Mar
                </div>
                <div className="flex-1 h-6 bg-green-500/20 rounded-full overflow-hidden relative">
                  <div className="w-[0.1%] min-w-[20px] h-full bg-green-500 rounded-full flex items-center justify-end pr-2 text-white text-xs font-semibold">
                    R100
                  </div>
                </div>
              </div>

              {/* April */}
              <div className="flex items-center gap-4 mb-4">
                <div className="min-w-[50px] font-medium text-gray-800">
                  Apr
                </div>
                <div className="flex-1 h-6 bg-purple-500/20 rounded-full overflow-hidden relative border border-dashed border-purple-500">
                  <div className="w-0 h-full bg-purple-500 rounded-full flex items-center justify-end pr-2 text-white text-xs font-semibold">
                    R0
                  </div>
                </div>
              </div>

              <div className="flex justify-between mt-4 pt-2 border-t border-white/30 text-xs text-gray-500">
                <span>R0</span>
                <span>R50k</span>
                <span>R100k</span>
              </div>
            </div>

            <div className="text-[#080e18] italic">
              • Total Transactions: 12
              <br />
              • Average: R27,525
              <br />
              • Highest: R100,000
              <br />• Lowest: R0
            </div>
          </div>

          {/* Second box on the right */}
          <div className="bg-white/40 backdrop-blur rounded-lg p-8 border border-white/30 shadow-[0_0_20px_rgba(255,255,255,0.6)] min-h-[500px] w-[500px]">
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">
              Expenses
            </h2>
            {/* Total Expenses part*/}
            <div className="mb-8">
              <p className="text-sm text-blue-600 mb-2">Total Expenses</p>
              <div className="inline-block bg-red-100 px-6 py-4 rounded-xl border border-red-200 shadow-sm">
                <span className="text-4xl font-bold text-red-600">R5,500</span>
              </div>
            </div>
            <div className="w-full border-t-2 border-black-400 my-6"></div>

            <h2 className="text-2xl font-semibold text-gray-800 mb-6">
              Categories
            </h2>

            <div className="text-[#080e18] italic">
              • Utilities: 1200,00
              <br />
              • Services: R1500,00
              <br />
              • Maintanence: R1000,00
              <br />
            </div>

            <div className="w-full border-t-2 border-black-400 my-6"></div>
            <h2 className="text-2xl font-semibold text-gray-800 mb-6">
              Number of payments made to each category
            </h2>

            <div className="space-y-3">
              <div className="flex items-center justify-between bg-blue-50 rounded-xl p-4 border border-blue-200">
                <span className="text-gray-700 font-medium">Utilities</span>
                <span className="text-2xl font-bold text-blue-600">3</span>
              </div>

              <div className="flex items-center justify-between bg-orange-50 rounded-xl p-4 border border-orange-200">
                <span className="text-gray-700 font-medium">Services</span>
                <span className="text-2xl font-bold text-orange-500">5</span>
              </div>

              <div className="flex items-center justify-between bg-green-50 rounded-xl p-4 border border-green-200">
                <span className="text-gray-700 font-medium">Maintenance</span>
                <span className="text-2xl font-bold text-green-600">2</span>
              </div>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
