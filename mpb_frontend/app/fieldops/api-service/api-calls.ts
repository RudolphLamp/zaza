//Created by Josua Louw u24569772
//Global file to handle all API calls for the field operations module
import * as interfaces from "./interfaces";

const API_BASE_URL = (
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:3001"
).replace(/\/$/, "");

//API call to fetch group members based on the worker's SA ID numbers
export async function getGroupMembers(sa_id_numbers: string[], group_id?: number): Promise<interfaces.group_member[]> {
    //Step 1: Set up the request data
    const data = {
        sa_id_numbers: sa_id_numbers,
        group_id: group_id,
    };
    try {
        //Step 2: Make the API call to fetch group members
        console.log(`${API_BASE_URL}/api/field-ops/get-group-members`);
        const response = await fetch(`${API_BASE_URL}/api/field-ops/get-group-members`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        });
        //Step 3: Handle the response
        if (!response.ok) {
            console.error("Error fetching group members:", response.json());
            throw new Error(`Error fetching group members: ${response.statusText}`);
        }
        const responseJson = await response.json();
        const groupMembers: interfaces.group_member[] = responseJson.data;
        return groupMembers;        
    } catch (error) {
        console.error("Error fetching group members:", error);
        return [];
    }
}

//API call to fetch work group details based on the group ID
//API should return all the workers in the work group, the work order for the work group, 
//the equipment and vehicles assigned to the work group and any other details. (See work group interface for details)
export async function getWorkGroup(group_id: number): Promise<interfaces.work_group | null> {
    const data = {
        group_id: group_id,
    };
    try {
        const response = await fetch(`${API_BASE_URL}/api/field-ops/get-work-group`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            console.error("Error fetching work group:", response.json());
            throw new Error(`Error fetching work group: ${response.statusText}`);
        }
        const responseJson = await response.json();
        const workGroup: interfaces.work_group = responseJson.data;
        return workGroup;        
    } catch (error) {
        console.error("Error fetching work group:", error);
        return null;
    }
}

//API call to update the status of a work group (active/inactive) based on the group ID and the new status
//For now the status is a boolean (true for active, false for inactive) 
//but this can be changed to an enum or string if needed in the future
//Returns true if the update was successful, false otherwise
export async function updateWorkGroupStatus(group_id: number, status: boolean): Promise<boolean> {
    const data = {
        group_id: group_id,
        status: status,
    };
    try {
        const response = await fetch(`${API_BASE_URL}/api/field-ops/update-work-group-status`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            console.error("Error updating work group status:", response.json());
            throw new Error(`Error updating work group status: ${response.statusText}`);
        }
        return true;        
    } catch (error) {
        console.error("Error updating work group status:", error);
        return false;
    }
}

//API call to submit evidence for a work group based on the SA ID number of the worker submitting the evidence, 
//the group ID, notes and the image in base64 format
//Returns true if the submission was successful, false otherwise
export async function submitEvidence(sa_id_number: string, group_id: number, notes: string, image_base64: string): Promise<boolean> {
    const data = {
        sa_id_number: sa_id_number,
        group_id: group_id,
        notes: notes,
        image_base64: image_base64,
        uploaded_at: new Date().toISOString(),
    };
    try {
        const response = await fetch(`${API_BASE_URL}/api/field-ops/submit-evidence`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            console.error("Error submitting evidence:", response.json());
            throw new Error(`Error submitting evidence: ${response.statusText}`);
        }
        return true;
    } catch (error) {
        console.error("Error submitting evidence:", error);
        return false;
    }
}

//API call to update the availability status of a worker based on their SA ID number and the new availability status
//Returns true if the update was successful, false otherwise
export async function updateWorkerAvailability(sa_id_number: string, availability: interfaces.WorkerAvailability): Promise<boolean> {
    const data = {
        sa_id_number: sa_id_number,
        availability: availability,
    };
    try {
        const response = await fetch(`${API_BASE_URL}/api/field-ops/update-worker-availability`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            console.error("Error updating worker availability:", response.json());
            throw new Error(`Error updating worker availability: ${response.statusText}`);
        }
        return true;
    } catch (error) {
        console.error("Error updating worker availability:", error);
        return false;
    }
}

//API call to fetch notifications for a worker based on their SA ID number
//Returns an array of notifications as strings, can be changed to a more complex notification object if needed in the future
export async function getGroupMemberNotifications(sa_id_number: string): Promise<string[]> {
    const data = {
        sa_id_number: sa_id_number,
    };
    try {
        const response = await fetch(`${API_BASE_URL}/api/field-ops/get-group-member-notifications`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            console.error("Error fetching group member notifications:", response.json());
            throw new Error(`Error fetching group member notifications: ${response.statusText}`);
        }
        const responseJson = await response.json();
        const notifications: string[] = responseJson.data;
        return notifications;
    } catch (error) {
        console.error("Error fetching group member notifications:", error);
        return [];
    }
}

//These last two API calls can be modified to return whether the vehicle/equipment was assigned or unassigned 
//based on the current state of the work group and the worker's SA ID number, 
//but for now they will just toggle the assigned equipment/vehicle without returning any specific information about the change

//API call to toggle the assigned equipment for a work group based on the SA ID number of the worker making the change, the group ID and the equipment ID
export async function toggleAssignedEquipment(sa_id_number: string, group_id: number, equip_id: number): Promise<boolean> {
    const data = {
        sa_id_number: sa_id_number,
        group_id: group_id,
        equip_id: equip_id,
    };
    try {
        const response = await fetch(`${API_BASE_URL}/api/field-ops/assign-unassign-equipment`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            console.error("Error toggling assigned equipment:", response.json());
            throw new Error(`Error toggling assigned equipment: ${response.statusText}`);
        }
        return true;
    } catch (error) {
        console.error("Error toggling assigned equipment:", error);
        return false;
    }
}

//API call to toggle the assigned vehicle for a work group based on the SA ID number of the worker making the change, the group ID and the vehicle registration number
export async function toggleAssignedVehicle(sa_id_number: string, group_id: number, vehicle_reg: string): Promise<boolean> {
    const data = {
        sa_id_number: sa_id_number,
        group_id: group_id,
        vehicle_reg: vehicle_reg,
    };
    try {
        const response = await fetch(`${API_BASE_URL}/api/field-ops/assign-unassign-vehicle`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            console.error("Error toggling assigned vehicle:", response.json());
            throw new Error(`Error toggling assigned vehicle: ${response.statusText}`);
        }
        return true;
    } catch (error) {
        console.error("Error toggling assigned vehicle:", error);
        return false;
    }
}