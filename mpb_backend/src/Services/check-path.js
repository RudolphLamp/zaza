const fs = require('fs');
const path = require('path');

const possiblePaths = [
  './src/generated/prisma/index.js',
  './src/generated/prisma/index',
  './src/generated/prisma',
  './generated/prisma/index.js',
  '../src/generated/prisma/index.js'
];

console.log('Current directory:', process.cwd());
console.log('--- Checking paths ---');

possiblePaths.forEach(p => {
  const fullPath = path.resolve(p);
  const exists = fs.existsSync(fullPath);
  console.log(`${p} -> ${fullPath} : ${exists ? '✅ FOUND' : '❌ NOT FOUND'}`);
});