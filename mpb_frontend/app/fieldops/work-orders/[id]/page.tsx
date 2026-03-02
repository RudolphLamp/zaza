import Link from "next/link";
import { ArrowLeft, Home } from "lucide-react";

// Mock data - replace with API call
const workOrdersData = {
  "WO-1": {
    id: "WO-1",
    title: "Fix Leaking Pipe",
    location: "Location A",
    status: "Pending",
    priority: "High",
    description: "There is a water leak detected in the main water supply pipe. Needs immediate attention.",
    assignedTo: "John Smith",
    createdDate: "2026-03-01",
    dueDate: "2026-03-03",
    estimatedTime: "2 hours",
    notes: "Customer available after 2 PM. Please call before arriving.",
  },
  "WO-2": {
    id: "WO-2",
    title: "Fix Power Cable",
    location: "Location B",
    status: "Pending",
    priority: "Critical",
    description: "Power cable disconnection in the east wing. Restore electrical connection.",
    assignedTo: "Sarah Johnson",
    createdDate: "2026-03-01",
    dueDate: "2026-03-02",
    estimatedTime: "1.5 hours",
    notes: "Turn off main breaker before starting work. Site already secured.",
  },
  "WO-3": {
    id: "WO-3",
    title: "Road Maintenance",
    location: "Location X",
    status: "Pending",
    priority: "Medium",
    description: "Pothole repair and road surface smoothing needed.",
    assignedTo: "Mike Davis",
    createdDate: "2026-02-28",
    dueDate: "2026-03-05",
    estimatedTime: "4 hours",
    notes: "Traffic management team has been notified. Equipment available on-site.",
  },
};

export default async function WorkOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const workOrder = workOrdersData[id as keyof typeof workOrdersData];

  if (!workOrder) {
    return (
      <div className="min-h-screen bg-base-200 p-4">
        <Link
          href="/fieldops/work-orders"
          className="btn btn-sm btn-outline flex items-center gap-1"
        >
          <ArrowLeft size={20} />
          back
        </Link>
        <div className="mt-6 alert alert-error">
          <span>Work order {id} not found</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-200 p-4 pb-8">
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/fieldops/work-orders"
          className="btn btn-sm btn-outline flex items-center gap-1"
        >
          <ArrowLeft size={20} />
          back
        </Link>
        <Link href="/fieldops" className="btn btn-circle btn-outline">
          <Home size={20} />
        </Link>
      </div>

      <div className="max-w-2xl mx-auto space-y-6">
        <div className="rounded-2xl bg-base-100 p-6 shadow-sm">
          <h1 className="text-2xl font-bold">{workOrder.title}</h1>
          <p className="text-sm opacity-70 mt-1">{workOrder.id}</p>
        </div>

        <div className="rounded-2xl bg-base-100 p-6 shadow-sm">
          <h2 className="font-semibold mb-3">Details</h2>
          <p className="text-sm leading-relaxed">{workOrder.description}</p>
        </div>
      </div>
    </div>
  );
}
