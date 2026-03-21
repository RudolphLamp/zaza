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
import { ApiClient } from '@/public/ApiClient/ApiClient';
import "@testing-library/jest-dom";

// Mock the ApiClient
jest.mock('@/public/ApiClient/ApiClient');

describe("API Calls", () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    test("getGroupMembers should fetch group members", async () => {
        const mockResponse: interfaces.group_member[] = [];

        (ApiClient as jest.MockedClass<typeof ApiClient>).prototype.post = jest.fn().mockResolvedValue({
            data: mockResponse,
        });

        const result = await getGroupMembers(["0123456789"]);
        expect(result).toEqual(mockResponse);
    });
});