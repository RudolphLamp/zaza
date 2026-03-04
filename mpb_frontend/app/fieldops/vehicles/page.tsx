"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Home } from "lucide-react";
import { FaTruck }        from "react-icons/fa";
import { FaShuttleVan }   from "react-icons/fa";

interface VehicleItem {
  id: number;
  name: string;
  type: string;
  icon: ComponentType<{ size?: number; className?: string }>;
}

const VEHICLE_ITEMS: VehicleItem[] = [
  { id: 1, name: "Truck A", type: "Tow Truck", icon:FaTruck },
  { id: 2, name: "Truck B", type: "Tow Truck", icon:FaTruck },
  { id: 3, name: "Truck C", type: "Tow Truck", icon:FaTruck },
  { id: 4, name: "Van A",   type: "Service Van", icon:FaShuttleVan },
  { id: 5, name: "Van B",   type: "Service Van", icon:FaShuttleVan },
  { id: 6, name: "Van C",   type: "Service Van", icon:FaShuttleVan },
];

export default function SelectVehiclesPage() {
  const [search, setSearch] = useState("");

  const filtered = VEHICLE_ITEMS.filter(
    (item) =>
      item.name.toLowerCase().includes(search.toLowerCase()) ||
      item.type.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="bg-base-200 min-h-screen pb-6">

      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <Link href="/fieldops/equipment" className="btn btn-sm btn-outline flex items-center gap-1">
          <ArrowLeft size={16} />
          back
        </Link>
        <div className="avatar placeholder">
          <div className="bg-neutral text-neutral-content rounded-full w-9">
            <span className="text-sm font-bold">G</span>
          </div>
        </div>
        <Link href="/fieldops" className="btn btn-circle btn-outline">
          <Home size={20} />
        </Link>
      </div>

      {/* Title */}
      <h1 className="text-center text-3xl font-bold text-base-content mt-1 mb-4">
        Select Vehicles
      </h1>

      {/* Search */}
      <div className="px-4 mb-4">
        <input
          type="text"
          placeholder="Search ..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input input-bordered w-full rounded-full"
        />
      </div>

      {/* Vehicles Grid */}

    </div>
  );
}