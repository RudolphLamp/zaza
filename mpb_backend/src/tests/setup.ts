import dotenv from 'dotenv';
import path from 'path';

// Load .env from the root MPB directory (three levels up from src/tests)
// Path: src/tests/ -> src/ -> mpb_backend/ -> MPB/
const envPath = path.resolve(__dirname, '../../../.env');
console.log('Loading .env from:', envPath);

const result = dotenv.config({ path: envPath });

if (result.error) {
  console.error('❌ Failed to load .env file:', result.error);
  throw new Error(`Failed to load .env file from ${envPath}`);
}

// Verify DATABASE_URL is loaded
if (!process.env.DATABASE_URL) {
  console.error('❌ DATABASE_URL not found after loading .env!');
  console.error('Current __dirname:', __dirname);
  console.error('.env path used:', envPath);
  console.error('Loaded env keys:', Object.keys(process.env).filter(key => !key.includes(' ')).slice(0, 10)); // Show first 10 keys for debugging
  throw new Error('DATABASE_URL is required for tests');
} else {
  console.log('✅ DATABASE_URL loaded successfully');
  // Log the first few characters to verify (safely)
  console.log('DATABASE_URL starts with:', process.env.DATABASE_URL.substring(0, 15) + '...');
}