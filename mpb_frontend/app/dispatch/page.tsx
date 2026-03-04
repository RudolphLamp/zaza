"use client"
import { useState } from "react";
import CardContainer, { sizeContainer } from "./Dashboard-Elements/CardContainer";
import DispatchDashboardCard, { Size } from "./Dashboard-Elements/DashboardCard";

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
        <div className="min-h-screen  bg-gray-200 text-center overflow-y-auto p-10 w-full">
            <h1 className="text-5xl text-black mb-4">Dispatch Dashboard</h1>

            <div className="flex justify-between items-center mb-2 px-8">
                {/* Filter*/}
                <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500 font-medium">Filter:</span>
                    <div className="join">
                        {(["all", "week", "month"] as const).map((f) => (
                            <button
                                key={f}
                                onClick={() => setTimeFilter(f)}
                                className={`join-item btn btn-sm ${timeFilter === f
                                        ? "btn-neutral text-white"
                                        : "btn-ghost bg-white text-black"
                                    }`}
                            >

                                {f === "all" ? "All" : f === "week" ? "This Week" : "This Month"}
                            </button>

                        ))}
                    </div>
                </div>
            </div>

            {/* Top Stats level */}


            <CardContainer size={sizeContainer.small}>
                {statCards.map((stat) => (
                    <DispatchDashboardCard key={stat.label} size={Size.small}>
                        <div className="flex flex-col items-center justify-center gap-1">
                            <p className="text-2xl">{stat.icon}</p>
                            <p className="text-gray-500 text-sm">{stat.label}</p>
                            <p className={`text-3xl font-bold ${stat.color}`}>{stat.value}</p>
                            <p className="text-xs text-gray-400">{stat.desc}</p>
                        </div>
                    </DispatchDashboardCard>
                ))}
            </CardContainer>


            {/*medium level*/}
            <CardContainer size={sizeContainer.large}>
                <DispatchDashboardCard placeHolderText="Teams dispatched" size={Size.large}>
                </DispatchDashboardCard>
            </CardContainer>

            {/*top level*/}

            <CardContainer size={sizeContainer.medium}>
                <DispatchDashboardCard placeHolderText="Dispatched units by department" size={Size.medium}>
                </DispatchDashboardCard>


                <DispatchDashboardCard placeHolderText="Dispatched units by location" size={Size.medium}>
                </DispatchDashboardCard>


            </CardContainer>
        </div>
    );
}
