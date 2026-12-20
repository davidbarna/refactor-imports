const { test } = require('node:test')
const assert = require('node:assert')
const { spawnSync } = require('child_process')
const path = require('path')
const pkg = require('../package.json')

const bin = path.join(__dirname, '..', 'bin', 'refactor-imports.js')

test('--version prints the package.json version and exits', () => {
  const result = spawnSync(process.execPath, [bin, '--version'], {
    encoding: 'utf8'
  })

  assert.strictEqual(result.status, 0)
  assert.strictEqual(result.stdout.trim(), pkg.version)
})
