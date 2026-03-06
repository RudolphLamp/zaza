"use client";
import { useState, useEffect } from "react";

interface Dispute {
  dispute_id: number;
  account_id: number;
  month: string;
  reason: string;
  description: string;
  status: string;
  submitted_at: string;
}

interface DisputeApiResponse {
  success: boolean;
  count: number;
  data: Dispute[];
}

export default function Disputes() {
  const accountId = 1; // will change when auth is implemented

  const [disputes, setDisputes] = useState<Dispute[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [month, setMonth] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  async function fetchDisputes() {
    try {
      const base = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:51212";
      const response = await fetch(`${base}/api/accounts/${accountId}/disputes`);

      if (!response.ok) throw new Error(`HTTP ${response.status}`);//http 404 error thrown here

      const json: DisputeApiResponse = await response.json();

      if (!json.success) throw new Error("API returned success: false");

      setDisputes(json.data);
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

  useEffect(() => {
    fetchDisputes();
  }, [accountId]);

  async function handleSubmit() {
    console.log("handleSubmit called", { category, description, month });
    if (!category || !description || !month) {
      setErrorMsg("Please fill in all fields.");
      return;
    }
    setSubmitting(true);
    setErrorMsg("");
    setSuccessMsg("");
    try {
      const base = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:51212";
      const res = await fetch(`${base}/api/accounts/newDispute`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          accID: accountId,
          month,
          reason: category,
          description,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setSuccessMsg("Dispute submitted successfully!");
        setCategory("");
        setDescription("");
        setMonth("");
        fetchDisputes();
      } else {
        setErrorMsg(data.error || "Failed to submit dispute.");
      }
    } catch (err) {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  }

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

  return (
    <div className="min-h-screen bg-[#f4f6f9]">

      <div className="bg-white border-b border-gray-300 px-10 py-6">
        <h1 className="text-3xl font-bold tracking-wide text-[#434E78] text-center">
          Disputes
        </h1>
      </div>

      <div className="px-10 py-8 space-y-8">
        <div className="bg-white rounded-xl shadow-md border border-gray-200">

          <div className="bg-gray-50 rounded-lg p-8 border border-gray-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 flex items-center justify-center rounded-full bg-[#434E78] text-white font-bold">1</div>
              <h2 className="text-lg font-bold text-[#434E78]">Select Account & Invoice</h2>
            </div>
            <div className="grid md:grid-cols-2 gap-12">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Account:</label>
                <select className="w-full px-4 py-3 border-2 border-[#607B8F] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#434E78] text-[#434E78] font-medium bg-white">
                  <option>Account #{accountId}</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Select Month:</label>
                <input
                  type="date"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-[#607B8F] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#434E78] text-[#434E78] font-medium bg-white"
                />
              </div>
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-8 border border-gray-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 flex items-center justify-center rounded-full bg-[#434E78] text-white font-bold">2</div>
              <h2 className="text-lg font-bold text-[#434E78]">Choose Dispute Category</h2>
            </div>
            <div className="flex gap-10">
              {["Option 1", "Option 2", "Option 3"].map((opt) => (
                <label key={opt} className="flex items-center gap-2 text-gray-700">
                  <input
                    type="radio"
                    name="category"
                    value={opt}
                    checked={category === opt}
                    onChange={(e) => setCategory(e.target.value)}
                    className="radio radio-primary"
                  />
                  {opt}
                </label>
              ))}
            </div>
          </div>

          <div className="bg-gray-50 rounded-lg p-8 border border-gray-200">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-8 h-8 flex items-center justify-center rounded-full bg-[#434E78] text-white font-bold">3</div>
              <h2 className="text-lg font-bold text-[#434E78]">Provide Details</h2>
            </div>
            <label className="block text-sm font-medium text-gray-700 mb-2">Describe your dispute:</label>
            <textarea
              className="text-black w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#607B8F]"
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          {errorMsg && <p className="px-8 pb-4 text-red-500 font-medium">{errorMsg}</p>}
          {successMsg && (
            <div className="mx-8 mb-4 p-4 bg-green-100 border border-green-400 text-green-700 rounded-lg font-medium">
              {successMsg}
            </div>
          )}

          <div className="px-8 py-6">
            <button
              onClick={() => handleSubmit()}
              disabled={submitting}
              className="w-full py-3 rounded-lg font-semibold text-white bg-[#434E78] hover:opacity-90 transition disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Submit Dispute"}
            </button>
          </div>

        </div>

        <div id="current-disputes" className="bg-white rounded-xl shadow-md border border-gray-200">
          <div className="bg-[#434E78] text-white px-6 py-3 rounded-t-xl">
            Dispute History and Status
          </div>
          <div className="overflow-x-auto">
            <table className="table w-full">
              <thead className="bg-[#607B8F] text-white uppercase text-sm">
                <tr>
                  <th>Date</th>
                  <th>Reference Number</th>
                  <th>Category</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody className="text-black">
                {disputes.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="text-center py-6 text-gray-400">No disputes found.</td>
                  </tr>
                ) : (
                  disputes.map((d) => (
                    <tr key={d.dispute_id} className="hover:bg-gray-200">
                      <td>{d.submitted_at ? new Date(d.submitted_at).toLocaleDateString() : "N/A"}</td>
                      <td>REF-{d.dispute_id}</td>
                      <td>{d.reason}</td>
                      <td>{d.status}</td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </div>
  );
}