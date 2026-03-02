"use client";

import React, { useState } from "react";

// Type definition for the tracked fault data we expect back from the API
interface TrackedFaultData {
    status: string;
    eta: string;
    category: string;
    description: string;
    loggedDate: string;
}

export default function TrackFault() {

    // State for user input
    const [referenceNumber, setReferenceNumber] = useState<string>("");

    // State for handling the API request/response
    const [faultData, setFaultData] = useState<TrackedFaultData | null>(null);
    const [loading, setLoading] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    // Function to track the fault
    async function handleTrackFault() {

        if (!referenceNumber.trim()) {
            setError("Please enter the reference number for the fault you want to track.");
            return;
        }

        setLoading(true);
        setError(null);
        setFaultData(null);

        // TODO: Replace this setTimeout with actual API call to fetch fault data based on reference number
        // Simulating an API request with a 1.5-second delay
        setTimeout(() => {

            // Mock validation
            if (referenceNumber.length < 5) {
                setError("Fault not found. Please check your reference number and try again.");
                setLoading(false);
                return;
            }

            // Mock successful response
            setFaultData({

                status: "In Progress",
                eta: "24 - 48 Hours",
                category: "Electrical",
                description: "Streetlight flickering at the main intersection.",
                loggedDate: new Date().toLocaleDateString(),

            });

            setLoading(false);
        }, 1500);

    }

    return (

        <div className="flex flex-col gap-5">
            {/* Page Title */}
            <div className="padding-4 bg-primary">
                <h1>Track a Fault</h1>
            </div>

            {/* Input for Reference Number */}
            <div className="padding-4 bg-primary">
                <h2>Reference Number</h2>
                <div>
                    <input
                        type="text"
                        placeholder="Enter your 18-character refernce number"
                        value={referenceNumber}
                        onChange={(e) => setReferenceNumber(e.target.value)}
                        className="w-full" // Assuming we want full width, you can adjust as needed
                    />
                </div>
            </div>

            {/* Action Button */}
            <div className="padding-4 bg-primary">
                <button>
                    className="btn btn-primary"
                    onClick={handleTrackFault}
                    disabled={loading}
                >
                    {loading ? "tracking..." : "Track Fault"}
                </button>
            </div>

            {/* Error Message Display */}
            {error && (
                <div className="padding-4 bg-primary" style={{ color: 'red' }}>
                    <p>{error}</p>
                </div>
            )}

            {/* Results Display (Only shows when faultData is successfully fetched) */}
            {faultData && (
                <>
                    <div className="padding-4 bg-primary">
                        <h2>Status</h2>
                        {/* Adding basic inline styles or tailwind classes */}
                        <div className="text-xl font-bold text-green-600">
                            {faultData.status}
                        </div>
                    </div>

                    <div className="padding-4 bg-primary">
                        <h2>Estimated Time of Arrival (ETA)</h2>
                        <div className="text-lg font-semibold">
                            {faultData.eta}
                        </div>
                    </div>

                    <div className="padding-4 bg-primary">
                        <h2>Fault Details</h2>
                        <div className="flex flex-col gap-2 mt-2">
                            <p><strong>Category:</strong> {faultData.category}</p>
                            <p><strong>Logged On:</strong> {faultData.loggedDate}</p>
                            <p><strong>Description:</strong> {faultData.description}</p>
                        </div>
                    </div>
                </>
            )}
        </div>

    );

}