<<<<<<< HEAD
import { title } from "process";
import StatCard from "./components/StatCard";
import { stat } from "fs";

const mockStats = [
    {
        title: "Total Open Faults",
        value: 128,
        description: "Currently open",
        icon: "📝",
        trend: "neutral" as const,
    },

    {
        title: "Unassigned Faults",
        value: 34,
        description: "Awaiting assignment",
        icon: "⏳",
        trend: "down" as const,
    },

    {
        title: "Critical Tasks",
        value: 12,
        description: "High priority",
        icon: "🚨",
        trend: "down" as const,
    },

        {
        title: "Active Teams",
        value: 8,
        description: "Currently deployed",
        icon: "👷‍♂️",
        trend: "up" as const,
    },


];

export default function DispatchDashboard() {
    return (
        <main className="p-6">
            <h1 className="text-2xl font-bold mb-6">Dispatch Dashboard</h1>

            <div className="stats shadow w-full grid grid-cols-4">
                {mockStats.map((stat) => (
                    <StatCard key={stat.title} {...stat} />
                ))}
            </div>

        </main>
    );
=======
// This will be the dashboard of the dispatch team 

import CardContainer, { sizeContainer } from "./Dashboard-Elements/CardContainer";
import DispatchDashboardCard, { Size } from "./Dashboard-Elements/DashboardCard";



// Top level cards [ Total Open Faults, Unassigned Faults, Criticla Tasks , Active Teams (TBC) ] , 
// Mid level [Outstanding Work orders]
// Low level [Dispatched Units by Department, Dispatched Units by location]
export default function DispatchDashboard() {

    return (
        <div className="h-screen   bg-gray-200 text-center overflow-y-hidden p-10  w-full">
            <h1 className="text-5xl text-black">Dispatch Dashboard</h1>
            <CardContainer size={sizeContainer.small}>
                <DispatchDashboardCard placeHolderText="Total Open Faults" size={Size.small} >
                </DispatchDashboardCard>

                <DispatchDashboardCard placeHolderText="Unassigned Faults" size={Size.small}>
                </DispatchDashboardCard>

                <DispatchDashboardCard placeHolderText="Active Teams" size={Size.small}>
                </DispatchDashboardCard>
            </CardContainer>

            <CardContainer size={sizeContainer.large}>
                <DispatchDashboardCard placeHolderText="Teams dispatched" size={Size.large}>
                </DispatchDashboardCard>
            </CardContainer>

            <CardContainer size={sizeContainer.medium}>

                <DispatchDashboardCard placeHolderText="Dispatched units by department" size={Size.medium}>
                </DispatchDashboardCard>

                <DispatchDashboardCard placeHolderText="Dispatched units by location" size={Size.medium}>
                </DispatchDashboardCard>

            </CardContainer>
        </div>
    )
>>>>>>> origin/dispatch-dev
}