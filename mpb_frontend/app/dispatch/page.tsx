"use client"
import { useState } from "react";
// Import the specific icons from lucide-react
import {
    ClipboardList,
    Hammer,
    AlertCircle,
    Users,
    Filter,
    LayoutDashboard
} from "lucide-react";

import CardContainer from "./Dashboard-Elements/CardContainer";
import DispatchDashboardCard, { Size } from "./Dashboard-Elements/DashboardCard";
import DispatchChartCard from "./Dashboard-Elements/DispatchChartCard";
import type { DispatchedUnit } from "./Dashboard-Elements/DispatchChartCard";

const mockData = {
    all: { totalFaults: 128, unassigned: 34, critical: 12, activeTeams: 8 },
    week: { totalFaults: 45, unassigned: 12, critical: 5, activeTeams: 6 },
    month: { totalFaults: 89, unassigned: 23, critical: 9, activeTeams: 7 },
};

const MOCK_UNITS: DispatchedUnit[] = [
    { id: "1", teamName: "Team Alpha", department: "Water", location: "Zone A", status: "On Site" },
    { id: "2", teamName: "Team Bravo", department: "Electricity", location: "Zone B", status: "En Route" },
    { id: "3", teamName: "Team Charlie", department: "Roads", location: "Zone A", status: "Active" },
    { id: "4", teamName: "Team Delta", department: "Sanitation", location: "Zone C", status: "Returning" },
    { id: "5", teamName: "Team Echo", department: "Water", location: "Zone B", status: "On Site" },
    { id: "6", teamName: "Team Foxtrot", department: "Electricity", location: "Zone D", status: "Active" },
];

export default function DispatchDashboard() {
    const [timeFilter, setTimeFilter] = useState<"all" | "week" | "month">("all");
    const [sortOrder] = useState<"highest" | "lowest">("highest");

    const stats = mockData[timeFilter];

    // Updated statCards to use Lucide components
    const statCards = [
        {
            icon: <ClipboardList className="w-8 h-8 text-blue-500" />,
            label: "Total Open Faults",
            value: stats.totalFaults,
            color: "text-blue-500",
            desc: "Currently open"
        },
        {
            icon: <Hammer className="w-8 h-8 text-red-500" />,
            label: "Unassigned Faults",
            value: stats.unassigned,
            color: "text-red-500",
            desc: "Awaiting assignment"
        },
        {
            icon: <AlertCircle className="w-8 h-8 text-red-600" />,
            label: "Critical Tasks",
            value: stats.critical,
            color: "text-red-600",
            desc: "High priority"
        },
        {
            icon: <Users className="w-8 h-8 text-green-500" />,
            label: "Active Teams",
            value: stats.activeTeams,
            color: "text-green-500",
            desc: "Currently deployed"
        },
    ].sort((a, b) => sortOrder === "highest" ? b.value - a.value : a.value - b.value);

   return (
    <div className="max-h-[150vh] bg-gray-100 overflow-y-auto p-10 w-full">
        <h1 className="text-3xl text-black font-bold mb-8">Dispatch Dashboard</h1>

        <div className="flex flex-col gap-6">
            <div className="flex justify-between items-center">
                <div className="flex items-center gap-3">
                    <Filter className="w-4 h-4 text-gray-500" />
                    <span className="text-sm text-gray-600 font-semibold uppercase">Filter By:</span>
                    <div className="join border border-gray-200">
                        {(["all", "week", "month"] as const).map((f) => (
                            <button
                                key={f}
                                onClick={() => setTimeFilter(f)}
                                className={`join-item btn btn-sm border-none px-6 ${
                                    timeFilter === f ? "btn-neutral text-white" : "bg-white text-black"
                                }`}
                            >
                                {f === "all" ? "All" : f === "week" ? "This Week" : "This Month"}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 h-[20vh]">
                {statCards.map((stat) => (
                    <DispatchDashboardCard key={stat.label} size={Size.small} classname="">
                        <div className="flex flex-col items-center  h-[10vh]">
                            <div className="mb-2">{stat.icon}</div>
                            <p className="text-gray-500 text-xs font-bold uppercase">{stat.label}</p>
                            <p className={`text-4xl font-black ${stat.color}`}>{stat.value}</p>
                            <p className="text-[10px] text-gray-400">{stat.desc}</p>
                        </div>
                    </DispatchDashboardCard>
                ))}
            </div>
        </div>

        <div className="mt-8 h-[40vh]">
            <CardContainer classname="h-full">
                <DispatchChartCard
                    title="Teams Dispatched"
                    data={MOCK_UNITS}
                    filterBy="none"
                    size={Size.large}
                />
            </CardContainer>
        </div>

        <div className="mt-8 mb-10 h-[30vh]">
            <CardContainer classname="h-full flex gap-4">
                <DispatchChartCard
                    title="By Department"
                    data={MOCK_UNITS}
                    filterBy="department"
                    size={Size.medium}
                />
                <DispatchChartCard
                    title="By Location"
                    data={MOCK_UNITS}
                    filterBy="location"
                    size={Size.medium}
                />
            </CardContainer>
        </div>
    </div>
);
}