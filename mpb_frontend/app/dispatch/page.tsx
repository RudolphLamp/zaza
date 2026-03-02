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
}