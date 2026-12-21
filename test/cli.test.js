const { test } = require('node:test')
const assert = require('assert')
const { execFileSync } = require('child_process')
const { resolve } = require('path')
const pkg = require('../package.json')

const bin = resolve(__dirname, '../bin/refactor-imports.js')

const run = args =>
  execFileSync(process.execPath, [bin, ...args], { encoding: 'utf8' })

test('--version prints the package version and exits with code 0', () => {
  assert.strictEqual(run(['--version']).trim(), pkg.version)
})

test('-v prints the package version and exits with code 0', () => {
  assert.strictEqual(run(['-v']).trim(), pkg.version)
})
