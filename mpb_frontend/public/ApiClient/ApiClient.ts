import { StrategyHandler, ThrowStrategy } from "./fallback_strategy";

// Facade for making API requests
// Wraps the fetch API with error handling and type safety
// Provides typed request methods for GET, POST, PUT, DELETE
//  Thus users/programmers don't need to know about fetch, headers,
//  error handling or environment resolution - they just call api.get("api/users");


// Set the correct URL - if env else default
function resolveBaseUrl(): string {
  const raw = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:3001"; return raw.replace(/\/$/, "");
}

// Handles API requests and delegates error handling to a strategy
// Default strategy is ThrowStrategy (strict errors)
// Other strategies (CachedStrategy, RetryStrategy) can be injected
export class ApiClient {
  private baseUrl: string;
  private strategy: StrategyHandler<unknown>;

  // Overloads for constructor
  // Allows for flexible usage:
  // new ApiClient(), new ApiClient(strategy), new ApiClient(baseUrl, strategy)
  constructor();
  constructor(strategy: StrategyHandler<unknown>);
  constructor(baseUrl: string, strategy?: StrategyHandler<unknown>);

  constructor(
    baseUrlOrStrategy?: string | StrategyHandler<unknown>,
    maybeStrategy?: StrategyHandler<unknown>
  ) {
    if (typeof baseUrlOrStrategy === "string") {
      this.baseUrl = baseUrlOrStrategy;
      this.strategy = maybeStrategy ?? new ThrowStrategy();
    }
    else {
      this.baseUrl = resolveBaseUrl();
      this.strategy = baseUrlOrStrategy ?? new ThrowStrategy();
    }
  }

  // returns Authorization header if an access token is stored in localStorage
  private getAuthorizationHeaders(): Record<string, string> {
    if (typeof window === "undefined") return {};
    const token = localStorage.getItem("accessToken");
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  // calls /api/users/new-token with the stored refresh token and saves the returned access token and returns it, or returns null if refresh fails
  private async refreshAccessToken(): Promise<string | null> {
    if (typeof window === "undefined") return null;
    const refreshToken = localStorage.getItem("refreshToken");
    if (!refreshToken) return null;

    try {
      const response = await fetch(`${this.baseUrl}/api/users/new-token`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refreshToken }),
      });
      if (!response.ok) return null;
      const data = await response.json();
      if (data.accessToken) {
        localStorage.setItem("accessToken", data.accessToken);
        return data.accessToken as string;
      }
      return null;
    }
    catch {
      return null;
    }
  }

  // Internal request wrapper
  // Centralizes fetch, headers, res.ok checks, and error handling
  // On 401, transparently refreshes the access token and retries once
  private async request<T>(path: string, options: RequestInit): Promise<T> {
    const buildHeaders = (overrideToken?: string): Record<string, string> => ({
      "Content-Type": "application/json",
      ...(overrideToken
        ? { Authorization: `Bearer ${overrideToken}` }
        : this.getAuthorizationHeaders()),
      ...(options.headers as Record<string, string> || {}),
    });

    const exec = async (overrideToken?: string) => {
      const res = await fetch(`${this.baseUrl}${path}`, {
        ...options,
        headers: buildHeaders(overrideToken),
      });
      if (res.status === 401) {
        const err = new Error("401 Unauthorized") as Error & { isUnauthorized: boolean };
        err.isUnauthorized = true;
        throw err;
      }
      if (!res.ok) throw new Error(`${res.status} ${res.statusText}: ${await res.text()}`);
      return res.json() as Promise<T>;
    };

    try {
      return await exec();
    }
    catch (err) {
      if ((err as Error & { isUnauthorized?: boolean }).isUnauthorized) {
        const newToken = await this.refreshAccessToken();
        if (newToken) {
          try {
            return await exec(newToken);
          }
          catch (retryErr) {
            return this.strategy.handleError(retryErr as Error, () => exec(newToken)) as Promise<T>;
          }
        }
      }
      return this.strategy.handleError(err as Error, () => exec()) as Promise<T>;
    }
  }

  // GET request
  // Example:
  // const api = new ApiClient();
  // const users = await api.get<User[]>("/api/users");
  get<T>(path: string): Promise<T> {
    return this.request<T>(path, { method: "GET" });
  }

  // POST request
  // Example:
  // const api = new ApiClient();
  // const newUser = await api.post<User>("/api/users", { name: "Fabio" });
  post<T>(path: string, body: unknown): Promise<T> {
    return this.request<T>(path, {
      method: "POST",
      body: JSON.stringify(body),
    });
  }

  // PUT request
  // Example:
  // const api = new ApiClient();
  // const updatedUser = await api.put<User>("/api/users/1", { name: "Fabio" });
  put<T>(path: string, body: unknown): Promise<T> {
    return this.request<T>(path, {
      method: "PUT",
      body: JSON.stringify(body),
    });
  }

  // DELETE request
  // Example:
  // const api = new ApiClient();
  // const deletedUser = await api.delete<User>("/api/users/1");
  // const result = await api.delete<Result>("/api/users/logout", { refreshToken: "..." });
  delete<T>(path: string, body?: unknown): Promise<T> {
    return this.request<T>(path, {
      method: "DELETE",
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  }
}
