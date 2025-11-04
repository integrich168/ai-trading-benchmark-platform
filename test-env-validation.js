#!/usr/bin/env node

// Test script to validate environment variable handling
const { validateEnvironment } = require('./lib/env-validation.ts');

console.log('Testing environment validation...\n');

// Test 1: Normal environment validation
try {
  validateEnvironment();
  console.log('✅ Environment validation passed');
} catch (error) {
  console.log('❌ Environment validation failed:', error.message);
  process.exit(1);
}

// Test 2: Test missing DATABASE_URL
const originalDbUrl = process.env.DATABASE_URL;
process.env.DATABASE_URL = '';

try {
  // Import the validation module again to test
  delete require.cache[require.resolve('./lib/env-validation.ts')];
  const { validateEnvironment: validateAgain } = require('./lib/env-validation.ts');
  validateAgain();
  console.log('❌ Should have failed with missing DATABASE_URL');
} catch (error) {
  console.log('✅ Correctly detected missing DATABASE_URL:', error.message);
}

// Restore original DATABASE_URL
process.env.DATABASE_URL = originalDbUrl;

console.log('\n🎉 Environment validation tests completed!');