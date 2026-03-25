// /** @type {import('ts-jest').JestConfigWithTsJest} */
// module.exports = {
//   preset: 'ts-jest',
//   testEnvironment: 'node',

//   roots: ['<rootDir>/src/tests'],
//   testMatch: ['**/?(*.)+(spec|test).ts'],

//   setupFilesAfterEnv: ['<rootDir>/src/tests/setup.ts'],

//   globals: {
//     'ts-jest': {
//       diagnostics: false,
//     },
//   },
  

//   verbose: true,
//   forceExit: true,

//   transform: {
//     "^.+\\.ts$": ["ts-jest", {
//       diagnostics: false,
//       tsconfig: {
//         module: "commonjs",
//         esModuleInterop: true,
//         skipLibCheck: true,
//       }
//     }]
//   }
// };

/** @type {import('ts-jest').JestConfigWithTsJest} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',

  roots: ['<rootDir>/tests'],
  testMatch: ['**/?(*.)+(spec|test).ts'],
  setupFiles: ['<rootDir>/tests/setup.ts'],
  roots: ['<rootDir>/src'],
  testMatch: ['**/tests/**/*.test.ts'],

  // This line runs your setup file before the tests
  setupFilesAfterEnv: ['<rootDir>/src/tests/setup.ts'],

  verbose: true,
  forceExit: true,

  // --- MODERN ts-jest CONFIGURATION ---
  // The configuration is now passed directly inside the transform block
  transform: {
    '^.+\\.ts$': [
      'ts-jest',
      {
        // ts-jest configuration options go here
        diagnostics: false,
        tsconfig: {
          module: 'commonjs',
          esModuleInterop: true,
          skipLibCheck: true,
          // Ensure 'node' types are available for tests
          types: ['jest', 'node']
        }
      }
    ]
  }
};
