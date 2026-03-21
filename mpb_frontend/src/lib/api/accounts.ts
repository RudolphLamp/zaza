import { ApiClient } from "@/public/ApiClient/ApiClient";

const apiClient = new ApiClient();

//this will fetch payments for a specific account from the backend API
export async function getPaymentsByAccount(accountId: number) {
  const response = await apiClient.get(`/api/accounts/accounts/${accountId}/payments`);
  return response;
}

//fetches account details by ID from the api
export async function getAccountById(accountId: number) {
  const response = await apiClient.get(`/api/accounts/account/${accountId}`);
  return response;
}
