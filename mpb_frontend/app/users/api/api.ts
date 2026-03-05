import type { paths } from "../../../src/lib/api/schema.d.ts";
import { ApiClient } from "../../../public/ApiClient/ApiClient.js"

type UsersGetResponse = paths["/api/users"]["get"]["responses"][200]["content"]["application/json"];

const api = new ApiClient();

export async function getAllUsers(): Promise<UsersGetResponse> {
  // Use the facade method
  const users = await api.get<UsersGetResponse>("/api/users");

  return users;
}
