import { StrategyHandler, ThrowStrategy } from "./fallback_strategy";

// Facade for making API requests
// Wraps the fetch API with error handling and type safety
// Provides typed request methods for GET, POST, PUT, DELETE
//  Thus users/programmers don't need to know about fetch, headers,
//  error handling or environment resolution - they just call api.get("api/users");


// Set the correct URL - if env else default
function resolveBaseUrl(): string
{
  const raw = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001"; return raw.replace(/\/$/, "");
}

// Handles API requests and delegates error handling to a strategy
// Default strategy is ThrowStrategy (strict errors)
// Other strategies (CachedStrategy, RetryStrategy) can be injected
export class ApiClient
{
  private baseUrl: string;
  private strategy: StrategyHandler<any>;

  // Overloads for constructor
  // Allows for flexible usage:
  // new ApiClient(), new ApiClient(strategy), new ApiClient(baseUrl, strategy)
  constructor();
  constructor(strategy: StrategyHandler<any>);
  constructor(baseUrl: string, strategy?: StrategyHandler<any>);

  constructor(
    baseUrlOrStrategy?: string | StrategyHandler<any>,
    maybeStrategy?: StrategyHandler<any>
  ) {
    if (typeof baseUrlOrStrategy === "string")
    {
      this.baseUrl = baseUrlOrStrategy;
      this.strategy = maybeStrategy ?? new ThrowStrategy();
    }
    else
    {
      this.baseUrl = resolveBaseUrl();
      this.strategy = baseUrlOrStrategy ?? new ThrowStrategy();
    }
  }

  // Internal request wrapper
  // Centralizes fetch, headers, res.ok checks, and error handling
  private async request<T>(path: string, options: RequestInit): Promise<T>
  {
    const exec = async () => {
      const res = await fetch(`${this.baseUrl}${path}`, {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...(options.headers || {}),
        },
    });
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}: ${res.text}`);
      return res.json() as Promise<T>;
    };

    try
    {
      return await exec();
    }
    catch (err)
    {
      return this.strategy.handleError(err as Error, exec);
    }
  }

  // GET request
  // Example:
  // const api = new ApiClient();
  // const users = await api.get<User[]>("/api/users");
  get<T>(path: string): Promise<T>
  {
    return this.request<T>(path, { method: "GET" });
  }

  // POST request
  // Example:
  // const api = new ApiClient();
  // const newUser = await api.post<User>("/api/users", { name: "Fabio" });
  post<T>(path: string, body: unknown): Promise<T>
  {
    return this.request<T>(path, {
      method: "POST",
      body: JSON.stringify(body),
    });
  }

  // PUT request
  // Example:
  // const api = new ApiClient();
  // const updatedUser = await api.put<User>("/api/users/1", { name: "Fabio" });
  put<T>(path: string, body: unknown): Promise<T>
  {
    return this.request<T>(path, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  }

  // DELETE request
  // Example:
  // const api = new ApiClient();
  // const deletedUser = await api.delete<User>("/api/users/1");
  delete<T>(path: string): Promise<T>
  {
    return this.request<T>(path, { method: "DELETE" });
  }
}
