"use client";
export default function StatementsOverview() {
  const mockOverview = {
    accountNumber: "ACC-1001",
    propertyAddress: "123 Main Street, Pretoria",
    balance: 1500.00,
    lastPayment: 500.00,
    lastPaymentDate: "2026-02-15",
    nextDueDate: "2026-03-15",
  };

  return (
    <div className="min-h-screen bg-[#f4f6f9]">
      <div className="bg-white border-b border-gray-300 px-10 py-6">
        <h1 className="text-3xl font-bold text-center text-[#434E78] tracking-wide">
          Statements — Overview
        </h1>
      </div>

      <div className="px-10 py-10 space-y-6">
        <div className="grid md:grid-cols-3 gap-6">
          <div className="bg-[#607B8F] text-white rounded-xl p-6 shadow-md">
            <p className="text-sm uppercase tracking-wide opacity-80">Total Balance Due</p>
            <h2 className="text-3xl font-bold mt-2 text-[#F7E396]">
              R {mockOverview.balance.toFixed(2)}
            </h2>
          </div>
          <div className="bg-[#607B8F] text-white rounded-xl p-6 shadow-md">
            <p className="text-sm uppercase tracking-wide opacity-80">Last Payment</p>
            <h2 className="text-3xl font-bold mt-2 text-[#F7E396]">
              R {mockOverview.lastPayment.toFixed(2)}
            </h2>
          </div>
          <div className="bg-[#607B8F] text-white rounded-xl p-6 shadow-md">
            <p className="text-sm uppercase tracking-wide opacity-80">Next Due Date</p>
            <h2 className="text-3xl font-bold mt-2 text-[#F7E396]">
              {new Date(mockOverview.nextDueDate).toLocaleDateString()}
            </h2>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-md border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-[#434E78] mb-4">Account Info</h2>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-gray-500">Account Number</p>
              <p className="text-lg font-semibold text-gray-800">{mockOverview.accountNumber}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Property Address</p>
              <p className="text-lg font-semibold text-gray-800">{mockOverview.propertyAddress}</p>
            </div>
            <div>
              <p className="text-sm text-gray-500">Last Payment Date</p>
              <p className="text-lg font-semibold text-gray-800">
                {new Date(mockOverview.lastPaymentDate).toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
         <div className="flex justify-end">
          <button
            onClick={() => alert("PDF download coming soon!")}
            className="px-6 py-3 bg-[#434E78] text-white font-semibold rounded-lg hover:opacity-90 transition flex items-center gap-2"
          >
            Download Statement (PDF)
          </button>
        </div>
      </div>
    </div>
  );
}