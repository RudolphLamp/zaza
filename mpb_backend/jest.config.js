module.exports = {
  preset: "ts-jest",
  testEnvironment: "node",
  testMatch: ["**/testing/**/*.test.ts"],
  transform: {
    "^.+\\.ts$": ["ts-jest", {
      tsconfig: {
        module: "commonjs",
        esModuleInterop: true,
        skipLibCheck: true,
      }
    }]
  }
};