const originalConsoleError = console.error.bind(console);
const originalConsoleLog = console.log.bind(console);

const suppressedErrorPatterns = [
  /^GET \/api\/users failed:/,
  /^POST \/api\/users\/register failed:/,
  /^POST \/api\/users\/login failed:/,
  /^POST \/api\/users\/new-token failed:/,
  /^DELETE \/api\/users\/logout failed:/,
  /^POST \/api\/users\/verify-id failed:/,
  /^POST \/api\/users\/reset-password failed:/,
];

const suppressedLogPatterns = [/^\[dotenv@/];

console.error = (...args: unknown[]) => {
  const [firstArg] = args;
  if (
    typeof firstArg === "string" &&
    suppressedErrorPatterns.some((pattern) => pattern.test(firstArg))
  ) {
    return;
  }

  originalConsoleError(...args);
};

console.log = (...args: unknown[]) => {
  const [firstArg] = args;
  if (
    typeof firstArg === "string" &&
    suppressedLogPatterns.some((pattern) => pattern.test(firstArg))
  ) {
    return;
  }

  originalConsoleLog(...args);
};
