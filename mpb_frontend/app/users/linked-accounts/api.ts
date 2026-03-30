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

const STORAGE_PREFIX = "linked_accounts";

function storageKey(southAfricanId: string): string {
  return `${STORAGE_PREFIX}:${southAfricanId}`;
}

function readAccounts(southAfricanId: string): LinkedAccount[] {
  if (typeof window === "undefined") return [];

  try {
    const raw = localStorage.getItem(storageKey(southAfricanId));
    if (!raw) return [];

    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed as LinkedAccount[];
  } catch {
    return [];
  }
}

function writeAccounts(southAfricanId: string, accounts: LinkedAccount[]): void {
  if (typeof window === "undefined") return;
  localStorage.setItem(storageKey(southAfricanId), JSON.stringify(accounts));
}

function delay(ms = 180): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function getLinkedAccounts(
  southAfricanId: string
): Promise<LinkedAccountsResponse> {
  await delay();
  const accounts = readAccounts(southAfricanId);
  return { data: accounts, count: accounts.length };
}

export async function createLinkedAccount(
  southAfricanId: string,
  payload: {
    municipalAccountNumber: string;
    propertyDescriptor: string;
  }
): Promise<LinkedAccountMutationResponse> {
  await delay();

  const current = readAccounts(southAfricanId);
  const normalizedAccountNumber = payload.municipalAccountNumber.trim();

  const duplicate = current.some(
    (account) =>
      account.municipal_account_number.toLowerCase() ===
      normalizedAccountNumber.toLowerCase()
  );

  if (duplicate) {
    throw new Error("Account already linked");
  }

  const created: LinkedAccount = {
    id: Date.now(),
    municipal_account_id: Date.now(),
    municipal_account_number: normalizedAccountNumber,
    property_descriptor: payload.propertyDescriptor.trim(),
    linked_status: "Linked",
    linked_date: new Date().toISOString(),
  };

  const next = [created, ...current];
  writeAccounts(southAfricanId, next);

  return {
    message: "Account linked successfully (frontend placeholder).",
    data: created,
  };
}

export async function removeLinkedAccount(
  southAfricanId: string,
  linkId: number
): Promise<{ message: string }> {
  await delay();

  const current = readAccounts(southAfricanId);
  const next = current.filter((account) => account.id !== linkId);

  if (next.length === current.length) {
    throw new Error("Linked account not found");
  }

  writeAccounts(southAfricanId, next);
  return { message: "Linked account removed (frontend placeholder)." };
}
