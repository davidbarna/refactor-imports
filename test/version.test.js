const { test } = require('node:test')
const assert = require('node:assert')
const { execFileSync } = require('node:child_process')
const path = require('node:path')
const pkg = require('../package.json')

const cli = path.join(__dirname, '..', 'bin', 'refactor-imports.js')

test('--version prints the package version', () => {
  const output = execFileSync(process.execPath, [cli, '--version'], {
    encoding: 'utf8'
  })
  assert.strictEqual(output.trim(), pkg.version)
})
