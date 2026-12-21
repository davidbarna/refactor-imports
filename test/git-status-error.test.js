const { test } = require('node:test')
const assert = require('node:assert')
const { spawnSync } = require('child_process')
const fs = require('fs')
const os = require('os')
const path = require('path')

const cliPath = path.resolve(__dirname, '../bin/refactor-imports-default.js')
const RED = '\u001b[31m'

test('prints a red error and exits with code 1 when not inside a git repository', () => {
  const cwd = fs.mkdtempSync(path.join(os.tmpdir(), 'refactor-imports-'))

  const { status, stderr } = spawnSync(process.execPath, [cliPath, '.'], {
    cwd,
    encoding: 'utf8'
  })

  assert.strictEqual(status, 1)
  assert.match(stderr, /refactor-imports must run inside a git repository/)
  assert.ok(stderr.includes(RED), 'error message should be printed in red')
  assert.doesNotMatch(stderr, /Cannot read properties of undefined/)
})
