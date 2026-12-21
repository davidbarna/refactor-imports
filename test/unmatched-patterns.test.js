const { test } = require('node:test')
const assert = require('assert')
const { spawnSync } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')
const { getUnmatchedPatterns } = require('../lib/utils/patterns')

const binPath = path.join(__dirname, '../bin/refactor-imports.js')

const createTmpDir = () => fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-'))

const createFile = (cwd, file) => {
  fs.mkdirSync(path.dirname(path.join(cwd, file)), { recursive: true })
  fs.writeFileSync(path.join(cwd, file), '')
}

test('getUnmatchedPatterns returns only the patterns that match no files', () => {
  const cwd = createTmpDir()
  createFile(cwd, 'src/foo.js')
  createFile(cwd, 'test/a.spec.js')
  fs.mkdirSync(path.join(cwd, 'empty'))

  const patterns = [
    './src',
    './empty',
    './test/**/*.spec.js',
    './tests/**/*.spec.js',
    './missing.js'
  ]
  const unmatched = getUnmatchedPatterns(patterns, cwd)

  assert.deepStrictEqual(unmatched, [
    './empty',
    './tests/**/*.spec.js',
    './missing.js'
  ])
})

test('refactor-imports warns for unmatched patterns and exits with 0', () => {
  const cwd = createTmpDir()
  spawnSync('git', ['init', '-q'], { cwd })
  createFile(cwd, 'src/foo.js')

  const result = spawnSync(
    process.execPath,
    [binPath, 'from-renamed', './src', './tests/**/*.spec.js'],
    { cwd, encoding: 'utf8' }
  )

  assert.strictEqual(result.status, 0)
  assert.ok(result.stderr.includes('No files matched ./tests/**/*.spec.js'))
  assert.ok(!result.stderr.includes('No files matched ./src'))
})
