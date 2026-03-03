"use client";
import SideNavbar from "../../components/navbar";
import { useState } from "react";

export default function DashboardPage() {
  return (
    <div className="flex h-screen">
      <SideNavbar />

      <div className="flex-1 p-8 bg-[#b5cbe3] overflow-y-auto">
        <h1 className="text-4xl font-bold text-gray-800 text-center mb-8 tracking-tight">
          Payment Summary:
        </h1>

        <div className="flex flex-row gap-8 justify-center items-start flex-wrap">
          <div className="bg-white/40 backdrop-blur rounded-lg p-8 border border-white/30 shadow-[0_0_20px_rgba(255,255,255,0.6)] min-h-[500px] w-[900px]">
            {/* Payment Summary Card */}
          <div className="bg-white/40 backdrop-blur rounded-lg p-8 border border-white/30 shadow-[0_0_20px_rgba(255,255,255,0.6)] min-h-[400px] w-[830px]">
            
            {/* Payment For Account Section */}
            <div className="mb-8">
              <p className="text-sm text-gray-600 mb-2">Payment For Account</p>
              <div className="bg-white/60 rounded-lg p-4 border border-gray-200">
                <div className="flex justify-between items-center">
                  <div>
                    <p className="text-lg font-semibold text-gray-800">Account Number</p>
                    <p className="text-2xl font-bold text-[#081634] mt-1">FAAAAAAH</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600 mb-1">Account Holder</p>
                    <p className="text-lg font-medium text-gray-800">Kettle</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Total Payment Due Section */}
            <div className="mb-8">
              <p className="text-sm text-gray-600 mb-2">Total Payment Due</p>
              <div className="bg-gradient-to-r from-purple-400 to-red-500 rounded-xl p-6 shadow-lg">
                <div className="flex justify-between items-center">
                  <span className="text-white text-lg">Amount Due:</span>
                  <span className="text-4xl font-bold text-white">R2,000.50</span>
                </div>
                <p className="text-white/80 text-sm mt-2">Due Date: 15 March 2026</p>
              </div>
            </div>

            {/* Additional Account Info (Optional) */}
            <div className="grid grid-cols-2 gap-4 mt-6">
              <div className="bg-white/40 rounded-lg p-3">
                <p className="text-xs text-gray-600">Previous Balance</p>
                <p className="text-lg font-semibold text-gray-800">R1,200.00</p>
              </div>
              <div className="bg-white/40 rounded-lg p-3">
                <p className="text-xs text-gray-600">Payments Received</p>
                <p className="text-lg font-semibold text-green-600">R450.00</p>
              </div>
            </div>
          

          

            </div>
          </div>
        </div>


      </div>
    </div>
  );
}
