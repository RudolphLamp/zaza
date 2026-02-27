//Created by u24569772 Josua Louw 2026-02-27
//Stores all interfaces used by the FieldOps API

interface worker {
    id: number,
    firstName: string,
    lastName: string,
    role?: string, //Assigned by dispatch
    phone: string,
    available: string, //Could be changed to enum once we know the possible values
    location: location,
    skillType: string, //Could be changed to enum once we know the possible values OR could be an array of skill types if a worker can have multiple skills
}

interface faultReport {
    location: location,
    description: string,
    faultType: string, //Could be changed to enum once we know the possible values
    reportedAt: Date,
}

interface evidence {
    id: number,
    imageBase64: string, //May need to see how we want to handle image storage and retrieval, this is just a placeholder
    notes: string,
    uploadedAt: Date,
}

interface workOrder {
    id: number,
    status: string, //Could be changed to enum once we know the possible values
    priority: string, //Could be changed to enum once we know the possible values
    dateCreated: Date,
    fault: faultReport,
    assignedWorkers: worker[],
    //The following fields are optional as they may not be present in all work orders, depending on the specific case and requirements
    assignedEquipment?: equipment[], //added by team leader
    assignedVehicles?: vehicle[], //added by team leader
    evidence?: evidence, //added by team leader
}

interface equipment {
    id: number,
    name: string,
    category: string, //Could be changed to enum once we know the possible values
    status: string, //Could be changed to enum once we know the possible values
    department: string,
    assignedWorkOrderId?: number | null, //added by team leader
}

interface vehicle {
    vehicleReg: string,
    make: string,
    model: string,
    colors: string[],
    status: string, //Could be changed to enum once we know the possible values
    department: string,
    assignedWorkOrderId?: number | null, //added by team leader
}

interface notification {
    notificationId: number,
    workerId: number,
    message: string,
    read: boolean,
}

interface location {
    address: string,
    gps: {
        lat: number,
        lng: number,
    }
}

export { worker, faultReport, evidence, workOrder, equipment, vehicle, notification, location };