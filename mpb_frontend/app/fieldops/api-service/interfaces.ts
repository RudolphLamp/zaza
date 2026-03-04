//Created by u24569772 Josua Louw 2026-02-27
//Last modified by u24569772 Josua Louw 2026-02-28
//Stores all interfaces used by the FieldOps API

export enum WorkOrderStatus {
    PENDING = "PENDING",
    IN_PROGRESS = "IN_PROGRESS",
    PENDING_QC = "PENDING_QC",
    RESOLVED = "RESOLVED",
    CANCELLED = "CANCELLED",
}

export enum WorkerAvailability {
    AVAILABLE = "AVAILABLE",
    UNAVAILABLE = "UNAVAILABLE",
    ON_LEAVE = "ON_LEAVE",
} 

export interface group_member {
    sa_id_number: string,
    firstName: string, //fetch name and last name from the user's database using the SA ID number
    lastName: string,
    role?: string, //Assigned by dispatch
    //phone: string,
    availability: string, //Could be changed to enum once we know the possible values
    //location: location,
    skill_type: string, //Could be changed to enum once we know the possible values OR could be an array of skill types if a worker can have multiple skills
    group_id?: number, //Assigned by dispatch, used to group workers together for work orders, could be undefined if the worker is not currently assigned to a group
}

export interface fault_report {
    location: location,
    description: string,
    fault_type: string, //Could be changed to enum once we know the possible values
    reported_at: Date,
}

export interface evidence {
    group_id: number,
    image_base64: string, //May need to see how we want to handle image storage and retrieval, this is just a placeholder
    notes: string,
    uploaded_at: Date,
}

export interface work_order {
    work_order_id: number,
    status: string, //Could be changed to enum once we know the possible values
    priority: string, //Could be changed to enum once we know the possible values
    created_at: Date,
    fault: fault_report,
    category: string, //Could be changed to enum once we know the possible values
}

export interface work_group {
    group_id: number,
    work_order: work_order,
    assigned_workers: group_member[],
    //The following fields are optional as they may not be present in all work orders, depending on the specific case and requirements
    assigned_equipment?: equipment[], //added by team leader
    assigned_vehicles?: vehicle[], //added by team leader
    evidence_docs?: evidence, //added by team leader
    active?: boolean, //added by team leader, indicates whether the work group is currently active in the field or not
}

export interface equipment {
    equip_id: number,
    name: string,
    category: string, //Could be changed to enum once we know the possible values
    status: string, //Could be changed to enum once we know the possible values
    department: string,
    group_id?: number | null, //added by team leader
}

export interface vehicle {
    vehicle_reg: string,
    make: string,
    model: string,
    colors: string[],
    status: string, //Could be changed to enum once we know the possible values
    department: string,
    group_id?: number | null, //added by team leader
}

export interface notification {
    notification_id: number,
    worker_id: number,
    message: string,
    read: boolean,
}

export interface location {
    address: string,
    gps: {
        lat: number,
        lng: number,
    }
}

//export { group_member, fault_report, evidence, work_order, work_group, equipment, vehicle, notification, location, WorkOrderStatus, WorkerAvailability };