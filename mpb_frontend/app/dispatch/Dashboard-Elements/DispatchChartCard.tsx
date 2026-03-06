"use client";
import { ReactNode } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export enum Size {
  small = "text-xl",
  medium = "text-2xl",
  large = "text-3xl",
}

export type FilterBy = "count" | "none" | "department" | "location";

export interface DispatchedUnit {
  id: string;
  teamName: string;
  department: string;
  location: string;
  status: "Active" | "En Route" | "On Site" | "Returning";
}

interface DispatchChartCardProps {
  title: string;
  data: DispatchedUnit[];
  filterBy: FilterBy;
  size: Size;
  countStatus?: DispatchedUnit["status"][];
  children?: ReactNode;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

const STATUS_COLORS: Record<DispatchedUnit["status"], string> = {
  Active: "bg-green-400",
  "En Route": "bg-blue-400",
  "On Site": "bg-yellow-400",
  Returning: "bg-gray-400",
};

function groupBy(units: DispatchedUnit[], key: "department" | "location") {
  return units.reduce<Record<string, DispatchedUnit[]>>((acc, unit) => {
    const k = unit[key];
    if (!acc[k]) acc[k] = [];
    acc[k].push(unit);
    return acc;
  }, {});
}

// ─── Sub-views ────────────────────────────────────────────────────────────────

function CountView({
  data,
  countStatus,
}: {
  data: DispatchedUnit[];
  countStatus?: DispatchedUnit["status"][];
}) {
  const count = countStatus
    ? data.filter((u) => countStatus.includes(u.status)).length
    : data.length;

  return (
    <div className="flex items-center justify-center h-full">
      <span className="text-5xl font-black text-gray-700">{count}</span>
    </div>
  );
}

/** Reusable team list — same layout used by ALL three middle/bottom cards */
function TeamList({ units }: { units: DispatchedUnit[] }) {
  if (units.length === 0)
    return <p className="text-gray-500 text-sm mt-2">No teams to display.</p>;

  return (
    <ul className="mt-3  space-y-2 overflow-y-auto justify-center justify-items-center  max-h-full pr-1">
      {units.map((unit) => (
        <li
          key={unit.id}
          className="flex items-center mt-5 w-full  text-black bg-gray-300/80 justify-between rounded-lg px-3  py-3 text-sm"
        >
          <span className="font-semibold ">{unit.teamName}</span>
          <span className=" text-black font-bold text-xs text-center">
            {unit.department} · {unit.location}
          </span>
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

/** "Teams Dispatched" — all units, no grouping */
function AllTeamsView({ data }: { data: DispatchedUnit[] }) {
  return <TeamList units={data} />;
}

/** "Dispatched Units by Department/Location" — same list, split into labelled groups */
function GroupedView({
  data,
  groupKey,
}: {
  data: DispatchedUnit[];
  groupKey: "department" | "location";
}) {
  const groups = groupBy(data, groupKey);

  if (data.length === 0)
    return <p className="text-gray-500 text-sm mt-2">No units to display.</p>;

  return (
    <div className="mt-3 space-y-4 overflow-y-auto max-h-full pr-1">
      {Object.entries(groups).map(([label, units]) => (
        <div key={label}>
          <h3 className="text-xs font-bold uppercase tracking-widest text-gray-500 mb-1 px-1">
            {label}
          </h3>
          <TeamList units={units} />
        </div>
      ))}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

export default function DispatchChartCard({
  title,
  data,
  filterBy,
  size,
  countStatus,
  children,
}: DispatchChartCardProps) {
  return (
    <div className="card h-full bg-white   p-4 text-black w-full transition-all duration-300 ease-in-out shadow-sm hover:shadow-lg hover:scale-[1.02] flex flex-col rounded-xl">
      <h2 className={`font-bold ${size}`}>{title}</h2>
      <div className="flex-1 overflow-hidden">
        {children ?? (
          <>
            {filterBy === "count" && (
              <CountView data={data} countStatus={countStatus} />
            )}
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