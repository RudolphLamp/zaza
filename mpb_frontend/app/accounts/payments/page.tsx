"use client";
import SideNavbar from "../../components/navbar";
import { useEffect, useState } from "react";

//the types based on swagger, looks like the object API returns
interface Account {
  account_id: number;
  user_id: number;
  property_address: string;
  account_number: string;
  balance: number;
  due_date: string;
  last_payment_date: string | null;
  created_at: string;
}

// this will be an API response for a single account
interface AccountApiResponse {
  success: boolean;
  data: Account;
}

export default function DashboardPage() {
  const accountId = 1; // will change this later when authorization is implemented

  // state for account data, loading and error handling
  const [account, setAccount] = useState<Account | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // ! FOR DEMO 1 (api call functionality does not work)
  const [showReceiptModal, setShowReceiptModal] = useState(false);

  // ! FOR DEMO 1 (api call functionality does not work)
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);

  // ! FOR DEMO 1 (api call functionality does not work)
  const [demoReceiptNumber, setDemoReceiptNumber] = useState<number | null>(null);

  useEffect(() => {
    async function fetchAccount(): Promise<void> {
      try {
        const base =
          process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:51212";

        const response = await fetch(`${base}/api/accounts/account/${accountId}`);

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);//http 404 error thrown here
        }

        const json: AccountApiResponse = await response.json();

        if (!json.success) {
          throw new Error("API returned success: false");
        }

        // convert numeric strings to numbers
        const fixedAccount = {
          ...json.data,
          balance: Number(json.data.balance),
        };

        setAccount(fixedAccount);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError("An unexpected error occurred.");
        }
      } finally {
        setLoading(false);
      }
    }

    fetchAccount();
  }, [accountId]);

  // ! FOR DEMO 1 (api call functionality does not work)
  const handleDemoPrintReceipt = () => {
    setShowReceiptModal(true);
    setIsProcessingPayment(true);

    setTimeout(() => {
      setIsProcessingPayment(false);
      setDemoReceiptNumber(Math.floor(Math.random() * 1000000));
    }, 2000);
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#b5cbe3]">
        <p className="text-xl font-semibold text-gray-700">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#b5cbe3]">
        <p className="text-xl font-semibold text-red-600">{error}</p>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      <div className="flex-1 p-8 bg-[#b5cbe3] overflow-y-auto">
        <h1 className="text-4xl font-bold text-gray-800 text-center mb-8 tracking-tight">
          Payment Summary:
        </h1>

        <div className="flex flex-row gap-8 justify-center items-start flex-wrap">
          <div className="bg-white/40 backdrop-blur rounded-lg p-8 border border-white/30 shadow-[0_0_20px_rgba(255,255,255,0.6)] min-h-[500px] w-[900px]">
            <div className="bg-white/40 backdrop-blur rounded-lg p-8 border border-white/30 shadow-[0_0_20px_rgba(255,255,255,0.6)] min-h-[400px] w-[830px]">

              {/* Payment For Account Section */}
              <div className="mb-8">
                <p className="text-sm text-gray-600 mb-2">Payment For Account</p>
                <div className="bg-white/60 rounded-lg p-4 border border-gray-200">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-lg font-semibold text-gray-800">Account Number</p>
                      <p className="text-2xl font-bold text-[#081634] mt-1">
                        {account?.account_number}
                      </p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm text-gray-600 mb-1">Account Holder</p>
                      <p className="text-lg font-medium text-gray-800">
                        User ID: {account?.user_id}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Total Payment Due Section */}
              <div className="mb-8">
                <p className="text-sm text-gray-600 mb-2">Total Payment Due</p>
                <div className="bg-blue-500 rounded-xl p-6 shadow-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-white text-lg">Amount Due:</span>
                    <span className="text-4xl font-bold text-white">
                      R {account ? account.balance.toFixed(2) : "0.00"}
                    </span>
                  </div>
                  <p className="text-white/80 text-sm mt-2">
                    Due Date:{" "}
                    {account ? new Date(account.due_date).toLocaleDateString() : "-"}
                  </p>
                </div>
              </div>

              {/* Additional Account Info */}
              <div className="grid grid-cols-2 gap-4 mt-6">
                <div className="bg-white/40 rounded-lg p-3">
                  <p className="text-xs text-gray-600">Last Payment Date</p>
                  <p className="text-lg font-semibold text-gray-800">
                    {account?.last_payment_date
                      ? new Date(account.last_payment_date).toLocaleDateString()
                      : "No payments yet"}
                  </p>
                </div>
              </div>

              <div className="w-full border-t-2 border-gray-300 my-6"></div>

              {/* Card input section */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Card Holder Name
                </label>
                <input
                  type="text"
                  placeholder="Enter card holder name"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                />
              </div>

              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">CVV</label>
                <input
                  type="text"
                  placeholder="Enter the CVV number"
                  className="w-full px-4 py-3 rounded-lg border border-gray-300 bg-white text-gray-600 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:border-transparent"
                />
              </div>

              <button
                onClick={handleDemoPrintReceipt}
                // ! FOR DEMO 1 (api call functionality does not work)
                className="w-full bg-blue-600 text-white py-4 rounded-lg font-semibold text-lg hover:bg-blue-700 transition-colors shadow-md"
              >
                Print Receipt
              </button>

            </div>
          </div>
        </div>
      </div>

      {/* RECEIPT MODAL */}
      {showReceiptModal && (
        // ! FOR DEMO 1 (api call functionality does not work)
        <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50">

          <div className="bg-white w-[550px] rounded-2xl shadow-2xl overflow-hidden">

            {isProcessingPayment ? (
              <div className="flex flex-col items-center justify-center p-12 bg-blue-50">
                <div className="w-14 h-14 border-4 border-blue-600 border-t-transparent rounded-full animate-spin mb-6"></div>
                <p className="text-lg font-semibold text-blue-700">
                  Processing Payment...
                </p>
              </div>
            ) : (
              <>
                <div className="bg-blue-600 text-white p-6">
                  <h2 className="text-2xl font-bold text-center">
                    Municipal Payment Receipt
                  </h2>
                </div>

                <div className="p-8 space-y-4 text-gray-800 bg-blue-50">
                  <p><strong>Receipt No:</strong> {demoReceiptNumber}</p>
                  <p><strong>Account Number:</strong> {account?.account_number}</p>
                  <p><strong>Account Holder:</strong> Bob</p> 
                  <p><strong>Amount Paid:</strong> R {account?.balance.toFixed(2)}</p>
                  <p><strong>Date:</strong> {new Date().toLocaleDateString()}</p>
                  <p className="text-blue-700 font-bold pt-2">
                    STATUS: SUCCESS
                  </p>

                  <button
                    onClick={() => window.print()}
                    // ! FOR DEMO 1 (api call functionality does not work)
                    className="mt-6 w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 transition"
                  >
                    Download PDF
                  </button>

                  <button
                    onClick={() => setShowReceiptModal(false)}
                    // ! FOR DEMO 1 (api call functionality does not work)
                    className="mt-3 w-full border border-blue-600 text-blue-600 py-3 rounded-lg font-semibold hover:bg-blue-100 transition"
                  >
                    Close
                  </button>

                </div>
              </>
            )}

          </div>
        </div>
      )}

    </div>
  );
}