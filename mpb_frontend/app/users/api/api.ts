import type { paths } from "../../../src/lib/api/schema.d.ts";

type UsersGetResponse = paths["/api/users"]["get"]["responses"][200]["content"]["application/json"];

export async function getAllUsers(): Promise<UsersGetResponse> {
  const base = (process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001").replace(/\/$/, "");
  const url = `${base}/api/users`;
  const res = await fetch(url, { method: "GET" });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`${res.status} ${res.statusText}: ${text}`);
  }
  return res.json();
}
