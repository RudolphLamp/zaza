// NB: These must be set when initializing the ApiClient
// api_client = new ApiClient();

// Strategy interface
export interface StrategyHandler<T>
{
  handleError(error: Error, retryFn?: () => Promise<T>): T | Promise<T>;
}

// Throw errors (for strict environments)
export class ThrowStrategy<T> implements StrategyHandler<T>
{
  handleError(error: Error): T
  {
    throw error;
  }
}

// Serve cached data (API unavailable)
export class CachedStrategy<T> implements StrategyHandler<T>
{
  constructor(private cache: T) { }

  handleError(error: Error): T
  {
    console.warn("API unavailable, serving cached data");
    return this.cache;
  }
}

// Retry with backoff if API fails (default)
export class RetryStrategy<T> implements StrategyHandler<T>
{
  constructor(private retries: number = 3, private delay: number = 500) {}

  async handleError(error: Error, retryFn?: () => Promise<T>): Promise<T>
  {
    if (!retryFn) throw error;
    for (let k = 0; k < this.retries; k++)
    {
      await new Promise((resolve) => setTimeout(resolve, this.delay * (k + 1)));
      try
      {
        return await retryFn();
      }
      catch (err)
      {
        if (k === this.retries - 1) throw err;
      }
    }
    throw error;
  }
}
