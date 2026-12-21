const { test } = require('node:test')
const assert = require('node:assert')
const { execFileSync } = require('child_process')
const path = require('path')
const pkg = require('../package.json')

const bin = path.join(__dirname, '..', 'bin', 'refactor-imports.js')

test('--version prints the package version', () => {
  const output = execFileSync(process.execPath, [bin, '--version'], {
    encoding: 'utf8'
  })

  assert.strictEqual(output.trim(), pkg.version)
})
