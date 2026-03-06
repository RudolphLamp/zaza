import * as dataTypes from "./interfaces";

export const workers: dataTypes.group_member[] = [
    { sa_id_number: "1", firstName: "John", lastName: "Doe", availability: "FREE", skill_type: "Plumbing"},
    { sa_id_number: "2", firstName: "Jane", lastName: "Smith", availability: "BUSY", skill_type: "Road Maintenance"},
];

export const group_members: dataTypes.group_member[] = [
    { sa_id_number: "1", firstName: "John", lastName: "Doe", availability: "FREE", skill_type: "Plumbing", group_id: 201, role: "Technician"},
    { sa_id_number: "2", firstName: "Jane", lastName: "Smith", availability: "BUSY", skill_type: "Road Maintenance", group_id: 202, role: "Technician"},
];

export const work_orders: dataTypes.work_order[] = [
  {
    work_order_id: 101,
    status: "PENDING",
    priority: "HIGH",
    fault: {
      location: { address: "42 Main St, Pretoria", gps: { lat: -25.7479, lng: 28.2293 } },
      description: "Burst pipe causing flooding",
      fault_type: "Water",
      reported_at: new Date("2024-06-01T10:00:00Z"),
    },
    created_at: new Date("2024-06-01T10:00:00Z"),
    category: "Water Maintenance",
  },
  {
    work_order_id: 102,
    status: "IN_PROGRESS",
    priority: "MEDIUM",
    fault: {
      location: { address: "100 Oak Ave, Johannesburg", gps: { lat: -26.2041, lng: 28.0473 } },
      description: "Large pothole reported",
      fault_type: "Roads",
      reported_at: new Date("2024-06-01T11:30:00Z"),
    },
    created_at: new Date("2024-06-01T11:30:00Z"),
    category: "Road Maintenance",
  },
];

export const work_groups: dataTypes.work_group[] = [
  { 
    group_id: 201,
    work_order: work_orders[0],
    assigned_workers: [workers[0]],
    active: true,
  },
  {
    group_id: 202,
    work_order: work_orders[1],
    assigned_workers: [workers[0]],
    active: false,
  },
];

export const equipment: dataTypes.equipment[] = [
    { equip_id: 501, name: "Excavator", status: "AVAILABLE", group_id: null, department: "Roads", category: "Heavy Machinery" },
    { equip_id: 502, name: "Generator", status: "IN_USE", group_id: 202, department: "Electrical", category: "Power Equipment" },
];

export const notifications: dataTypes.notification[] = [
    { notification_id: 1001, worker_id: 1, message: "New job #102 assigned.", read: false },
    { notification_id: 1002, worker_id: 2, message: "Job #101 is now HIGH priority.", read: true },
];

export const assigned_equipment: dataTypes.equipment[] = equipment.filter((e) => e.group_id !== null);

export const vehicles: dataTypes.vehicle[] = [
    { vehicle_reg: "ABC123", make: "Toyota", model: "Hilux", colors: ["White"], status: "AVAILABLE", department: "Roads", group_id: 202 },
    { vehicle_reg: "XYZ789", make: "Ford", model: "Ranger", colors: ["Blue"], status: "IN_USE", department: "Water", group_id: 201 },
];
