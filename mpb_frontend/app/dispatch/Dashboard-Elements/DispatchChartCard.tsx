//This is a reusable component that can be used for the following cards,
//Teams Dispatched, Dispatched Units by Department, Dispatched Units by Location
//same component, different data filter and size.

"use client";
import { ReactNode } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export enum Size {
  small = "text-xl",
  medium = "text-2xl",
  large = "text-3xl",
}

export type FilterBy = "none" | "department" | "location";

export interface DispatchedUnit {
  id: string;
  teamName: string;
  department: string; // e.g. "Water", "Electricity", "Roads", "Sanitation"
  location: string;   // e.g. "Zone A", "Zone B"
  status: "Active" | "En Route" | "On Site" | "Returning";
}

interface DispatchChartCardProps {
  title: string;
  data: DispatchedUnit[];
  filterBy: FilterBy;
  size: Size;
  children?: ReactNode; // optional override for custom content
}

// ─── Helpers ─────────────────────────────────────────────────────────────────

const STATUS_COLORS: Record<DispatchedUnit["status"], string> = {
  Active: "bg-green-400",
  "En Route": "bg-blue-400",
  "On Site": "bg-yellow-400",
  Returning: "bg-gray-400",
};

/** Group an array of units by a string key */
function groupBy(units: DispatchedUnit[], key: "department" | "location") {
  return units.reduce<Record<string, DispatchedUnit[]>>((acc, unit) => {
    const k = unit[key];
    if (!acc[k]) acc[k] = [];
    acc[k].push(unit);
    return acc;
  }, {});
}

// ─── Sub-views ────────────────────────────────────────────────────────────────

/** "Teams Dispatched" – full list of all units */
function AllTeamsView({ data }: { data: DispatchedUnit[] }) {
  if (data.length === 0)
    return <p className="text-gray-500 text-sm mt-2">No teams dispatched.</p>;

  return (
    <ul className="mt-3 space-y-2 overflow-y-auto max-h-full pr-1">
      {data.map((unit) => (
        <li
          key={unit.id}
          className="flex items-center justify-between bg-white/60 rounded-lg px-3 py-2 text-sm"
        >
          <span className="font-semibold text-gray-800">{unit.teamName}</span>
          <span className="text-gray-500 text-xs">{unit.department} · {unit.location}</span>
          <span
            className={`inline-block text-xs text-white font-medium px-2 py-0.5 rounded-full ${STATUS_COLORS[unit.status]}`}
          >
            {unit.status}
          </span>
        </li>
      ))}
    </ul>
  );
}

/** "Dispatched Units by Department" or "by Location" – grouped bar-style breakdown */
function GroupedView({
  data,
  groupKey,
}: {
  data: DispatchedUnit[];
  groupKey: "department" | "location";
}) {
  const groups = groupBy(data, groupKey);
  const total = data.length || 1; // avoid division by zero

  if (data.length === 0)
    return <p className="text-gray-500 text-sm mt-2">No units to display.</p>;

  const BAR_COLORS = [
    "bg-blue-400",
    "bg-green-400",
    "bg-yellow-400",
    "bg-red-400",
    "bg-purple-400",
    "bg-pink-400",
  ];

  return (
    <ul className="mt-3 space-y-3 overflow-y-auto max-h-full pr-1">
      {Object.entries(groups).map(([label, units], idx) => {
        const pct = Math.round((units.length / total) * 100);
        return (
          <li key={label}>
            <div className="flex justify-between text-sm mb-1">
              <span className="font-semibold text-gray-800">{label}</span>
              <span className="text-gray-500">
                {units.length} unit{units.length !== 1 ? "s" : ""}
              </span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3">
              <div
                className={`h-3 rounded-full ${BAR_COLORS[idx % BAR_COLORS.length]} transition-all duration-500`}
                style={{ width: `${pct}%` }}
              />
            </div>
          </li>
        );
      })}
    </ul>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function DispatchChartCard({
  title,
  data,
  filterBy,
  size,
  children,
}: DispatchChartCardProps) {
  return (
    <div className="card h-full bg-gray-300 p-5 text-black w-full transition-all duration-300 ease-in-out shadow-sm hover:shadow-lg hover:scale-[1.02] flex flex-col rounded-xl">
      {/* Title */}
      <h2 className={`font-bold ${size}`}>{title}</h2>

      {/* Content area */}
      <div className="flex-1 overflow-hidden">
        {children ?? (
          <>
            {filterBy === "none" && <AllTeamsView data={data} />}
            {filterBy === "department" && (
              <GroupedView data={data} groupKey="department" />
            )}
            {filterBy === "location" && (
              <GroupedView data={data} groupKey="location" />
            )}
          </>
        )}
      </div>
    </div>
  );
}