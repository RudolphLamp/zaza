const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001";

export async function getPaymentsByAccount(accountId: number) {
  const res = await fetch(
    `${BASE_URL}/api/accounts/accounts/${accountId}/payments`
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Error ${res.status}: ${text}`);
  }

  return res.json();
}

export async function getAccountById(accountId: number) {
  const res = await fetch(
    `${BASE_URL}/api/accounts/account/${accountId}`
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Error ${res.status}: ${text}`);
  }

  return res.json();
}