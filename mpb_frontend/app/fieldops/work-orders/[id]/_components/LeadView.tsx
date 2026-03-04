import Link from "next/link";
import {Package, Truck } from "lucide-react";
import type { WorkOrder } from "../_data/workOrdersData";
import WorkOrderShared from "./WorkOrderShared";

export default function LeadView({ workOrder }: { workOrder: WorkOrder }) {
  return (
    <WorkOrderShared workOrder={workOrder}>
      {/* Equipment */}
      <div className="bg-base-100 rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="font-semibold text-lg flex items-center gap-2">
          <Package size={20} />
          Equipment
        </h3>

        {workOrder.equipment.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {workOrder.equipment.map((item, index) => (
              <span key={index} className="badge badge-outline badge-lg p-3">
                {item}
              </span>
            ))}
          </div>
        ) : (
          <p className="opacity-70">No equipment assigned yet</p>
        )}

        <button className="btn btn-outline w-full">+ Add Equipment</button>
      </div>

      {/* Vehicles */}
      <div className="bg-base-100 rounded-2xl p-6 shadow-sm space-y-4">
        <h3 className="font-semibold text-lg flex items-center gap-2">
          <Truck size={20} />
          Vehicles
        </h3>

        {workOrder.vehicles.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {workOrder.vehicles.map((item, index) => (
              <span key={index} className="badge badge-outline badge-lg p-3">
                {item}
              </span>
            ))}
          </div>
        ) : (
          <p className="opacity-70">No vehicles assigned yet</p>
        )}

        <button className="btn btn-outline w-full">+ Add Vehicle</button>
      </div>

      {/* Action - this is now no longer an action , when the team leader clicks the start work button it will then take them to the roll call page */}
      <Link
        href = {`/fieldops/work-orders/${workOrder.id}/roll-call`}
        className ="btn btn-primary w-full"
        >
        Start Work
        </Link>
    </WorkOrderShared>
  );
}