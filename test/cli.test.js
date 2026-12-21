const { test } = require('node:test')
const assert = require('assert')
const { execFileSync, spawnSync } = require('child_process')
const { mkdirSync, mkdtempSync, readFileSync, writeFileSync } = require('fs')
const { tmpdir } = require('os')
const { join, resolve } = require('path')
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

test('exits with code 2 and reports a single missing path', () => {
  const dir = mkdtempSync(join(tmpdir(), 'refactor-imports-'))
  const result = spawnSync(process.execPath, [bin, 'missing'], {
    cwd: dir,
    encoding: 'utf8'
  })
  assert.strictEqual(result.status, 2)
  assert.strictEqual(result.stderr.trim(), 'Path not found: missing')
})

test('exits with code 2 without changing files when some paths are missing', () => {
  const dir = mkdtempSync(join(tmpdir(), 'refactor-imports-'))
  mkdirSync(join(dir, 'src'))
  const file = join(dir, 'src', 'foo.js')
  writeFileSync(file, "import foo from './bar'\n")
  const result = spawnSync(process.execPath, [bin, 'src', 'missing', 'other'], {
    cwd: dir,
    encoding: 'utf8'
  })
  assert.strictEqual(result.status, 2)
  assert.strictEqual(
    result.stderr.trim(),
    'Path not found: missing\nPath not found: other'
  )
  assert.strictEqual(readFileSync(file, 'utf8'), "import foo from './bar'\n")
})
