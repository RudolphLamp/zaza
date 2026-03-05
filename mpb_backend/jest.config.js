/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  
  // Combines the strict root definition with the specific testing directory
  roots: ['<rootDir>/tests', '<rootDir>/testing'],
  testMatch: ['**/testing/**/*.test.ts', '**/?(*.)+(spec|test).ts'],
  
  verbose: true,
  forceExit: true,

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