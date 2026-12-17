const assert = require('assert')
const { isEnabled, REFACTOR_IMPORTS_PROGRESS_SUMMARY } = require('../lib/flags')

// Runs with: node test/flags.test.js
assert.strictEqual(isEnabled(REFACTOR_IMPORTS_PROGRESS_SUMMARY, {}), true, 'on by default')
assert.strictEqual(
  isEnabled(REFACTOR_IMPORTS_PROGRESS_SUMMARY, { REFACTOR_IMPORTS_PROGRESS_SUMMARY: 'false' }),
  false,
  'can be turned off'
)
assert.strictEqual(
  isEnabled(REFACTOR_IMPORTS_PROGRESS_SUMMARY, { REFACTOR_IMPORTS_PROGRESS_SUMMARY: 'true' }),
  true,
  'can be turned on'
)
console.log('flags: ok')
