"use client";

import React, { useState } from "react";

// Type definition for the tracked fault data we expect back from the API
interface TrackedFaultData {
    status: string;
    eta: string;
    category: string;
    description: string;
    loggedDate: string;
    location: string;
    assignedTeam: string;
    lastUpdated: string;
    update: string; //should be updated by the Dispatch/FieldOps teams then retrieved from the database and displayed to the user
    priority: "Low" | "Medium" | "High" | "Critical";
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
                location: "Corner of Main St and 1st Ave", // Use real location data in a real implementation
                assignedTeam: "Dispatch Team A",
                lastUpdated: new Date().toLocaleString(),
                update: "Team is currently assessing the issue and has scheduled a site visit for tomorrow morning.",
                priority: "Medium",

            });

            setLoading(false);
        }, 1500);

    }

    // Helper to determine status badge color
    const getStatusColor = (status: string) => {

        switch (status.toLowerCase()) {
            case 'resolved': return 'bg-green-100 text-green-800 border-green-200';
            case 'in progress': return 'bg-blue-100 text-blue-800 border-blue-200';
            case 'pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
            default: return 'bg-gray-100 text-gray-800 border-gray-200';
        }

    };

     // Helper to determine priority badge color
    const getPriorityColor = (priority: string) => {

        switch (priority.toLowerCase()) {
            case 'critical': return 'bg-red-100 text-red-800';
            case 'high': return 'bg-orange-100 text-orange-800';
            case 'medium': return 'bg-yellow-100 text-yellow-800';
            default: return 'bg-gray-100 text-gray-800';
        }

    };

    return (

        <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 flex flex-col items-center font-sans">
            <div className="w-full max-w-2xl bg-white shadow-xl rounded-2xl overflow-hidden border border-gray-100">
                
                {/* Header Section */}
                <div className="bg-blue-600 px-8 py-6 text-white">
                    <h1 className="text-3xl font-bold">Track a Fault</h1>
                    <p className="text-blue-100 mt-2 text-sm">
                        Enter your reference number to get real-time updates on your reported issue.
                    </p>
                </div>

                <div className="p-8 space-y-8">
                    {/* Search Input Section */}
                    <div className="space-y-4">
                        <label htmlFor="reference" className="block text-sm font-semibold text-gray-700">
                            Reference Number
                        </label>
                        <div className="flex flex-col sm:flex-row gap-3">
                            <input
                                id="reference"
                                type="text"
                                placeholder="e.g. REF-123456789"
                                value={referenceNumber}
                                onChange={(e) => setReferenceNumber(e.target.value)}
                                className="flex-1 px-4 py-3 text-gray-900 bg-gray-50 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                            />
                            <button
                                onClick={handleTrackFault}
                                disabled={loading}
                                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-sm flex items-center justify-center min-w-[140px]"
                            >
                                {loading ? (
                                    <span className="flex items-center gap-2">
                                        <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        Tracking...
                                    </span>
                                ) : "Track Fault"}
                            </button>
                        </div>
                    </div>

                    {/* Error Message Display */}
                    {error && (
                        <div className="p-4 bg-red-50 border-l-4 border-red-500 rounded-r-lg text-red-700 flex items-start gap-3">
                            <svg className="h-5 w-5 text-red-500 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                            </svg>
                            <p className="text-sm font-medium">{error}</p>
                        </div>
                    )}

                    {/* Results Display */}
                    {faultData && (
                        <div className="animate-fade-in-up space-y-6 pt-6 border-t border-gray-100">
                            
                            {/* Status & ETA Header */}
                            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gray-50 p-5 rounded-xl border border-gray-200">
                                <div>
                                    <p className="text-sm text-gray-500 font-medium mb-1">Current Status</p>
                                    <span className={`inline-block px-3 py-1 rounded-full text-sm font-bold border ${getStatusColor(faultData.status)}`}>
                                        {faultData.status}
                                    </span>
                                </div>
                                <div className="sm:text-right">
                                    <p className="text-sm text-gray-500 font-medium mb-1">Estimated Resolution</p>
                                    <p className="text-lg font-bold text-gray-900">{faultData.eta}</p>
                                </div>
                            </div>

                            {/* Details Grid */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                                <div>
                                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Issue Details</h3>
                                    <ul className="space-y-3">
                                        <li>
                                            <span className="text-sm text-gray-500 block">Category</span>
                                            <span className="text-sm font-medium text-gray-900">{faultData.category}</span>
                                        </li>
                                        <li>
                                            <span className="text-sm text-gray-500 block">Location</span>
                                            <span className="text-sm font-medium text-gray-900">{faultData.location}</span>
                                        </li>
                                        <li>
                                            <span className="text-sm text-gray-500 block">Priority</span>
                                            <span className={`inline-block mt-1 px-2 py-0.5 rounded text-xs font-semibold ${getPriorityColor(faultData.priority)}`}>
                                                {faultData.priority}
                                            </span>
                                        </li>
                                    </ul>
                                </div>

                                <div>
                                    <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Timeline & Assignment</h3>
                                    <ul className="space-y-3">
                                        <li>
                                            <span className="text-sm text-gray-500 block">Logged On</span>
                                            <span className="text-sm font-medium text-gray-900">{faultData.loggedDate}</span>
                                        </li>
                                        <li>
                                            <span className="text-sm text-gray-500 block">Last Updated</span>
                                            <span className="text-sm font-medium text-gray-900">{faultData.lastUpdated}</span>
                                        </li>
                                        <li>
                                            <span className="text-sm text-gray-500 block">Assigned Team</span>
                                            <span className="text-sm font-medium text-gray-900">{faultData.assignedTeam}</span>
                                        </li>
                                    </ul>
                                </div>
                            </div>

                            {/* Description Box */}
                            <div className="bg-blue-50/50 p-4 rounded-lg border border-blue-100">
                                <h3 className="text-xs font-semibold text-blue-800 uppercase tracking-wider mb-2">Description of Fault</h3>
                                <p className="text-sm text-gray-700 leading-relaxed">
                                    {faultData.description}
                                </p>
                            </div>

                            {/* Solution update */}
                            <div className="bg-blue-50/50 p-4 rounded-lg border border-blue-100">
                                <h3 className="text-xs font-semibold text-blue-800 uppercase tracking-wider mb-2">Latest Update</h3>
                                <p className="text-sm text-gray-700 leading-relaxed">
                                    {faultData.update}
                                </p>
                            </div>

                        </div>
                    )}
                </div>
            </div>
        </div>

    );

}