import Link from "next/link";
import {
  ArrowLeft,
  Home,
  Calendar,
  MapPin,
  AlertCircle,
  FileText,
  User,
} from "lucide-react";
import type { WorkOrder } from "../_data/workOrdersData";//delete this _data folder and file once API calls are introduced

export default function WorkOrderShared({
  workOrder,
  children,
}: {
  workOrder: WorkOrder;
  children?: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-base-200 p-4 pb-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/fieldops/work-orders"
          className="btn btn-sm btn-outline flex items-center gap-1"
        >
          <ArrowLeft size={20} />
          back
        </Link>
        <h1 className="text-xl font-semibold">Work Order Details</h1>
        <Link href="/fieldops" className="btn btn-circle btn-outline" aria-label="Home">
          <Home size={20} />
        </Link>
      </div>

      <div className="max-w-2xl mx-auto space-y-6">
        {/* Title Section */}
        <div className="bg-base-100 rounded-2xl p-6 shadow-sm">
          <div className="text-sm opacity-70 mb-1">{workOrder.id}</div>
          <h2 className="text-2xl font-bold">{workOrder.title}</h2>
        </div>

        {/* Details */}
        <div className="bg-base-100 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <FileText size={20} />
            Details
          </h3>

          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <MapPin size={18} className="opacity-70 mt-0.5" />
              <div>
                <div className="text-sm opacity-70">Location</div>
                <div>{workOrder.location}</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <User size={18} className="opacity-70 mt-0.5" />
              <div>
                <div className="text-sm opacity-70">Assigned To</div>
                <div>{workOrder.assignedTo}</div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Calendar size={18} className="opacity-70 mt-0.5" />
              <div className="flex-1">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm opacity-70">Created</div>
                    <div>{workOrder.createdDate}</div>
                  </div>
                  <div>
                    <div className="text-sm opacity-70">Due Date</div>
                    <div>{workOrder.dueDate}</div>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <AlertCircle size={18} className="opacity-70 mt-0.5" />
              <div className="flex-1">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <div className="text-sm opacity-70">Status</div>
                    <span
                      className={`badge ${
                        workOrder.status === "Pending"
                          ? "badge-warning"
                          : workOrder.status === "In Progress"
                          ? "badge-info"
                          : "badge-success"
                      }`}
                    >
                      {workOrder.status}
                    </span>
                  </div>
                  <div>
                    <div className="text-sm opacity-70">Priority</div>
                    <span
                      className={`badge ${
                        workOrder.priority === "Critical"
                          ? "badge-error"
                          : workOrder.priority === "High"
                          ? "badge-warning"
                          : "badge-info"
                      }`}
                    >
                      {workOrder.priority}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-base-300">
            <div className="text-sm opacity-70 mb-2">Description</div>
            <p>{workOrder.description}</p>
          </div>

          <div className="pt-4 border-t border-base-300">
            <div className="text-sm opacity-70 mb-2">Notes</div>
            <p>{workOrder.notes}</p>
          </div>
        </div>

        {/*Extra sections injected here for Team Lead only */}
        {children}
      </div>
    </div>
  );
}