// Tester for ApiClient
// To run:
// ts-node --compiler-options '{"module":"CommonJS"}' testApiClient.ts

import { ApiClient } from "./ApiClient";
import { ThrowStrategy, CachedStrategy, RetryStrategy } from "./fallback_strategy";

(async () => {
  console.log("----------------Test started----------------");

  const strategies = [
    // Expect 500, 404 errors (if backend is unavailable)
    { name: "ThrowStrategy", client: new ApiClient(new ThrowStrategy()) },
    // Expect cached data to be served
    { name: "CachedStrategy", client: new ApiClient(new CachedStrategy([{ id: 1, name: "Cached User" }])) },
    // Expect retries to take a second then fail with 500, 404 errors
    { name: "RetryStrategy", client: new ApiClient(new RetryStrategy(2, 500)) },
  ];

  for (const { name, client } of strategies)
  {
    console.log(`----------- ${name} Test started -----------`);

    // GET
    try
    {
      console.log("-----GET test START-----");
      const users = await client.get<any[]>("/api/users");
      console.log("GET /api/users:", users);
    }
    catch (err)
    {
      console.error("GET error:", err);
    }
    console.log("-----GET test END-----");

    // POST
    try
    {
      console.log("-----POST test START-----");
      const newUser = await client.post<any>("/api/users", { name: "John" });
      console.log("POST /api/users:", newUser);
    }
    catch (err)
    {
      console.error("POST error:", err);
    }
    console.log("-----POST test END-----");

    // PUT
    try
    {
      console.log("-----PUT test START-----");
      const updatedUser = await client.put<any>("/api/users/1", { name: "John Updated" });
      console.log("PUT /api/users/1:", updatedUser);
    }
    catch (err)
    {
      console.error("PUT error:", err);
    }
    console.log("-----PUT test END-----");

    // DELETE
    try
    {
      console.log("-----DELETE test START-----");
      const deletedUser = await client.delete<any>("/api/users/1");
      console.log("DELETE /api/users/1:", deletedUser);
    }
    catch (err)
    {
      console.error("DELETE error:", err);
    }
    console.log("-----DELETE test END-----");
  }

  console.log("----------------Test completed----------------");
})();
