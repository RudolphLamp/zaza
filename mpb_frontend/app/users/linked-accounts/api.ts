const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001";

export type LinkedAccount = {
  id: number;
  municipal_account_id: number;
  municipal_account_number: string;
  property_descriptor: string;
  linked_status: "Linked" | "Inactive";
  linked_date: string | null;
};

type LinkedAccountsResponse = {
  data: LinkedAccount[];
  count: number;
};

type LinkedAccountMutationResponse = {
  message: string;
  data: LinkedAccount;
};

async function parseResponse<T>(response: Response): Promise<T> {
  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message =
      data && typeof data === "object" && "error" in data
        ? String(data.error)
        : "Request failed";
    throw new Error(message);
  }

  return data as T;
}

export async function getLinkedAccounts(
  southAfricanId: string
): Promise<LinkedAccountsResponse> {
  const response = await fetch(
    `${API_BASE_URL}/api/users/${southAfricanId}/account-links`,
    {
      method: "GET",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  return parseResponse<LinkedAccountsResponse>(response);
}

export async function createLinkedAccount(
  southAfricanId: string,
  payload: {
    municipalAccountNumber: string;
    propertyDescriptor: string;
  }
): Promise<LinkedAccountMutationResponse> {
  const response = await fetch(
    `${API_BASE_URL}/api/users/${southAfricanId}/account-links`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    }
  );

  return parseResponse<LinkedAccountMutationResponse>(response);
}

export async function removeLinkedAccount(
  southAfricanId: string,
  linkId: number
): Promise<{ message: string }> {
  const response = await fetch(
    `${API_BASE_URL}/api/users/${southAfricanId}/account-links/${linkId}`,
    {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
      },
    }
  );

  return parseResponse<{ message: string }>(response);
}
