import Link from "next/link";
import { ArrowLeft, Home, Calendar, MapPin, AlertCircle, Package, FileText, User, Truck } from "lucide-react";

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
    equipment: ["Pipe Wrench", "Pipe Cutter"],
    vehicles: ["Maintenance Van"],
    documents: [
      { name: "Site inspection report", url: "#", type: "document" },
      { name: "Pipe location map", url: "#", type: "document" }
    ],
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
    equipment: ["Voltage Tester", "Cable Stripper"],
    vehicles: ["Electrical Truck"],
    documents: [
      { name: "Electrical diagram", url: "#", type: "document" }
    ],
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
    equipment: ["Jackhammer", "Asphalt Paver"],
    vehicles: ["Road Repair Truck", "Traffic Control Vehicle"],
    documents: [],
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
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Link
          href="/fieldops/work-orders"
          className="btn btn-sm btn-outline flex items-center gap-1"
        >
          <ArrowLeft size={16} />
          back
        </Link>
        <h1 className="text-xl font-semibold">Work Order Details</h1>
        <Link href="/fieldops" className="btn btn-circle btn-outline">
          <Home size={18} />
        </Link>
      </div>

      {/* Main Content */}
      <div className="max-w-2xl mx-auto space-y-6">
        {/* Title Section */}
        <div className="bg-base-100 rounded-2xl p-6 shadow-sm">
          <div className="text-sm opacity-70 mb-1">{workOrder.id}</div>
          <h2 className="text-2xl font-bold">{workOrder.title}</h2>
        </div>

        {/* Details Grid */}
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
                    <div>
                      <span className={`badge ${
                        workOrder.status === 'Pending' ? 'badge-warning' :
                        workOrder.status === 'In Progress' ? 'badge-info' :
                        'badge-success'
                      }`}>
                        {workOrder.status}
                      </span>
                    </div>
                  </div>
                  <div>
                    <div className="text-sm opacity-70">Priority</div>
                    <div>
                      <span className={`badge ${
                        workOrder.priority === 'Critical' ? 'badge-error' :
                        workOrder.priority === 'High' ? 'badge-warning' :
                        'badge-info'
                      }`}>
                        {workOrder.priority}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-base-300">
            <div className="text-sm opacity-70 mb-2">Description</div>
            <p>{workOrder.description}</p>
          </div>
        </div>

        {/* Equipment Section */}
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
          
          <button className="btn btn-outline w-full">
            + Add Equipment
          </button>
        </div>

        {/* Vehicles Section */}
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
          
          <button className="btn btn-outline w-full">
            + Add Vehicle
          </button>
        </div>

        {/* Documents Section */}
        <div className="bg-base-100 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-semibold text-lg flex items-center gap-2">
            <FileText size={20} />
            Documents
          </h3>
          
          {workOrder.documents.length > 0 ? (
            <div className="space-y-2">
              {workOrder.documents.map((doc, index) => (
                <Link 
                  key={index}
                  href={doc.url}
                  className="flex items-center gap-3 p-3 bg-base-200 rounded-lg hover:bg-base-300 transition-colors"
                >
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                    📄
                  </div>
                  <div className="flex-1">
                    <div className="font-medium">{doc.name}</div>
                    <div className="text-xs opacity-70">{doc.type}</div>
                  </div>
                  <span className="text-primary">View →</span>
                </Link>
              ))}
            </div>
          ) : (
            <p className="opacity-70">No documents uploaded</p>
          )}
          
          <button className="btn btn-outline w-full">
            + Upload Document
          </button>
        </div>

        {/* Notes Section */}
        <div className="bg-base-100 rounded-2xl p-6 shadow-sm space-y-4">
          <h3 className="font-semibold text-lg">Notes</h3>
          <p className="leading-relaxed">{workOrder.notes}</p>
          
          <button className="btn btn-ghost btn-sm">
            + Add Note
          </button>
        </div>

        {/* Action Button */}
        <button className="btn btn-primary w-full">Start Work</button>
      </div>
    </div>
  );
}
