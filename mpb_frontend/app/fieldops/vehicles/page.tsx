"use client";
import { Suspense, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Home } from "lucide-react";
import { ComponentType, useRef } from "react";
import { useRouter } from "next/navigation";
import { useSearchParams } from "next/navigation";
import { FaTruck, FaShuttleVan, FaTractor } from "react-icons/fa";

type VehicleType = "All" | "Tow Truck" | "Service Van" | "Tractor";

interface VehicleItem {
  id: number;
  name: string;
  type: VehicleType;
  icon: ComponentType<{ size?: number; className?: string }>;
  inUse: boolean;
}

const VEHICLE_TYPES: VehicleType[] = ["All", "Tow Truck", "Service Van", "Tractor"];

const VEHICLE_ITEMS: VehicleItem[] = [
  { id: 1,  name: "Truck A",   type: "Tow Truck",   icon: FaTruck,      inUse: false },
  { id: 2,  name: "Truck B",   type: "Tow Truck",   icon: FaTruck,      inUse: true  },
  { id: 3,  name: "Truck C",   type: "Tow Truck",   icon: FaTruck,      inUse: false },
  { id: 4,  name: "Van A",     type: "Service Van", icon: FaShuttleVan, inUse: false },
  { id: 5,  name: "Van B",     type: "Service Van", icon: FaShuttleVan, inUse: false },
  { id: 6,  name: "Van C",     type: "Service Van", icon: FaShuttleVan, inUse: false },
  { id: 7,  name: "Tractor A", type: "Tractor",     icon: FaTractor,    inUse: false },
  { id: 8,  name: "Tractor B", type: "Tractor",     icon: FaTractor,    inUse: true  },
  { id: 9,  name: "Tractor C", type: "Tractor",     icon: FaTractor,    inUse: false },
  { id: 10, name: "Van D",     type: "Service Van", icon: FaShuttleVan, inUse: false },
  { id: 11, name: "Van E",     type: "Service Van", icon: FaShuttleVan, inUse: false },
  { id: 12, name: "Van F",     type: "Service Van", icon: FaShuttleVan, inUse: false },
];

const EQUIPMENT_NAMES: Record<number, string> = {
  1: "Drill A", 2: "Screwdriver A", 3: "Drill B",  4: "Wrench A",
  5: "Drill C", 6: "Hammer A",      7: "Wrench B",  8: "Drill D",
  9: "Hammer B", 10: "Safety Gloves", 11: "Boots A", 12: "Boots B",
};

export default function SelectVehiclesPage() {
  return (
    <Suspense fallback={<div>Loading vehicles...</div>}>
      <SelectVehiclesContent />
    </Suspense>
  );
}

function SelectVehiclesContent() {
  const router       = useRouter();
  const searchParams = useSearchParams();
  const modalRef     = useRef<HTMLDialogElement>(null);

  const [vehicleItems, setVehicleItems] = useState<VehicleItem[]>(VEHICLE_ITEMS);
  const [search, setSearch]             = useState("");
  const [type, setType]                 = useState<VehicleType>("All");
  const [selectedIds, setSelectedIds]   = useState<number[]>([]);

  // If returnTo is set, page was opened from a work order
  const returnTo = searchParams.get("returnTo");

  const equipmentParam = searchParams.get("equipment") ?? "";
  const selectedEquipmentIds = equipmentParam
    ? equipmentParam.split(",").map(Number).filter(Boolean)
    : [];

  const filtered = vehicleItems.filter((item) => {
    const matchSearch = item.name.toLowerCase().includes(search.toLowerCase()) ||
                        item.type.toLowerCase().includes(search.toLowerCase());
    const matchType   = type === "All" || item.type === type;
    return matchSearch && matchType;
  });

  const toggleSelect = (id: number) =>
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );

  const handleFinish = () => {
    setVehicleItems((prev) =>
      prev.map((item) =>
        selectedIds.includes(item.id) ? { ...item, inUse: true } : item
      )
    );
    modalRef.current?.showModal();
  };

  const handleSkip = () => modalRef.current?.showModal();

  const handleConfirm = () => {
    modalRef.current?.close();
    if (returnTo) {
    // Carry equipment param forward so LeadView gets both
    router.push(
      `/fieldops/work-orders/${returnTo}?equipment=${equipmentParam}&vehicles=${selectedIds.join(",")}`
    );
    } else {
    router.push("/fieldops/work-orders");
    }
  };

  const selectedVehicleNames = vehicleItems
    .filter((v) => selectedIds.includes(v.id))
    .map((v) => v.name);

  const selectedEquipmentNames = selectedEquipmentIds
    .map((id) => EQUIPMENT_NAMES[id])
    .filter(Boolean);

  return (
    <div className="bg-base-200 min-h-screen pb-6">

      {/* Header */}
      <div className="flex items-center justify-between px-4 pt-4 pb-2">
        <Link
          href={returnTo ? `/fieldops/work-orders/${returnTo}` : "/fieldops/equipment"}
          className="btn btn-sm btn-outline flex items-center gap-1"
        >
          <ArrowLeft size={16} />
          back
        </Link>

        <Link href="/fieldops" className="btn btn-circle btn-outline">
          <Home size={20} />
        </Link>
      </div>

      {/* Title */}
      <h1 className="text-center text-3xl font-bold text-base-content mt-1 mb-4">
        Select Vehicles
      </h1>

      {/* Search & Filter */}
      <div className="px-4 space-y-3 mb-4">
        <input
          type="text"
          placeholder="Search ..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input input-bordered w-full rounded-full"
        />
        <select
          value={type}
          onChange={(e) => setType(e.target.value as VehicleType)}
          className="select select-bordered rounded-full w-auto"
        >
          {VEHICLE_TYPES.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      {/* Vehicles Grid */}
      <div className="grid grid-cols-3 gap-12 px-4">
        {filtered.map((item) => {
          const Icon = item.icon;
          const isSelected = selectedIds.includes(item.id);
          return (
            <div
              key={item.id}
              className={`flex flex-col items-center gap-8 ${
                item.inUse ? "opacity-40 pointer-events-none" : ""
              }`}
            >
              <div className="w-75 aspect-square rounded-full bg-base-300 flex items-center justify-center overflow-hidden">
                <Icon size={48} className="text-base-content" />
              </div>

              <p className="text-sm font-medium text-base-content text-center">
                {item.name}
              </p>

              {item.inUse ? (
                <span className="badge badge-ghost text-xs">In Use</span>
              ) : (
                <button
                  onClick={() => toggleSelect(item.id)}
                  className={`btn btn-sm rounded-full px-10 ${
                    isSelected ? "btn-neutral" : "btn-outline"
                  }`}
                >
                  {isSelected ? "✓ Selected" : "Select"}
                </button>
              )}
            </div>
          );
        })}
      </div>

      {/* Selected count */}
      <p className="text-sm text-base-content opacity-60 text-center mt-8">
        {selectedIds.length} vehicle{selectedIds.length !== 1 ? "s" : ""} selected
      </p>

      {/* Finish / Skip */}
      <div className="flex justify-center items-center mt-4 gap-4">
        <button
          onClick={handleFinish}
          disabled={selectedIds.length === 0}
          className="btn btn-neutral rounded-2xl text-lg disabled:opacity-40 w-80"
        >
          Finish
        </button>
        {selectedIds.length === 0 && (
          <button
            onClick={handleSkip}
            className="btn btn-ghost btn-sm rounded-2xl text-base-content opacity-60"
          >
            Skip — no vehicle needed
          </button>
        )}
      </div>

      {/* Confirmation Modal — only shown on happy path, not when returnTo is set */}
      <dialog ref={modalRef} className="modal">
        <div className="modal-box space-y-4">

          <h3 className="font-bold text-xl text-base-content">Confirm Selection</h3>
          <p className="text-sm text-base-content opacity-60">
            Please review your selections before starting the job.
          </p>

          {/* Equipment summary */}
          <div className="bg-base-200 rounded-2xl p-4 space-y-2">
            <p className="font-semibold text-base-content">Equipment</p>
            {selectedEquipmentNames.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {selectedEquipmentNames.map((name) => (
                  <span key={name} className="badge badge-outline">{name}</span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-base-content opacity-50">None selected</p>
            )}
          </div>

          {/* Vehicles summary */}
          <div className="bg-base-200 rounded-2xl p-4 space-y-2">
            <p className="font-semibold text-base-content">Vehicles</p>
            {selectedVehicleNames.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {selectedVehicleNames.map((name) => (
                  <span key={name} className="badge badge-outline">{name}</span>
                ))}
              </div>
            ) : (
              <p className="text-sm text-base-content opacity-50">None selected</p>
            )}
          </div>

          {/* Actions */}
          <div className="modal-action">
            <button
              className="btn btn-ghost"
              onClick={() => modalRef.current?.close()}
            >
              Go Back
            </button>
            <button
              className="btn btn-neutral rounded-xl"
              onClick={handleConfirm}
            >
              Confirm & Start Job
            </button>
          </div>

        </div>

        {/* Click outside to close */}
        <form method="dialog" className="modal-backdrop">
          <button>close</button>
        </form>
      </dialog>

    </div>
  );
}
