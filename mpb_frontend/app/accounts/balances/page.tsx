"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

//these will be the types of API responses
interface Payment {
  payment_id: number;
  account_id: number;
  amount: number;
  payment_date: string;
  payment_method: string;
  status: "SUCCESS" | "FAILED";
  receipt_number: number;
}

interface AccountWithBalance {
  account_id: number;
  user_id: number;
  property_address: string;
  account_number: string;
  balance: number;
  due_date: string;
  last_payment_date: string | null;
  water_due: number;
  electricity_due: number;
  rates_taxes_due: number;
}

interface AccountApiResponse {
  success: boolean;
  data: AccountWithBalance;
}

interface PaymentsApiResponse {
  success: boolean;
  count: number;
  data: Payment[];
}

export default function Balances() {
  const router = useRouter();

  const accountId = 1; // temporary placeholder

  const [account, setAccount] = useState<AccountWithBalance | null>(null);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchData() {
      try {
        const base = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:51212";

        const [accRes, payRes] = await Promise.all([
          fetch(`${base}/api/accounts/account/${accountId}`),
          fetch(`${base}/api/accounts/accounts/${accountId}/payments`)
        ]);

        if (!accRes.ok) throw new Error(`Account API error: ${accRes.status}`);//error 404 thrown here because db empty
        if (!payRes.ok) throw new Error(`Payments API error: ${payRes.status}`);

        const accJson: AccountApiResponse = await accRes.json();
        const payJson: PaymentsApiResponse = await payRes.json();

        if (!accJson.success) throw new Error("Account API returned success=false");
        if (!payJson.success) throw new Error("Payments API returned success=false");

        // convert numeric strings to numbers
        const fixedAccount: AccountWithBalance = {
          ...accJson.data,
          balance: Number(accJson.data.balance),
          water_due: Number(accJson.data.water_due),
          electricity_due: Number(accJson.data.electricity_due),
          rates_taxes_due: Number(accJson.data.rates_taxes_due),
        };

        const fixedPayments: Payment[] = payJson.data.map(p => ({
          ...p,
          amount: Number(p.amount),
        }));

        setAccount(fixedAccount);
        setPayments(fixedPayments);

      } catch (err: unknown) {
        if (err instanceof Error) setError(err.message);
        else setError("An unexpected error occurred");
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, [accountId]);

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#f4f6f9]">
        <p className="text-xl font-semibold text-gray-700">Loading...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#f4f6f9]">
        <p className="text-xl font-semibold text-red-600">{error}</p>
      </div>
    );
  }

  const lastPayment = payments.length
    ? payments.reduce((prev, curr) =>
        new Date(curr.payment_date) > new Date(prev.payment_date) ? curr : prev
      )
    : null;

  return (
    <div className="min-h-screen bg-[#f4f6f9]">
      <div className="bg-white border-b border-gray-300 py-6">
        <h1 className="text-3xl font-bold text-center text-[#434E7E] tracking-wide">
          Balances
        </h1>
      </div>

      <div className="px-10 py-10 space-y-10">
        <div className="grid md:grid-cols-3 gap-8">
          <div className="bg-[#607B8F] text-white rounded-xl p-8 shadow-md">
            <p className="text-sm uppercase tracking-wide opacity-80">Total Balance Due</p>
            <h2 className="text-3xl font-bold mt-3 text-[#F7E396]">
              R {account?.balance?.toFixed(2) ?? "0.00"}
            </h2>
          </div>

          <div className="bg-[#607B8F] text-white rounded-xl p-8 shadow-md">
            <p className="text-sm uppercase tracking-wide opacity-80">Last Payment</p>
            <h2 className="text-3xl font-bold mt-3 text-[#F7E396]">
              R {lastPayment ? lastPayment.amount.toFixed(2) : "0.00"}
            </h2>
          </div>

          <div className="bg-[#607B8F] text-white rounded-xl p-8 shadow-md">
            <p className="text-sm uppercase tracking-wide opacity-80">Upcoming Payment</p>
            <h2 className="text-3xl font-bold mt-3 text-[#F7E396]">
              R {account?.balance?.toFixed(2) ?? "0.00"}
            </h2>
            <p className="mt-3 inline-block bg-white text-[#607B8F] px-3 py-1 rounded-full text-sm font-bold">
              Due {account?.due_date ? new Date(account.due_date).toLocaleDateString() : "-"}
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-10">
          <div className="md:col-span-2 bg-white rounded-xl shadow-md border border-gray-200">
            <div className="bg-[#434E78] text-white px-6 py-4 rounded-t-xl">
              <h2 className="text-lg font-semibold">Cost Breakdown</h2>
            </div>

            <div className="p-6">
              <div className="overflow-x-auto">
                <table className="table w-full">
                  <thead className="bg-[#607B8F] text-white uppercase text-sm">
                    <tr>
                      <th>Service</th>
                      <th>Rate</th>
                      <th>Total Cost</th>
                    </tr>
                  </thead>
                  <tbody className="text-black font-bold">
                    <tr className="hover:bg-gray-50">
                      <td>Water</td>
                      <td>R {account?.water_due?.toFixed(2)}</td>
                      <td>R {account?.water_due?.toFixed(2)}</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td>Electricity</td>
                      <td>R {account?.electricity_due?.toFixed(2)}</td>
                      <td>R {account?.electricity_due?.toFixed(2)}</td>
                    </tr>
                    <tr className="hover:bg-gray-50">
                      <td>Rates & Taxes</td>
                      <td>R {account?.rates_taxes_due?.toFixed(2)}</td>
                      <td>R {account?.rates_taxes_due?.toFixed(2)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow-md border border-gray-200">
            <div className="bg-[#434E78] text-white px-6 py-4 rounded-t-xl">
              <h2 className="text-lg font-semibold text-center">Actions</h2>
            </div>

            <div className="p-8 space-y-6">
              <button
                onClick={() => router.push("/accounts/payments")}
                className="w-full py-3 rounded-lg font-semibold text-black bg-[#E97F4A] hover:opacity-90 transition">
                Pay Now
              </button>
              <button 
                onClick={() => router.push("/accounts/disputes")}
                className="w-full py-3 rounded-lg font-semibold text-[#434E78] border border-[#434E78] hover:bg-[#434E78] hover:text-white transition">
                Log Dispute
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}