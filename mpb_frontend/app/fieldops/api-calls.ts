//Created by Josua Louw u24569772
//Global file to handle all API calls for the field operations module
import * as interfaces from "./interfaces";
require("dotenv").config();

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

//API call to fetch group members based on the worker's SA ID number
export async function getGroupMembers(sa_id_number: string, group_id?: number): Promise<interfaces.group_member[]> {
    //Step 1: Set up the request data
    const data = {
        sa_id_number: sa_id_number,
        group_id: group_id,
    };
    try {
        //Step 2: Make the API call to fetch group members
        const response = await fetch(`${API_BASE_URL}/api/fieldops/group-members`, {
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
        const groupMembers: interfaces.group_member[] = await response.json();
        return groupMembers;        
    } catch (error) {
        console.error("Error fetching group members:", error);
        return [];
    }
}