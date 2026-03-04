"use client"
import { useState } from "react";
// This will be the dashboard of the dispatch team, page.tsx

import CardContainer, { sizeContainer } from "./Dashboard-Elements/CardContainer";
import DispatchDashboardCard, { Size } from "./Dashboard-Elements/DashboardCard";
import DispatchChartCard from "./Dashboard-Elements/DispatchChartCard";
import type { DispatchedUnit } from "./Dashboard-Elements/DispatchChartCard";

const mockData = {
    all: {
        totalFaults: 128,
        unassigned: 34,
        critical: 12,
        activeTeams: 8,
    },

    week: {
        totalFaults: 45,
        unassigned: 12,
        critical: 5,
        activeTeams: 6,
    },

    month: {
        totalFaults: 89,
        unassigned: 23,
        critical: 9,
        activeTeams: 7,
    },


};


// ─── Mock Data ────────────────────────────────────────────────────────────────

const MOCK_UNITS: DispatchedUnit[] = [
    { id: "1", teamName: "Team Alpha", department: "Water", location: "Zone A", status: "On Site" },
    { id: "2", teamName: "Team Bravo", department: "Electricity", location: "Zone B", status: "En Route" },
    { id: "3", teamName: "Team Charlie", department: "Roads", location: "Zone A", status: "Active" },
    { id: "4", teamName: "Team Delta", department: "Sanitation", location: "Zone C", status: "Returning" },
    { id: "5", teamName: "Team Echo", department: "Water", location: "Zone B", status: "On Site" },
    { id: "6", teamName: "Team Foxtrot", department: "Electricity", location: "Zone D", status: "Active" },
];


// Top level cards [ Total Open Faults, Unassigned Faults, Critical Tasks , Active Teams (TBC) ] ,
// Mid level [Outstanding Work orders]
// Low level [Dispatched Units by Department, Dispatched Units by location]
export default function DispatchDashboard() {
    const [timeFilter, setTimeFilter] = useState<"all" | "week" | "month">("all");
    const [sortOrder, setSortOrder] = useState<"highest" | "lowest">("highest");

    const stats = mockData[timeFilter];

    const statCards = [
        { icon: "📋", label: "Total Open Faults", value: stats.totalFaults, color: "text-blue-500", desc: "Currently open" },
        { icon: "⚒️", label: "Unassigned Faults", value: stats.unassigned, color: "text-red-500", desc: "Awaiting assignment" },
        { icon: "🚨", label: "Critical Tasks", value: stats.critical, color: "text-red-500", desc: "High priority" },
        { icon: "👷‍♂️", label: "Active Teams", value: stats.activeTeams, color: "text-green-500", desc: "Currently deployed" },
    ].sort((a, b) => sortOrder === "highest" ? b.value - a.value : a.value - b.value);

    return (
        <div className="h-screen bg-gray-200 text-center overflow-y-scroll p-10 w-full">
            {/* Added margin bottom to title */}
            <h1 className="text-5xl text-black mb-10 font-bold">Dispatch Dashboard</h1>

            {/* Top Stats level */}
            <CardContainer size={sizeContainer.medium}>
                <div className="w-full flex flex-col gap-6 p-4"> {/* Added gap and padding */}
                    
                    {/* Filter Bar */}
                    <div className="flex justify-between items-center px-2">
                        <div className="flex items-center gap-3">
                            <span className="text-sm text-gray-600 font-semibold uppercase tracking-wider">Filter By:</span>
                            <div className="join shadow-sm">
                                {(["all", "week", "month"] as const).map((f) => (
                                    <button
                                        key={f}
                                        onClick={() => setTimeFilter(f)}
                                        className={`join-item btn btn-sm border-none ${
                                            timeFilter === f
                                                ? "btn-neutral text-white"
                                                : "btn-ghost bg-white text-black hover:bg-gray-100"
                                        }`}
                                    >
                                        {f === "all" ? "All" : f === "week" ? "This Week" : "This Month"}
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Stats Grid - Using Grid instead of Flex for perfect spacing */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-10" >
                        {statCards.map((stat) => (
                            <DispatchDashboardCard key={stat.label} size={Size.small}>
                                <div className="flex flex-col items-center justify-center py-2">
                                    <span className="text-3xl mb-1">{stat.icon}</span>
                                    <p className="text-gray-500 text-xs font-medium uppercase">{stat.label}</p>
                                    <p className={`text-3xl font-black my-1 ${stat.color}`}>{stat.value}</p>
                                    <p className="text-[10px] text-gray-400 italic">{stat.desc}</p>
                                </div>
                            </DispatchDashboardCard>
                        ))}
                    </div>
                </div>
            </CardContainer>

            {/* Medium level - Added margin-top for separation */}
            <div className="mt-8">
                <CardContainer size={sizeContainer.large}>
                    <DispatchChartCard
                        title="Teams Dispatched"
                        data={MOCK_UNITS}
                        filterBy="none"
                        size={Size.large}
                    />
                </CardContainer>
            </div>

            {/* Bottom level */}
            <div className="mt-8">
                <CardContainer size={sizeContainer.medium}>
                    <DispatchChartCard
                        title="Dispatched Units by Department"
                        data={MOCK_UNITS}
                        filterBy="department"
                        size={Size.medium}
                    />
                    <DispatchChartCard
                        title="Dispatched Units by Location"
                        data={MOCK_UNITS}
                        filterBy="location"
                        size={Size.medium}
                    />
                </CardContainer>
            </div>
        </div>
    );
}
