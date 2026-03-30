import {
    getGroupMembers, 
    getWorkGroup, 
    updateWorkGroupStatus,
    submitEvidence,
    updateWorkerAvailability,
    getGroupMemberNotifications,
    toggleAssignedEquipment,
    toggleAssignedVehicle,
} from '@/app/fieldops/api-service/api-calls';
import * as interfaces from '@/app/fieldops/api-service/interfaces';
import "@testing-library/jest-dom";
const API_BASE_URL = (
    process.env.NEXT_PUBLIC_API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "http://localhost:3001"
).replace(/\/$/, "");

describe("API Calls", () => {
    // Mock the fetch function
    beforeEach(() => {
        global.fetch = jest.fn();
    });

    afterEach(() => {
        jest.clearAllMocks();
    }
    );

    test("getGroupMembers should fetch group members", async () => {
        const mockResponse = [] as interfaces.group_member[]; // Not implemented yet
        (fetch as jest.Mock).mockResolvedValueOnce({
            ok: false,
            json: async () => mockResponse,
        });
        const result = await getGroupMembers(["0123456789"]);
        console.log(result);
        expect(fetch).toHaveBeenCalledWith(`${API_BASE_URL}/api/field-ops/get-group-members`, expect.anything());
        expect(result).toEqual(mockResponse);
    });
});
