export const workOrdersData = {
  "WO-1": {
    id: "WO-1",
    title: "Fix Leaking Pipe",
    location: "Location A",
    status: "Pending",
    priority: "High",
    description:
      "There is a water leak detected in the main water supply pipe. Needs immediate attention.",
    assignedTo: "John Smith",
    createdDate: "2026-03-01",
    dueDate: "2026-03-03",
    estimatedTime: "2 hours",
    notes: "Customer available after 2 PM. Please call before arriving.",
    equipment: ["Pipe Wrench", "Pipe Cutter"],
    vehicles: ["Maintenance Van"],
    documents: [
      { name: "Site inspection report", url: "#", type: "document" },
      { name: "Pipe location map", url: "#", type: "document" },
    ],
  },
  "WO-2": {
    id: "WO-2",
    title: "Fix Power Cable",
    location: "Location B",
    status: "Pending",
    priority: "Critical",
    description:
      "Power cable disconnection in the east wing. Restore electrical connection.",
    assignedTo: "Sarah Johnson",
    createdDate: "2026-03-01",
    dueDate: "2026-03-02",
    estimatedTime: "1.5 hours",
    notes: "Turn off main breaker before starting work. Site already secured.",
    equipment: ["Voltage Tester", "Cable Stripper"],
    vehicles: ["Electrical Truck"],
    documents: [{ name: "Electrical diagram", url: "#", type: "document" }],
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
    notes:
      "Traffic management team has been notified. Equipment available on-site.",
    equipment: ["Jackhammer", "Asphalt Paver"],
    vehicles: ["Road Repair Truck", "Traffic Control Vehicle"],
    documents: [],
  },
} as const;

export type WorkOrderId = keyof typeof workOrdersData;
export type WorkOrder = (typeof workOrdersData)[WorkOrderId];