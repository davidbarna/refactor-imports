const { test } = require('node:test')
const assert = require('node:assert')
const { execFileSync } = require('child_process')
const path = require('path')
const pkg = require('../package.json')

const cli = path.join(__dirname, '..', 'bin', 'refactor-imports.js')

test('--version prints the package.json version and exits', () => {
  // execFileSync throws on a non-zero exit code, so a passing run also means exit 0
  const output = execFileSync(process.execPath, [cli, '--version'], {
    encoding: 'utf8'
  })
  assert.strictEqual(output.trim(), pkg.version)
})
