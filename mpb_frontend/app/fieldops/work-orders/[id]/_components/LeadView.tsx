"use client";
import Link from "next/link";
import { Package, Truck } from "lucide-react";
import { useSearchParams } from "next/navigation";
import type { WorkOrder } from "../_data/workOrdersData";
import WorkOrderShared from "./WorkOrderShared";

const EQUIPMENT_NAMES: Record<number, string> = {
  1: "Drill A", 2: "Screwdriver A", 3: "Drill B",  4: "Wrench A",
  5: "Drill C", 6: "Hammer A",      7: "Wrench B",  8: "Drill D",
  9: "Hammer B", 10: "Safety Gloves", 11: "Boots A", 12: "Boots B",
};

const VEHICLE_NAMES: Record<number, string> = {
  1: "Truck A",   2: "Truck B",   3: "Truck C",
  4: "Van A",     5: "Van B",     6: "Van C",
  7: "Tractor A", 8: "Tractor B", 9: "Tractor C",
  10: "Van D",    11: "Van E",    12: "Van F",
};

export default function LeadView({ workOrder }: { workOrder: WorkOrder }) {
  const searchParams = useSearchParams();

  const equipmentParam = searchParams.get("equipment") ?? "";
  const vehicleParam   = searchParams.get("vehicles")  ?? "";

  const newEquipment = equipmentParam
    ? equipmentParam.split(",").map(Number).filter(Boolean)
        .map((id) => EQUIPMENT_NAMES[id]).filter(Boolean)
    : [];

  const newVehicles = vehicleParam
    ? vehicleParam.split(",").map(Number).filter(Boolean)
        .map((id) => VEHICLE_NAMES[id]).filter(Boolean)
    : [];

  const allEquipment = [...new Set([...workOrder.equipment, ...newEquipment])];
  const allVehicles  = [...new Set([...workOrder.vehicles,  ...newVehicles])];

  return (
    <WorkOrderShared workOrder={workOrder}>

      {/* Equipment */}
      <div className="bg-base-100 rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="font-semibold text-lg flex items-center gap-2">
          <Package size={20} />
          Equipment
        </h3>

        {allEquipment.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {allEquipment.map((item, index) => (
              <span key={index} className="badge badge-outline badge-lg p-3">
                {item}
              </span>
            ))}
          </div>
        ) : (
          <p className="opacity-70">No equipment assigned yet</p>
        )}

        <Link
          href={`/fieldops/equipment?returnTo=${workOrder.id}`}
          className="btn btn-outline w-full"
        >
          + Add Equipment
        </Link>
      </div>

      {/* Vehicles */}
      <div className="bg-base-100 rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="font-semibold text-lg flex items-center gap-2">
          <Truck size={20} />
          Vehicles
        </h3>

        {allVehicles.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {allVehicles.map((item, index) => (
              <span key={index} className="badge badge-outline badge-lg p-3">
                {item}
              </span>
            ))}
          </div>
        ) : (
          <p className="opacity-70">No vehicles assigned yet</p>
        )}

        <Link
          href={`/fieldops/vehicles?returnTo=${workOrder.id}`}
          className="btn btn-outline w-full"
        >
          + Add Vehicle
        </Link>
      </div>

      <Link
        href={`/fieldops/work-orders/${workOrder.id}/roll-call`}
        className="btn btn-primary w-full"
      >
        Start Work
      </Link>

    </WorkOrderShared>
  );
}