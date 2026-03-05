/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',

  roots: ['<rootDir>/tests'],
  // Look for f ending in .test.ts / .spec.ts
  testMatch: ['**/?(*.)+(spec|test).ts'],
  verbose: true,
  forceExit: true,
};