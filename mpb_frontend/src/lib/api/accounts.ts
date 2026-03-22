const BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001";
  //above will use the environment variable, or the localhost stuff


//this will fetch payments for a specifi account from the backend API
export async function getPaymentsByAccount(accountId: number) {
  const res = await fetch(
    `${BASE_URL}/api/accounts/accounts/${accountId}/payments` //find the endpoints in swagger
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Error ${res.status}: ${text}`); //throws an error that we want caught by the caller
  }

  return res.json(); //returns JSON response // return JSON response (AccountApiResponse)
}


//fetches account details by ID from the api
export async function getAccountById(accountId: number) {
  const res = await fetch(
    `${BASE_URL}/api/accounts/account/${accountId}`
  );

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Error ${res.status}: ${text}`);
  }

  return res.json(); //returns the JSON response (AccountApiResponse)
}
