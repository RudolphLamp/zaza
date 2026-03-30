import fs from 'fs';
import path from 'path';

describe('Path check', () => {
  it('should find the .env file in the root MPB directory', () => {
    // Calculate the expected path to the root .env file
    const possiblePaths = [
      path.resolve(__dirname, '../../../.env'), // From src/tests/ to MPB/
      path.resolve(__dirname, '../../.env'),    // From src/tests/ to mpb_backend/
      path.resolve(process.cwd(), '.env'),      // Current working directory
    ];

    console.log('Checking possible .env locations:');
    possiblePaths.forEach(p => {
      const exists = fs.existsSync(p);
      console.log(`  ${p}: ${exists ? '✅ FOUND' : '❌ Not found'}`);
      if (exists) {
        // Show file stats without reading content
        const stats = fs.statSync(p);
        console.log(`     Size: ${stats.size} bytes, Modified: ${stats.mtime}`);
      }
    });

    // The correct path should exist
    expect(fs.existsSync(possiblePaths[0])).toBe(true);
  });
});